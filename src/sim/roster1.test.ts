// 0.3: the Foundry, the Crypt, theme order, and the Wildwalker, Rustmancer and Justiciar.
import { describe, expect, it } from 'vitest';
import { Battle, makeUnit, zeroStats, type Unit } from './battle';
import { Rng } from './rng';
import { Game, newGame, SAVE_VERSION } from './game';
import { applyLevelFixed, buildHeroUnit, newHero, type Hero } from './hero';
import { TUNING as T } from './tuning';
import { deserialize } from './save';
import { THEMES, THEME_IDS, drawTheme, type ThemeId } from '../content/regions';
import { boneKnight, gravedigger } from '../content/crypt';
import { scrapGolem } from '../content/foundry';
import { constructsOf, formOf } from '../content/roster1';

function dummy(side: 0 | 1, o: Partial<ReturnType<typeof zeroStats>> = {}, row: 'front' | 'back' = 'front'): Unit {
  const base = { ...zeroStats(), maxHp: 1000, ...o };
  const u = makeUnit({ name: `u${side}`, side, row, kind: side === 0 ? 'hero' : 'enemy', base, weapon: { dmg: 10, offDmg: 0, interval: 2, ranged: false, magic: false } });
  u.hp = base.maxHp;
  return u;
}

function hero(id: string, level = 10, mod?: (h: Hero) => void): Unit {
  const h = newHero(id);
  for (let l = 1; l < level; l++) { applyLevelFixed(h); h.attrs[h.preset] += T.hero.levelFree; }
  h.hp = 1e9;
  mod?.(h);
  return buildHeroUnit(h, level);
}

describe('theme order (Q2 a, Q3 a)', () => {
  it('a deck shows every theme once before any repeats, and never repeats across the reshuffle', () => {
    const rng = Rng.seed(7);
    const deck: ThemeId[] = [];
    let last: ThemeId | undefined;
    const seen: ThemeId[] = [];
    for (let i = 0; i < 30; i++) { last = drawTheme(rng, deck, last); seen.push(last); }
    for (let i = 0; i < 30; i += 3) expect(new Set(seen.slice(i, i + 3)).size).toBe(3);
    for (let i = 1; i < 30; i++) expect(seen[i]).not.toBe(seen[i - 1]);
  });

  it('the scripted first run stays in the Mire; later runs use the deck', () => {
    const g = new Game(newGame(3));
    g.startRun();
    expect(g.s.run!.region.theme).toBe('mire');
    g.s.run!.stepIdx = g.s.run!.region.steps.length - 1;
    (g as any).advanceCursor();
    expect(g.s.run!.region.theme).toBe('mire');
    const g2 = new Game(newGame(4));
    g2.s.falls = 1;
    const themes = new Set<string>();
    g2.startRun();
    themes.add(g2.s.run!.region.theme);
    for (let i = 0; i < 2; i++) { g2.s.run!.stepIdx = g2.s.run!.region.steps.length - 1; (g2 as any).advanceCursor(); themes.add(g2.s.run!.region.theme); }
    expect(themes.size).toBe(3);
  });

  it('a v2 save with a run in progress loads with an empty deck', () => {
    const s: any = JSON.parse(JSON.stringify(newGame(1)));
    const g = new Game(s);
    g.startRun();
    const old: any = JSON.parse(JSON.stringify(g.s));
    old.v = 2;
    delete old.run.themeDeck;
    const up = deserialize(JSON.stringify(old));
    expect(up.v).toBe(SAVE_VERSION);
    expect(up.run!.themeDeck).toEqual([]);
  });
});

describe('every theme plays', () => {
  it('builds and finishes every kind of fight in every theme without errors', () => {
    for (const id of THEME_IDS) {
      for (const kind of ['fight', 'elite', 'boss', 'warden'] as const) {
        for (let seed = 1; seed <= 3; seed++) {
          const rng = Rng.seed(seed);
          const b = new Battle({ tier: 1, rng, ...THEMES[id].battle() });
          for (const c of ['justiciar', 'wildwalker', 'rustmancer', 'zealot']) b.add(hero(c, 20));
          for (const e of THEMES[id].encounter(rng, kind, 1, false, 0)) b.add(e);
          const r = b.runToEnd(400);
          expect(['won', 'lost']).toContain(r.result);
        }
      }
    }
  });
});

describe('region rules', () => {
  it('Foundry armor +20% for both sides', () => {
    const plain = new Battle({ tier: 1, rng: Rng.seed(1) });
    const foundry = new Battle({ tier: 1, rng: Rng.seed(1), ...THEMES.foundry.battle() });
    const t1 = plain.add(dummy(1, { armor: 50 }));
    const t2 = foundry.add(dummy(1, { armor: 50 }));
    expect(foundry.armorOf(t2) / plain.armorOf(t1)).toBeCloseTo(1.2);
  });
  it('Crypt healing −30% for both sides', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1), ...THEMES.crypt.battle() });
    const u = b.add(dummy(0));
    u.hp = 100;
    expect(b.heal(undefined, u, 100)).toBeCloseTo(70);
  });
});

describe('Foundry and Crypt mechanics', () => {
  it('a Scrap Golem pulls itself back together once', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const a = b.add(dummy(0, { accuracy: 1e9, physPower: 1e6 }));
    const g = b.add(scrapGolem({ tier: 1 }));
    b.hit(a, g, { pct: 1, canEvade: false });
    expect(g.alive).toBe(true);
    expect(b.hpFrac(g)).toBeCloseTo(T.foundry.golemReassemble);
    b.hit(a, g, { pct: 1, canEvade: false });
    expect(g.alive).toBe(false);
  });
  it('a Bone Knight blocks the first hit every 5 s', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const a = b.add(dummy(0, { accuracy: 1e9 }));
    const k = b.add(boneKnight({ tier: 1 }));
    expect(b.hit(a, k, { pct: 1 }).blocked).toBe(true);
    expect(b.hit(a, k, { pct: 1, canEvade: false }).dmg).toBeGreaterThan(0);
  });
  it('a Gravedigger raises a fallen enemy as a zombie, once', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    b.add(dummy(0, { maxHp: 1e9 })).hp = 1e9;
    const gd = b.add(gravedigger({ tier: 1 }));
    gd.weapon.dmg = 0;
    const corpse = b.add(dummy(1, { maxHp: 400 }));
    corpse.alive = false;
    corpse.hp = 0;
    b.start();
    for (let i = 0; i < 90; i++) b.step(0.1);
    const z = b.units.filter((u) => u.flags.has('zombie'));
    expect(z.length).toBe(1);
    expect(z[0].base.maxHp).toBe(200);
    expect(b.raisable(corpse)).toBe(false);
  });
});

describe('Wildwalker', () => {
  it('Bear Form moves it to the front row with +30% armor; Stag to the back', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const w = b.add(hero('wildwalker', 10, (h) => { h.actives = ['bear-form', 'stag-form', null, null]; h.row = 'back'; }));
    b.add(dummy(1, { maxHp: 1e9 })).hp = 1e9;
    b.start();
    const armor0 = b.stat(w, 'armor');
    w.skills[0].cd = 0;
    for (let i = 0; i < 2; i++) b.step(0.1);
    expect(formOf(w)).toBe('bear');
    expect(w.row).toBe('front');
    expect(b.stat(w, 'armor')).toBeCloseTo(armor0 * 1.3);
    w.skills[1].cd = 0;
    b.step(0.1);
    expect(formOf(w)).toBe('stag');
    expect(w.row).toBe('back');
  });
  it('Pounce: the first hit after shifting into Wolf is a crit', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(2) });
    const w = b.add(hero('wildwalker', 10, (h) => { h.actives = ['wolf-form', null, null, null]; }));
    const t = b.add(dummy(1, { maxHp: 1e9 }));
    t.hp = 1e9;
    b.start();
    w.skills[0].cd = 0;
    b.step(0.1);
    expect(formOf(w)).toBe('wolf');
    const r = b.hit(w, t, { pct: 1, canEvade: false });
    expect(r.crit).toBeGreaterThan(0);
  });
});

describe('Rustmancer', () => {
  const lab = (actives: (string | null)[], level = 10) => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const r = b.add(hero('rustmancer', level, (h) => { h.actives = actives; }));
    const e = b.add(dummy(1, { maxHp: 1e9 }));
    e.hp = 1e9;
    e.weapon.dmg = 0;
    b.start();
    for (const s of r.skills) s.cd = 0;
    return { b, r };
  };
  it('pays Parts for constructs, and gains 1 every 12 s', () => {
    const { b, r } = lab(['iron-sentinel', null, null, null]);
    expect(r.res.parts).toBe(3);
    b.step(0.1);
    expect(constructsOf(b, r)).toHaveLength(1);
    expect(r.res.parts).toBeCloseTo(1, 1);
    r.skills[0].cd = 0;
    for (let i = 0; i < 110; i++) b.step(0.1); // 11 s: 1 Part left over, not enough yet
    expect(constructsOf(b, r)).toHaveLength(1);
    for (let i = 0; i < 12; i++) b.step(0.1);
    expect(constructsOf(b, r)).toHaveLength(2);
  });
  it('Salvage gives back half the cost when a construct falls apart', () => {
    const { b, r } = lab(['bolt-turret', null, null, null]);
    b.step(0.1);
    r.skills[0].cd = 99;
    const before = r.res.parts;
    b.dissolve(constructsOf(b, r)[0]);
    expect(r.res.parts - before).toBeCloseTo(0.5);
  });
  it('saves for an earlier, costlier skill; a later cheap one waits', () => {
    const run = (order: string[]) => {
      const { b, r } = lab([...order, null, null]);
      r.res.parts = 1;
      b.step(0.1);
      return constructsOf(b, r).map((c) => c.name);
    };
    expect(run(['iron-sentinel', 'bolt-turret'])).toEqual([]);
    expect(run(['bolt-turret', 'iron-sentinel'])).toEqual(['Bolt Turret']);
  });
  it('stops building at the cap of 5; constructs are weak', () => {
    const { b, r } = lab(['iron-sentinel', null, null, null]);
    for (let i = 0; i < 8; i++) { r.res.parts = 6; r.skills[0].cd = 0; b.step(0.1); }
    const cs = constructsOf(b, r);
    expect(cs).toHaveLength(5);
    expect(b.maxHp(cs[0])).toBe(Math.round((b.maxHp(r) * 1.5 + 2 * b.stat(r, 'magicPower')) * 0.175));
    expect(r.skills[0].def.desc).toContain('26.2% of his max HP');
    expect(r.skills[0].def.desc).toContain('30% magic damage');
    expect(r.skills[0].def.desc).toContain('Costs 2 Parts');
  });
  it('constructs are targetable and end with the fight', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const r = b.add(hero('rustmancer', 10, (h) => { h.actives = ['iron-sentinel', null, null, null]; }));
    b.add(dummy(1, { maxHp: 1e9 })).hp = 1e9;
    b.start();
    r.skills[0].cd = 0;
    b.step(0.1);
    const [c] = constructsOf(b, r);
    expect(c.row).toBe('front');
    expect(c.targetWeight).toBe(2);
    expect(b.partyOf(r)).not.toContain(c);
  });
});

describe('Justiciar', () => {
  it('Guard shields the lowest-HP ally; Mercy heals from damage she takes', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const j = b.add(hero('justiciar', 10));
    const ally = b.add(dummy(0, { maxHp: 1000 }));
    b.add(dummy(1, { maxHp: 1e9 })).hp = 1e9;
    b.start();
    ally.hp = 300;
    for (let i = 0; i < 12; i++) b.step(0.1);
    expect(ally.res.guard).toBeGreaterThan(0);
    expect(ally.res.guard).toBeCloseTo(b.stat(j, 'physPower') * 0.65); // U2 (0.7)
    expect(ally.ward).toBeGreaterThan(0);
    const before = ally.hp;
    b.loseHp(j, 40, undefined, 'test');
    expect(ally.hp - before).toBeCloseTo(6); // Mercy: 15%
  });
  it('Intervene sends hits aimed at the covered ally to her', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const j = b.add(hero('justiciar', 10));
    const ally = b.add(dummy(0, { maxHp: 1000 }));
    const e = b.add(dummy(1, { accuracy: 1e9, maxHp: 1e9 }));
    ally.res.coverT = 5;
    ally.res.coverBy = j.uid;
    const before = j.hp + j.ward;
    b.hit(e, ally, { pct: 1, canEvade: false });
    expect(ally.hp).toBe(1000);
    expect(j.hp + j.ward).toBeLessThan(before);
  });
});
