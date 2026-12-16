// 0.6: decision stops turned off, what the Codex has seen, its enemy entries, and save v5.
import { describe, expect, it } from 'vitest';
import { Game, newGame, packSize, SAVE_VERSION, STOP_KEYS, type StopKey } from './game';
import { deserialize, serialize } from './save';
import { newHero } from './hero';
import { makeItem, makeUnique } from './items';
import { roomKey, type Step } from './maze';
import { Rng } from './rng';
import { node } from './testkit';
import { noEffects } from '../content/effects';
import { BESTIARY } from '../content/bestiary';
import { ROOM_TEXT, TERMS } from '../content/glossary';
import { THEME_IDS, THEMES } from '../content/regions';
import { domainGods } from '../content/characters';
import { GOD_IDS } from '../content/shrines';
import type { EncounterKind } from '../content/enemies';

type Priv = { arrive(): void; addLoot(i: unknown): void; gainXp(n: number): void; endFight(r: 'won' | 'lost'): void; checkLevelStop(): void };
const priv = (g: Game) => g as unknown as Priv;

/** A normal run standing before the first of these steps, with these stops off. */
function game(steps: Step[], off: StopKey[], seed = 5): Game {
  const g = new Game(newGame(seed));
  g.s.falls = 1;
  for (const k of off) g.s.stops[k] = false;
  g.startRun();
  const r = g.s.run!;
  r.region = { theme: 'mire', depth: 0, steps: [...steps, node('rest'), node('boss')], shrineGods: { [roomKey(0)]: 'umbra' } };
  r.stepIdx = 0; r.path = null; r.revealed = []; r.foreseen = []; r.effects = noEffects();
  g.s.stop = null;
  return g;
}

describe('turning stops off', () => {
  it('all are on for a new player, and each one stops', () => {
    expect(STOP_KEYS.every((k) => newGame(1).stops[k])).toBe(true);
    for (const [n, kind] of [['boss', 'boss'], ['merchant', 'merchant'], ['event', 'event'], ['shrine', 'shrine']] as const) {
      const g = game([node(n)], []);
      priv(g).arrive();
      expect(g.s.stop?.kind).toBe(kind);
    }
  });

  it('fork: a random path', () => {
    const took = new Set<number>();
    for (let s = 1; s <= 20; s++) {
      const g = game([{ t: 'fork', paths: [['rest', 'rest'], ['treasure', 'rest']] }], ['fork', 'loot'], s);
      priv(g).arrive();
      expect(g.s.stop).toBeNull();
      took.add(g.s.run!.pathChoice);
      expect(g.s.run!.pathIdx).toBe(1);
    }
    expect([...took].sort()).toEqual([0, 1]);
  });

  it('boss and Warden: always fight', () => {
    for (const n of ['boss', 'warden'] as const) {
      const g = game([node(n)], ['boss']);
      priv(g).arrive();
      expect(g.s.stop).toBeNull();
      expect(g.battle).not.toBeNull();
    }
  });

  it('merchant: walk past', () => {
    const g = game([node('merchant')], ['merchant']);
    const gold = g.s.gold;
    priv(g).arrive();
    expect(g.s.stop).toBeNull();
    expect(g.s.run!.merchant).toBeUndefined();
    expect(g.s.run!.stepIdx).toBe(1);
    expect(g.s.gold).toBe(gold);
  });

  it('level-up: points by preset, with the HP of a Vit point', () => {
    const g = game([node('rest')], ['levelup']);
    const h = g.s.heroes.ravager;
    h.preset = 'vit';
    const { vit } = h.attrs, hp = h.hp;
    priv(g).gainXp(50);
    expect(g.s.level).toBe(2);
    expect(g.s.stop).toBeNull();
    expect(g.s.pendingPoints).toEqual({});
    expect(h.attrs.vit).toBe(vit + 3); // 1 fixed, 2 free
    expect(h.hp).toBeGreaterThanOrEqual(hp + 20);
  });

  it('H2: a respec still opens the point-spending card', () => {
    const g = new Game(newGame(5));
    g.s.level = 5;
    g.s.stops.levelup = false;
    expect(g.respec('ravager')).toBeNull();
    expect(g.s.stop?.kind).toBe('levelup');
    expect(g.s.pendingPoints.ravager).toBe(8);
  });

  it('notable find: the unique stays in the pack and the run goes on', () => {
    const g = game([node('rest')], ['loot']);
    priv(g).addLoot(makeUnique('lichbane', 1));
    expect(g.s.stop).toBeNull();
    expect(g.s.pack.map((i) => i.unique)).toEqual(['lichbane']);
    expect(g.s.uniquesFound).toEqual(['lichbane']);
  });

  it('a unique that fills the pack still brings up the full-pack stop', () => {
    const g = game([node('rest')], ['loot']);
    while (g.s.pack.length < packSize(g.s) - 1) priv(g).addLoot(makeItem('ring', 1));
    priv(g).addLoot(makeUnique('lichbane', 1));
    expect(g.s.stop?.kind).toBe('fullpack');
  });

  it('full pack: keep going and salvage; turning the stop back on works in the same run', () => {
    const g = game([node('rest')], ['fullpack']);
    while (g.s.pack.length < packSize(g.s)) priv(g).addLoot(makeItem('ring', 1));
    expect(g.s.stop).toBeNull();
    const scrap = g.s.scrap;
    priv(g).addLoot(makeItem('ring', 1));
    expect(g.s.pack).toHaveLength(packSize(g.s));
    expect(g.s.scrap).toBeGreaterThan(scrap);
    g.setStopOn('fullpack', true);
    priv(g).addLoot(makeItem('ring', 1));
    expect(g.s.stop?.kind).toBe('fullpack');
  });

  it('H4: turning a stop off leaves one that is showing', () => {
    const g = game([node('boss')], []);
    priv(g).arrive();
    g.setStopOn('boss', false);
    g.advance(5);
    expect(g.s.stop?.kind).toBe('boss');
    g.confirmBoss();
    expect(g.battle).not.toBeNull();
  });

  it('with every stop off, runs play by themselves until the party falls (H1)', () => {
    for (let s = 1; s <= 12; s++) {
      const g = new Game(newGame(s));
      for (const id of ['obsidian', 'augur']) g.s.heroes[id] ??= newHero(id);
      for (const k of STOP_KEYS) g.s.stops[k] = false;
      g.startRun();
      for (let i = 0; i < 400 && !g.s.stop; i++) g.advance(10);
      expect(g.s.stop?.kind).toBe('fallen');
      g.acknowledgeFall();
      expect(g.s.stop).toBeNull();
      expect(g.s.run).toBeNull();
    }
  });

  it('settings survive a save', () => {
    const g = new Game(newGame(1));
    g.setStopOn('merchant', false);
    expect(deserialize(serialize(g.s)).stops).toEqual({ ...newGame(1).stops, merchant: false });
  });
});

describe('what the Codex has seen', () => {
  it('regions, enemies (elites as their species), modifiers, events and effects', () => {
    const g = new Game(newGame(3));
    g.startRun();
    expect(g.s.seen.theme).toEqual(['mire']);
    const r = g.s.run!;
    r.node = 'elite'; r.phase = 'fight';
    g.advance(0.1);
    const foes = g.battle!.units.filter((u) => u.side === 1);
    for (const u of foes) expect(g.s.seen.enemy).toContain(u.species);
    expect(g.s.seen.enemy.some((n) => /Toxic/.test(n))).toBe(false);
    expect(g.s.seen.mod).toEqual(foes.find((u) => u.eliteMods)!.eliteMods);

    const e = game([node('event')], []);
    priv(e).arrive();
    expect(e.s.seen.event).toEqual([e.s.run!.event!.id]);
    const s = game([node('shrine')], []);
    s.s.gold = 100;
    priv(s).arrive();
    s.answerShrine(true);
    expect(s.s.seen.effect).toEqual(['bless:umbra']);
  });

  it('enemies who join during the fight count', () => {
    const g = game([node('boss')], ['boss']);
    priv(g).arrive();
    const b = g.battle!;
    const boss = b.units.find((u) => u.boss)!;
    for (const h of b.units) if (h.side === 0) h.base.maxHp = h.hp = 1e6;
    boss.base.maxHp = boss.hp = 1e6;
    for (let i = 0; i < 400 && !b.units.some((u) => u.species === 'Leech Swarm'); i++) b.step(0.1);
    g.s.seen.enemy = [];
    priv(g).endFight('won');
    expect(g.s.seen.enemy).toContain('Leech Swarm');
  });

  it('every enemy has an entry with the right role and row, and every entry exists', () => {
    for (const t of THEME_IDS) {
      const z = BESTIARY[t];
      const met = new Map<string, { role?: string; row: string }>();
      for (const kind of ['fight', 'elite', 'boss', 'warden'] as EncounterKind[]) for (let s = 1; s <= 80; s++) {
        for (const u of THEMES[t].encounter(Rng.seed(s), kind, 1, false, 0)) met.set(u.species!, { role: u.role, row: u.row });
      }
      expect([...met.keys()].sort()).toEqual([...z.family.map((e) => e.name), z.boss.name, z.warden.name].sort());
      for (const e of z.family) expect({ name: e.name, ...met.get(e.name) }).toEqual({ name: e.name, role: e.role, row: e.row });
      expect(z.boss.name).toBe(THEMES[t].boss);
      expect(z.warden.name).toBe(THEMES[t].warden);
      for (let s = 1; s <= 5; s++) expect(THEMES[t].encounter(Rng.seed(s), 'elite', 1, false, 0).find((u) => u.flags.has('elite'))!.name.startsWith(z.elite.name)).toBe(true);
      // C3 a: no numbers on enemies.
      for (const x of [...z.family.map((e) => e.text), z.elite.text, ...z.boss.text, ...z.warden.text]) expect(x).not.toMatch(/\d/);
    }
  });

  it('rooms and terms all have text', () => {
    for (const f of Object.values(ROOM_TEXT)) expect(f().length).toBeGreaterThan(5);
    for (const s of TERMS) for (const t of s.terms()) expect(t.text).not.toMatch(/undefined|NaN/);
  });
});

describe('catch-up and save v5', () => {
  it('the summary names the uniques found', () => {
    const g = game([node('rest')], ['loot', 'fork', 'boss']);
    const add = priv(g).addLoot.bind(g);
    let once = true;
    const arrive = priv(g).arrive.bind(g);
    (g as any).arrive = () => { if (once) { once = false; add(makeUnique('lichbane', 1)); } arrive(); };
    expect(g.catchUp(6).uniques).toEqual(['Lichbane']);
  });

  it('upgrades a v4 save with what it can prove', () => {
    const g = game([node('rest')], []);
    g.s.run!.region.theme = 'abyss';
    g.s.run!.effects = { blessings: { primal: 1 }, boons: ['vigor'], curses: ['frail'], bossWeak: false };
    g.s.run!.eventsSeen = ['gambler'];
    g.s.wardensBeaten = ['crypt:1', 'crypt:2'];
    const old: any = JSON.parse(serialize(g.s));
    old.v = 4;
    old.eventStops = false;
    delete old.stops; delete old.seen;
    const up = deserialize(JSON.stringify(old));
    expect(up.v).toBe(SAVE_VERSION);
    expect(up.stops).toEqual({ ...newGame(1).stops, event: false });
    expect('eventStops' in up).toBe(false);
    expect(up.seen).toEqual({ theme: ['mire', 'crypt', 'abyss'], enemy: ['The First Dead'], event: ['gambler'], effect: ['bless:primal', 'vigor', 'frail'], mod: [] });
  });

  it('moves Codex entries of enemies renamed in 0.8 to their new names', () => {
    const old: any = JSON.parse(serialize(newGame(1)));
    old.seen.enemy = ['Bog Brute', 'Mudback', 'The Void Maw'];
    expect(deserialize(JSON.stringify(old)).seen.enemy).toEqual(['Drowner', 'Mudback', 'The Destroyer']);
  });

  it('gives a unique found before 0.8 its new name', () => {
    const g = newGame(1);
    g.pack.push({ ...makeUnique('inquisitors-pistol', 1), name: "Inquisitor's Pistol" });
    expect(deserialize(serialize(g)).pack[0].name).toBe('Vesper');
  });

  it('every domain has 3 gods, one per follower', () => {
    const all = GOD_IDS.flatMap((d) => { expect(domainGods(d)).toHaveLength(3); return domainGods(d); });
    expect(new Set(all).size).toBe(12);
  });
});
