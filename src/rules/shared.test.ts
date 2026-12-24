/** The pieces every part of 0.2 builds on: the purse, flasks, names, new affixes and old saves. */
import { describe, expect, it } from 'vitest';
import { CURRENCY_IDS } from '../data/currencies';
import { MERCHANT, priceAt, resale } from '../data/economy';
import { FLASK_AFFIXES, FLASK_KINDS, FLASKS, flaskAffix, type FlaskAffixId } from '../data/flasks';
import { AFFIXES, BASES, RARE_NAMES } from '../data/items';
import { Fight } from './fight';
import { enterFloor, finishFight, goTo, leaveMaze, newGame, OLD_SAVE_KEY, parseSave, SAVE_KEY, setupFor, startTrial } from './game';
import { chargesPerUse, fits, flaskAffixOptions, flaskFits, flaskName, flaskValue, maxCharges, newFlask, type Flask, type Item } from './items';
import { addPurse, emptyPurse, rollPurse } from './purse';
import { Rng } from './rng';

describe('prices', () => {
  it('match the approved tables (entrance.md, crafting.md)', () => {
    const at = (base: number) => [1, 10, 20, 30].map((l) => priceAt(base, l));
    expect(at(MERCHANT.magic)).toEqual([13, 25, 54, 116]);
    expect(at(MERCHANT.rare)).toEqual([50, 100, 216, 466]);
    expect(at(MERCHANT.flask)).toEqual([8, 15, 32, 70]);
    expect((['common', 'magic', 'rare'] as const).map((r) => resale(r, 1))).toEqual([1, 3, 10]);
    expect((['common', 'magic', 'rare'] as const).map((r) => resale(r, 30))).toEqual([9, 28, 93]);
    expect(resale('flask', 30)).toBe(9);
  });
});

describe('the purse', () => {
  it('drops follow the approved chances, and guardians always leave boss material', () => {
    const rng = new Rng(4);
    const total = emptyPurse();
    for (let i = 0; i < 20000; i++) addPurse(total, rollPurse(rng, 'boss', 5, 5));
    const dropped = CURRENCY_IDS.reduce((a, id) => a + (total.currencies[id] ?? 0), 0);
    expect(total.material / 20000).toBeCloseTo(0.2, 1);
    expect(dropped / 20000).toBeCloseTo(0.1, 1);
    expect(total.currencies.grandExtend! / dropped).toBeCloseTo(0.382, 1);
    expect(rollPurse(rng, 'guardian', 10, 10).material).toBe(1);
  });
  it('nothing drops more than 10 floors above your deepest', () => {
    const rng = new Rng(4);
    for (let i = 0; i < 500; i++) expect(rollPurse(rng, 'guardian', 10, 21)).toEqual(emptyPurse());
    expect(rollPurse(rng, 'guardian', 10, 20).material).toBe(1);
  });
  it('is carried on a delve: yours when you leave, gone when you die', () => {
    for (const die of [false, true]) {
      const g = newGame(1);
      g.main = { skill: 'cleave', supports: [] };
      g.owned.cleave = 0;
      enterFloor(g, 1);
      g.delve!.purse = { scraps: 5, material: 1, blueprints: 2, currencies: { seal: 1 } };
      if (die) {
        const f = goTo(g, 0)!;
        f.outcome = 'lost';
        expect(finishFight(g, f).lostPurse).toMatchObject({ scraps: 5 });
      } else leaveMaze(g);
      expect(g.purse).toEqual(die ? emptyPurse() : { scraps: 5, material: 1, blueprints: 2, currencies: { seal: 1 } });
    }
  });
});

describe('flasks', () => {
  it('Magic flasks keep to 1 prefix and 1 suffix that fit', () => {
    const rng = new Rng(8);
    const seen = new Set<FlaskAffixId>();
    for (let i = 0; i < 4000; i++) {
      const kind = FLASK_KINDS[i % FLASK_KINDS.length]!;
      const f = newFlask(rng, kind, rng.int(Math.max(2, FLASKS[kind].at), 30), 'magic');
      expect(f.affixes.length).toBeGreaterThan(0);
      expect(new Set(f.affixes.map((a) => flaskAffix(a.id).kind)).size).toBe(f.affixes.length);
      for (const a of f.affixes) { seen.add(a.id); expect(flaskFits(a.id, kind) && flaskAffix(a.id).tiers[a.tier]!.at <= f.level).toBe(true); }
      expect(f.charges).toBe(maxCharges(f));
    }
    expect((Object.keys(FLASK_AFFIXES) as FlaskAffixId[]).filter((id) => !seen.has(id))).toEqual([]);
  });
  it('affixes change the charges, the amount and the name', () => {
    const plain = newFlask(new Rng(1), 'life', 30);
    const f: Flask = { ...plain, rarity: 'magic', affixes: [{ id: 'heavy', tier: 1, values: [30, 25] }, { id: 'dousing', tier: 0, values: [1] }] };
    expect(chargesPerUse(f)).toBe(10);
    expect(flaskValue(f) / flaskValue(plain)).toBeCloseTo(1.3, 2);
    expect(flaskName(f)).toBe('Heavy Life Flask of Dousing');
    expect(flaskAffixOptions('cleanse', 30, [])).not.toContain('dousing');
  });
});

describe('names and new affixes', () => {
  it('has 60 words of each kind, and no affix shares a word with a base', () => {
    expect([new Set(RARE_NAMES.first).size, new Set(RARE_NAMES.second).size]).toEqual([60, 60]);
    const words = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && w !== 'the');
    const bases = new Map(Object.values(BASES).map((b) => [b.name, words(b.name)]));
    for (const [id, a] of Object.entries(AFFIXES)) for (const b of Object.values(BASES)) {
      if (fits(id as keyof typeof AFFIXES, b)) expect(words(a.name).filter((w) => bases.get(b.name)!.includes(w)), `${a.name} on ${b.name}`).toEqual([]);
    }
  });
  it('spell affixes go on sceptres, staves and jewellery, never daggers', () => {
    expect(fits('spellSceptre', BASES['sceptre0']!)).toBe(true);
    expect(fits('spellStaff', BASES['staff0']!)).toBe(true);
    expect(fits('umbraJewel', BASES['ironBand']!)).toBe(true);
    for (const id of ['spellSceptre', 'spellStaff', 'castSpeed', 'primalSceptre'] as const) expect(fits(id, BASES['dagger0']!)).toBe(false);
  });
  it('spell damage and cast speed help spells, and leave attacks alone', () => {
    const g = newGame(1, 'sceptre');
    const rod: Item = { ...g.worn.weapon!, affixes: [{ id: 'castSpeed', tier: 0, values: [100] }, { id: 'spellSceptre', tier: 0, values: [50] }] };
    const fight = (weapon: Item) => new Fight(setupFor(g, { worn: { weapon } }), 3);
    const [before, after] = [fight(g.worn.weapon!), fight(rod)];
    expect(after.time('rageVortex')).toBeCloseTo(before.time('rageVortex') / 2);
    expect(after.time('attack')).toBeCloseTo(before.time('attack'));
    expect(after.stats.spellInc).toBeCloseTo(0.5);
  });
});

it('characters from before 0.3 start over: their save is left alone, never read as a new one', () => {
  const old = { ...JSON.parse(JSON.stringify(newGame(2))), v: 1, ravager: false };
  expect(parseSave(JSON.stringify(old))).toBeNull();
  expect(OLD_SAVE_KEY).not.toBe(SAVE_KEY);
});
it('a fight saved by an older build starts over, and a paid trial gives its Gold back', () => {
  const g = newGame(2);
  enterFloor(g, 1);
  goTo(g, 0);
  g.delve!.fight!.v--;
  expect(parseSave(JSON.stringify(g))!.delve!.fight).toBeNull();
  const h = { ...newGame(2), level: 60, won: ['artio' as const], god: 'artio' as const, gold: 1e6 };
  startTrial(h, 'tvashtar');
  h.trial!.v--;
  expect(h.gold).toBeLessThan(1e6);
  expect(parseSave(JSON.stringify(h))).toMatchObject({ gold: 1e6, trial: null });
});
