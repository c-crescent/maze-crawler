// 0.7: the affix rework (affix-plan.md): special affixes in fights, party-wide ones, rerolls by side, the v5 → v6 save.
import { describe, expect, it } from 'vitest';
import { Game, newGame, SAVE_VERSION } from './game';
import { AFFIXES, itemHooks, makeItem, makeUnique, rollItem, type AffixKey, type Item } from './items';
import { heroBaseStats } from './hero';
import { deserialize } from './save';
import { Rng } from './rng';
import { TUNING as T } from './tuning';
import { battle, dummy, heroAt, run } from './testkit';
import type { Unit } from './battle';

const trinket = (k: AffixKey, roll = 0.5, tier = 1): Item => makeItem('ring', tier, 'uncommon', [{ k, roll }]);
/** The Ravager with one special trinket, against a dummy enemy. */
function fight(k: AffixKey, foe: Partial<Unit['base']> = {}) {
  const b = battle();
  const u = b.add(heroAt('ravager', 10, (h) => { h.gear.t1 = trinket(k); }));
  const e = b.add(dummy(1, { maxHp: 1e6, ...foe }));
  return { b, u, e };
}

describe('special affixes in fights', () => {
  it('Opening Strike: +30% damage for the first 5 s', () => {
    const { b, u } = fight('openingStrike');
    b.start();
    const base = heroAt('ravager', 10);
    expect(b.stat(u, 'dmgPct') - base.base.dmgPct).toBeCloseTo(0.3);
    run(b, 5.5);
    expect(b.stat(u, 'dmgPct')).toBeCloseTo(base.base.dmgPct);
  });

  it('Glass Edge: +20% damage and −15% max HP, whatever the roll', () => {
    const plain = heroAt('ravager', 10);
    const { u } = fight('glassEdge');
    expect(u.base.maxHp).toBeCloseTo(plain.base.maxHp * 0.85);
    const b = battle();
    b.add(u);
    expect((1 + b.stat(u, 'dmgPct')) / (1 + plain.base.dmgPct)).toBeCloseTo(1.2); // the Ravager's own damage bonus multiplies it
  });

  it('Opening Ward: a shield worth 10% of max HP', () => {
    const { b, u } = fight('openingWard');
    b.start();
    expect(u.ward - b.stat(u, 'wardMax')).toBeCloseTo(b.maxHp(u) * 0.1);
  });

  it('Second Wind heals 15% once, on falling below 30%', () => {
    const b = battle();
    const u = b.add(dummy(0));
    u.hooks.push(...itemHooks(trinket('secondWind')));
    b.add(dummy(1));
    b.start();
    b.loseHp(u, b.maxHp(u) * 0.75, undefined, 'test');
    expect(b.hpFrac(u)).toBeCloseTo(0.4, 1);
    b.loseHp(u, b.maxHp(u) * 0.2, undefined, 'test');
    expect(b.hpFrac(u)).toBeCloseTo(0.2, 1);
  });

  it('Giantslayer: +10% against elites, bosses and Wardens only', () => {
    const { b, u, e } = fight('giantslayer');
    const o = { pct: 1 };
    for (const h of u.hooks) h.beforeHit?.(b, u, e, o);
    expect(o.pct).toBe(1);
    e.flags.add('elite');
    for (const h of u.hooks) h.beforeHit?.(b, u, e, o);
    expect(o.pct).toBeCloseTo(1.1);
  });

  it("First Blood: the first hit on each enemy crits, later ones don't have to", () => {
    const { b, u, e } = fight('firstBlood');
    b.start();
    expect(b.hit(u, e, { pct: 1, canEvade: false }).crit).toBeGreaterThan(0);
    const later = Array.from({ length: 20 }, () => b.hit(u, e, { pct: 1, canEvade: false }).crit);
    expect(later.some((c) => c === 0)).toBe(true);
  });

  it('Sundering: −3% armor a hit, up to 5 times', () => {
    const { b, u, e } = fight('sundering', { armor: 100 });
    b.start();
    for (let i = 0; i < 8; i++) b.hit(u, e, { pct: 1, canEvade: false });
    expect(b.stat(e, 'armor')).toBeCloseTo(100 * (1 - 0.15));
  });

  it('Rallying: allies in the same row get +5% damage', () => {
    const b = battle();
    const u = b.add(heroAt('ravager', 10, (h) => { h.gear.t1 = trinket('rallying'); }));
    const front = b.add(dummy(0, {}, 'front'));
    const back = b.add(dummy(0, {}, 'back'));
    b.add(dummy(1, { maxHp: 1e6 }));
    b.start();
    run(b, 0.2);
    expect(b.stat(front, 'dmgPct')).toBeCloseTo(0.05);
    expect(b.stat(back, 'dmgPct')).toBe(0);
    expect(u.row).toBe('front');
  });

  it('Last Light: allies heal 10% of max HP when the wearer falls', () => {
    const { b, u } = fight('lastLight');
    const ally = b.add(dummy(0));
    b.start();
    ally.hp = 500;
    b.loseHp(u, 1e9, undefined, 'test');
    expect(ally.hp).toBeCloseTo(600);
  });

  it('Mighty: +1% damage per 10 points of the item attribute, up to +20%', () => {
    const it = trinket('mighty');
    const [hk] = itemHooks(it);
    const b = battle();
    const u = b.add(dummy(0));
    u.res.str = 95;
    expect(hk.mods!(b, u)![0].flat).toBeCloseTo(0.09);
    u.res.str = 500;
    expect(hk.mods!(b, u)![0].flat).toBeCloseTo(0.2);
  });

  it('every special affix reads as text, and the combat ones build without errors', () => {
    for (const k of Object.keys(AFFIXES) as AffixKey[]) {
      const d = AFFIXES[k];
      if (!d.special) continue;
      expect(d.text, k).toBeDefined();
      const { b } = fight(k);
      b.start();
      run(b, 12);
    }
  });
});

describe('party-wide special affixes', () => {
  const camp = () => new Game(newGame(7));
  it('add up across the party to their caps', () => {
    const g = camp();
    const [a, b] = g.s.party;
    for (const id of [a, b]) for (const s of ['t1', 't2'] as const) g.s.heroes[id].gear[s] = trinket('prospector', 1);
    expect(g.partyBonus('prospector')).toBeCloseTo(0.5); // 4 × 12.5%, capped at 50%
    expect(g.goldFor(100)).toBe(150);
    g.s.heroes[a].gear.t1 = trinket('salvager', 0.5);
    expect(g.scrapFor(makeItem('sword', 2, 'rare'))).toBe(Math.round(T.rewards.scrap.rare * 2 * 1.15));
  });

  it('Lucky Find: drops come one rarity higher, Epic stays the top', () => {
    const rng = Rng.seed(2);
    const n: Record<string, number> = {};
    for (let i = 0; i < 3000; i++) { const it = rollItem(rng, 1, 0, 'sword', 1); n[it.rarity] = (n[it.rarity] ?? 0) + 1; }
    expect(n.common).toBeUndefined();
    expect(n.epic / 3000).toBeCloseTo(0.15, 1);
  });
});

describe('the Forge by side', () => {
  it('rerolls a prefix into a prefix, and a special into a special', () => {
    const g = new Game(newGame(7));
    g.s.scrap = 1e6;
    g.s.buildings.forge = 3;
    const it = makeItem('amulet', 1, 'epic', [{ k: 'leeching', roll: 0.5 }, { k: 'magicPower', roll: 0.5 }, { k: 'int', roll: 0.5 }, { k: 'haste', roll: 0.5 }]);
    g.s.pack.push(it);
    for (let i = 0; i < 30; i++) {
      for (let j = 0; j < 4; j++) expect(g.reroll(it.id, j)).toBeNull();
      const [s, p, ...q] = it.affixes.map((a) => AFFIXES[a.k]);
      expect(s.special && s.side === 'prefix').toBe(true);
      expect(!p.special && p.side === 'prefix').toBe(true);
      expect(q.every((d) => !d.special && d.side === 'suffix')).toBe(true);
      expect(new Set(it.affixes.map((a) => a.k)).size).toBe(4);
    }
  });

  it('warns when tempering puts a worn item past its wearer', () => {
    const g = new Game(newGame(7));
    const h = g.s.heroes.ravager;
    h.gear.armor = makeItem('plate', 1, 'rare', [{ k: 'armor', roll: 0.5 }, { k: 'vit', roll: 0.5 }]);
    expect(g.temperWarning(h.gear.armor)).toBeNull(); // the current tier is 1
    (g as any).currentTier = () => 10;
    expect(g.temperWarning(h.gear.armor)).toMatch(/needs 56 Strength/);
  });
});

describe('save v5 → v6', () => {
  it('drops stored requirements, gives uniques their new affixes, and drops unknown affixes', () => {
    const s: any = JSON.parse(JSON.stringify(newGame(1)));
    s.v = 5;
    const old = { ...makeUnique('overclock-coil', 1), req: 20, affixes: [{ k: 'haste', roll: 0.7 }, { k: 'crit', roll: 0.6 }] };
    const ring = { ...makeItem('ring', 1, 'rare'), req: 15, affixes: [{ k: 'foresight', roll: 0.2 }, { k: 'gone', roll: 0.5 }] };
    s.pack = [old, ring];
    const up = deserialize(JSON.stringify(s));
    expect(up.v).toBe(SAVE_VERSION);
    expect((up.pack[0] as any).req).toBeUndefined();
    expect(up.pack[0].affixes.map((a) => a.k)).toEqual(['haste', 'dmgPct', 'physPower']);
    expect(up.pack[1].affixes).toEqual([{ k: 'foresight', roll: 0.2 }]);
    expect(heroBaseStats(up.heroes.ravager).maxHp).toBeGreaterThan(0);
  });
});
