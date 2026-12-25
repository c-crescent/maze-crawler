/** Version 0.4: floors 71-100, scrolls, Overreach, Soul Cores, characters and save codes (docs/gdd/0.4). */
import { describe, expect, it } from 'vitest';
import { supportSlots, type Setup } from '../data/builds';
import { CURRENCY_IDS, SOUL_CORE } from '../data/currencies';
import { BAG_SIZE, floorsPerLevel, skillXpAt, SPARE_PLACES } from '../data/economy';
import { DEEP_GUARDIANS, HEART, MOVE, REMIX_IDS, REMIX_MEMORY, REMIXES, RULE, type DeepBossId } from '../data/enemies';
import { AFFIXES, affix, BASES, tiersOn, type AffixId } from '../data/items';
import { ENEMY } from '../data/numbers';
import type { SkillId, SupportId } from '../data/skills';
import { suggest } from './autoplay';
import { characterAt } from './bot';
import { createCharacter, deleteCharacter, everyone, renameCharacter, switchTo } from './characters';
import { Fight, type FightAction } from './fight';
import { choices, enterFloor, finishFight, goTo, leaveMaze, newGame, regionIdOf, setupFor, statsFor, type GameState } from './game';
import { firstTier, isScroll, rollItem, type AffixRoll, type Item, type Loot, type Scroll } from './items';
import { partWith, stockFor, worthOf } from './merchant';
import { rollCurrency } from './purse';
import { Rng } from './rng';
import { exportCode, parseSave, readCode } from './save';
import { activeSupports, buy, canOverreach, findScroll, firstSpot, levelFor, levelNeeded, moveProblem, moveScroll, newScroll, rollScroll, scrollLevel, SCROLL_IDS, slotFor, supportFitsPlace, tierOf, useSoulCore, withYou } from './scrolls';

// Making a character is slow, so each one is made once and copied.
const made = new Map<number, GameState>();
const deep = (floor = 75): GameState => {
  if (!made.has(floor)) made.set(floor, characterAt(floor, 'pure', 3));
  return structuredClone(made.get(floor)!);
};
let count = 0;
const scroll = (id: SkillId | SupportId, level = 1, over: Partial<Scroll> = {}): Scroll => ({ id: `s${count++}`, scroll: id, xp: skillXpAt(level), ...over });
/** A new character at a level, with scrolls in the stash. */
const holding = (level: number, ...scrolls: Scroll[]): GameState => Object.assign(newGame(4), { level, stash: scrolls });
/** Stands right before the floor's boss. */
function beforeBoss(g: GameState, floor: number) {
  enterFloor(g, floor);
  const { nodes } = g.delve!;
  const boss = nodes[nodes.length - 1]!;
  g.delve!.path = [nodes.find((n) => n.next.includes(boss.id))!.id];
  return boss.id;
}
function beatBoss(g: GameState, floor: number) {
  const f = goTo(g, beforeBoss(g, floor))!;
  f.outcome = 'won';
  f.spoils.push({ rank: 'boss', level: floor + 3 });
  return { f, r: finishFight(g, f) };
}
/** A boss fight you can't lose. */
function against(boss: DeepBossId, over: Partial<Setup> = {}, floor = 75): Fight {
  const f = new Fight(setupFor(deep(), { fight: 'boss', floor, foe: 0, boss, ...over }), 5);
  f.life = f.stats.maxLife = 1e12;
  f.stats.accuracy = 1e9;
  return f;
}
const wait = (f: Fight): FightAction => ({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack' });

describe('the climb past floor 70', () => {
  it('levels take 1 to 3 floors, and enemy life grows 3% per floor', () => {
    expect([floorsPerLevel(70), floorsPerLevel(99)]).toEqual([1, 3]);
    for (const [floor, life] of [[70, 621000], [85, 967000], [100, 1510000]] as const) expect(ENEMY.life.boss(floor) / life).toBeCloseTo(1, 1);
    expect(ENEMY.life.normal(100) / ENEMY.life.normal(70)).toBeCloseTo(1.03 ** 30, 3);
  });
  it('every floor is a random region, never the one above, and unknown from the entrance', () => {
    const g = deep(90);
    expect(regionIdOf(g, 75)).toBeNull();
    const met = new Set<string>();
    enterFloor(g, 70);
    let above = regionIdOf(g, 70);
    for (let i = 0; i < 60; i++) {
      enterFloor(g, g.delve!.floor + 1 > 99 ? 71 : g.delve!.floor + 1);
      if (g.delve!.floor === 71 && i) { above = g.delve!.region!; continue; }
      const now = g.delve!.region!;
      expect(now).not.toBe(above);
      expect(goTo(structuredClone(g), choices(g.delve!)[0]!.id)?.setup.region ?? now).toBe(now);
      met.add((above = now));
    }
    expect(met.size).toBe(7);
  });
  it('bosses are remixes you haven’t beaten lately, and 80, 90 and 100 have their own', () => {
    const g = deep(90);
    const last: string[] = [];
    for (let i = 0; i < 40; i++) {
      const { f } = beatBoss(g, 75);
      const id = f.setup.boss!;
      expect(REMIX_IDS).toContain(id);
      expect(last.slice(-REMIX_MEMORY)).not.toContain(id);
      last.push(id);
      leaveMaze(g);
    }
    expect(new Set(last).size).toBe(12);
    expect(goTo(g, beforeBoss(g, 80))!.packs[0]!.name).toBe(DEEP_GUARDIANS.mapmaker.name);
    expect(goTo(g, beforeBoss(g, 90))!.packs[0]!.name).toBe(DEEP_GUARDIANS.ahead.name);
    expect(goTo(g, beforeBoss(g, 100))!.packs[0]!.name).toBe('The Safekeeper');
  });
  it('the first win on each floor gives a rare currency, and the heart a Copy, once', () => {
    const g = deep(99);
    const total = (r: { purse: { currencies: Partial<Record<string, number>> } }) => CURRENCY_IDS.reduce((a, id) => a + (r.purse.currencies[id] ?? 0), 0);
    const first = beatBoss(g, 99).r;
    expect(total(first)).toBeGreaterThanOrEqual(1);
    expect(first.memory).toBeUndefined();
    leaveMaze(g);
    const heart = beatBoss(g, 100).r;
    expect(heart.purse.currencies.copy).toBe(1);
    expect([g.finished, g.ending, g.deepest]).toEqual([true, true, 100]);
    leaveMaze(g);
    g.ending = false;
    let copies = 0;
    for (let i = 0; i < 20; i++) { copies += beatBoss(g, 100).r.purse.currencies.copy ?? 0; leaveMaze(g); }
    expect(copies).toBeLessThan(5);
    expect(g.ending).toBe(false);
  });
  it('from item level 87 the lowest tiers stop dropping, but the best 2 stay', () => {
    expect([86, 87, 88, 89, 93, 99, 100].map((l) => firstTier(13, l))).toEqual([0, 1, 1, 2, 4, 7, 7]);
    expect([firstTier(3, 99), firstTier(2, 99), firstTier(1, 99)]).toEqual([1, 0, 0]);
    const rng = new Rng(9);
    for (let i = 0; i < 1500; i++) {
      const x = rollItem(rng, 99, 'rare');
      for (const a of x.affixes) expect(a.tier).toBeGreaterThanOrEqual(Math.min(7, Math.max(0, tiersOn(a.id, BASES[x.base]!).length - 2)));
    }
  });
});

describe('bosses past floor 70', () => {
  it('each has a pattern ending in its Big hit, and a line', () => {
    for (const b of [...Object.values(REMIXES), ...Object.values(DEEP_GUARDIANS), ...HEART]) {
      expect(b.pattern[b.pattern.length - 1]).toBe('big');
      expect(b.line.length).toBeGreaterThan(5);
      for (const m of b.hidden) expect(b.pattern).toContain(m);
    }
  });
  it('every one can be fought to the end', () => {
    const g = deep();
    for (const boss of [...REMIX_IDS, 'mapmaker', 'ahead', 'heart'] as DeepBossId[]) {
      const f = new Fight(setupFor(g, { fight: 'boss', floor: 71, foe: 0, boss, tuning: { buildTest: false, life: 0.3, damage: 0.05 } }), 2);
      for (let i = 0; i < 900 && !f.outcome; i++) f.act(suggest(f));
      expect(f.outcome, boss).toBe('won');
      expect(f.spoils).toHaveLength(1);
    }
  });
  it('Pressure grows to 30%; Glaze is 20% ward; Recruiting calls two packs, six times', () => {
    const p = against('kettles');
    const size = () => { const [b] = p.packs; b!.actions = b!.enemy.pattern!.length - 1; b!.intent = { ...b!.intent, kind: 'big' }; return p.estimate(b!); };
    const first = size();
    p.packs[0]!.bigs = 2;
    expect(size() / first).toBeCloseTo(1.2, 5);
    p.packs[0]!.bigs = 9;
    expect(size() / first).toBeCloseTo(1.3, 5);
    const g = against('glazier').packs[0]!.members[0]!;
    expect(g.ward / g.maxLife).toBeCloseTo(RULE.glaze, 5);
    const r = against('bricks');
    let calls = 0;
    let most = 0;
    for (let i = 0; i < 260 && !r.outcome; i++) {
      const called = r.packs.filter((x) => x.summoned);
      for (const x of r.packs) if (!x.summoned || called.length < 2) for (const y of x.members) y.life = 1e9;
      else for (const y of x.members) y.life = 1;
      r.act({ ...wait(r), target: called[0]?.id } as FightAction);
      calls += r.events.filter((e) => e.text === 'calls').length;
      most = Math.max(most, r.packs.filter((x) => x.summoned).length);
    }
    expect([calls, most]).toEqual([RULE.recruitLimit, RULE.recruits]);
    expect(calls).toBeGreaterThan(MOVE.summonLimit);
  });
  it('Rewind brings it back once with a quarter of its life, Packed drinks 3 flasks', () => {
    const f = against('rewound');
    const m = f.packs[0]!.members[0]!;
    m.life = 1;
    while (!f.packs[0]!.rewound) f.act(wait(f));
    expect(f.outcome).toBeNull();
    expect(m.life).toBeGreaterThan(m.maxLife * 0.2);
    m.life = 1;
    for (let i = 0; i < 30 && !f.outcome; i++) f.act(wait(f));
    expect(f.outcome).toBe('won');
    const a = against('ahead');
    const pack = a.packs[0]!;
    for (let i = 0; i < 60 && pack.flasks; i++) { pack.members[0]!.life = pack.members[0]!.maxLife * 0.3; a.act(wait(a)); }
    expect(pack.flasks).toBe(0);
  });
  it('Tangled stops flasks until you act; Stale air halves regeneration', () => {
    const f = against('net');
    let tangled = 0;
    for (let i = 0; i < 80; i++) {
      f.act(wait(f));
      for (const p of f.packs) if (p.rank === 'boss') p.members[0]!.life = 1e9;
      if (!f.tangled) continue;
      tangled++;
      expect(f.blockedReason({ kind: 'flask', slot: 0 })).toBe('Tangled');
    }
    expect(tangled).toBeGreaterThan(3);
    expect(against('room').regenPerTurn / against('winter').regenPerTurn).toBeCloseTo(0.5, 5);
  });
  it('In triplicate: the same attack twice in a row deals 20% less', () => {
    const damage = (boss: DeepBossId) => {
      const f = against(boss, { main: null, secondary: [] });
      f.stats.critInc = -1;
      const m = f.packs[0]!.members[0]!;
      let total = 0;
      for (let i = 0; i < 400; i++) { m.life = m.maxLife = 1e12; m.ward = 0; f.packs[0]!.guarding = false; m.bleeds = []; const before = m.life; f.act({ kind: 'attack' }); if (i) total += before - m.life; }
      return total;
    };
    expect(damage('secretary') / damage('judge')).toBeCloseTo(0.8, 1);
  });
  it('Redrawn: after its Big hit, it takes 15% less of what hurt it most', () => {
    const f = against('mapmaker');
    const p = f.packs[0]!;
    let most = '';
    for (let i = 0; i < 40 && !p.drawn; i++) {
      p.members[0]!.life = p.members[0]!.maxLife;
      f.act(wait(f));
      if (!p.drawn) most = Object.entries(p.hurtBy).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
    }
    expect(p.drawn).toBe(most);
  });
});

describe('the heart', () => {
  it('has three phases of a third each; no hit carries over, and nothing on it does', () => {
    const f = against('heart', {}, 100);
    const p = f.packs[0]!;
    const m = p.members[0]!;
    expect(m.maxLife / (ENEMY.life.boss(100) * 1.5)).toBeCloseTo(1, 5);
    expect(m.ward / (m.maxLife / 3)).toBeCloseTo(RULE.glaze, 5);
    expect(f.phasesMet).toBe(1);
    for (const phase of [1, 2]) {
      m.life = (m.maxLife * (3 - phase)) / 3 + 1;
      m.ward = 0;
      m.bleeds = [{ damage: 1, turns: 9 }] as typeof m.bleeds;
      for (let i = 0; i < 40 && p.phase < phase; i++) f.act({ ...wait(f), target: p.id } as FightAction);
      expect(p.phase).toBe(phase);
      expect(m.life).toBeCloseTo((m.maxLife * (3 - phase)) / 3, 3);
      expect(p.type).toBe(HEART[phase]!.type);
      if (phase === 2) expect(f.packs.filter((x) => x.summoned && x.members.some((y) => y.life > 0))).toHaveLength(0);
      expect(f.phasesMet).toBe(phase + 1);
    }
    m.life = 1;
    for (const x of f.packs) if (x !== p) x.members.length = 0;
    for (let i = 0; i < 40 && !f.outcome; i++) f.act({ ...wait(f), target: p.id } as FightAction);
    expect(f.outcome).toBe('won');
  });
  it('remembers how many phases you’ve met, even when you lose', () => {
    const g = deep(99);
    g.deepest = 99;
    const f = goTo(g, beforeBoss(g, 100))!;
    f.phasesMet = 2;
    f.outcome = 'lost';
    finishFight(g, f);
    expect([g.heartSeen, g.finished]).toEqual([2, false]);
  });
});

describe('scrolls', () => {
  it('any skill fits any place, with 5 supports in the first and 3 in the others', () => {
    expect([1, 10, 25, 40].map((l) => [supportSlots(l), supportSlots(l, 1)])).toEqual([[2, 2], [3, 3], [4, 3], [5, 3]]);
    const [a, b, c, s1, s2] = [scroll('cleave'), scroll('smite'), scroll('cleave', 5), scroll('addedFire', 4), scroll('addedFire', 9)];
    const g = holding(50, a, b, c, s1, s2);
    expect(moveScroll(g, a.id, { at: 'skill', place: 2 })).toBeNull();
    expect(moveScroll(g, b.id, { at: 'skill', place: 0 })).toBeNull();
    expect(moveProblem(g, c.id, { at: 'skill', place: 1 })).toMatch(/Another place/);
    expect(moveScroll(g, c.id, { at: 'skill', place: 2 })).toBeNull(); // a better copy takes its place
    expect(g.stash).toContain(a);
    expect(moveScroll(g, s1.id, { at: 'support', place: 0 })).toBeNull();
    expect(moveScroll(g, s2.id, { at: 'support', place: 2 })).toBeNull();
    const setup = setupFor(g);
    expect([setup.main!.levels, setup.secondary[0]!.levels]).toEqual([{ addedFire: 4 }, { addedFire: 9 }]);
    expect(setup.secondary[0]!.place).toBe(2);
    const f = new Fight({ ...setup, fight: 'boss' }, 1);
    expect(f.slots.map((s) => s.skill)).toEqual(['smite', 'cleave']);
  });
  it('supports stay when the skill changes, go quiet if they don’t fit, and swapping places trims them', () => {
    const skills = [scroll('cleave'), scroll('fireball')];
    const supports = (['addedFire', 'ruthless', 'chanceToBleed', 'lifeGainOnHit', 'bloodlust'] as const).map((id) => scroll(id));
    const g = holding(50, ...skills, ...supports);
    moveScroll(g, skills[0]!.id, { at: 'skill', place: 0 });
    for (const s of supports) expect(moveScroll(g, s.id, { at: 'support', place: 0 })).toBeNull();
    moveScroll(g, skills[1]!.id, { at: 'skill', place: 0 });
    expect(g.skills[0]!.supports).toHaveLength(5);
    expect(activeSupports(g, 0)).toEqual([]);
    moveScroll(g, skills[0]!.id, { at: 'skill', place: 1 });
    expect(moveScroll(g, skills[1]!.id, { at: 'skill', place: 1 })).toBeNull();
    expect([g.skills[0]!.skill, g.skills[1]!.skill]).toEqual(skills);
    expect(g.skills[1]!.supports).toHaveLength(3);
    expect(g.stash.filter(isScroll)).toHaveLength(2);
  });
  it('asks for a character level, and works at the highest you meet', () => {
    expect([1, 3, 5, 7, 9, 12, 15, 17, 20, 21].map(levelNeeded)).toEqual([1, 4, 11, 20, 28, 40, 52, 60, 70, 72]);
    const s = scroll('cleave', 20);
    expect([1, 11, 69, 70].map((l) => levelFor(s, l))).toEqual([1, 5, 19, 20]);
    expect(levelFor({ ...s, over: true }, 71)).toBe(20);
    expect(levelFor({ ...s, over: true }, 72)).toBe(21);
    const g = holding(5, scroll('iceCrash', 3));
    expect(moveProblem(g, g.stash[0]!.id, { at: 'spare' })).toBe('Needs level 35');
  });
  it('only scrolls in use and in the 5 spare places earn XP; dying loses only the bag', () => {
    const all = Array.from({ length: 8 }, () => scroll('smite'));
    const g = holding(20, scroll('cleave'), ...all);
    moveScroll(g, g.stash[0]!.id, { at: 'skill', place: 0 });
    for (const s of all.slice(0, 5)) expect(moveScroll(g, s.id, { at: 'spare' })).toBeNull();
    expect(moveProblem(g, all[5]!.id, { at: 'spare' })).toMatch(/full/);
    moveScroll(g, all[5]!.id, { at: 'bag' });
    const node = () => choices(g.delve!)[0]!.id;
    enterFloor(g, 1);
    let f = goTo(g, node())!;
    f.outcome = 'won';
    f.spoils.push({ rank: 'elite', level: 20 });
    finishFight(g, f);
    expect(withYou(g).every((s) => s.xp > 0)).toBe(true);
    expect([all[5]!.xp, all[6]!.xp]).toEqual([0, 0]);
    f = goTo(g, node())!;
    f.outcome = 'lost';
    finishFight(g, f);
    expect(g.bag).toEqual([]);
    expect(withYou(g)).toHaveLength(1 + SPARE_PLACES);
  });
  it('drops: 4, 12 and 25%, unlocked ones only, at half to three quarters of the expected level', () => {
    const rng = new Rng(8);
    for (const [kind, chance] of [['normal', 0.04], ['elite', 0.12], ['boss', 0.25]] as const) {
      const got = Array.from({ length: 6000 }, () => rollScroll(rng, kind, 70, 20)).flat();
      expect(got.length / 6000).toBeCloseTo(chance, 1);
      for (const s of got) { expect(tierOf(s.scroll)).toBeLessThanOrEqual(20); expect(scrollLevel(s)).toBeGreaterThanOrEqual(10); expect(scrollLevel(s)).toBeLessThanOrEqual(15); }
      if (kind === 'boss') expect(new Set(got.map((s) => s.scroll)).size).toBe(SCROLL_IDS.filter((id) => tierOf(id) <= 20).length);
    }
  });
  it('bought again and again, sold for a quarter, never salvaged; the bag has room for 20', () => {
    const g = newGame(1);
    g.gold = 1e4;
    for (let i = 0; i < 12; i++) expect(buy(g, 'cleave')).not.toBeNull();
    expect([g.skills.filter((p) => p.skill).length, g.spare.length, g.stash.length]).toEqual([1, 5, 6]);
    expect(worthOf(g.stash[0]!)).toBe(5);
    const { gold } = g;
    expect(partWith(g, 'stash', g.stash[0]!.id, 'salvage')).toMatch(/salvaged/);
    expect(partWith(g, 'stash', g.stash[0]!.id, 'sell')).toBeNull();
    expect([g.gold - gold, g.stash.length]).toEqual([5, 5]);
    g.bag = Array.from({ length: BAG_SIZE }, () => scroll('smite'));
    expect(moveProblem(g, g.spare[0]!.id, { at: 'bag' })).toBe('Your bag is full');
  });
});

describe('corruption', () => {
  it('Overreach: half become level 21, the rest lose 1 to 3 levels; every one is corrupted', () => {
    const lost = [0, 0, 0, 0];
    const base = deep(80);
    base.spare = [];
    let at = -1;
    for (let i = 0; i < 200 && at < 0; i++) {
      base.spare = [scroll('smite', 20)];
      enterFloor(base, 75);
      const layer = base.delve!.nodes.find((n) => n.event)!.layer;
      const node = base.delve!.nodes.find((n) => n.event?.kind === 'overreach');
      if (!node) continue;
      base.delve!.path = [base.delve!.nodes.find((n) => n.layer === layer - 1 && n.next.includes(node.id))!.id];
      at = node.id;
    }
    expect(goTo(base, at)).toBeNull();
    for (let i = 0; i < 300; i++) {
      const g = structuredClone(base);
      g.rolls = i * 7;
      const { id } = g.spare[0]!;
      const f = goTo(g, at, id)!;
      f.outcome = 'won';
      const r = finishFight(g, f);
      const s = g.spare[0]!;
      expect([s.corrupted, canOverreach(s), r.overreach!.worked]).toEqual([true, false, !!s.over]);
      expect(scrollLevel(s)).toBe(s.over ? 21 : 20 - r.overreach!.lost);
      lost[r.overreach!.lost]!++;
    }
    expect(lost[0]! / 300).toBeCloseTo(0.5, 0);
    for (const n of lost.slice(1)) expect(n).toBeGreaterThan(25);
    const fled = goTo(base, at, base.spare[0]!.id)!;
    fled.outcome = 'fled';
    finishFight(base, fled);
    expect(base.spare[0]!.corrupted).toBeUndefined();
  });
  it('Overreach never shows up above floor 71, or with nothing to use it on', () => {
    const g = deep(80);
    const kinds = (floor: number) => { const seen = new Set<string>(); for (let i = 0; i < 40; i++) { enterFloor(g, floor); for (const n of g.delve!.nodes) if (n.event) seen.add(n.event.kind); } return seen; };
    g.spare = [scroll('smite', 20)];
    expect(kinds(70).has('overreach')).toBe(false);
    expect(kinds(71).has('overreach')).toBe(true);
    g.skills = g.skills.map(() => ({ skill: null, supports: [] }));
    g.spare = [scroll('smite', 20, { corrupted: true }), scroll('smite', 19)];
    expect(kinds(71).has('overreach')).toBe(false);
  });
  it('a Soul Core gives a level 20 skill one more support that fits, at level 10, once', () => {
    const met = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const s = scroll('cleave', 20);
      const g = Object.assign(holding(80, s), { rolls: i * 11 });
      expect(useSoulCore(g, s.id)).toMatch(/no Soul Core/);
      g.purse.currencies.soulCore = 2;
      moveScroll(g, s.id, { at: 'skill', place: 1 });
      expect(useSoulCore(g, s.id)).toBeNull();
      expect(slotFor(g, 1)).toMatchObject({ supports: [s.core], levels: { [s.core!]: SOUL_CORE.level } });
      expect([useSoulCore(g, s.id), canOverreach(s)]).toEqual(['It’s corrupted already', false]);
      // Slotting the same support uses your own copy, never both.
      const mine = scroll(s.core!, 20);
      g.stash.push(mine);
      expect(supportFitsPlace(g, 1, s.core!)).toBe(true);
      moveScroll(g, mine.id, { at: 'support', place: 1 });
      expect(slotFor(g, 1)).toMatchObject({ supports: [s.core], levels: { [s.core!]: 20 } });
      met.add(s.core!);
    }
    expect(met.size).toBeGreaterThan(5);
    const g = holding(80, scroll('smite', 19), scroll('addedFire', 20));
    g.purse.currencies.soulCore = 1;
    expect(g.stash.map((x) => useSoulCore(g, x.id))).toEqual(['Needs level 20', 'Only works on skills']);
  });
  it('Soul Cores are 15% of rare currencies from floor 71, and none before', () => {
    const rng = new Rng(3);
    const share = (floor: number) => Array.from({ length: 5000 }, () => rollCurrency(rng, floor)).filter((id) => id === 'soulCore').length / 5000;
    expect(share(70)).toBe(0);
    expect(share(71)).toBeCloseTo(0.15, 1);
  });
});

describe('new affixes', () => {
  const wearing = (slot: 'amulet' | 'offhand' | 'body' | 'weapon', base: string, id: AffixId, values: number[], g = deep()) => {
    const x: Item = { id: 'new', base, level: 90, rarity: 'rare', name: 'Test', innate: 0, affixes: [{ id, tier: 0, values } as AffixRoll] };
    return statsFor(g, { ...g.worn, [slot]: x });
  };
  it('are on the right items, at poedb’s item levels', () => {
    expect(tiersOn('maxAll', BASES.shield0 ?? Object.values(BASES).find((b) => b.kind === 'shield')!).map((t) => t.at)).toEqual([75, 81]);
    for (const id of ['skillsAll', 'skillsPhysical', 'skillsPrimal', 'skillsDevotion'] as const) expect([affix(id).on, affix(id).tiers[0]!.at, affix(id).family]).toEqual([['amulet'], 75, 'skillLevels']);
    expect(AFFIXES.spellsPrimal.tiers.map((t) => [t.at, t.ranges[0]![0]])).toEqual([[77, 4]]);
  });
  it('skill levels raise skills past 20, but not supports; maximum resistance stops at 90%', () => {
    const amulet = Object.values(BASES).find((b) => b.kind === 'amulet')!.id;
    const g = deep();
    g.level = 100;
    const level = (id?: AffixId) => {
      const x = { id: 'new', base: amulet, level: 90, rarity: 'rare', name: 'Test', innate: 0, affixes: id ? [{ id, tier: 0, values: [1] }] : [] } as Item;
      const f = new Fight(setupFor(g, { worn: { ...g.worn, amulet: x }, fight: 'boss', main: { skill: 'cleave', supports: ['addedFire'], levels: { addedFire: 20 } }, levels: { cleave: 20 } }), 1);
      f.stats.strength = 1e4;
      return f.level('cleave');
    };
    expect([level(), level('skillsAll'), level('skillsPhysical')].map((x, _, all) => x - all[0]!)).toEqual([0, 1, 1]);
    const shield = Object.values(BASES).find((b) => b.kind === 'shield')!.id;
    expect(wearing('offhand', shield, 'maxAll', [2]).resistCap.umbra).toBeCloseTo(0.77, 5);
    expect(wearing('offhand', shield, 'maxPrimal', [40]).resistCap).toMatchObject({ primal: 0.9, umbra: 0.75 });
  });
  it('physical damage reduction adds to armour, up to 90% together', () => {
    const f = against('judge');
    f.stats.armour = 0;
    f.stats.physicalLess = 0;
    const none = f.estimate(f.packs[0]!);
    f.stats.physicalLess = 0.08;
    expect(f.estimate(f.packs[0]!) / none).toBeCloseTo(0.92, 2);
    f.stats.physicalLess = 5;
    expect(f.estimate(f.packs[0]!) / none).toBeCloseTo(0.1, 2);
  });
});

describe('characters', () => {
  it('share the stash, Gold and regions, and keep the rest to themselves', () => {
    const g = deep(30);
    g.gold = 500;
    const [first, stash] = [structuredClone(everyone(g)[0]!), [...g.stash]];
    expect(createCharacter(g, '  Bo  ', 'dao')).toBeNull();
    expect([g.name, g.level, g.deepest, g.gold, g.stash.length, g.bag.length, g.memories.length]).toEqual(['Bo', 1, 0, 500, stash.length, 0, 0]);
    expect(stockFor(g).every((x) => x.level <= 1)).toBe(true);
    expect(createCharacter(g, 'bo', 'axe')).toMatch(/has that name/);
    expect(createCharacter(g, 'x'.repeat(21), 'axe')).toMatch(/At most 20/);
    g.level = 9;
    expect(switchTo(g, first.id)).toBeNull();
    expect(everyone(g).find((c) => c.id === first.id)).toEqual(first);
    expect(g.others.map((c) => [c.name, c.level])).toEqual([['Bo', 9]]);
    enterFloor(g, 1);
    expect(switchTo(g, 2)).toBe('Only at the entrance');
    leaveMaze(g);
    expect(renameCharacter(g, 2, 'Mo')).toBeNull();
    expect(everyone(g).map((c) => c.name)).toEqual(['Someone', 'Mo']);
  });
  it('a new one tops Gold up to 80 and no further', () => {
    const g = newGame(1);
    g.gold = 30;
    createCharacter(g, 'A', 'axe');
    expect(g.gold).toBe(80);
    createCharacter(g, 'B', 'axe');
    expect(g.gold).toBe(80);
  });
  it('deleting asks for the name, and leaves everything they had in the stash', () => {
    const g = newGame(1);
    expect(deleteCharacter(g, 1, 'Someone')).toMatch(/last one/);
    createCharacter(g, 'Bo', 'dao');
    buy(g, 'cleave');
    g.bag.push(scroll('smite'));
    expect(deleteCharacter(g, g.id, 'Bob')).toMatch(/Type their name/);
    expect(deleteCharacter(g, g.id, 'Bo')).toBeNull();
    expect([g.name, g.others.length]).toEqual(['Someone', 0]);
    expect(g.stash).toHaveLength(1 + 2 + 1 + 1); // weapon, flasks, bag, scroll in use
    expect(new Set(g.stash.map((x) => x.id)).size).toBe(5);
  });
});

describe('save codes', () => {
  it('hold the whole save, and refuse anything damaged, cut off or newer', async () => {
    const g = deep();
    createCharacter(g, 'Bo', 'dao');
    const code = await exportCode(g);
    expect(code.length).toBeLessThan(40000);
    expect(await readCode(`\n${code.slice(0, 50)}\n ${code.slice(50)} `)).toEqual({ g });
    for (const bad of [code.slice(0, -5), code.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')), code.slice(0, 20)]) expect(await readCode(bad)).toMatchObject({ problem: expect.stringMatching(/cut off or damaged/) });
    expect(await readCode(code.replace(/^MAZE\d+/, 'MAZE99'))).toMatchObject({ problem: expect.stringMatching(/newer/) });
    expect(await readCode('hello')).toMatchObject({ problem: 'This isn’t a save code.' });
  });
  it('a save with a scroll or an item that doesn’t exist is refused', () => {
    const g = deep();
    expect(parseSave(JSON.stringify(g))).toEqual(g);
    g.stash.push(scroll('nonsense' as SkillId));
    expect(parseSave(JSON.stringify(g))).toBeNull();
    const x = g.stash.find((y): y is Loot => !isScroll(y));
    expect(findScroll(g, x?.id ?? '')).toBeNull();
  });
});

describe('putting scrolls in places from the inventory', () => {
  const make = () => {
    const g = newGame(5);
    g.level = 40;
    const rng = new Rng(9);
    const add = (id: Parameters<typeof newScroll>[1]) => { const s = newScroll(rng, id); g.stash.push(s); return s; };
    return { g, add };
  };
  it('finds the first empty place a scroll fits, else a spare one', () => {
    const { g, add } = make();
    const [cleave, smite, bleed, totem] = [add('cleave'), add('smite'), add('chanceToBleed'), add('multipleTotems')];
    expect(firstSpot(g, cleave)).toEqual({ at: 'skill', place: 0 });
    moveScroll(g, cleave.id, { at: 'skill', place: 0 });
    expect(firstSpot(g, smite)).toEqual({ at: 'skill', place: 1 });
    expect(firstSpot(g, bleed)).toEqual({ at: 'support', place: 0 });
    expect(firstSpot(g, totem)).toEqual({ at: 'spare' });
    moveScroll(g, bleed.id, { at: 'support', place: 0 });
    moveScroll(g, smite.id, { at: 'skill', place: 1 });
    // A second copy goes to the other skill, not over the first.
    expect(firstSpot(g, add('chanceToBleed'))).toEqual({ at: 'support', place: 1 });
  });
  it('replaces the support you picked, even with every slot full', () => {
    const { g, add } = make();
    moveScroll(g, add('cleave').id, { at: 'skill', place: 1 });
    const [a, b, c, d] = [add('chanceToBleed'), add('addedFire'), add('ruthless'), add('bloodlust')];
    for (const s of [a, b, c]) expect(moveScroll(g, s.id, { at: 'support', place: 1 })).toBeNull();
    expect(moveProblem(g, d.id, { at: 'support', place: 1 })).toBe('No free support slot');
    expect(moveScroll(g, d.id, { at: 'support', place: 1, instead: b.id })).toBeNull();
    expect(g.skills[1]!.supports).toEqual([a, d, c]);
    expect(g.stash).toContain(b);
  });
  it('puts a replaced support away when the new one came from another skill', () => {
    const { g, add } = make();
    moveScroll(g, add('cleave').id, { at: 'skill', place: 0 });
    moveScroll(g, add('smite').id, { at: 'skill', place: 1 });
    const [a, b] = [add('chanceToBleed'), add('addedFire')];
    moveScroll(g, a.id, { at: 'support', place: 0 });
    moveScroll(g, b.id, { at: 'support', place: 1 });
    expect(moveScroll(g, a.id, { at: 'support', place: 1, instead: b.id })).toBeNull();
    expect(g.skills.map((p) => p.supports)).toEqual([[], [a], []]);
    expect(g.spare).toEqual([b]);
  });
});
