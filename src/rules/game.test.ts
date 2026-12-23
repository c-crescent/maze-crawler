import { describe, expect, it } from 'vitest';
import { BAG_SIZE, skillLevel, xpForUnits, xpToNext } from '../data/economy';
import { MOVE, MOVES, REGIONS, REGION_IDS, type Boss } from '../data/enemies';
import { AFFIXES, affix, BASES, type AffixId } from '../data/items';
import { DEFENCES, RULES, WEAPON_DAMAGE } from '../data/numbers';
import { suggest } from './autoplay';
import { characterAt, playThrough } from './bot';
import { Fight, type FightAction } from './fight';
import { shockSize } from './formulas';
import {
  bagFull, buy, buyProblem, canAddPassive, choices, currentLife, enterFloor, equip, equipProblem, finishFight, goTo, isRare, leaveMaze, makeFloor, move, newGame, parseSave, resumeFight,
  setSkill, setupFor, statsFor, stepBack, swapRings, toggleSupport, withItem, type GameState,
} from './game';
import { baseOf, defencesOf, fits, isFlask, rollItem, rollLoot, statsOf, type Item } from './items';
import { emptyPurse } from './purse';
import { Rng } from './rng';

const item = (base: string, over: Partial<Item> = {}): Item => ({ id: `${base}-${Math.random()}`, base, level: 30, rarity: 'common', name: BASES[base]!.name, innate: 0, affixes: [], ...over });
const win = (g: GameState, id: number) => {
  const f = goTo(g, id)!;
  for (const p of f.packs) for (const m of p.members) m.life = 0.01;
  f.stats.accuracy = 1e9;
  for (let i = 0; i < 60 && !f.outcome; i++) f.act(suggest(f));
  expect(f.outcome).toBe('won');
  return finishFight(g, f);
};

describe('items', () => {
  it('bases match the tables in gear.md', () => {
    expect(BASES['axe0']!.weapon).toMatchObject({ min: 8, max: 16 });
    for (const b of Object.values(BASES)) if (b.weapon && b.at === 30 && b.weapon.type === 'axe') expect(b.weapon.max / WEAPON_DAMAGE[2].max(30)).toBeCloseTo(1.05, 1);
    expect(BASES['armour-body3']!.defence!.armour).toBe(DEFENCES.armour.armour![3]![0]);
  });
  it('5,000 random items keep every rule', () => {
    const rng = new Rng(5);
    const seen = new Set<AffixId>();
    for (let i = 0; i < 5000; i++) {
      const level = rng.int(1, 30);
      const rarity = (['common', 'magic', 'rare'] as const)[i % 3]!;
      const x = rollItem(rng, level, rarity);
      const kinds = x.affixes.map((a) => affix(a.id).kind);
      const count = x.affixes.length;
      expect(baseOf(x).at).toBeLessThanOrEqual(level);
      if (rarity === 'common') expect(count).toBe(0);
      if (rarity === 'magic') expect(count >= 1 && count <= 2).toBe(true);
      if (rarity === 'rare') expect(count >= 3 && count <= 6, `${x.base} at ${level} has ${count}`).toBe(true);
      const cap = rarity === 'rare' ? 3 : 1;
      for (const k of ['prefix', 'suffix']) expect(kinds.filter((y) => y === k).length).toBeLessThanOrEqual(cap);
      expect(new Set(x.affixes.map((a) => affix(a.id).family)).size).toBe(count);
      for (const a of x.affixes) {
        seen.add(a.id);
        const t = affix(a.id).tiers[a.tier]!;
        expect(fits(a.id, baseOf(x)) && t.at <= level).toBe(true);
        a.values.forEach((v, j) => expect(v >= t.ranges[j]![0] && v <= t.ranges[j]![1]).toBe(true));
      }
    }
    expect((Object.keys(AFFIXES) as AffixId[]).filter((id) => !seen.has(id))).toEqual([]);
  });
  it('drops follow the approved chances', () => {
    const rng = new Rng(9);
    const count = { common: 0, magic: 0, rare: 0, flask: 0 };
    for (let i = 0; i < 20000; i++) for (const x of rollLoot(rng, 'normal', 30, 3)) count[isFlask(x) ? 'flask' : x.rarity]++;
    const items = count.common + count.magic + count.rare;
    expect(items / 20000).toBeCloseTo(0.6, 1);
    expect(count.rare / items).toBeCloseTo(0.06, 1);
    expect(count.flask / 60000).toBeCloseTo(0.04, 2);
    expect(rollLoot(rng, 'boss', 30, 1).filter((x) => !isFlask(x))).toHaveLength(3);
  });
  it('local affixes change the piece itself', () => {
    const plate = item('armour-body3', { affixes: [{ id: 'defFlat', tier: 0, values: [98] }, { id: 'defInc', tier: 0, values: [50] }] });
    expect(defencesOf(plate).armour).toBeCloseTo((302 + 98) * 1.5);
    expect(statsOf(plate).defInc).toBe(50);
  });
});

describe('wearing things', () => {
  it('a two-handed weapon and an offhand push each other out', () => {
    const worn = { weapon: item('dao0'), offhand: item('armour-shield0') };
    const two = withItem(worn, item('axe0'), 'weapon');
    expect(two.off).toHaveLength(2);
    expect(two.worn.offhand).toBeUndefined();
    expect(withItem({ weapon: item('axe0') }, item('armour-shield0'), 'offhand').worn.weapon).toBeUndefined();
  });
  it('an item counts its own attributes, and turns inactive when the needs are no longer met', () => {
    const g = newGame(1);
    const helm = item('armour-helmet3'); // 56 Strength, and you have 32
    expect(equipProblem(g, helm, 'helmet')).toBe('Needs 56 Strength');
    helm.affixes = [{ id: 'strength', tier: 2, values: [22] }];
    expect(equipProblem(g, helm, 'helmet')).toBe('Needs 56 Strength');
    const belt = item('stoneGirdle', { innate: 15 });
    g.worn.belt = belt;
    expect(equipProblem(g, helm, 'helmet')).toBeNull();
    g.worn.helmet = helm;
    const armour = statsFor(g).armour;
    expect(armour).toBeGreaterThan(130);
    delete g.worn.belt;
    expect(statsFor(g).armour).toBe(0);
  });
  it('swapping loot leaves the old item in the loot, and the bag never passes 20', () => {
    const g = newGame(1);
    enterFloor(g, 1);
    const axe = item('axe0');
    g.result = { outcome: 'won', node: 'fight', xp: 0, gold: 0, levels: 0, skillUps: [], purse: emptyPurse(), loot: [axe], turns: 1, lifeLost: 0 };
    const old = g.worn.weapon!;
    expect(equip(g, 'loot', axe.id, 'weapon')).toBeNull();
    expect(g.worn.weapon).toBe(axe);
    expect(g.result.loot).toEqual([old]);
    while (!bagFull(g)) g.bag.push(item('ironBand'));
    expect(move(g, 'loot', 'bag', old.id)).toBe('Your bag is full');
    expect(g.bag).toHaveLength(BAG_SIZE);
  });
  it('a full bag sends what comes off to the stash at the entrance, and refuses in the maze', () => {
    for (const maze of [false, true]) {
      const g = newGame(1);
      if (maze) enterFloor(g, 1);
      g.worn = { weapon: item('dao0'), offhand: item('armour-shield0') };
      const axe = item('axe0');
      g.bag = [axe];
      while (!bagFull(g)) g.bag.push(item('ironBand'));
      expect(equip(g, 'bag', axe.id, 'weapon')).toBe(maze ? 'Your bag is full' : null);
      expect(g.bag).toHaveLength(BAG_SIZE);
      expect(g.stash).toHaveLength(maze ? 0 : 1);
    }
  });
  it('rings swap places, also when only one is worn', () => {
    const g = newGame(1);
    const ring = item('ironBand');
    g.worn.ring1 = ring;
    swapRings(g);
    expect(g.worn.ring1).toBeUndefined();
    expect(g.worn.ring2).toBe(ring);
  });
});

describe('the maze', () => {
  it('every floor can be walked from every start to the boss, with an elite somewhere', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const nodes = makeFloor(new Rng(seed));
      const boss = nodes[nodes.length - 1]!;
      expect(boss.type).toBe('boss');
      expect(boss.layer + 1).toBeGreaterThanOrEqual(8);
      expect(boss.layer + 1).toBeLessThanOrEqual(12);
      expect(nodes.some((x) => x.type === 'elite')).toBe(true);
      const reached = new Set(nodes.filter((x) => x.layer === 0).map((x) => x.id));
      expect(reached.size).toBeGreaterThanOrEqual(2);
      for (const x of nodes) {
        expect(x.id).toBe(nodes.indexOf(x));
        if (x !== boss) expect(x.next.length).toBeGreaterThan(0);
        for (const y of x.next) { expect(nodes[y]!.layer).toBe(x.layer + 1); if (reached.has(x.id)) reached.add(y); }
      }
      expect(reached.size).toBe(nodes.length);
    }
  });
  it('you can step back and take another way; cleared nodes are free', () => {
    const g = newGame(3);
    enterFloor(g, 1);
    const id = choices(g.delve!)[0]!.id;
    win(g, id);
    stepBack(g);
    expect(choices(g.delve!).some((x) => x.id === id)).toBe(true);
    expect(goTo(g, id)).toBeNull();
    expect(g.delve!.path).toEqual([id]);
  });
  it('a node that isn’t next can’t be reached', () => {
    const g = newGame(3);
    enterFloor(g, 1);
    expect(goTo(g, g.delve!.nodes.length - 1)).toBeNull();
    expect(g.delve!.fight).toBeNull();
  });
});

describe('dying, fleeing and leaving', () => {
  const ready = () => {
    const g = newGame(7);
    enterFloor(g, 1);
    win(g, choices(g.delve!)[0]!.id);
    g.bag = [item('ironBand')];
    return g;
  };
  it('death takes the bag, the carried Gold and a tenth of a level, but not what you wear', () => {
    const g = ready();
    const xp = (g.xp = 300);
    const banked = g.gold;
    const f = goTo(g, choices(g.delve!)[0]!.id)!;
    f.outcome = 'lost';
    const r = finishFight(g, f);
    expect(g.bag).toEqual([]);
    expect(g.gold).toBe(banked);
    expect(r.lostGold).toBeGreaterThan(0);
    expect(g.xp).toBe(xp - Math.round(xpToNext(1) * 0.1));
    expect(g.worn.weapon).toBeDefined();
    expect(g.delve).toBeNull();
  });
  it('leaving and fleeing keep everything', () => {
    const g = ready();
    const carried = g.delve!.gold;
    const before = g.gold;
    leaveMaze(g);
    expect(g.gold).toBe(before + carried);
    expect(g.bag).toHaveLength(1);
    const h = ready();
    const f = goTo(h, choices(h.delve!)[0]!.id)!;
    if (f.setup.fight === 'normal') expect(f.act({ kind: 'flee' })).toBe(true); else f.outcome = 'fled';
    finishFight(h, f);
    expect(h.bag).toHaveLength(1);
    expect(h.delve).toBeNull();
  });
  it('life and flask charges carry between fights', () => {
    const g = newGame(11);
    enterFloor(g, 1);
    g.delve!.life = 30;
    g.flasks[0]!.charges = 9;
    const f = goTo(g, choices(g.delve!)[0]!.id)!;
    expect(f.life).toBe(30);
    expect(f.flasks[0]!.charges).toBe(9);
  });
});

describe('skills, the shop and the Ravager', () => {
  it('a new character can buy its level 1 skills, and no more', () => {
    const g = newGame(1);
    for (const id of ['cleave', 'smite', 'steelskin', 'determination'] as const) expect(buy(g, id)).toBe(true);
    expect(g.gold).toBe(0);
    expect(buyProblem(g, 'cleave')).toBe('Owned');
    expect(buyProblem(g, 'iceCrash')).toBe('Level 35');
    expect(g.main?.skill).toBe('cleave');
  });
  it('one support sits in one skill at a time, and goes quiet on a skill it doesn’t fit', () => {
    const g = characterAt(20, 'rage', 1);
    g.main = { skill: 'smite', supports: [] };
    g.secondary = [{ skill: 'meatHook', supports: [] }, null];
    toggleSupport(g, 'main', 'addedFire');
    toggleSupport(g, 0, 'addedFire');
    expect([g.main.supports, g.secondary[0]!.supports]).toEqual([[], ['addedFire']]);
    toggleSupport(g, 'main', 'meleeSplash');
    setSkill(g, 'main', 'exsanguinate');
    expect(g.main.supports).toEqual(['meleeSplash']);
    expect(setupFor(g).main!.supports).toEqual([]);
  });
  it('the Ravager opens on returning to the entrance at level 20', () => {
    const g = newGame(1);
    g.level = 20;
    enterFloor(g, 1);
    expect(canAddPassive(g, 'savageStrike')).toBe(false);
    expect(leaveMaze(g)).toBe(true);
    expect(canAddPassive(g, 'savageStrike')).toBe(true);
  });
  it('skill levels follow the expected pace', () => {
    let xp = 0;
    const at: Record<number, number> = {};
    for (let floor = 1; floor <= 30; floor++) { at[floor] = skillLevel(xp); xp += xpForUnits(44, floor); }
    expect([at[1], at[10], at[20], at[30]]).toEqual([1, 3, 6, 9]);
  });
});

describe('enemies', () => {
  it('every region has a full list, and averages stay near the approved numbers', () => {
    for (const id of REGION_IDS) {
      const r = REGIONS[id];
      expect(r.normal.filter((e) => !e.ranged).length).toBeGreaterThanOrEqual(3);
      expect(r.normal.filter((e) => e.ranged).length).toBe(2);
      expect(r.memories).toHaveLength(10);
      const avg = (k: 'life' | 'damage') => r.normal.reduce((a, e) => a + e[k], 0) / r.normal.length;
      expect(Math.abs(avg('life') - 1)).toBeLessThan(0.1);
      expect(Math.abs(avg('damage') - 1)).toBeLessThan(0.1);
      for (const b of [...r.bosses, r.guardian]) {
        expect(b.hidden.length === 1 || b.hidden.length === 2).toBe(true);
        for (const m of b.hidden) expect(b.pattern).toContain(m);
        b.pattern.forEach((m, i) => expect(m === 'big').toBe(i % 4 === 3)); // the big hit is every 4th action, never hidden
      }
    }
  });
  it('a hidden boss move shows "?" until it has been used once', () => {
    let checked = 0;
    for (const region of REGION_IDS) for (const foe of [0, 1, 2, -1]) {
      const g = characterAt(20, 'pure', 4);
      const f = new Fight(setupFor(g, { fight: 'boss', region, foe }), 8);
      f.life = f.stats.maxLife = 1e9;
      const boss = f.packs[0]!;
      const hidden = (boss.enemy as Boss).hidden;
      const seen = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const { kind } = boss.intent;
        if (hidden.includes(kind as never)) { expect(boss.intent.hidden).toBe(!f.seen.has(kind as never)); if (boss.intent.hidden) checked++; seen.add(kind); } else expect(boss.intent.hidden).toBe(false);
        boss.members[0]!.life = boss.members[0]!.maxLife * 0.5; // low enough to mend
        f.act({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack' });
      }
      expect(seen.size).toBeGreaterThan(0);
    }
    expect(checked).toBeGreaterThan(10);
  });
  it('called-in packs are worth nothing and stop at three', () => {
    const g = characterAt(20, 'pure', 4);
    const f = new Fight(setupFor(g, { fight: 'boss', region: 'kiln', foe: 2 }), 8);
    f.life = f.stats.maxLife = 1e9;
    let calls = 0;
    for (let i = 0; i < 150 && !f.outcome; i++) {
      f.packs.find((p) => p.rank === 'boss')!.members[0]!.life = 1e6;
      f.act({ ...suggest(f), target: f.packs.find((p) => p.summoned)?.id } as FightAction);
      calls += f.events.filter((e) => e.text === 'calls').length;
    }
    expect(calls).toBe(MOVE.summonLimit);
    expect(f.spoils).toHaveLength(1);
  });
  it('shock follows the table in elements.md', () => {
    expect(shockSize(0.0179)).toBeCloseTo(0.1, 2);
    expect(shockSize(0.2789)).toBeCloseTo(0.3, 2);
    expect(shockSize(0.001)).toBe(0);
  });
});

describe('approved enemy rules (enemies.md)', () => {
  it('nine of the 18 pack types are physical, three per region (RE2)', () => {
    for (const id of REGION_IDS) expect(REGIONS[id].normal.filter((e) => e.type === 'physical')).toHaveLength(3);
  });
  it('Machina packs give 10% ward to their side every 3rd action; it refills and never stacks (RE1)', () => {
    for (const id of REGION_IDS) for (const e of REGIONS[id].normal) expect(e.pattern).toEqual(e.type === 'machina' ? ['attack', 'attack', 'ward'] : undefined);
    const f = new Fight(setupFor(characterAt(20, 'pure', 4), { fight: 'elite', region: 'ledger', foe: 0 }), 8); // Bronze Auditor
    f.life = f.stats.maxLife = 1e9;
    f.stats.accuracy = 0;
    const elite = f.packs.find((p) => p.rank === 'elite')!;
    let given = 0;
    for (let i = 0; i < 30; i++) {
      f.act({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack', target: elite.id });
      given += f.events.filter((e) => e.target === elite.id && e.text === 'gives ward').length;
      for (const p of f.packs) for (const m of p.members) expect(m.ward).toBeLessThanOrEqual(m.maxLife * MOVE.ward + 1e-9);
    }
    expect(given).toBeGreaterThan(2);
    expect(f.packs.every((p) => p.members.every((m) => m.ward > 0))).toBe(true);
  });
  it('ward soaks damage before life', () => {
    const f = new Fight(setupFor(characterAt(20, 'pure', 4), { fight: 'boss', region: 'kiln', foe: 1 }), 8);
    f.stats.accuracy = 1e9;
    const m = f.packs[0]!.members[0]!;
    m.ward = 1e9;
    for (let i = 0; i < 3; i++) f.act({ kind: 'attack' });
    expect(m.life).toBe(m.maxLife);
    expect(m.ward).toBeLessThan(1e9);
  });
  it('guardians: Attack and Flurry are physical, other hits their own type (EB2)', () => {
    for (const region of REGION_IDS) {
      const f = new Fight(setupFor(characterAt(20, 'pure', 4), { fight: 'boss', region, foe: -1 }), 8);
      const p = f.packs[0]!;
      for (const move of Object.keys(MOVES) as (keyof typeof MOVES)[]) expect(f.damageType(p, move)).toBe(move === 'attack' || move === 'flurry' ? 'physical' : p.type);
    }
  });
  it('after a boss stuns you, you act at least 3 times before the next stun (EB3)', () => {
    const f = new Fight(setupFor(characterAt(20, 'pure', 4), { fight: 'boss', region: 'shore', foe: -1 }), 8);
    f.stats.evasion = 0;
    f.stats.block = 0;
    let last = -Infinity;
    let stuns = 0;
    for (let i = 0; i < 300; i++) {
      f.life = f.stats.maxLife;
      for (const p of f.packs) for (const m of p.members) m.life = m.maxLife;
      const before = f.tally.stuns;
      f.act({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack' });
      if (f.tally.stuns === before) continue;
      expect(f.tally.stuns - before).toBe(1);
      expect(i - last).toBeGreaterThanOrEqual(RULES.stunImmunityFromBoss);
      last = i;
      stuns++;
    }
    expect(stuns).toBeGreaterThan(5);
  });
  it('the floor boss is never the one you beat last (EB5)', () => {
    const g = characterAt(12, 'pure', 3);
    let last = '';
    const met = new Set<string>();
    for (let i = 0; i < 40; i++) {
      enterFloor(g, 12);
      const boss = g.delve!.nodes[g.delve!.nodes.length - 1]!;
      g.delve!.path = [g.delve!.nodes.find((n) => n.next.includes(boss.id))!.id];
      const name = goTo(g, boss.id)!.packs[0]!.name;
      expect(name).not.toBe(last);
      win(g, boss.id);
      expect(g.lastBoss).toBe(name);
      met.add((last = name));
      g.result = null;
    }
    expect(met.size).toBe(3);
  });
  it('a node says beforehand whether it is a rare fight (MZ2)', () => {
    const g = characterAt(12, 'pure', 3);
    let rare = 0;
    for (let i = 0; i < 60; i++) {
      enterFloor(g, 12);
      const node = choices(g.delve!)[0]!;
      expect(goTo(g, node.id)!.setup.fight).toBe(isRare(node) ? 'rare' : 'normal');
      rare += +isRare(node);
    }
    expect(rare).toBeGreaterThan(3);
  });
});

describe('saving', () => {
  it('a fight picks up exactly where it stopped', () => {
    const g = characterAt(15, 'rage', 2);
    enterFloor(g, 14);
    const f = goTo(g, choices(g.delve!)[0]!.id)!;
    for (let i = 0; i < 2 && !f.outcome; i++) f.act(suggest(f));
    g.delve!.fight!.actions = [...f.actions];
    const back = resumeFight(parseSave(JSON.stringify(g))!)!;
    expect(back.tally).toEqual(f.tally);
    expect([back.life, back.mana, back.now, back.packs.length]).toEqual([f.life, f.mana, f.now, f.packs.length]);
  });
  it('refuses text that isn’t a save', () => {
    for (const bad of ['', 'x', '{}', 'null', '{"v":1}']) expect(parseSave(bad)).toBeNull();
  });
});

describe('whole runs', () => {
  for (const build of ['rage', 'pure'] as const) it(`the ${build} build can go from nothing to floor 30`, () => {
    for (const seed of [100, 101, 102]) {
      const { g, log } = playThrough(seed, build);
      expect(g.deepest).toBe(30);
      expect(g.finished).toBe(true);
      expect(g.memories).toHaveLength(30);
      expect(new Set(g.memories).size).toBe(30);
      expect(Math.abs(log.find((l) => l.floor === 15)!.level - 15)).toBeLessThanOrEqual(4);
      expect(currentLife(g)).toBeGreaterThan(0);
      expect(parseSave(JSON.stringify(g))).not.toBeNull();
      expect(g.bag.length).toBeLessThanOrEqual(BAG_SIZE);
    }
  }, 60000);
});
