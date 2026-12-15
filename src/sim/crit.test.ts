import { TUNING } from './tuning';
// 0.7: Agility scales crits, crit tiers, and crit resistance.
import { describe, expect, it } from 'vitest';
import { Battle, makeUnit, zeroStats, type Stats } from './battle';
import { aim } from './formulas';
import { heroBaseStats, newHero } from './hero';
import { Rng } from './rng';
import { THEMES } from '../content/regions';

const fighter = (side: 0 | 1, base: Partial<Stats>) => {
  const u = makeUnit({ name: side ? 'Foe' : 'Hero', side, row: 'front', kind: side ? 'enemy' : 'hero', base: { ...zeroStats(), maxHp: 1e6, ...base }, weapon: { dmg: 100, offDmg: 0, interval: 99, ranged: false, magic: false } });
  u.hp = 1e6;
  return u;
};
const average = (crit: number, critDmg: number, foe: Partial<Stats> = {}) => {
  const b = new Battle({ tier: 1, rng: Rng.seed(7) });
  const me = b.add(fighter(0, { crit, critDmg })), t = b.add(fighter(1, foe));
  let sum = 0;
  for (let i = 0; i < 4000; i++) { t.hp = 1e6; sum += b.hit(me, t, { pct: 1, canEvade: false }).dmg; }
  return sum / 4000 / 100;
};

describe('crits from Agility', () => {
  it('each point gives +2% crit chance and +1% crit damage', () => {
    const h = newHero('wildwalker');
    const before = heroBaseStats(h);
    h.attrs.agi += 10;
    const after = heroBaseStats(h);
    expect(after.crit - before.crit).toBeCloseTo(0.2);
    expect(after.critDmg - before.critDmg).toBeCloseTo(0.1);
  });
  it('the Stalker gets the normal crit damage from Agility again (U2)', () => {
    const h = newHero('stalker');
    const before = heroBaseStats(h).critDmg;
    h.attrs.agi += 10;
    expect(heroBaseStats(h).critDmg - before).toBeCloseTo(0.1);
  });
  it("a character's own damage and HP numbers apply (U2)", () => {
    const own = TUNING.hero.characters;
    for (const id of ['pistoleer', 'ravager', 'ironclad', 'zealot'] as const) expect(heroBaseStats(newHero(id)).dmgPct).toBeCloseTo(own[id].dmg - 1);
    const iron = newHero('ironclad');
    expect(heroBaseStats(iron).maxHp).toBeCloseTo(iron.attrs.vit * 10 * own.ironclad.hp);
    // `power` scales physical and magic power.
    const z = newHero('zealot'), keep = own.zealot.power;
    const scaled = heroBaseStats(z).magicPower;
    own.zealot.power = 1;
    expect(scaled).toBeCloseTo(heroBaseStats(z).magicPower * keep);
    own.zealot.power = keep;
  });
  it('a hit reaches red crits past 200% chance', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    const me = b.add(fighter(0, { crit: 3 })), t = b.add(fighter(1, {}));
    expect(b.hit(me, t, { pct: 1, canEvade: false }).crit).toBe(3);
    expect(t.lastHit!.crit).toBe(3);
  });
  it('crit resistance halves the extra damage whatever the crit damage is', () => {
    expect(average(1, 0)).toBeCloseTo(1.5, 1);
    expect(average(1, 1)).toBeCloseTo(2.5, 1);
    expect(average(1, 1, { critResist: 0.5 })).toBeCloseTo(1.75, 1);
    expect(average(2, 1, { critResist: 0.5 })).toBeCloseTo(2.5, 1);
  });
  it('the Veil Hulk has it', () => {
    const found = Array.from({ length: 40 }, (_, s) => THEMES.abyss.encounter(Rng.seed(s + 1), 'fight', 1, false, 0)).flat().find((u) => u.species === 'Veil Hulk')!;
    expect(found.base.critResist).toBe(0.5);
  });
});

describe('accuracy and evasion from Agility (Q1 a, Q2 a)', () => {
  it('accuracy cancels evasion first; the rest is excess, and fades with depth', () => {
    const none = aim(10, 0, 1);
    expect(none.miss).toBeCloseTo(10 / 110);
    expect(none.over).toBe(0);
    const some = aim(10, 50, 1);
    expect(some.miss).toBe(0);
    expect(some.over).toBeCloseTo(0.5 - 10 / 110);
    expect(aim(50, 50, 5).over).toBeLessThan(aim(10, 50, 1).over); // the same enemy type, deeper
  });
  it('each 1% past a sure hit adds 3% crit damage', () => {
    const b = new Battle({ tier: 1, rng: Rng.seed(7) });
    const me = b.add(fighter(0, { crit: 1, accuracy: 50 })), t = b.add(fighter(1, {}));
    let sum = 0;
    for (let i = 0; i < 4000; i++) { t.hp = 1e6; sum += b.hit(me, t, { pct: 1 }).dmg; }
    expect(sum / 4000 / 100).toBeCloseTo(1.5 + 0.5 * 3, 1);
  });
  const evaded = (from: 0 | 1, o: object) => {
    const b = new Battle({ tier: 1, rng: Rng.seed(3) });
    const src = b.add(fighter(from, {})), t = b.add(fighter((1 - from) as 0 | 1, { evasion: 100 }));
    let n = 0;
    for (let i = 0; i < 4000; i++) { t.hp = 1e6; if (b.hit(src, t, { pct: 0.01, ...o }).evaded) n++; }
    return n / 4000;
  };
  it('the party evades magic and area hits at half chance; enemies never do', () => {
    expect(evaded(1, {})).toBeCloseTo(0.5, 1);
    expect(evaded(1, { type: 'magic' })).toBeCloseTo(0.25, 1);
    expect(evaded(1, { aoe: true })).toBeCloseTo(0.25, 1);
    expect(evaded(0, { type: 'magic' })).toBe(0);
    expect(evaded(0, { aoe: true })).toBe(0);
  });
  it("an attack that can't be evaded always lands", () => {
    expect(evaded(1, { canEvade: false })).toBe(0);
    expect(evaded(1, { canEvade: false, aoe: true })).toBe(0);
  });
  it('each point of Agility gives +4 evasion', () => {
    const h = newHero('stalker');
    const before = heroBaseStats(h).evasion;
    h.attrs.agi += 10;
    expect(heroBaseStats(h).evasion - before).toBeCloseTo(40);
  });
});
