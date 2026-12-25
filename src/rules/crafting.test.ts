/** The crafting bench, against docs/gdd/crafting.md. */
import { describe, expect, it } from 'vitest';
import { BENCH, type ActionId, type BenchId } from '../data/crafting';
import { CURRENCY_IDS } from '../data/currencies';
import { FLASK_KINDS } from '../data/flasks';
import { AFFIXES, BASES, type AffixId, type Rarity } from '../data/items';
import { affixCount, affixInfo, change, choiceProblem, chosenPool, chosenTier, craft, craftCost, craftProblem, foresee, isCurrency, possibleAffixes, rangeText, rollsOf, rollText, sideCount, tierRanges, type AnyRoll } from './crafting';
import { newGame, statsFor, type GameState } from './game';
import { parseSave } from './save';
import { isFlask, newFlask, rollItem, type AffixRoll, type Flask, type Item, type Loot } from './items';
import { Rng } from './rng';

const roll = (id: AffixId, tier = 0, more: Partial<AffixRoll> = {}): AffixRoll => ({ id, tier, values: AFFIXES[id].tiers[tier]!.ranges.map((r) => r[0]), ...more });
const item = (affixes: AffixRoll[], base = 'coralRing', level = 30): Item => {
  const rarity: Rarity = affixes.length > 2 ? 'rare' : affixes.length ? 'magic' : 'common';
  return { id: 'x', base, level, rarity, name: 'Test', innate: BASES[base]!.innate.range[0], affixes };
};
const FULL = () => item([roll('life'), roll('mana'), roll('addFire'), roll('strength'), roll('resPrimal'), roll('accuracy')]);
const rich = (x: Loot): GameState => {
  const g = newGame(5);
  g.gold = 1e6;
  g.purse = { scraps: 1e6, material: 99, blueprints: 0, currencies: Object.fromEntries(CURRENCY_IDS.map((id) => [id, 99])) };
  g.stash = [x];
  return g;
};
const kept = (g: GameState, i = 0) => g.stash[i] as Loot;
const ids = (x: Loot) => rollsOf(x).map((a) => a.id);

describe('costs', () => {
  it('match the approved table at item levels 1, 10, 20 and 30', () => {
    const table: [BenchId, Rarity, string[]][] = [
      ['add', 'common', ['8s', '16s', '35s', '75s']], ['clear', 'magic', ['2s', '4s', '9s', '19s']], ['reroll', 'magic', ['10g', '20g', '43g', '93g']], ['reroll', 'rare', ['40g', '80g', '173g', '373g']],
      ['kindle', 'common', ['4s', '8s', '17s', '37s']], ['fill', 'magic', ['4s', '8s', '17s', '37s']], ['promote', 'magic', ['10s', '20s', '43s', '93s']], ['forge', 'common', ['20s', '40s', '86s', '186s']],
      ['extend', 'rare', ['25s', '50s', '108s', '233s']], ['gamble', 'common', ['10g', '20g', '43g', '93g']], ['strip', 'rare', ['20g10s', '40g20s', '86g43s', '186g93s']], ['wipe', 'rare', ['5g5s', '10g10s', '22g22s', '47g47s']],
      ['tune', 'rare', ['60g', '120g', '259g', '559g']], ['retouch', 'rare', ['15g', '30g', '65g', '140g']], ['holdPrefixes', 'rare', ['1m', '1m', '1m', '1m']],
    ];
    for (const [action, rarity, want] of table) {
      expect([1, 10, 20, 30].map((level) => { const c = craftCost({ ...item([], 'coralRing', level), rarity }, action); return `${c.gold ? `${c.gold}g` : ''}${c.scraps ? `${c.scraps}s` : ''}${c.material ? `${c.material}m` : ''}`; }), action).toEqual(want);
    }
  });
});

describe('an affix you choose', () => {
  it('matches the approved values at item level 30', () => {
    const at = (base: string, id: AffixId) => tierRanges(item([], base), id, chosenTier(item([], base), id)).map((r) => r.join('–'));
    expect(at('coralRing', 'life')).toEqual(['40–54']);
    expect(at('coralRing', 'mana')).toEqual(['25–29']);
    expect(at('armour-body3', 'defFlat')).toEqual(['36–63']);
    expect(at('ward-body3', 'defFlatWard')).toEqual(['12–16']);
    expect(at('armour-body3', 'defInc')).toEqual(['15–26']);
    expect(at('axe6', 'wPhys')).toEqual(['40–49']);
    expect(at('axe6', 'wFlat2')).toEqual(['6–8', '12–15']);
    expect(at('axe6', 'wFire2')).toEqual(['14–20', '29–33']);
    expect(at('axe6', 'wSpeed')).toEqual(['8–10']);
    expect(at('axe6', 'wLeech')).toEqual(['1–1.5']);
    expect(at('coralRing', 'resUmbra')).toEqual(['5–10']);
    expect(at('coralRing', 'resThree')).toEqual(['3–5']);
    expect(at('staff6', 'spellStaff')).toEqual(['18–34']);
    expect(at('coralRing', 'umbraJewel')).toEqual(['10–12']);
    expect(rangeText(item([], 'axe6'), 'wFire2', 1)).toBe('Adds 14–20 to 29–33 fire damage');
    expect(rangeText(item([], 'axe6'), 'wPhys', 0)).toBe('40–49% increased physical damage');
    expect(chosenPool(item([], 'axe6'))).not.toContain('wPhysAcc');
  });
  it('is one per item, costs the same to replace, and counts toward rarity', () => {
    const g = rich(item([roll('life'), roll('strength')]));
    expect(craft(g, 'x', 'add', 'mana')).toBeNull();
    expect(g.stash[0]).toMatchObject({ rarity: 'rare' });
    const before = g.purse.scraps;
    expect(craft(g, 'x', 'add', 'dexterity')).toBeNull();
    expect(before - g.purse.scraps).toBe(75);
    expect(ids(kept(g))).toEqual(['life', 'strength', 'dexterity']);
    expect(craft(g, 'x', 'clear')).toBeNull();
    expect(g.stash[0]).toMatchObject({ rarity: 'magic', name: 'Hale Coral Ring of the Buffalo' });
  });
  it('needs a free place on its side, and a family the item doesn’t have', () => {
    expect(choiceProblem(item([roll('life')]), 'mana')).toBe('No free prefix');
    expect(choiceProblem(item([roll('life')]), 'life')).toBe('It has this already');
    expect(choiceProblem(item([roll('life')]), 'strength')).toBeNull();
    expect(craftProblem(FULL(), 'add')).toMatch(/No free place/);
  });
});

describe('holds and seals', () => {
  it('Hold Prefixes takes a suffix place, and Wipe then takes every suffix and the hold', () => {
    const g = rich(item([roll('life'), roll('mana'), roll('addFire'), roll('strength'), roll('accuracy')]));
    expect(craftProblem(FULL(), 'holdPrefixes')).toBe('No free suffix');
    expect(craft(g, 'x', 'holdPrefixes')).toBeNull();
    expect(sideCount(kept(g), 'suffix')).toBe(3);
    expect(craftProblem(kept(g), 'extend')).toBe('It’s full');
    expect(craft(g, 'x', 'wipe')).toBeNull();
    expect(ids(kept(g))).toEqual(['life', 'mana', 'addFire']);
    expect(kept(g).holds).toBeUndefined();
  });
  it('a held side survives Reroll and Strip; a sealed affix survives everything', () => {
    const held = { ...item([roll('life', 5), roll('mana', 4), roll('strength'), roll('accuracy')]), holds: ['prefix' as const] };
    const sealed = item([roll('life', 5, { sealed: true }), roll('mana'), roll('strength'), roll('accuracy')]);
    for (let s = 0; s < 300; s++) {
      const a = change(held, 'reroll', new Rng(s)).item;
      expect(a.affixes.slice(0, 2)).toEqual(held.affixes.slice(0, 2));
      expect(a.rarity).toBe('rare');
      expect(ids(change(held, 'strip', new Rng(s)).item)).toEqual(expect.arrayContaining(['life', 'mana']));
      for (const action of ['reroll', 'strip', 'wipe', 'tune'] as const) expect(change(sealed, action, new Rng(s)).item.affixes).toContainEqual(sealed.affixes[0]);
    }
    expect(change(sealed, 'wipe', new Rng(1)).item).toMatchObject({ rarity: 'magic' });
  });
});

describe('every action on every kind of item', () => {
  it('keeps the limits: rarity by count, places per side, one of each family, tiers the level allows', () => {
    const rng = new Rng(77);
    const actions = [...(Object.keys(BENCH) as ActionId[]), ...CURRENCY_IDS.filter((id) => id !== 'soulCore')];
    const done = new Map<ActionId, number>();
    for (let i = 0; i < 2500; i++) {
      const level = rng.int(1, 30);
      let x: Loot = rng.chance(0.2) ? newFlask(rng, FLASK_KINDS[rng.int(0, FLASK_KINDS.length - 1)]!, level) : rollItem(rng, level, (['common', 'magic', 'rare'] as const)[rng.int(0, 2)]!);
      for (let k = 0; k < 12; k++) {
        const action = actions[rng.int(0, actions.length - 1)]!;
        if (craftProblem(x, action)) continue;
        const choice = chosenPool(x).filter((id) => !choiceProblem(x, id))[0];
        const { item: y, extra } = change(x, action, rng, choice);
        done.set(action, (done.get(action) ?? 0) + 1);
        if (y.unique) break; // Gamble, 1 time in 100
        const why = `${action} on ${x.rarity} ${isFlask(x) ? x.flask : x.base} ${level}`;
        const count = affixCount(y);
        expect(y.rarity, why).toBe(count === 0 ? 'common' : count < 3 ? 'magic' : 'rare');
        if (action === 'reroll') expect(y.rarity, why).toBe(x.rarity);
        for (const side of ['prefix', 'suffix'] as const) expect(sideCount(y, side), why).toBeLessThanOrEqual(isFlask(y) ? 1 : y.rarity === 'rare' ? 3 : 2);
        expect(rollsOf(y).filter((a) => a.crafted).length + (y.holds?.length ?? 0), why).toBeLessThanOrEqual(1);
        expect(new Set(ids(y)).size, why).toBe(rollsOf(y).length);
        for (const a of rollsOf(y)) expect(a.values.every(Number.isFinite), why).toBe(true);
        if (extra) expect(extra.fixed && extra.id !== y.id, why).toBe(true);
        if (y.fixed) { for (const a of actions) expect(craftProblem(y, a)).not.toBeNull(); break; }
        x = y;
      }
    }
    for (const a of actions) expect(done.get(a) ?? 0, a).toBeGreaterThan(5);
  });
  it('Gamble makes a Rare 1 time in 5, a Unique 1 in 100, and a flask always turns at least Magic', () => {
    let rare = 0;
    let unique = 0;
    for (let s = 0; s < 4000; s++) { const { rarity } = change(item([]), 'gamble', new Rng(s)).item; rare += +(rarity === 'rare'); unique += +(rarity === 'unique'); }
    expect(Math.abs(unique / 4000 - 0.01)).toBeLessThan(0.006);
    expect(rare / 4000).toBeCloseTo(0.2, 1);
    const flask = newFlask(new Rng(1), 'life', 30);
    for (let s = 0; s < 100; s++) expect(['magic', 'unique']).toContain(change(flask, 'gamble', new Rng(s)).item.rarity);
    expect(craftProblem(flask, 'forge')).toBe('Doesn’t work on flasks');
  });
});

describe('rare currencies', () => {
  it('Grand Extend adds one of the best two tiers', () => {
    const x = item([roll('mana'), roll('strength'), roll('accuracy')]);
    for (let s = 0; s < 300; s++) {
      const a = rollsOf(change(x, 'grandExtend', new Rng(s)).item).at(-1)!;
      const open = affixInfo(x, a.id).tiers.filter((t) => t.at <= 30).length;
      expect(a.tier).toBeGreaterThanOrEqual(open - 2);
    }
  });
  it('Ascend removes one and raises another, one step past the best at most', () => {
    expect(tierRanges(item([]), 'life', 6)).toEqual([[85, 99]]);
    const x = item([roll('life', 5, { sealed: true }), roll('strength')]);
    const y = change(x, 'ascend', new Rng(3)).item;
    expect(rollsOf(y)).toHaveLength(1);
    expect(y.affixes[0]).toMatchObject({ id: 'life', tier: 6, sealed: true });
    expect(y.affixes[0]!.values[0]).toBeGreaterThanOrEqual(85);
    expect(craftProblem(item([roll('life', 5), { ...roll('strength'), tier: 3 }]), 'ascend')).toBeNull();
    expect(craftProblem(item([{ ...roll('life'), tier: 6 }, { ...roll('strength'), tier: 3 }]), 'ascend')).toBe('No affix can rise further');
    // At item level 10 the best life tier is 10–24, so one step beyond is 25–39.
    expect(change(item([roll('life', 1, { sealed: true }), roll('strength')], 'coralRing', 10), 'ascend', new Rng(3)).item.affixes[0]).toMatchObject({ tier: 2 });
  });
  it('Halve doubles each affix on one half and turns it negative on the other', () => {
    const g = rich(FULL());
    expect(craft(g, 'x', 'halve')).toBeNull();
    const [a, b] = g.stash as [Item, Item];
    FULL().affixes.forEach((f, i) => f.values.forEach((v, k) => expect([a.affixes[i]!.values[k], b.affixes[i]!.values[k]].sort((p, q) => p! - q!)).toEqual([-v, 2 * v])));
    expect(rollText(a, { ...roll('life'), values: [-9] } as AnyRoll)).toBe('−9 max life');
    expect(rollText(a, { ...roll('addFire'), values: [-3, -8] } as AnyRoll)).toBe('Removes 3–8 fire damage to attacks');
    expect(rollText(a, { ...roll('manaRegen'), values: [-12] } as AnyRoll)).toBe('12% reduced mana regeneration');
  });
  it('wearing the worst halves never breaks your numbers', () => {
    const g = newGame(1);
    const bad = item([roll('life', 5), roll('mana', 4), roll('addFire', 3), roll('regen', 2), roll('manaRegen', 2), roll('manaOnKill', 1)].map((a) => ({ ...a, values: a.values.map((v) => -v) })));
    g.worn = { ...g.worn, ring1: bad, ring2: { ...bad, id: 'y' }, amulet: { ...bad, id: 'z', base: 'bearTooth' } };
    const s = statsFor(g);
    for (const v of [s.maxLife - 1, s.maxMana, s.maxWard, s.lifeRegen, 1 + s.manaRegenInc, s.accuracy, s.evasion, s.manaOnKill, ...s.added.flatMap((a) => [a.min, a.max])]) expect(v).toBeGreaterThanOrEqual(0);
  });
  it('Copy leaves the original craftable; Seal needs 4 affixes and works once', () => {
    const g = rich(FULL());
    craft(g, 'x', 'copy');
    expect([0, 1].map((i) => !!kept(g, i).fixed)).toEqual([false, true]);
    expect(craft(g, g.stash[1]!.id, 'copy')).toMatch(/can’t be crafted/);
    expect(craft(g, 'x', 'seal')).toBeNull();
    expect(rollsOf(kept(g)).filter((a) => a.sealed)).toHaveLength(1);
    expect(craft(g, 'x', 'seal')).toMatch(/already/);
    expect(craftProblem(item([roll('life'), roll('strength'), roll('mana')]), 'seal')).toMatch(/4 or more/);
  });
  it('Foresee shows exactly what each action then does, even after a reload, and lasts one action', () => {
    for (const action of ['reroll', 'strip', 'tune', 'ascend', 'seal', 'halve', 'add'] as const) {
      let g = rich(item([roll('life'), roll('mana'), roll('strength'), roll('accuracy')]));
      craft(g, 'x', 'foresee');
      g = parseSave(JSON.stringify(g))!;
      const seen = foresee(kept(g), action, 'resPrimal')!;
      expect(foresee(kept(g), action, 'resPrimal')).toEqual(seen);
      expect(craft(g, 'x', action, 'resPrimal')).toBeNull();
      expect(g.stash).toEqual([seen.item, ...(seen.extra ? [seen.extra] : [])]);
      expect(kept(g).foreseen).toBeUndefined();
    }
  });
});

describe('paying', () => {
  it('takes nothing when you can’t pay or the action doesn’t fit, and one currency when it does', () => {
    const g = rich(FULL());
    craft(g, 'x', 'halve');
    expect(g.purse.currencies.halve).toBe(98);
    const poor = newGame(1);
    poor.gold = 0;
    poor.stash = [FULL()];
    const before = JSON.stringify(poor);
    for (const action of [...(Object.keys(BENCH) as BenchId[]), ...CURRENCY_IDS]) expect(craft(poor, 'x', action, 'life'), action).not.toBeNull();
    expect(JSON.stringify(poor)).toBe(before);
    expect(isCurrency('seal') && !isCurrency('strip')).toBe(true);
  });
  it('works on worn gear and belt flasks', () => {
    const g = rich(FULL());
    const weapon = g.worn.weapon!.id;
    expect(craft(g, weapon, 'forge')).toBeNull();
    expect(g.worn.weapon).toMatchObject({ id: weapon, rarity: 'rare' });
    g.flasks[0] = { ...newFlask(new Rng(2), 'life', 30), charges: 0 } as Flask;
    expect(craft(g, g.flasks[0].id, 'add', 'brimming')).toBeNull();
    expect(g.flasks[0]).toMatchObject({ rarity: 'magic', affixes: [{ id: 'brimming', crafted: true }] });
    expect(possibleAffixes(g.flasks[0])).not.toContain('crab');
  });
});
