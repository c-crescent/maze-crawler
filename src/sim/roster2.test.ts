// 0.4: Greenmaw, Vesperhold, Nightwell, and the Stalker, Augur, Ironclad, Penitent and Marrow.
import { afterEach, describe, expect, it } from 'vitest';
import { Battle, zeroStats, type Unit } from './battle';
import { Rng } from './rng';
import { Game, newGame } from './game';
import { newHero } from './hero';
import { TUNING as T, resetTuning } from './tuning';
import { dummy, heroAt as hero } from './testkit';
import { THEMES, THEME_IDS } from '../content/regions';
import { UNIQUES } from '../content/uniques';
import { CHARACTERS, CHARACTER_ORDER } from '../content/characters';
import { flicker } from '../content/abyss';
import { ironSaint } from '../content/sanctum';
import { inBlur, summonsOf, omen } from '../content/roster2';

afterEach(() => resetTuning());

/** An enemy that soaks everything and hits for nothing. */
function bag(b: Battle, o: Partial<ReturnType<typeof zeroStats>> = {}, row: 'front' | 'back' = 'front'): Unit {
  const e = b.add(dummy(1, { maxHp: 1e9, ...o }, row));
  e.hp = 1e9;
  e.weapon.dmg = 0;
  return e;
}

describe('the 0.4 roster and regions', () => {
  it('has all 12 characters and all 6 themes, with 6 uniques per theme (0.5)', () => {
    expect(CHARACTER_ORDER).toHaveLength(12);
    for (const id of CHARACTER_ORDER) expect(CHARACTERS[id]).toBeDefined();
    expect(THEME_IDS).toHaveLength(6);
    for (const t of THEME_IDS) expect(Object.values(UNIQUES).filter((u) => u.theme === t)).toHaveLength(6);
  });
  it('every shrine can be raised to the top: all 12 characters can be recruited', () => {
    const g = new Game(newGame(7));
    g.s.shards = 1000;
    for (const god of ['umbra', 'primal', 'machina', 'devotion'] as const) while (!g.shrineError(god)) expect(g.raiseShrine(god)).toBeNull();
    for (const id of CHARACTER_ORDER) expect(g.s.unlocked).toContain(id);
  });
});

describe('region rules', () => {
  it('Greenmaw haste +15% and Nightwell crit +15%, for both sides', () => {
    const plain = new Battle({ tier: 1, rng: Rng.seed(1) });
    const wood = new Battle({ tier: 1, rng: Rng.seed(1), ...THEMES.wildwood.battle() });
    const abyss = new Battle({ tier: 1, rng: Rng.seed(1), ...THEMES.abyss.battle() });
    const a = plain.add(dummy(1)), w = wood.add(dummy(1)), x = abyss.add(dummy(1));
    expect(wood.stat(w, 'haste') - plain.stat(a, 'haste')).toBeCloseTo(T.wildwood.hasteAdd);
    expect(abyss.stat(x, 'crit') - plain.stat(a, 'crit')).toBeCloseTo(T.abyss.critAdd);
  });
  it('Vesperhold Judgment stuns the top damage dealer on each side every 10 s', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1), ...THEMES.sanctum.battle() });
    const big = b.add(dummy(0)), small = b.add(dummy(0));
    const e = bag(b);
    b.start();
    for (let i = 0; i < 99; i++) { big.recentDmg += 10; small.recentDmg += 1; e.recentDmg += 1; b.step(0.1); }
    expect(big.stun).toBe(0);
    big.recentDmg += 10;
    b.step(0.1);
    b.step(0.1);
    expect(big.stun).toBeGreaterThan(0);
    expect(small.stun).toBe(0);
    expect(e.stun).toBeGreaterThan(0);
  });
});

describe('region mechanics', () => {
  it('a Flicker hides after each attack but can be hit between them', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const h = b.add(dummy(0, { maxHp: 1e9 }));
    h.hp = 1e9;
    const f = b.add(flicker({ tier: 1 }));
    b.start();
    let hidden = 0, open = 0;
    for (let i = 0; i < 200; i++) { b.step(0.1); if (b.targetable(f, h)) open++; else hidden++; }
    expect(hidden).toBeGreaterThan(0);
    expect(open).toBeGreaterThan(0);
  });
  it('a Graven Saint cannot be stunned, and disarm stops basic attacks', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const s = b.add(ironSaint({ tier: 1 }));
    expect(b.stunUnit(s, 2)).toBe(false);
    const h = b.add(dummy(0, { accuracy: 1e9 }));
    const e = bag(b);
    b.start();
    b.disarmUnit(h, 5);
    for (let i = 0; i < 40; i++) b.step(0.1);
    expect(h.dmgDealt).toBe(0);
    expect(e.hp).toBe(1e9);
  });
});

describe('Stalker', () => {
  it('in Blur enemies cannot target them; the next attack leaves Blur with +50% crit', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const s = b.add(hero('stalker', 10, (h) => { h.actives = [null, null, null, null]; }));
    const e = bag(b, { accuracy: 1e9 });
    b.start();
    s.res.blurT = 3;
    expect(inBlur(s)).toBe(true);
    expect(b.targetable(s, e)).toBe(false);
    const r = b.hit(s, e, { pct: 1, canEvade: false });
    expect(r.dmg).toBeGreaterThan(0);
    expect(inBlur(s)).toBe(false);
    expect(s.res.blurAt).toBe(b.time);
    expect(b.targetable(s, e)).toBe(true);
  });
  it('Coup de Grâce executes a normal enemy below 20% HP', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const s = b.add(hero('stalker', 10, (h) => { h.actives = ['coup-de-grace', null, null, null]; }));
    const e = b.add(dummy(1, { maxHp: 1e6 }));
    e.weapon.dmg = 0;
    e.hp = 1e6 * 0.15;
    b.add(dummy(1, { maxHp: 1e9 })).hp = 1e9;
    b.start();
    s.skills[0].cd = 0;
    b.step(0.1);
    expect(e.alive).toBe(false);
    expect(inBlur(s)).toBe(true);
  });
});

describe('Agility bonuses, per 20 Agi (0.7)', () => {
  const agi = (n: number) => (h: ReturnType<typeof newHero>) => { h.attrs.agi = n; h.actives = [null, null, null, null]; h.passives = h.passives.map(() => null); };
  it('Pistoleer: enemies she hits deal less damage for 3 s', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const p = b.add(hero('pistoleer', 10, agi(100)));
    const e = bag(b);
    b.start();
    b.hit(p, e, { pct: 1, canEvade: false });
    expect(b.stat(e, 'dealLess')).toBeCloseTo(0.15);
  });
  it('Stalker: entering Blur gives the party evasion, once per entry', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const s = b.add(hero('stalker', 10, (h) => { agi(100)(h); h.actives = ['vanish', null, null, null]; }));
    const z = b.add(hero('zealot', 10));
    bag(b);
    b.start();
    const before = b.stat(z, 'evasion');
    s.skills[0].cd = 0;
    b.step(0.1);
    expect(b.stat(z, 'evasion') / before).toBeCloseTo(1 + 5 * T.hero.agiBonus.smokeEvasion); // 100 Agi: 5 steps
  });
  it('Penitent: takes less damage (his own number), and less again for each 5% of HP missing up to 40%', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const p = b.add(hero('penitent', 10, agi(100)));
    b.start();
    p.hp = b.maxHp(p);
    const own = T.hero.characters.penitent.takeLess;
    expect(b.stat(p, 'dmgReduce')).toBeCloseTo(own);
    p.hp = b.maxHp(p) * 0.79;
    expect(b.stat(p, 'dmgReduce')).toBeCloseTo(own + 0.15);
    p.hp = b.maxHp(p) * 0.6;
    expect(b.stat(p, 'dmgReduce')).toBeCloseTo(own + 0.3);
    p.hp = b.maxHp(p) * 0.2; // nothing more past 40% missing
    expect(b.stat(p, 'dmgReduce')).toBeCloseTo(own + 0.3);
  });
  it('Wildwalker: Bear takes less damage, Wolf heals from its hits, Stag gets magic power', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const w = b.add(hero('wildwalker', 10, agi(100)));
    const e = bag(b);
    b.start();
    const human = b.stat(w, 'magicPower');
    w.res.form = 1;
    expect(b.stat(w, 'dmgReduce')).toBeCloseTo(0.15);
    w.res.form = 3;
    expect(b.stat(w, 'magicPower') - human).toBeCloseTo(30);
    w.res.form = 2;
    w.hp = 1;
    const r = b.hit(w, e, { pct: 1, canEvade: false });
    expect(w.hp - 1).toBeCloseTo(r.dmg * 0.15, 0);
  });
});

describe('Augur', () => {
  it('spins the wheel every 8 s; Read the Omens turns a negative result aside', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(4) });
    const a = b.add(hero('augur', 10, (h) => { h.actives = ['read-the-omens', null, null, null]; }));
    bag(b);
    b.start();
    a.res.next = 7; // The Crow Calls
    a.skills[0].cd = 0;
    b.step(0.1);
    expect(a.res.seen).toBe(1);
    expect(omen(a.res.next)).toBeDefined();
    expect(a.res.last).toBe(0);
    for (let i = 0; i < 80; i++) b.step(0.1);
    expect(a.res.last).toBeGreaterThan(0);
  });
});

describe('Ironclad', () => {
  it('heals at half, has no regen, and full Pressure overclocks (or vents when low)', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const c = b.add(hero('ironclad', 10, (h) => { h.actives = [null, null, null, null]; }));
    const e = b.add(dummy(1, { accuracy: 1e9, maxHp: 1e9 }));
    e.hp = 1e9;
    b.start();
    expect(c.flags.has('noRegen')).toBe(true);
    c.hp = 100;
    expect(b.heal(undefined, c, 100)).toBeCloseTo(50);
    c.hp = b.maxHp(c);
    for (let i = 0; i < 9; i++) b.hit(e, c, { pct: 0.01, canEvade: false });
    expect(c.res.pressure).toBe(9);
    b.hit(e, c, { pct: 0.01, canEvade: false });
    expect(c.res.pressure).toBe(0);
    expect(c.res.ocT).toBeGreaterThan(0);
    c.hp = b.maxHp(c) * 0.2;
    const before = c.hp;
    c.res.pressure = 9;
    b.hit(e, c, { pct: 0.01, canEvade: false });
    expect(c.hp - before).toBeGreaterThan(b.maxHp(c) * 0.4); // 10 × 4.5%, minus the tiny hit
  });
});

describe('Taunts protect the taunter (R2, 0.7)', () => {
  for (const [id, skill, less] of [['ironclad', 'magnet-field', 0.5], ['obsidian', 'challenge', 0.25]] as const) {
    it(`${skill}: enemies must target the user, who takes ${less * 100}% less damage for 4 s`, () => {
      const b = new Battle({ tier: 1, rng: Rng.seed(1) });
      const u = b.add(hero(id, 10, (h) => { h.actives = [skill, null, null, null]; }));
      b.add(hero('zealot', 10, (h) => { h.actives = [null, null, null, null]; }));
      const e = bag(b);
      b.start();
      const before = b.stat(u, 'dmgReduce');
      u.skills.find((s) => s.def.id === skill)!.def.use!(b, u);
      expect(b.pickTarget(e)).toBe(u);
      expect(b.stat(u, 'dmgReduce') - before).toBeCloseTo(less);
      u.skills.forEach((s) => { s.cd = 99; });
      for (let i = 0; i < 42; i++) b.step(0.1);
      expect(b.stat(u, 'dmgReduce')).toBeCloseTo(before);
    });
  }
});

describe('Penitent', () => {
  it('ward becomes healing, skills cost 10% of current HP, and skill damage grows with missing HP', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const p = b.add(hero('penitent', 10, (h) => { h.actives = ['lash-of-penance', null, null, null]; }));
    const e = bag(b);
    b.start();
    expect(p.ward).toBe(0);
    p.hp = b.maxHp(p) * 0.5;
    const h0 = p.hp;
    b.addWard(p, 50);
    expect(p.ward).toBe(0);
    expect(p.hp).toBeGreaterThan(h0);
    // Skill damage: at full HP, at 80%, and at 60% HP, where the bonus is full (no damage variance for the comparison).
    T.combat.variance = 0;
    p.hp = b.maxHp(p);
    const full = b.hit(p, e, { pct: 1, canEvade: false, isSkill: true, critBonus: -9 }).dmg;
    const at = (frac: number) => { p.hp = b.maxHp(p) * frac; return b.hit(p, e, { pct: 1, canEvade: false, isSkill: true, critBonus: -9 }).dmg; };
    expect(at(0.8) / full).toBeCloseTo(1.4, 1);
    expect(at(0.6) / full).toBeCloseTo(1.8, 1);
    const low = at(0.2);
    expect(low / full).toBeCloseTo(1.8, 1);
    // R1 a (0.7): the basic attack gets the same bonus.
    const lowBasic = b.hit(p, e, { pct: 1, canEvade: false, tag: 'basic', critBonus: -9 }).dmg;
    expect(lowBasic).toBeCloseTo(low, 0);
    // His own damage number comes from the base stats only, so it isn't counted twice.
    expect(p.base.dmgPct).toBeCloseTo(T.hero.characters.penitent.dmg - 1);
    const o = { pct: 1 };
    p.hp = b.maxHp(p);
    for (const h of p.hooks) h.beforeHit?.(b, p, e, o);
    expect(o.pct).toBeCloseTo(1);
    p.hp = b.maxHp(p) * 0.8;
    p.skills[0].cd = 0;
    b.step(0.1);
    expect(p.hp / b.maxHp(p)).toBeCloseTo(0.72, 2);
  });
});

describe('Marrow', () => {
  it('raises at most 5 summons, then waits; they cannot be healed; kills feed Harvest', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const m = b.add(hero('marrow', 10, (h) => { h.actives = ['raise-zombie', null, null, null]; }));
    bag(b);
    b.start();
    const cap = 5;
    for (let i = 0; i < cap + 1; i++) { m.res.souls = 3; m.skills[0].cd = 0; b.step(0.1); }
    const ss = summonsOf(b, m);
    expect(ss).toHaveLength(cap);
    expect(b.units.filter((u) => u.res.crumbled)).toHaveLength(0);
    expect(m.res.souls).toBe(3); // nothing spent at the cap
    expect(ss[0].canBeHealed).toBe(false);
    expect(b.partyOf(m)).not.toContain(ss[0]);
    const weak = b.add(dummy(1, { maxHp: 1 }));
    b.hit(ss[0], weak, { pct: 1, canEvade: false });
    expect(weak.alive).toBe(false);
    expect(m.res.harvest).toBe(1);
    expect(m.res.souls).toBe(4); // every enemy death gives a Soul
  });
  it('3 Souls pay for 3 summons; without one she waits; a kill by anyone brings the next', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const m = b.add(hero('marrow', 10, (h) => { h.actives = ['raise-zombie', null, null, null]; }));
    bag(b);
    b.start();
    for (let i = 0; i < 6; i++) { m.skills[0].cd = 0; b.step(0.1); }
    expect(summonsOf(b, m)).toHaveLength(3);
    expect(m.res.souls).toBe(0);
    b.loseHp(b.add(dummy(1, { maxHp: 1 })), 5, undefined, 'test');
    expect(m.res.souls).toBe(1);
    m.skills[0].cd = 0;
    b.step(0.1);
    expect(summonsOf(b, m)).toHaveLength(4);
  });
  it('the Abomination costs 2 Souls and replaces the 2 oldest at the cap', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const m = b.add(hero('marrow', 10, (h) => { h.actives = ['raise-zombie', 'raise-abomination', null, null]; }));
    bag(b);
    b.start();
    m.skills[1].cd = 99;
    for (let i = 0; i < 5; i++) { m.res.souls = 3; m.skills[0].cd = 0; b.step(0.1); }
    m.skills[1].cd = 0;
    b.step(0.1);
    expect(summonsOf(b, m).map((x) => x.name).sort()).toEqual(['Abomination', 'Zombie', 'Zombie', 'Zombie']);
    expect(m.res.souls).toBeLessThanOrEqual(1);
  });
});
