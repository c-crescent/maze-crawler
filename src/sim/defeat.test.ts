import { describe, expect, it } from 'vitest';
import { Game, newGame } from './game';
import { deserialize, serialize } from './save';
import { DefeatRecorder } from './defeat';
import { Battle, makeUnit, type Unit } from './battle';
import { Rng } from './rng';
import { TUNING as T } from './tuning';

const WHERE = { depth: 4, theme: 'mire' as const };
const unit = (name: string, side: 0 | 1, hp = 100, extra: Partial<Unit> = {}): Unit => {
  const u = makeUnit({ name, side, row: 'front', kind: side ? 'enemy' : 'hero', base: { maxHp: hp } as Unit['base'], weapon: { dmg: 1, offDmg: 0, interval: 2, ranged: false, magic: false }, ...extra });
  u.hp = hp;
  return u;
};
/** A fight that never runs: the tests deal the damage themselves. */
function fight(...units: Unit[]) {
  const b = new Battle({ tier: 1, rng: new Rng({ s: 1 }) });
  for (const u of units) b.add(u);
  for (const u of units) u.hp = b.maxHp(u);
  return b;
}
const record = (b: Battle, absent: string[] = []) => { const r = new DefeatRecorder(b, absent); b.observer = r; r.begin(); return r; };

describe('defeat summary', () => {
  it('names the strongest enemy still standing first, and never shows a living one at 0%', () => {
    const boss = unit('Boss', 1, 1000, { boss: true }), add = unit('Add', 1, 5000), gone = unit('Gone', 1);
    const hero = unit('Hero', 0);
    const b = fight(hero, add, boss, gone), r = record(b);
    boss.hp = 0.5; gone.alive = false;
    expect(r.summary(WHERE).foes).toEqual([{ name: 'Boss', pct: 1 }, { name: 'Add', pct: 100 }]);
  });

  it('adds up the same kind of enemy, counts ward but not overkill or summons, and keeps the top 3', () => {
    const hero = unit('Hero', 0, 100), pet = unit('Pet', 0, 100, { kind: 'summon' });
    const a = unit('Ghoul', 1), c = unit('Ghoul', 1), x = unit('X', 1), y = unit('Y', 1), z = unit('Z', 1);
    const b = fight(hero, pet, a, c, x, y, z), r = record(b);
    hero.ward = 20;
    b.loseHp(pet, 50, x, 'basic');
    b.loseHp(hero, 30, a, 'basic');
    b.loseHp(hero, 30, c, 'basic');
    b.loseHp(hero, 1, z, 'basic');
    b.loseHp(hero, 20, x, 'basic');
    b.loseHp(hero, 900, y, 'basic');
    const d = r.summary(WHERE);
    expect(d.hurt).toEqual([
      { name: 'Ghoul', n: 2, how: 'attacks', pct: 50 }, { name: 'Y', n: 1, how: 'attacks', pct: 33 }, { name: 'X', n: 1, how: 'attacks', pct: 17 },
    ]);
    expect(d.fell).toMatchObject([{ name: 'Hero', by: 'Y', how: 'attack' }]);
  });

  it('lists the fallen in order, notes a low start, and skips whoever was revived and still stands', () => {
    const one = unit('One', 0), two = unit('Two', 0), three = unit('Three', 0), foe = unit('Foe', 1);
    const b = fight(one, two, three, foe);
    two.hp = 30;
    const r = record(b, ['Zero']);
    b.loseHp(one, 999, foe, 'basic');
    b.loseHp(three, 999, foe, 'basic');
    b.revive(one, 0.5); b.revive(three, 0.5);
    b.loseHp(two, 999, foe, 'basic');
    b.loseHp(one, 999, foe, 'basic');
    const d = r.summary(WHERE);
    expect(d.fell.map((f) => f.name)).toEqual(['Zero', 'Two', 'One']);
    expect(d.fell[0].t).toBeUndefined();
    expect(d.fell.map((f) => f.start)).toEqual([undefined, 30, undefined]);
  });

  it('says when time ran out, and only if someone still stood', () => {
    const hero = unit('Hero', 0), foe = unit('Foe', 1);
    const b = fight(hero, foe), r = record(b);
    b.time = T.combat.timeLimit;
    expect(r.summary(WHERE)).toMatchObject({ late: true, fell: [] });
    hero.alive = false;
    expect(r.summary(WHERE).late).toBe(false);
  });

  it('is kept through a save, counts the run, and older saves load without one', () => {
    const g = new Game(newGame(3));
    g.startRun();
    for (let i = 0; i < 20000 && g.s.stop?.kind !== 'fallen'; i++) {
      if (g.s.stop?.kind === 'fork') g.chooseFork(0);
      else if (g.s.stop?.kind === 'boss') g.confirmBoss();
      else if (g.s.stop) break;
      for (const h of Object.values(g.s.heroes)) h.hp = Math.min(h.hp, 1);
      g.advance(0.5);
    }
    expect(g.s.stop?.kind).toBe('fallen');
    const d = g.s.lastDefeat!;
    expect(d.firstShards).toBe(T.rewards.firstFallShards);
    expect(d.run).toMatchObject({ level: 1, to: g.s.level });
    expect(d.fell.every((f) => f.start !== undefined && f.start < 50)).toBe(true);
    expect(deserialize(serialize(g.s)).lastDefeat).toEqual(d);
    g.acknowledgeFall();
    expect(g.s.lastDefeat).toEqual(d);
    const old = JSON.parse(serialize(g.s)); delete old.lastDefeat;
    expect(deserialize(JSON.stringify(old)).lastDefeat).toBeNull();
  });
});
