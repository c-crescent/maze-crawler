/** Flasks in fights: affixes, utility flasks and bonuses that last your next 3 turns (docs/gdd/items.md). */
import { describe, expect, it } from 'vitest';
import { makeBuild, type FightType, type Setup } from '../data/builds';
import { FLASK_AFFIXES, FLASK_KINDS, flaskAffix, NEW_FLASKS, type FlaskAffixId, type FlaskKind } from '../data/flasks';
import { Fight } from './fight';
import { bonusesOf, flaskAffixLines, flaskText } from './flasks';
import { chargesPerUse, flaskFits, flaskValue, maxCharges, newFlask, rollLoot, isFlask, type Flask } from './items';
import { Rng } from './rng';

let ids = 0;
/** A level 30 flask with these affixes at their best tier for it and lowest values. */
const flask = (kind: FlaskKind, ...affixes: FlaskAffixId[]): Flask => {
  const f: Flask = { ...newFlask(new Rng(1), kind, 30), id: `f${ids++}`, rarity: affixes.length ? 'magic' : 'common' };
  f.affixes = affixes.map((id) => { const tiers = flaskAffix(id).tiers.filter((t) => t.at <= 30); return { id, tier: tiers.length - 1, values: tiers[tiers.length - 1]!.ranges.map(([min]) => min) }; });
  f.charges = maxCharges(f);
  return f;
};
const fight = (flasks: Flask[], over: Partial<Setup> = {}, kind: FightType = 'boss') =>
  new Fight({ ...makeBuild('pure', 30, kind, 'normal', { buildTest: false, life: 1, damage: 0 }), worn: {}, flasks, secondary: [], passives: {}, ...over }, 5);
const drink = (f: Fight, slot = 0) => expect(f.act({ kind: 'flask', slot })).toBe(true);
const turn = (f: Fight) => expect(f.act({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack' })).toBe(true);

describe('bonuses', () => {
  it('last your next 3 turns, enemies included, and drinking takes no time', () => {
    const f = fight([flask('pepper')]);
    drink(f);
    expect(f.now).toBe(0);
    for (const left of [40, 40, 40, 0]) { expect(f.bonus('damage')).toBe(left); turn(f); }
  });
  it('the same one doesn’t stack: the stronger counts, then the other one', () => {
    const f = fight([flask('pepper', 'hasty'), flask('pepper'), flask('razor')]);
    drink(f, 0);
    drink(f, 1);
    drink(f, 2);
    expect([f.bonus('damage'), f.bonus('critChance')]).toEqual([50, 100]);
    turn(f);
    turn(f);
    expect(f.bonus('damage')).toBe(40);
  });
  it('drinking again restarts the turns, but not in the same turn', () => {
    const f = fight([flask('raincoat')]);
    drink(f);
    expect(f.blockedReason({ kind: 'flask', slot: 0 })).toBe('Just drunk');
    turn(f);
    f.flasks[0]!.charges = 40;
    drink(f);
    for (let i = 0; i < 2; i++) turn(f);
    expect(f.bonus('resThree')).toBe(35);
    turn(f);
    expect(f.bonus('resThree')).toBe(0);
  });
  it('Thin weakens the bonus and the suffix by a quarter', () => {
    const [b, s] = bonusesOf(flask('pangolin', 'thin', 'crab'));
    expect(b!.stats.armour).toBeCloseTo(1125);
    expect(s!.stats.armourInc).toBeCloseTo(41 * 0.75);
  });
});

describe('utility flasks', () => {
  it('raise resistances, and one type’s cap by 5%', () => {
    const f = fight([flask('raincoat'), flask('monsoon'), flask('daylight')]);
    Object.assign(f.stats.base.resist, { primal: 0.6, devotion: 0.1, umbra: 0.2 });
    drink(f, 1);
    expect([f.resistance('primal'), f.resistance('devotion')]).toEqual([0.8, 0.1]);
    drink(f, 0);
    expect(f.resistance('devotion')).toBeCloseTo(0.45);
    drink(f, 2);
    expect(f.resistance('umbra')).toBeCloseTo(0.55);
  });
  it('raise armour, evasion, ward and speed', () => {
    const f = fight(['pangolin', 'turtle', 'smoke', 'glass', 'hornet'].map((k) => flask(k as FlaskKind)));
    const before = { armour: f.armour, evasion: f.evasion, ward: f.ward, time: f.time('attack') };
    for (let i = 0; i < 5; i++) drink(f, i);
    const { armourInc, evasionInc, wardInc } = f.stats.base;
    expect(f.armour).toBeCloseTo((before.armour + 1500 * (1 + armourInc)) * 1.2);
    expect(f.evasion).toBeCloseTo(before.evasion + 1500 * (1 + evasionInc));
    expect(f.ward).toBe(before.ward + Math.round(200 * (1 + wardInc)));
    expect(f.time('attack')).toBeLessThan(before.time);
    for (let i = 0; i < 3; i++) turn(f);
    expect([f.armour, f.ward]).toEqual([before.armour, before.ward]);
  });
  it('every one does something, and says so with its own numbers', () => {
    for (const kind of FLASK_KINDS) {
      expect(flaskText(flask(kind))).not.toMatch(/[{}]|NaN/);
      if (!['life', 'mana', 'cleanse'].includes(kind)) expect(bonusesOf(flask(kind))).toHaveLength(1);
    }
    expect(flaskText(flask('pepper', 'hasty'))).toBe('50% increased damage for 2 turns');
    expect(flaskAffixLines(flask('pepper', 'hasty', 'umbrellas'))[1]).toBe('+15% Primal, Devotion and Machina resistance for 2 turns');
  });
  it('a Mountain Flask lets through one stun at most', () => {
    const hits = (f: Fight) => {
      f.stats.evasion = f.stats.block = 0;
      f.stats.maxLife = 900;
      for (let i = 0; i < 40; i++) {
        f.life = 1e6; // hits still count against a max life of 900
        for (const p of f.packs) p.members[0]!.life = 1e9;
        for (const x of f.flasks) { x.charges = 50; drink(f); }
        turn(f);
      }
      return f.tally.stuns;
    };
    const hard = { tuning: { buildTest: false, life: 1, damage: 1 }, level: 35, region: 'kiln', foe: 0 } as const;
    expect(hits(fight([], hard))).toBeGreaterThan(3);
    expect(hits(fight([flask('mountain')], hard))).toBeLessThanOrEqual(1);
  });
});

describe('flask affixes', () => {
  it('Desperate doubles a life flask at half life or less; Draining takes mana, Bloodstained life', () => {
    const f = fight([flask('life', 'desperate'), flask('life', 'draining'), flask('mana', 'bloodstained')], { level: 35 });
    f.stats.maxLife = 10000;
    const base = flaskValue(flask('life'));
    f.life = 6000;
    drink(f);
    expect(f.life).toBeCloseTo(6000 + base);
    f.life = 1000;
    drink(f);
    expect(f.life).toBeCloseTo(1000 + base * 2.07, -1);
    const mana = f.mana;
    const heals = flaskValue(f.flasks[1]!);
    drink(f, 1);
    expect(f.mana).toBeCloseTo(Math.max(0, mana - heals * 0.1));
    f.mana = 0;
    f.life = 5;
    drink(f, 2);
    expect(f.mana).toBeGreaterThan(0);
    expect(f.life).toBe(1);
  });
  it('a status suffix removes it, and keeps it off for 3 turns, also at full life', () => {
    const f = fight([flask('life', 'dousing')]);
    f.ailments.burns.push({ damage: 1, turns: 4 });
    f.ailments.bleeds.push({ damage: 1, turns: 5 });
    drink(f);
    expect([f.ailments.burns.length, f.ailments.bleeds.length, f.bonus('burn')]).toEqual([0, 1, 1]);
    const afflict = (f as unknown as { afflict(e: string, a: number, b: number): void }).afflict.bind(f);
    afflict('burn', 100, 100);
    afflict('chill', 100, 100);
    expect([f.ailments.burns.length, f.ailments.chill > 0]).toEqual([0, true]);
  });
  it('of Leftovers restores its share over 3 turns', () => {
    const f = fight([flask('life', 'leftovers')]);
    f.stats.maxLife = 1e6;
    f.life = 1;
    const plain = fight([flask('life')]);
    plain.stats.maxLife = 1e6;
    plain.life = 1;
    for (const x of [f, plain]) { drink(x); for (let i = 0; i < 4; i++) turn(x); }
    expect(f.life - plain.life).toBeCloseTo(flaskValue(f.flasks[0]!) * 0.11, 0);
  });
  it('charges: kills fill each flask to its own maximum, Refilling and a Shrine faster', () => {
    const gained = (flasks: Flask[], shrine?: Setup['shrine']) => {
      for (const x of flasks) x.charges = 0;
      const f = fight(flasks, shrine ? { shrine } : {}, 'normal');
      f.stats.accuracy = 1e9;
      for (const p of f.packs) for (const m of p.members) m.life = 0.01;
      while (!f.outcome) if (!f.act({ kind: 'main' }) && !f.act({ kind: 'attack' }) && !f.act({ kind: 'advance' })) turn(f);
      return f.flasks.map((x) => x.charges);
    };
    const [plain, more, big] = gained([flask('pepper'), flask('pepper', 'refilling'), flask('pepper', 'brimming')]) as [number, number, number];
    expect(plain).toBeGreaterThan(5);
    expect(more).toBeCloseTo(plain * 1.21);
    expect(big).toBe(plain);
    expect(gained([flask('pepper')], 'charges')[0]).toBeCloseTo(plain * 2);
    expect(maxCharges(flask('pepper', 'brimming'))).toBe(80);
    expect(chargesPerUse(flask('pepper', 'frugal'))).toBe(34);
  });
  it('every affix that fits any flask can be drunk in a fight without breaking it', () => {
    for (const kind of FLASK_KINDS) for (const id of Object.keys(FLASK_AFFIXES) as FlaskAffixId[]) {
      if (!flaskFits(id, kind)) continue;
      const f = fight([flask(kind, id)], { tuning: { buildTest: false, life: 1, damage: 1 } });
      f.life = f.lifeCap / 3;
      f.mana = 0;
      f.ailments.chill = 2;
      drink(f);
      for (let i = 0; i < 4 && !f.outcome; i++) turn(f);
      expect([f.life, f.mana, f.ward, f.now, f.flasks[0]!.charges].every(Number.isFinite)).toBe(true);
      expect(f.ward).toBeLessThanOrEqual(f.maxWard);
    }
  });
});

it('Magic and utility flasks drop', () => {
  expect(NEW_FLASKS).toBe(true);
  const rng = new Rng(3);
  const found = Array.from({ length: 8000 }, () => rollLoot(rng, 'elite', 30, 2)).flat().filter(isFlask);
  expect(new Set(found.map((f) => f.flask)).size).toBe(17);
  const plain = found.filter((f) => f.rarity !== 'unique');
  expect(plain.length).toBeLessThan(found.length); // the Bottomless Teacup
  expect(plain.filter((f) => f.rarity === 'magic').length / plain.length).toBeCloseTo(0.62, 1);
});
