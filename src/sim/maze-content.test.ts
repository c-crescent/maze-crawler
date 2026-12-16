// 0.5: shrines, curses, blessings and boons, fork hints, events, elite modifiers, the full unique pools, save v4.
import { describe, expect, it } from 'vitest';
import { Battle, makeUnit, zeroStats, type Stats, type Unit } from './battle';
import { Rng } from './rng';
import { Game, newGame, SAVE_VERSION } from './game';
import { deserialize, serialize } from './save';
import { buildHeroUnit, heroBaseStats, maxHpOf, newHero } from './hero';
import { AFFIXES, bases, makeItem, makeUnique, rollAffix, rollItem, rollUnique } from './items';
import { generateRegion, roomKey, type NodeType, type Step } from './maze';
import { battle, node, run } from './testkit';
import { applyToEnemy, applyToHero, blessingText, CURSE_IDS, effectChips, noEffects, recoveryMult, type Effects } from '../content/effects';
import { drawEvent, EVENTS, eventDef, partsText, type Part } from '../content/events';
import { addEliteMods, ELITE_MOD_IDS, ELITE_MODS, eliteModCount, type EliteModId } from '../content/eliteMods';
import { UNIQUES } from '../content/uniques';
import { THEME_IDS, THEMES } from '../content/regions';
import { fenWitch, leechSwarm, thornArcher } from '../content/mire';
import { graveArcher, lichAcolyte } from '../content/crypt';
import { shadowPanther, thornspeaker } from '../content/wildwood';
import { scrapGolem } from '../content/foundry';
import { flicker } from '../content/abyss';

type Priv = {
  enterNode(n: NodeType): void; startFight(): void; endFight(r: 'won' | 'lost'): void; advanceCursor(): void;
  applyParts(p: Part[]): void; reveal(n: number): void; addLoot(i: unknown): void; gainGold(n: number): number; foresee(): void;
};
const priv = (g: Game) => g as unknown as Priv;

const fork = (a: NodeType[], b: NodeType[]): Step => ({ t: 'fork', paths: [a, b] });
const STEPS: Step[] = [node('fight'), fork(['fight', 'rest'], ['shrine', 'fight']), node('event'), fork(['elite', 'fight'], ['fight', 'fight']), node('fight'), fork(['rest'], ['merchant']), node('boss')];

/** A normal run (not the scripted one) in a known region, standing at a step. */
function game(o: { party?: string[]; steps?: Step[]; at?: number; depth?: number; seed?: number } = {}): Game {
  const g = new Game(newGame(o.seed ?? 5));
  g.s.falls = 1;
  for (const id of o.party ?? []) if (!g.s.heroes[id]) g.s.heroes[id] = newHero(id);
  if (o.party) { g.s.unlocked = [...o.party]; g.s.party = [...o.party]; }
  g.startRun();
  const r = g.s.run!;
  r.depth = o.depth ?? 0;
  r.region = { theme: 'mire', depth: r.depth, steps: JSON.parse(JSON.stringify(o.steps ?? STEPS)), shrineGods: { [roomKey(1, 1, 0)]: 'umbra' } };
  r.stepIdx = o.at ?? 0;
  r.revealed = []; r.foreseen = []; r.scoutCarry = 0; r.effects = noEffects(); r.eventsSeen = [];
  g.s.stop = null;
  return g;
}
/** Put a game at an event card. */
function atEvent(id: string, o: Parameters<typeof game>[0] = {}, god?: 'primal' | 'umbra'): Game {
  const g = game({ at: 2, ...o });
  const r = g.s.run!;
  r.event = { id, god };
  r.node = 'event';
  r.phase = 'stop';
  g.s.stop = { kind: 'event' };
  return g;
}
const choice = (g: Game, label: string) => g.eventChoices().find((c) => c.label === label);
const take = (g: Game, label: string) => g.chooseEvent(choice(g, label)!.i);
const win = (g: Game) => priv(g).endFight('won');

function unit(side: 0 | 1, base: Partial<Stats> = {}, over: Partial<Unit> = {}): Unit {
  const u = makeUnit({
    name: `u${side}`, side, row: 'front', kind: side ? 'enemy' : 'hero', base: { ...zeroStats(), maxHp: 10000, ...base },
    weapon: { dmg: 100, offDmg: 0, interval: 1e9, ranged: false, magic: false }, ...over,
  });
  u.hp = u.base.maxHp;
  u.atkTimer = 1e9;
  return u;
}
const start = (b: Battle) => { b.start(); for (const u of b.units) u.atkTimer = 1e9; return b; };
/** A stand-in wearer with one unique's hooks and mods. */
function wearer(id: string, over: Partial<Unit> = {}, base: Partial<Stats> = {}): Unit {
  const d = UNIQUES[id];
  const u = unit(0, base, over);
  for (const m of d.mods ?? []) u.base[m.stat] += m.flat ?? 0;
  if (d.hooks) u.hooks.push(d.hooks);
  return u;
}
const elite = (id: EliteModId, over: Partial<Unit> = {}, base: Partial<Stats> = {}) => { const u = unit(1, base, over); ELITE_MODS[id].apply(u); u.eliteMods = [id]; return u; };
const basic = { pct: 1, tag: 'basic', noCrit: true, canEvade: false };

// =====================================================================
describe('shrines', () => {
  it('every Shrine room gets its own god', () => {
    let two = 0;
    for (let s = 1; s < 400; s++) {
      const r = generateRegion(Rng.seed(s), 0, false);
      let n = 0;
      r.steps.forEach((st, i) => {
        if (st.t === 'node') { if (st.node === 'shrine') { n++; expect(r.shrineGods[roomKey(i)]).toBeDefined(); } } else st.paths.forEach((p, j) => p.forEach((x, k) => { if (x === 'shrine') { n++; expect(r.shrineGods[roomKey(i, j, k)]).toBeDefined(); } }));
      });
      expect(Object.keys(r.shrineGods)).toHaveLength(n);
      if (n > 1) two++;
    }
    expect(two).toBeGreaterThan(0);
  });

  it('the last fork has Rest and Merchant on either side', () => {
    const left = new Set<string>();
    for (let s = 1; s < 40; s++) { const st = generateRegion(Rng.seed(s), 0, false).steps.at(-2)!; if (st.t === 'fork') left.add(st.paths[0][0]); }
    expect([...left].sort()).toEqual(['merchant', 'rest']);
  });

  it('with a follower: a full blessing, one curse lifted, the next fork revealed, no stop', () => {
    const g = game({ party: ['ravager', 'zealot'], steps: [node('shrine'), ...STEPS.slice(1)] });
    g.s.run!.region.shrineGods['0'] = 'primal';
    g.s.run!.effects.curses = ['frail', 'weary'];
    priv(g).enterNode('shrine');
    expect(g.s.stop).toBeNull();
    expect(g.s.run!.effects.blessings).toEqual({ primal: 1 });
    expect(g.s.run!.effects.curses).toEqual(['weary']); // the oldest goes first (B7 a)
    expect(g.s.run!.revealed).toEqual([1]);
    expect(g.visibleAhead().at(-1)!.revealed).toEqual([{ node: 'fight', god: undefined }, { node: 'shrine', god: 'umbra' }]);
  });

  it('without one: a stop; the offering costs 20 × tier for half strength; walking on does nothing', () => {
    for (const pay of [true, false]) {
      const g = game({ party: ['ravager'], steps: [node('shrine'), ...STEPS.slice(1)], depth: 10 });
      g.s.run!.region.shrineGods['0'] = 'machina';
      g.s.run!.effects.curses = ['frail'];
      priv(g).enterNode('shrine');
      expect(g.s.stop).toEqual({ kind: 'shrine', god: 'machina' });
      g.s.gold = 39;
      expect(g.answerShrine(true)).toBe('Needs 40 Gold');
      expect(g.s.stop).not.toBeNull();
      g.s.gold = 50;
      expect(g.answerShrine(pay)).toBeNull();
      expect(g.s.gold).toBe(pay ? 10 : 50);
      expect(g.s.run!.effects.blessings).toEqual(pay ? { machina: 0.5 } : {});
      expect(g.s.run!.effects.curses).toEqual(pay ? [] : ['frail']);
      expect(g.s.run!.revealed).toEqual(pay ? [1] : []);
      expect(g.s.run!.stepIdx).toBe(1);
    }
  });

  it('with Event stops off, the offering is paid if the Gold is there', () => {
    for (const gold of [20, 19]) {
      const g = game({ party: ['ravager'], steps: [node('shrine'), ...STEPS.slice(1)] });
      g.s.run!.region.shrineGods['0'] = 'machina';
      g.s.stops.event = false;
      g.s.gold = gold;
      priv(g).enterNode('shrine');
      expect(g.s.stop).toBeNull();
      expect(g.s.gold).toBe(gold === 20 ? 0 : 19);
    }
  });

  it('the stronger blessing of a god is kept; different gods stack', () => {
    const g = game({ party: ['ravager'] });
    const bless = (god: 'primal' | 'umbra') => priv(g).applyParts([{ k: 'bless', god }]);
    g.s.run!.effects.blessings.primal = 0.5;
    bless('primal');
    expect(g.s.run!.effects.blessings.primal).toBe(1);
    (g as any).bless('primal', 0.5);
    expect(g.s.run!.effects.blessings.primal).toBe(1);
    bless('umbra');
    expect(Object.keys(g.s.run!.effects.blessings)).toHaveLength(2);
  });
});

// =====================================================================
describe('blessings and curses in a fight', () => {
  const eff = (o: Partial<Effects>): Effects => ({ ...noEffects(), ...o });
  const hero = (e: Effects, base: Partial<Stats> = { maxHp: 1000, armor: 100, mr: 40, crit: 0.1 }) => { const b = battle(); const u = unit(0, base); applyToHero(u, e); b.add(u); b.add(unit(1)); start(b); return { b, u }; };

  it('full blessings, and half from an offering', () => {
    const full = hero(eff({ blessings: { primal: 1, machina: 1, devotion: 1, umbra: 1 } }));
    expect(full.b.maxHp(full.u)).toBeCloseTo(1100);
    expect(full.b.stat(full.u, 'armor')).toBeCloseTo(115);
    expect(full.b.stat(full.u, 'mr')).toBeCloseTo(46);
    expect(full.b.stat(full.u, 'crit')).toBeCloseTo(0.2);
    expect(full.u.ward).toBeCloseTo(110);
    const half = hero(eff({ blessings: { primal: 0.5, machina: 0.5, devotion: 0.5, umbra: 0.5 } }));
    expect(half.b.maxHp(half.u)).toBeCloseTo(1050);
    expect(half.b.stat(half.u, 'armor')).toBeCloseTo(107.5);
    expect(half.b.stat(half.u, 'crit')).toBeCloseTo(0.15);
    expect(half.u.ward).toBeCloseTo(52.5);
    expect(blessingText('machina', 0.5)).toContain('7.5%');
  });

  it('the Devotion ward goes on top of max ward', () => {
    const { u } = hero(eff({ blessings: { devotion: 1 } }), { maxHp: 1000, wardMax: 50 });
    expect(u.ward).toBeCloseTo(150);
  });

  it('Primal doubles regen in fights (half: +50%)', () => {
    const gain = (s: number) => { const { b, u } = hero(eff({ blessings: s ? { primal: s } : {} }), { maxHp: 1000, regen: 0.1 }); u.hp = 100; const at = u.hp; b.step(0.1); return (u.hp - at) / b.maxHp(u); };
    expect(gain(1) / gain(0)).toBeCloseTo(2);
    expect(gain(0.5) / gain(0)).toBeCloseTo(1.5);
  });

  it('Frail, Exposed and Unlucky (never below 0)', () => {
    const { b, u } = hero(eff({ curses: ['frail', 'exposed', 'unlucky'] }), { maxHp: 1000, armor: 100, crit: 0.03 });
    expect(b.maxHp(u)).toBeCloseTo(900);
    expect(b.stat(u, 'armor')).toBeCloseTo(85);
    expect(b.stat(u, 'crit')).toBe(0);
  });

  it('B8 a: Sluggish adds to slows and cannot be cleansed', () => {
    const { b, u } = hero(eff({ curses: ['sluggish'] }));
    expect(b.cdRate(u)).toBeCloseTo(1 / 1.1);
    b.slow(u, 0.2, 5);
    expect(b.cdRate(u)).toBeCloseTo(1 / 1.3);
    b.cleanse(u);
    expect(b.cdRate(u)).toBeCloseTo(1 / 1.1);
  });

  it('Haunted wards the enemies; Boss weakened takes 15% off a boss but not a Warden', () => {
    const e = eff({ curses: ['haunted'], bossWeak: true });
    const b = battle();
    b.add(unit(0));
    const boss = unit(1, {}, { boss: true }), warden = unit(1, {}, { boss: true, flags: new Set(['warden']) });
    for (const u of [boss, warden]) { applyToEnemy(u, e); b.add(u); }
    start(b);
    expect(boss.ward).toBeCloseTo(1000);
    expect(boss.hp).toBeCloseTo(8500);
    expect(warden.hp).toBe(10000);
  });

  it('Weary halves and Vigor doubles the heal after a fight; together they cancel', () => {
    expect(recoveryMult(eff({ curses: ['weary'] }))).toBe(0.5);
    expect(recoveryMult(eff({ boons: ['vigor'] }))).toBe(2);
    expect(recoveryMult(eff({ curses: ['weary'], boons: ['vigor'] }))).toBe(1);
    const healed = (o: Partial<Effects>) => {
      const g = game({ party: ['ravager'] });
      Object.assign(g.s.run!.effects, o);
      g.s.run!.node = 'fight';
      priv(g).startFight();
      const u = g.battle!.units[0];
      u.hp = g.battle!.maxHp(u) * 0.1;
      win(g);
      return g.s.heroes.ravager.hp - maxHpOf(g.s.heroes.ravager) * 0.1;
    };
    // HP is in whole numbers, so allow 1 HP of rounding.
    expect(Math.abs(healed({ boons: ['vigor'] }) - 2 * healed({}))).toBeLessThanOrEqual(1);
    expect(Math.abs(healed({ curses: ['weary'] }) - healed({}) / 2)).toBeLessThanOrEqual(1);
  });

  it('Fortune adds to the Quartermaster; Bounty gives +25% XP', () => {
    const g = game({ party: ['ravager'] });
    g.s.buildings.quartermaster = 2;
    expect(priv(g).gainGold(100)).toBe(120);
    g.s.run!.effects.boons = ['fortune'];
    expect(priv(g).gainGold(100)).toBe(145);
    const xp = (boons: Effects['boons']) => { const h = game({ party: ['ravager'] }); h.s.level = 30; h.s.run!.effects.boons = boons; h.s.run!.node = 'fight'; priv(h).startFight(); win(h); return h.s.xp; };
    expect(xp(['bounty'])).toBe(Math.round(xp([]) * 1.25));
  });

  it('they reach the real party, and end with the region and with the run', () => {
    const g = game({ party: ['ravager'] });
    g.s.run!.effects = eff({ blessings: { primal: 1 }, curses: ['weary'], boons: ['vigor'], bossWeak: true });
    g.s.run!.node = 'fight';
    priv(g).startFight();
    expect(g.battle!.units[0].base.maxHp).toBeCloseTo(heroBaseStats(g.s.heroes.ravager).maxHp * 1.1);
    win(g);
    g.s.run!.stepIdx = g.s.run!.region.steps.length - 1;
    priv(g).advanceCursor();
    expect(g.s.run!.effects).toEqual(noEffects());
    g.returnToCamp();
    expect(g.s.run).toBeNull();
  });

  it('the same curse twice only counts once; every effect has a chip', () => {
    const g = game({ party: ['ravager'] });
    priv(g).applyParts([{ k: 'curse', id: 'frail' }, { k: 'curse', id: 'frail' }]);
    expect(g.s.run!.effects.curses).toEqual(['frail']);
    const all = eff({ blessings: { primal: 1, machina: 0.5, devotion: 1, umbra: 1 }, boons: ['fortune', 'bounty', 'keenEye', 'vigor'], curses: [...CURSE_IDS], bossWeak: true });
    expect(effectChips(all)).toHaveLength(15);
  });
});

// =====================================================================
describe('fork hints', () => {
  it('forks are blind until something reveals them', () => {
    const g = game({ at: 1 });
    expect(g.forkRooms()).toBeUndefined();
    expect(g.visibleAhead()[0]).toEqual({ fork: 2, revealed: undefined });
  });

  it('Scout ahead shows the next 2 forks; what is left over carries into the next region (B10 a)', () => {
    const g = game({ at: 2 });
    priv(g).applyParts([{ k: 'scout' }]);
    expect(g.s.run!.revealed).toEqual([3, 5]);
    const h = game({ at: 4 });
    priv(h).applyParts([{ k: 'scout' }]);
    expect(h.s.run!.revealed).toEqual([5]);
    expect(h.s.run!.scoutCarry).toBe(1);
    h.s.run!.stepIdx = 6;
    priv(h).advanceCursor();
    expect(h.s.run!.revealed).toEqual([1]);
    expect(h.s.run!.scoutCarry).toBe(0);
  });

  it('on a path, the fork being walked does not count as ahead', () => {
    const g = game({ at: 1 });
    g.s.stop = { kind: 'fork', options: ['fight', 'shrine'] };
    g.s.run!.path = ['fight', 'rest'];
    priv(g).reveal(1);
    expect(g.s.run!.revealed).toEqual([3]);
  });

  it('Keen Eye shows every fork of the region', () => {
    const g = game();
    g.s.run!.effects.boons = ['keenEye'];
    for (const f of [1, 3, 5]) expect(g.forkRooms(f)).toHaveLength(2);
  });

  it('Foresight adds up over the party, rolls once per fork, and only trinkets have it', () => {
    const g = game({ party: ['ravager', 'pistoleer'] });
    const charm = () => makeItem('ring', 5, 'rare', [{ k: 'foresight', roll: 0.9 }]);
    g.s.heroes.ravager.gear.t1 = charm();
    expect(g.foresight()).toBeCloseTo(0.25); // a fixed size, whatever the roll and tier
    g.s.heroes.ravager.gear.t2 = charm(); g.s.heroes.pistoleer.gear.t1 = charm(); g.s.heroes.pistoleer.gear.t2 = charm();
    expect(g.foresight()).toBe(1);
    priv(g).foresee();
    expect(g.s.run!.revealed).toEqual([1]);

    let hits = 0;
    for (let s = 1; s <= 400; s++) {
      const x = game({ party: ['ravager'], seed: s });
      x.s.heroes.ravager.gear.t1 = charm();
      for (let i = 0; i < 5; i++) priv(x).foresee();
      hits += x.s.run!.revealed.length;
    }
    expect(hits / 400).toBeGreaterThan(0.18);
    expect(hits / 400).toBeLessThan(0.32);

    const rng = Rng.seed(1);
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      expect(rollAffix(rng, { slot: 'main', attr: 'str' }, 'suffix').k).not.toBe('foresight');
      seen.add(rollAffix(rng, { slot: 'trinket', attr: 'str' }, 'suffix', [], true).k);
      const it = rollItem(rng, 1, 3);
      if (it.slot !== 'trinket') expect(it.affixes.some((a) => a.k === 'foresight')).toBe(false);
    }
    expect(seen.has('foresight')).toBe(true);
  });
});

// =====================================================================
describe('events', () => {
  it('20 events: 8 general and 2 per theme, each with 2 open choices and 1 locked', () => {
    expect(EVENTS).toHaveLength(20);
    expect(EVENTS.filter((e) => !e.theme)).toHaveLength(8);
    for (const t of THEME_IDS) expect(EVENTS.filter((e) => e.theme === t)).toHaveLength(2);
    for (const e of EVENTS) expect(e.choices.map((c) => !!c.needs)).toEqual([false, false, true]);
    const locks = EVENTS.map((e) => e.choices[2].needs!);
    for (const god of ['primal', 'machina', 'devotion', 'umbra'] as const) expect(locks.filter((n) => 'god' in n && n.god === god)).toHaveLength(3);
    for (const [cls, n] of [['str', 2], ['agi', 3], ['int', 2]] as const) expect(locks.filter((x) => 'cls' in x && x.cls === cls)).toHaveLength(n);
  });

  it('every event can always be left without Gold', () => {
    for (const e of EVENTS) {
      const g = atEvent(e.id, { party: ['ravager'] }, 'umbra');
      g.s.gold = 0;
      expect(g.eventChoices().some((c) => !c.error)).toBe(true);
    }
  });

  it('3 in 4 come from the own pool, and none repeats until all have been seen', () => {
    const rng = Rng.seed(3);
    let own = 0;
    for (let i = 0; i < 4000; i++) { const e = drawEvent(rng, 'crypt', false, []); if (!e.theme || e.theme === 'crypt') own++; }
    expect(own / 4000).toBeGreaterThan(0.72);
    expect(own / 4000).toBeLessThan(0.78);
    const seen: string[] = [];
    const first = Array.from({ length: 20 }, () => drawEvent(rng, 'mire', false, seen).id);
    expect(new Set(first).size).toBe(20);
    const next = drawEvent(rng, 'mire', false, seen).id;
    expect(next).not.toBe(first[19]);
  });

  it('B6 a: events that weaken the boss stay out of Warden regions', () => {
    const rng = Rng.seed(3);
    const seen: string[] = [];
    for (let i = 0; i < 200; i++) expect(['furnace-valve', 'trial']).not.toContain(drawEvent(rng, 'foundry', true, seen).id);
  });

  it('a locked choice is hidden unless the party can take it, and shows what unlocked it', () => {
    const no = atEvent('abandoned-camp', { party: ['pistoleer'] });
    expect(no.eventChoices()).toHaveLength(2);
    const yes = atEvent('abandoned-camp', { party: ['pistoleer', 'ravager'] });
    expect(choice(yes, 'Follow the tracks')?.lock).toBe('Primal');
    expect(choice(atEvent('sealed-vault', { party: ['ravager'] }), 'Break it down')?.lock).toBe('Str');
    expect(choice(atEvent('wounded-pilgrim', { party: ['ravager'] }, 'primal'), 'Pray together')?.lock).toBe('Primal');
    expect(choice(atEvent('wounded-pilgrim', { party: ['ravager'] }, 'umbra'), 'Pray together')).toBeUndefined();
  });

  it('B5 a: a choice the party cannot pay for shows, with the reason, and cannot be taken', () => {
    const g = atEvent('toll-keeper', { party: ['ravager'] });
    g.s.gold = 14;
    expect(choice(g, 'Pay')?.error).toBe('Needs 15 Gold');
    expect(take(g, 'Pay')).toBe('Needs 15 Gold');
    expect(g.s.stop?.kind).toBe('event');
    g.s.gold = 15;
    expect(take(g, 'Pay')).toBeNull();
    expect(g.s.gold).toBe(0);
    expect(g.s.run!.revealed).toEqual([3, 5]);
    expect(g.s.run!.event).toBeUndefined();
    expect(g.s.run!.stepIdx).toBe(3);
  });

  it('a fight inside an event pays its follow-up only after the win, also after a reload', () => {
    const g0 = atEvent('witchs-hut', { party: ['ravager', 'zealot'] });
    take(g0, 'Raid the hut');
    expect(g0.battle).not.toBeNull();
    expect(g0.s.pack).toHaveLength(0);
    const g = new Game(deserialize(serialize(g0.s)));
    expect(g.battle).toBeNull();
    g.advance(0.1);
    expect(g.battle).not.toBeNull();
    win(g);
    expect(g.s.pack.length).toBe(2); // the fight's drop and the good item
    expect(g.s.pack.some((i) => ['rare', 'epic', 'unique'].includes(i.rarity))).toBe(true);
    expect(g.s.run!.event).toBeUndefined();
    expect(g.s.run!.stepIdx).toBe(3);
  });

  it('losing an event fight is a normal fall and pays nothing', () => {
    const g = atEvent('witchs-hut', { party: ['ravager'] });
    take(g, 'Raid the hut');
    priv(g).endFight('lost');
    expect(g.s.stop?.kind).toBe('fallen');
    expect(g.s.pack).toHaveLength(0);
  });

  it('an Elite fight, then the boss is weakened', () => {
    const g = atEvent('trial', { party: ['ravager'] });
    take(g, 'Stand trial');
    expect(g.battle!.units.some((u) => u.flags.has('elite'))).toBe(true);
    expect(g.s.run!.effects.bossWeak).toBe(false);
    const gold = g.s.gold;
    win(g);
    expect(g.s.run!.effects.bossWeak).toBe(true);
    expect(g.s.gold).toBe(gold + 15); // Elite Gold
  });

  it('an HP cost hits everyone and cannot kill', () => {
    const g = atEvent('bleeding-altar', { party: ['ravager', 'pistoleer'] });
    const max = maxHpOf(g.s.heroes.pistoleer);
    g.s.heroes.ravager.hp = 3;
    g.s.heroes.pistoleer.hp = max;
    take(g, 'Offer blood');
    expect(g.s.heroes.ravager.hp).toBe(1);
    expect(g.s.heroes.pistoleer.hp).toBe(max - Math.round(max * 0.2));
    expect(Object.values(g.s.run!.effects.blessings)).toEqual([1]);
  });

  it('random blessings and curses prefer new ones', () => {
    const g = game({ party: ['ravager'] });
    for (let i = 0; i < 4; i++) priv(g).applyParts([{ k: 'bless', god: 'random' }]);
    expect(Object.keys(g.s.run!.effects.blessings)).toHaveLength(4);
    for (let i = 0; i < 6; i++) priv(g).applyParts([{ k: 'curse', id: 'random' }]);
    expect(g.s.run!.effects.curses).toHaveLength(6);
  });

  it('the gamble wins about half the time', () => {
    let won = 0;
    for (let s = 1; s <= 300; s++) { const g = atEvent('gambler', { party: ['ravager'], seed: s }); g.s.gold = 15; take(g, 'Bet'); if (g.s.gold === 40) won++; else expect(g.s.gold).toBe(0); }
    expect(won / 300).toBeGreaterThan(0.4);
    expect(won / 300).toBeLessThan(0.6);
  });

  it('with Event stops off, it picks by itself and the run goes on', () => {
    for (let s = 1; s <= 60; s++) {
      const g = game({ party: ['ravager', 'zealot'], at: 2, seed: s });
      g.s.stops.event = false;
      g.s.run!.node = 'event';
      priv(g).enterNode('event');
      expect(g.s.stop?.kind).not.toBe('event');
      if (g.battle) win(g);
      expect(g.s.run!.event).toBeUndefined();
      expect(g.s.run!.stepIdx).toBe(3);
    }
  });

  it('every choice of every event resolves and says what it does', () => {
    for (const e of EVENTS) for (let i = 0; i < 3; i++) {
      const g = atEvent(e.id, { party: ['ravager', 'pistoleer', 'zealot', 'obsidian'] }, 'umbra');
      g.s.gold = 100;
      expect(g.eventChoices()[i].text.length).toBeGreaterThan(3);
      expect(g.chooseEvent(i)).toBeNull();
      if (g.battle) win(g);
      expect(g.s.run!.event).toBeUndefined();
      expect(g.s.run!.stepIdx).toBe(3);
    }
    expect(partsText(eventDef('toll-keeper')!.choices[0].parts, 2, (n) => n)).toBe('−30 Gold, then Scout ahead (shows the next 2 forks)');
  });
});

// =====================================================================
describe('elite modifiers', () => {
  const T1 = { tier: 1 };

  it('1 at tiers 1–2, 2 at 3–4, 3 from 5 on; the theme stays in the name', () => {
    expect([1, 2, 3, 4, 5, 9].map(eliteModCount)).toEqual([1, 1, 2, 2, 3, 3]);
    for (const id of THEME_IDS) for (const tier of [1, 3, 5]) for (let s = 1; s <= 60; s++) {
      const e = THEMES[id].encounter(Rng.seed(s), 'elite', tier, false, 0).find((u) => u.flags.has('elite'))!;
      const m = e.eliteMods!;
      expect(m).toHaveLength(eliteModCount(tier));
      expect(new Set(m).size).toBe(m.length);
      expect(m.includes('vampiric') && m.includes('regenerating')).toBe(false);
      if (id === 'foundry') expect(m).not.toContain('hasted');
      for (const x of m) expect(e.name).not.toContain(ELITE_MODS[x as EliteModId].name);
    }
  });

  it('B9 a: none that would do nothing', () => {
    const rolled = (make: (o: { tier: number }) => Unit) => { const out = new Set<string>(); for (let s = 1; s <= 150; s++) { const u = make({ tier: 5 }); addEliteMods(Rng.seed(s), u, 5); for (const m of u.eliteMods!) out.add(m); } return out; };
    const w = rolled(fenWitch);
    for (const m of ['arcane', 'marksman', 'dreadful']) expect(w.has(m)).toBe(false);
    expect(rolled(thornspeaker).has('marksman')).toBe(false);
    expect(rolled(graveArcher).has('marksman')).toBe(false);
    expect(rolled(graveArcher).has('arcane')).toBe(true);
    expect(rolled(lichAcolyte).has('arcane')).toBe(false);
    expect(rolled(leechSwarm).has('armored')).toBe(false);
    expect(rolled(thornArcher).size).toBe(ELITE_MOD_IDS.length);
  });

  it('each random modifier past the first drops one more item', () => {
    const drops = (depth: number) => {
      const g = game({ party: ['ravager'], depth });
      g.s.run!.node = 'elite';
      priv(g).startFight();
      win(g);
      return g.s.pack.length;
    };
    expect([drops(0), drops(20), drops(40)]).toEqual([1, 2, 3]);
  });

  it('Hasted, Armored, Warded, Frenzied and Regenerating', () => {
    const b = battle();
    b.add(unit(0));
    const h = b.add(elite('hasted')), a = b.add(elite('armored', {}, { armor: 100 })), w = b.add(elite('warded')), f = b.add(elite('frenzied')), r = b.add(elite('regenerating'));
    start(b);
    expect(b.stat(h, 'haste')).toBeCloseTo(0.25);
    expect(b.stat(a, 'armor')).toBeCloseTo(150);
    expect(w.ward).toBeCloseTo(2500);
    expect(b.stat(f, 'dmgPct')).toBe(0);
    f.hp = 4999;
    expect(b.stat(f, 'dmgPct')).toBeCloseTo(0.3);
    expect(b.stat(f, 'haste')).toBeCloseTo(0.2);
    r.hp = 5000;
    run(b, 1);
    expect(r.hp).toBeCloseTo(5100, 0);
  });

  it('Vampiric counts damage over time too', () => {
    const b = battle();
    const t = b.add(unit(0)), v = b.add(elite('vampiric'));
    start(b);
    v.hp = 5000;
    const r = b.hit(v, t, { ...basic });
    expect(v.hp).toBeCloseTo(5000 + r.dmg * 0.2);
    v.hp = 5000;
    b.addDot(v, t, { id: 'x', total: 400, seconds: 4, type: 'magic', label: 'x' });
    run(b, 4.2);
    expect(v.hp).toBeCloseTo(5080);
  });

  it('Thorned answers physical hits, not magic ones or damage over time', () => {
    const b = battle();
    const a = b.add(unit(0)), t = b.add(elite('thorned'));
    start(b);
    const r = b.hit(a, t, { ...basic });
    expect(10000 - a.hp).toBe(Math.round(r.dmg * 0.15));
    const hp = a.hp;
    b.hit(a, t, { ...basic, type: 'magic', base: 100 });
    b.addDot(a, t, { id: 'x', total: 400, seconds: 2, type: 'phys', label: 'x' });
    run(b, 3);
    expect(a.hp).toBe(hp);
  });

  it('Commander shields the others while it stands', () => {
    const b = battle();
    b.add(unit(0));
    const c = b.add(elite('commander')), o = b.add(unit(1));
    start(b);
    run(b, 0.2);
    expect(b.stat(o, 'dmgReduce')).toBeCloseTo(0.15);
    expect(b.stat(c, 'dmgReduce')).toBe(0);
    b.loseHp(c, 1e6, undefined, 'x');
    run(b, 0.5);
    expect(b.stat(o, 'dmgReduce')).toBe(0);
  });

  it('Volatile hits the front row for 3× its attack when it dies, but not when a Scrap Golem gets back up', () => {
    const b = battle();
    const f = b.add(unit(0)), back = b.add(unit(0, {}, { row: 'back' })), v = b.add(elite('volatile'));
    b.add(unit(1));
    start(b);
    b.loseHp(v, 1e6, f, 'x');
    expect(f.hp).toBe(9700);
    expect(back.hp).toBe(10000);
    const g = scrapGolem(T1);
    ELITE_MODS.volatile.apply(g);
    b.add(g);
    b.loseHp(g, 1e6, f, 'x');
    expect(g.alive).toBe(true);
    expect(f.hp).toBe(9700);
    b.loseHp(g, 1e6, f, 'x');
    expect(f.hp).toBeLessThan(9700);
  });

  it('Marksman aims at the lowest HP %, but a taunt still wins; it also works for the Shadow Panther', () => {
    const b = battle();
    const full = b.add(unit(0)), low = b.add(unit(0, {}, { row: 'back' })), e = b.add(elite('marksman'));
    const p = shadowPanther(T1);
    ELITE_MODS.marksman.apply(p);
    b.add(p);
    start(b);
    const act = (u: Unit) => { u.atkTimer = 0; b.step(0.1); u.atkTimer = 1e9; };
    for (const u of [e, p]) for (let i = 0; i < 12; i++) {
      low.hp = 5000; full.hp = 10000;
      act(u);
      expect(full.hp).toBe(10000);
    }
    b.addTaunt(full, 5, e);
    low.hp = 5000;
    act(e);
    expect(full.hp).toBeLessThan(10000);
    expect(low.hp).toBe(5000);
  });

  it('Arcane makes basic attacks magic and unevadable, also on enemies with their own attack', () => {
    for (const make of [() => elite('arcane'), () => { const u = graveArcher(T1); ELITE_MODS.arcane.apply(u); return u; }]) {
      const b = battle();
      const t = b.add(unit(0, { evasion: 1e12, armor: 1e12 })), e = b.add(make());
      start(b);
      b.basicAttack(e);
      expect(10000 - t.hp).toBeGreaterThan(e.weapon.dmg * 0.8);
    }
  });

  it('a Hasted and Frenzied Flicker can still be hit between attacks', () => {
    const b = battle();
    b.add(unit(0));
    const f = flicker(T1);
    ELITE_MODS.hasted.apply(f);
    ELITE_MODS.frenzied.apply(f);
    b.add(f);
    start(b);
    f.atkTimer = 0.1;
    f.hp = b.maxHp(f) * 0.3;
    let open = 0;
    for (let i = 0; i < 300; i++) { b.step(0.1); if (b.targetable(f)) open++; }
    expect(open / 300).toBeGreaterThan(0.35); // 1.5 of every 3.5 s, as at normal speed
  });

  it('Dreadful: each hit inflicts Dread for 4 s', () => {
    const b = battle();
    const t = b.add(unit(0)), e = b.add(elite('dreadful'));
    start(b);
    b.hit(e, t, { ...basic });
    expect(b.stat(t, 'dealLess')).toBeCloseTo(0.1);
    run(b, 4.2);
    expect(b.stat(t, 'dealLess')).toBe(0);
  });
});

// =====================================================================
describe('the full unique pools', () => {
  it('6 per theme: 2 Str, 2 Agi, 2 Int, 2 prefixes + 2 suffixes each (the effect is one), and every base is used', () => {
    const used = new Set<string>();
    for (const t of THEME_IDS) {
      const attrs = Object.values(UNIQUES).filter((u) => u.theme === t).map((u) => {
        used.add(u.base);
        expect(u.affixes).toHaveLength(3);
        const sides = [...u.affixes.map(([k]) => AFFIXES[k].side), u.side];
        expect(sides.filter((x) => x === 'prefix')).toHaveLength(2);
        expect(u.affixes.some(([k]) => AFFIXES[k].special)).toBe(false);
        return makeUnique(u.id, 1).attr;
      });
      expect(attrs.sort()).toEqual(['agi', 'agi', 'int', 'int', 'str', 'str']);
    }
    expect(used.size).toBe(bases().length);
  });

  it('a Warden prefers uniques never found, then falls back to random', () => {
    const rng = Rng.seed(1);
    const pool = Object.values(UNIQUES).filter((u) => u.theme === 'crypt').map((u) => u.id);
    for (let i = 0; i < 30; i++) expect(rollUnique(rng, 1, 'crypt', pool.slice(1))!.unique).toBe(pool[0]);
    expect(pool).toContain(rollUnique(rng, 1, 'crypt', pool)!.unique);
    const g = game({ party: ['ravager'] });
    priv(g).addLoot(makeUnique(pool[0], 1));
    g.s.pack = [];
    expect(g.s.uniquesFound).toEqual([pool[0]]);
  });

  const fight = (u: Unit, foe = unit(1)) => { const b = battle(); b.add(u); b.add(foe); start(b); return { b, u, foe }; };

  it('Bogcleaver: 30% of the hit as poison, not raised twice by damage bonuses', () => {
    const { b, u, foe } = fight(wearer('bogcleaver', {}, { dmgPct: 1 }));
    const r = b.hit(u, foe, { ...basic });
    expect(foe.dots[0].perSec * foe.dots[0].t).toBeCloseTo(r.dmg * 0.3);
    foe.dots = [];
    b.hit(u, foe, { pct: 1, isSkill: true });
    expect(foe.dots).toHaveLength(0);
  });

  it('Witchbloom Staff: same strength, 50% longer, adding to Lingering Magic on brands', () => {
    const { b, u, foe } = fight(wearer('witchbloom-staff'));
    b.addDot(u, foe, { id: 'x', total: 400, seconds: 4, type: 'magic', label: 'x' });
    expect(foe.dots[0].t).toBeCloseTo(6);
    expect(foe.dots[0].perSec).toBeCloseTo(100);
    run(b, 7);
    expect(10000 - foe.hp).toBe(600);

    const z = newHero('zealot');
    z.gear.main = makeUnique('witchbloom-staff', 1);
    z.actives = ['brand-of-wrath', null, null, null];
    z.passives = ['lingering-magic', null, null];
    const b2 = battle();
    const zu = b2.add(buildHeroUnit(z, 40)), t = b2.add(unit(1));
    start(b2);
    const s = zu.skills.find((x) => /wrath/.test(x.def.id))!;
    s.def.use!(b2, zu);
    expect(t.dots.find((d) => d.id === 'brand-wrath')!.t).toBeCloseTo(17.5);
    expect(t.res.wrathT).toBeCloseTo(17.5);
  });

  it('Leech Charm heals on crits only', () => {
    const { b, u, foe } = fight(wearer('leech-charm'));
    u.hp = 5000;
    b.hit(u, foe, { ...basic });
    expect(u.hp).toBe(5000);
    b.hit(u, foe, { pct: 1, forceCrit: true });
    expect(u.hp).toBeCloseTo(5300);
  });

  it("Rivetgun ignores 25% of armor on basic attacks, the Pistoleer's twin guns included", () => {
    const dealt = (id: string | null, o: object) => { const { b, u, foe } = fight(id ? wearer(id) : unit(0), unit(1, { armor: 100 })); return b.hit(u, foe, { ...basic, ...o }).dmg; };
    expect(dealt('rivetgun', {}) / dealt(null, {})).toBeCloseTo((1 / 1.75) / 0.5, 1);
    expect(dealt('rivetgun', { tag: 'shot' })).toBe(dealt('rivetgun', {}));
    expect(dealt('rivetgun', { tag: 'shot', isSkill: true })).toBe(dealt(null, {}));
  });

  it('Arc Focus jumps to a second enemy once, for 30%', () => {
    const { b, u, foe } = fight(wearer('arc-focus'));
    const two = b.add(unit(1));
    const r = b.hit(u, foe, { pct: 1, base: 1000, type: 'magic', isSkill: true, noCrit: true, canEvade: false });
    const jump = 10000 - two.hp;
    expect(jump / r.dmg).toBeGreaterThan(0.24);
    expect(jump / r.dmg).toBeLessThan(0.37);
    expect(10000 - foe.hp).toBe(r.dmg);
    const at = two.hp;
    b.hit(u, foe, { ...basic });
    expect(two.hp).toBe(at);
  });

  it('Furnace Heart grows 1% per second up to 25%', () => {
    const { b, u } = fight(wearer('furnace-heart'));
    run(b, 10);
    expect(b.stat(u, 'dmgPct')).toBeCloseTo(0.1);
    run(b, 30);
    expect(b.stat(u, 'dmgPct')).toBeCloseTo(0.25);
  });

  it("Deathknight's Plate saves the wearer once per fight, from hits and damage over time", () => {
    for (const dot of [false, true]) {
      const { b, u, foe } = fight(wearer('deathknights-plate'));
      u.hp = 10;
      if (dot) { b.addDot(foe, u, { id: 'x', total: 1e6, seconds: 1, type: 'magic', label: 'x' }); run(b, 1.1); } else b.hit(foe, u, { ...basic });
      expect(u.alive).toBe(true);
      expect(u.hp).toBe(1);
      expect(u.ward).toBeCloseTo(2000);
      b.loseHp(u, 1e6, foe, 'x');
      expect(u.alive).toBe(false);
    }
  });

  it('Gravebow hits the back row harder', () => {
    const { b, u, foe } = fight(wearer('gravebow'));
    const back = b.add(unit(1, {}, { row: 'back' }));
    let f = 0, k = 0;
    for (let i = 0; i < 300; i++) { f += b.hit(u, foe, { ...basic, ranged: true }).dmg; k += b.hit(u, back, { ...basic, ranged: true }).dmg; foe.hp = back.hp = 10000; }
    expect(k / f).toBeCloseTo(1.25, 1);
  });

  it('Ghoulhide Jerkin, Hungering Staff', () => {
    const { b, u } = fight(wearer('ghoulhide-jerkin'));
    b.loseHp(b.add(unit(1)), 1e6, undefined, 'x');
    expect(b.stat(u, 'haste')).toBeCloseTo(0.2);
    run(b, 4.2);
    expect(b.stat(u, 'haste')).toBe(0);
    const h = fight(wearer('hungering-staff', {}, { magicPower: 100 }));
    for (let i = 1; i <= 7; i++) { h.b.loseHp(h.b.add(unit(1)), 1e6, h.u, 'x'); expect(h.b.stat(h.u, 'magicPower')).toBeCloseTo(100 + 5 * Math.min(5, i)); }
  });

  it("Ironhide Shield and Aegis block on their own timers, one hit each", () => {
    const { b, u, foe } = fight(wearer('ironhide-shield'));
    u.blocks!.push({ every: 6, cd: 0 }); // as Aegis adds
    const hit = () => !!b.hit(foe, u, { ...basic }).blocked;
    expect([hit(), hit(), hit()]).toEqual([true, true, false]);
    run(b, 6.1);
    expect([hit(), hit()]).toEqual([true, false]);
    run(b, 2);
    expect([hit(), hit()]).toEqual([true, false]);
  });

  it("Thornspeaker's Staff: overheal becomes ward on whoever was healed, up to 20% of their max HP (B11 a)", () => {
    const { b, u } = fight(wearer('thornspeakers-staff'));
    const ally = b.add(unit(0));
    ally.hp = 9900;
    b.heal(u, ally, 600);
    expect(ally.hp).toBe(10000);
    expect(ally.ward).toBeCloseTo(500);
    b.heal(u, ally, 5000);
    expect(ally.ward).toBeCloseTo(2000);
    ally.ward = 100; // used up: it can fill again
    b.heal(u, ally, 300);
    expect(ally.ward).toBeCloseTo(400);
    b.heal(ally, u, 500); // healing the wearer receives from others doesn't count
    expect(u.ward).toBe(0);
    ally.flags.add('noWard'); // the Penitent: no ward ↔ healing loop
    ally.ward = 0;
    b.heal(u, ally, 500);
    expect(ally.ward).toBe(0);
  });

  it('Mossweave Robes and Abyssal Plate work below 50% HP', () => {
    const m = fight(wearer('mossweave-robes'));
    m.u.hp = 4000;
    run(m.b, 1);
    expect(m.u.hp).toBeCloseTo(4100, 0);
    m.u.hp = 6000;
    run(m.b, 1);
    expect(m.u.hp).toBe(6000);
    const a = fight(wearer('abyssal-plate', {}, { evasion: 100 }));
    expect(a.b.stat(a.u, 'evasion')).toBe(100);
    a.u.hp = 4000;
    expect(a.b.stat(a.u, 'evasion')).toBeCloseTo(125);
  });

  it("Executioner's Axe resets the longest skill, also when that skill made the kill", () => {
    const u = wearer('executioners-axe');
    const skill = (id: string, cd: number, use: (b: Battle, me: Unit) => void) => ({ def: { id, name: id, kind: 'active' as const, cd, desc: '', use }, cd: 0 });
    let casts = 0;
    u.skills = [skill('short', 5, () => {}), skill('long', 20, (b, me) => { casts++; const t = b.enemies(me)[0]; if (t) b.loseHp(t, 1e6, me, 'long'); })];
    const b = battle();
    b.add(u); b.add(unit(1)); b.add(unit(1));
    const last = b.add(unit(1));
    start(b);
    u.skills[0].cd = 5;
    run(b, 0.6);
    expect(casts).toBe(3);
    expect(last.alive).toBe(false);
  });

  it("Pilgrim's Charm stops the first control effect only", () => {
    for (const ctl of ['stunUnit', 'silenceUnit', 'disarmUnit'] as const) {
      const { b, u } = fight(wearer('pilgrims-charm'));
      expect(b[ctl](u, 2)).toBe(false);
      expect(b[ctl](u, 2)).toBe(true);
    }
    const { b, u } = fight(wearer('pilgrims-charm'));
    b.slow(u, 0.2, 5);
    expect(b.stat(u, 'slow')).toBe(0);
    b.slow(u, 0.2, 5);
    expect(b.stat(u, 'slow')).toBeCloseTo(0.2);
  });

  it("Inquisitor's Pistol silences every 6 s", () => {
    const { b, u, foe } = fight(wearer('inquisitors-pistol'));
    b.hit(u, foe, { ...basic });
    expect(foe.silence).toBe(0);
    run(b, 6.1);
    b.hit(u, foe, { ...basic, tag: 'shot' });
    expect(foe.silence).toBeCloseTo(1.5);
    run(b, 2);
    b.hit(u, foe, { ...basic });
    expect(foe.silence).toBe(0);
  });

  it("Starless Bow: basic attacks can't be evaded", () => {
    const { b, u, foe } = fight(wearer('starless-bow'), unit(1, { evasion: 1e12 }));
    expect(b.hit(u, foe, { pct: 1, tag: 'basic' }).evaded).toBe(false);
    expect(b.hit(u, foe, { pct: 1 }).evaded).toBe(true);
  });
});

// =====================================================================
describe('save v4', () => {
  it('upgrades a v3 save in the middle of a fork path', () => {
    const g = game({ at: 1 });
    g.s.run!.path = ['shrine', 'fight'];
    g.s.run!.pathIdx = 0;
    const old: any = JSON.parse(serialize(g.s));
    old.v = 3;
    old.pack = [JSON.parse(JSON.stringify(makeUnique('lichbane', 1)))];
    old.heroes.ravager.gear.t1 = JSON.parse(JSON.stringify(makeUnique('thornroot-band', 1)));
    delete old.uniquesFound; delete old.stops; delete old.seen; delete old.run.region.shrineGods;
    for (const k of ['effects', 'revealed', 'foreseen', 'scoutCarry', 'eventsSeen', 'pathChoice']) delete old.run[k];
    const up = deserialize(JSON.stringify(old));
    expect(up.v).toBe(SAVE_VERSION);
    expect(up.uniquesFound.sort()).toEqual(['lichbane', 'thornroot-band']);
    expect(up.stops.event).toBe(true);
    expect(up.run!.pathChoice).toBe(1);
    expect(up.run!.effects).toEqual(noEffects());
    expect(Object.keys(up.run!.region.shrineGods)).toEqual([roomKey(1, 1, 0)]);
    const g2 = new Game(up);
    expect(g2.visibleAhead()[0].god).toBeDefined();
  });

  it('keeps effects, hints and the event card across a reload', () => {
    const g = atEvent('wounded-pilgrim', { party: ['ravager'] }, 'primal');
    g.s.run!.effects = { blessings: { primal: 1 }, boons: ['vigor'], curses: ['weary'], bossWeak: true };
    g.s.run!.revealed = [3];
    const g2 = new Game(deserialize(serialize(g.s)));
    expect(g2.s.run!.effects).toEqual(g.s.run!.effects);
    expect(g2.eventChoices()).toEqual(g.eventChoices());
    expect(g2.forkRooms(3)).toHaveLength(2);
  });
});
