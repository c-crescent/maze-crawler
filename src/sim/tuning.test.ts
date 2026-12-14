import { afterEach, describe, expect, it } from 'vitest';
import { getTuning, listTuning, resetTuning, setTuning, TUNING } from './tuning';
import { depthFactor, mitigation } from './formulas';

afterEach(() => resetTuning());

describe('tuning', () => {
  it('overrides change what the game reads, and reset undoes them', () => {
    expect(mitigation(100, 1)).toBeCloseTo(0.5);
    setTuning('combat.armorK', 300);
    expect(mitigation(100, 1)).toBeCloseTo(0.25);
    setTuning('scaling.tierStep', 2);
    expect(depthFactor(3)).toBe(5);
    resetTuning();
    expect(getTuning('combat.armorK')).toBe(100);
    expect(depthFactor(3)).toBe(3);
  });
  it('rejects paths that are not numbers', () => {
    expect(() => setTuning('combat.nope', 1)).toThrow();
    expect(() => setTuning('enemies.mult', 1)).toThrow();
    expect(() => setTuning('combat.armorK', NaN)).toThrow();
  });
  it('lists every tunable number', () => {
    const paths = listTuning().map((t) => t.path);
    expect(paths).toContain('enemies.mult.boss.hp');
    expect(paths).toContain('mire.toxinPerStack');
    expect(paths.length).toBeGreaterThan(80);
  });
  it('keeps references valid after a reset', () => {
    const mult = TUNING.enemies.mult;
    setTuning('enemies.mult.boss.hp', 9);
    resetTuning();
    expect(mult.boss.hp).toBe(6);
  });
});
