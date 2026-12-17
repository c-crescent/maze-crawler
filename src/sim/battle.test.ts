import { describe, expect, it } from 'vitest';
import { Battle } from './battle';
import { Rng } from './rng';
import { TUNING } from './tuning';
import { buildHeroUnit, newHero } from './hero';
import { battle, dummy } from './testkit';
import { mireEncounter } from '../content/mire';

describe('hit pipeline', () => {
  it('applies armor mitigation (40 armor → 28.57% less)', () => {
    const b = battle();
    const a = b.add(dummy(0, { accuracy: 1e9 }));
    const t = b.add(dummy(1, { armor: 40 }));
    let total = 0;
    const n = 400;
    for (let i = 0; i < n; i++) { t.hp = 1000; total += b.hit(a, t, { pct: 1, noCrit: true }).dmg; }
    // base 10 × (1 − 40/140) ≈ 7.14, variance averages out
    expect(total / n).toBeGreaterThan(6.9);
    expect(total / n).toBeLessThan(7.4);
  });
  it("spells and area attacks can't be evaded", () => {
    const b = battle();
    const a = b.add(dummy(0, { magicPower: 50 }));
    const t = b.add(dummy(1, { evasion: 1e9, maxHp: 1e9 }));
    t.hp = 1e9;
    for (let i = 0; i < 50; i++) {
      expect(b.hit(a, t, { pct: 1, type: 'magic' }).evaded).toBe(false);
      expect(b.hit(a, t, { pct: 1, aoe: true }).evaded).toBe(false);
    }
    expect(b.hit(a, t, { pct: 1 }).evaded).toBe(true);
  });
  it('ward absorbs damage first', () => {
    const b = battle();
    const a = b.add(dummy(1, { accuracy: 1e9, physPower: 90 }));
    const t = b.add(dummy(0));
    t.ward = 1e6;
    b.hit(a, t, { pct: 1, noCrit: true });
    expect(t.hp).toBe(1000);
    expect(t.ward).toBeLessThan(1e6);
  });
});

describe('statuses', () => {
  it('bosses are immune to stuns for 8 s after a stun', () => {
    const b = battle();
    const boss = b.add(dummy(1, { maxHp: 1e9 }));
    boss.hp = 1e9;
    boss.weapon.dmg = 0;
    b.add(dummy(0, { maxHp: 1e9 })).hp = 1e9;
    boss.boss = true;
    expect(b.stunUnit(boss, 1)).toBe(true);
    for (let i = 0; i < 50; i++) b.step(0.1); // 5 s
    expect(b.stunUnit(boss, 1)).toBe(false);
    for (let i = 0; i < 45; i++) b.step(0.1); // 9.5 s total, past 1 + 8
    expect(b.stunUnit(boss, 1)).toBe(true);
  });
  it('a damage over time refreshes and keeps the stronger', () => {
    const b = battle();
    const a = b.add(dummy(0));
    const t = b.add(dummy(1));
    b.addDot(a, t, { id: 'x', total: 40, seconds: 4, type: 'phys', label: 'x' });
    b.addDot(a, t, { id: 'x', total: 20, seconds: 4, type: 'phys', label: 'x' });
    expect(t.dots).toHaveLength(1);
    expect(t.dots[0].perSec).toBe(10);
  });
  it('cleanse removes damage over time, stun, silence and slows', () => {
    const b = battle();
    const a = b.add(dummy(0));
    const t = b.add(dummy(1));
    b.addDot(a, t, { id: 'x', total: 40, seconds: 4, type: 'phys', label: 'x' });
    b.stunUnit(t, 3); b.silenceUnit(t, 3); b.slow(t, 0.3, 3);
    b.cleanse(t);
    expect(t.dots).toHaveLength(0);
    expect(t.stun).toBe(0);
    expect(t.silence).toBe(0);
    expect(b.stat(t, 'slow')).toBe(0);
  });
  it('taunts override target weights', () => {
    const b = battle();
    const e = b.add(dummy(1));
    const front = b.add(dummy(0, {}, 'front'));
    const back = b.add(dummy(0, {}, 'back'));
    b.addTaunt(back, 5);
    for (let i = 0; i < 20; i++) expect(b.pickTarget(e)).toBe(back);
    void front;
  });
});

describe('the four characters', () => {
  it('each wins a level-1 Lowmere fight with their first domain skill and no errors', () => {
    for (const id of ['ravager', 'pistoleer', 'zealot', 'obsidian']) {
      const rng = Rng.seed(3);
      const b = new Battle({ tier: 1, rng, dotMult: TUNING.mire.dotMult });
      for (const pid of ['ravager', 'pistoleer', 'zealot', id]) {
        const h = newHero(pid);
        b.add(buildHeroUnit(h, 1));
      }
      for (const e of mireEncounter(rng, 'fight', 1)) b.add(e);
      const r = b.runToEnd(300);
      expect(r.result).toBe('won');
    }
  });
  it('every skill fires in a fight without throwing', async () => {
    const { activePool, passivePool } = await import('./hero');
    for (const id of ['ravager', 'pistoleer', 'zealot', 'obsidian']) {
      const acts = activePool(id);
      const pass = passivePool(id);
      for (let i = 0; i < acts.length; i += 4) {
        const rng = Rng.seed(i + 1);
        const b = new Battle({ tier: 1, rng, dotMult: TUNING.mire.dotMult });
        const h = newHero(id);
        h.actives = acts.slice(i, i + 4).map((s) => s.id);
        h.passives = pass.slice((i / 4) * 3 % pass.length, ((i / 4) * 3 % pass.length) + 3).map((s) => s.id);
        b.add(buildHeroUnit(h, 40));
        b.add(buildHeroUnit(newHero(id === 'zealot' ? 'ravager' : 'zealot'), 1));
        for (const e of mireEncounter(rng, 'elite', 1)) b.add(e);
        expect(() => b.runToEnd(120)).not.toThrow();
      }
    }
  });
  it('the Drowned Suitor and the Leech Mother run their mechanics', () => {
    for (const kind of ['boss', 'warden'] as const) {
      const rng = Rng.seed(5);
      const lines: string[] = [];
      const b = new Battle({ tier: 1, rng, dotMult: TUNING.mire.dotMult, log: (l) => lines.push(l.text) });
      // A sturdy test party, so every mechanic gets time to show.
      for (const id of ['ravager', 'pistoleer', 'zealot', 'obsidian']) {
        const u = b.add(buildHeroUnit(newHero(id), 1));
        u.base.maxHp *= 20;
        u.hp = u.base.maxHp;
      }
      for (const e of mireEncounter(rng, kind, 1)) b.add(e);
      b.runToEnd(400);
      if (kind === 'warden') {
        expect(lines.some((l) => l.includes('engulfs'))).toBe(true);
        expect(lines.some((l) => l.includes('water rises'))).toBe(true);
      } else {
        expect(lines.some((l) => l.includes('Leech Swarms'))).toBe(true);
      }
    }
  });
});

describe('passive stat bonuses at fight start', () => {
  it('Deep Ward fills the bigger ward, and Thick Hide starts the fight at the bigger max HP', () => {
    const z = newHero('zealot');
    z.passives = ['deep-ward', null, null];
    const r = newHero('ravager');
    r.passives = ['thick-hide', null, null];
    const b = battle();
    const zu = b.add(buildHeroUnit(z, 10));
    const ru = b.add(buildHeroUnit(r, 10));
    b.add(dummy(1));
    b.start();
    expect(zu.ward).toBeCloseTo(b.stat(zu, 'wardMax'));
    expect(ru.hp).toBeCloseTo(b.maxHp(ru));
    expect(b.maxHp(ru)).toBeGreaterThan(r.hp);
  });
  it('carries HP between fights as a share of max HP', async () => {
    const { syncHeroFromUnit, maxHpOf } = await import('./hero');
    const r = newHero('ravager');
    r.passives = ['thick-hide', null, null];
    r.hp = Math.round(maxHpOf(r) / 2);
    const b = battle();
    const u = b.add(buildHeroUnit(r, 10));
    b.add(dummy(1));
    b.start();
    expect(b.hpFrac(u)).toBeCloseTo(0.5, 2);
    syncHeroFromUnit(r, u, b);
    expect(r.hp).toBe(Math.round(maxHpOf(r) / 2));
  });
  it('Dominion also reaches enemies that join mid-fight', () => {
    const z = newHero('zealot');
    z.passives = ['dominion', null, null];
    const b = battle();
    const zu = b.add(buildHeroUnit(z, 10));
    b.add(dummy(1));
    b.start();
    const late = b.add(dummy(1));
    b.step(0.1);
    expect(b.hasBuff(late, 'dominion')).toBe(true);
    void zu;
  });
});

describe('revision answers (EM, EN)', () => {
  it("silence pauses the Leech Mother's Leech Call, and Toll of Silence delays it (EM a)", async () => {
    const { mireMother } = await import('../content/mire');
    const b = battle();
    b.add(dummy(0, { maxHp: 1e6 }));
    const m = b.add(mireMother({ tier: 1 }));
    b.start();
    const call = m.skills.find((s) => s.def.id === 'leech-call')!;
    expect(call.cd).toBe(12);
    m.silence = 30;
    for (let i = 0; i < 150; i++) b.step(0.1); // 15 s: the cooldown runs out, but it can't fire
    expect(b.side(1).length).toBe(1);
    m.silence = 0;
    b.step(0.1);
    expect(b.side(1).length).toBe(3);
    expect(call.cd).toBeCloseTo(12);
  });
  it('the Pistoleer fires the twin volley only with a gun in each hand (EN a)', async () => {
    const { makeItem } = await import('./items');
    const shots = (main: string, off?: string) => {
      const p = newHero('pistoleer');
      p.gear.main = makeItem(main, 1);
      p.gear.off = off ? makeItem(off, 1) : undefined;
      const b = battle(2);
      const u = b.add(buildHeroUnit(p, 1));
      b.add(dummy(1, { maxHp: 1e6 }));
      let n = 0;
      u.hooks.push({ onHit: (_b, _u, _t, _r, o) => { if (o.tag === 'shot') n++; } });
      b.start();
      for (let i = 0; i < 100; i++) b.step(0.1);
      return n;
    };
    expect(shots('gun', 'gun')).toBeGreaterThan(0);
    expect(shots('dagger')).toBe(0);
    expect(shots('gun')).toBe(0);
  });
});

describe('battle log', () => {
  it('marks a fallen party member as a loss and a fallen enemy as a kill', () => {
    const lines: { text: string; kind?: string }[] = [];
    const b = new Battle({ tier: 1, rng: Rng.seed(1), log: (l) => lines.push(l) });
    const hero = b.add(dummy(0, { accuracy: 1e9 }));
    const zombie = b.add({ ...dummy(0), name: 'zombie', kind: 'summon' });
    const foe = b.add(dummy(1, { accuracy: 1e9 }));
    const other = b.add({ ...dummy(1), name: 'other' });
    const fell = (u: typeof hero, by: typeof hero) => { u.hp = 1; b.hit(by, u, { pct: 5, noCrit: true }); return lines.find((l) => l.text === `${u.name} falls.`); };
    expect(fell(zombie, foe)).toMatchObject({ text: 'zombie falls.', kind: undefined });
    expect(fell(other, hero)?.kind).toBe('kill');
    expect(fell(hero, foe)?.kind).toBe('loss');
  });
});
