import { describe, expect, it } from 'vitest';
import {
  cooldownRate, depthFactor, effectiveCooldown, evadeChance, mitigation, rollCrit, tierOf, xpToNext,
} from './formulas';

describe('depth and tiers', () => {
  it('steps +100% of base per tier (FA b)', () => {
    expect(depthFactor(1)).toBe(1);
    expect(depthFactor(5)).toBe(5);
    expect(depthFactor(20)).toBe(20);
  });
  it('maps depth to tier in blocks of 10 regions', () => {
    expect(tierOf(0)).toBe(1);
    expect(tierOf(9)).toBe(1);
    expect(tierOf(10)).toBe(2);
  });
});

describe('armor and evasion (GDD examples)', () => {
  it('40 armor gives -29% in tier 1, 150 armor gives -23% in tier 5', () => {
    expect(mitigation(40, 1)).toBeCloseTo(0.2857, 3);
    expect(mitigation(150, 5)).toBeCloseTo(0.2308, 3);
  });
  it('15 evasion vs 100 accuracy is 13%, 60 is 38%, 78 is 44%', () => {
    expect(evadeChance(15, 100)).toBeCloseTo(0.13, 2);
    expect(evadeChance(60, 100)).toBeCloseTo(0.375, 3);
    expect(evadeChance(78, 100)).toBeCloseTo(0.438, 2);
  });
});

describe('crits', () => {
  it('crits x1.5 below 100%', () => {
    expect(rollCrit(0.3, 0, 0.1)).toEqual({ mult: 1.5, level: 1 });
    expect(rollCrit(0.3, 0, 0.5)).toEqual({ mult: 1, level: 0 });
  });
  it('past 100% each tier adds the extra damage again: overcrit, then red crit, with no cap', () => {
    expect(rollCrit(1.3, 0, 0.2)).toEqual({ mult: 2, level: 2 });
    expect(rollCrit(1.3, 0, 0.5)).toEqual({ mult: 1.5, level: 1 });
    expect(rollCrit(2.3, 0, 0.2)).toEqual({ mult: 2.5, level: 3 });
    expect(rollCrit(2.3, 0, 0.5)).toEqual({ mult: 2, level: 2 });
    expect(rollCrit(4, 0, 0.5)).toEqual({ mult: 3, level: 4 });
  });
  it('+crit damage adds to the extra damage of every tier; crit resistance takes a share off it', () => {
    expect(rollCrit(1.5, 0.5, 0.1).mult).toBe(3);
    expect(rollCrit(1.5, 0.5, 0.1, 0.5).mult).toBe(2);
    expect(rollCrit(0.5, 0.5, 0.9, 0.5).mult).toBe(1);
  });
});

describe('haste', () => {
  it('cuts cooldowns directly, capped at 75%', () => {
    expect(effectiveCooldown(10, 0.5, 0)).toBe(5);
    expect(effectiveCooldown(10, 2, 0)).toBe(2.5);
    expect(cooldownRate(2, 0)).toBe(4);
  });
  it('slow subtracts from haste and at most doubles cooldowns', () => {
    expect(effectiveCooldown(10, 0, 0.3)).toBeCloseTo(13);
    expect(effectiveCooldown(10, 0, 5)).toBe(20);
  });
});

describe('levels', () => {
  it('uses 50 x level^1.2', () => {
    expect(xpToNext(1)).toBe(50);
    expect(xpToNext(10)).toBe(Math.round(50 * Math.pow(10, 1.2)));
  });
});

describe('XP curve (FA b)', () => {
  it('is gentle up to level 10, then costs (level / 10)^3 more', () => {
    expect(xpToNext(10)).toBe(Math.round(50 * Math.pow(10, 1.2)));
    expect(xpToNext(20)).toBe(Math.round(50 * Math.pow(20, 1.2) * 8));
  });
});
