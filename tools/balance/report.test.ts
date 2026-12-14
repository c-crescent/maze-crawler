import { afterEach, describe, expect, it } from 'vitest';
import { resetTuning } from '../../src/sim/tuning';
import { printReport, runBalance } from './report';

afterEach(() => resetTuning());

describe('balance runner', () => {
  it('plays, records every party member, and checks the targets', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {} });
    expect(r.runs).toHaveLength(2);
    expect(r.runs[0].firstRun).toBe(true);
    expect(r.fights.length).toBeGreaterThan(5);
    for (const id of ['ravager', 'pistoleer', 'zealot']) expect(r.heroes[id].dealt).toBeGreaterThan(0);
    expect(r.targets.length).toBeGreaterThan(8);
    const text = printReport(r);
    expect(text).toContain('TARGETS');
    expect(text).toContain('Ravager: where it comes from');
  });
  it('runs the roster lab over every character and theme, and plays a chosen party', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, party: ['justiciar', 'wildwalker', 'rustmancer', 'zealot'] });
    expect(r.lab.roster).toHaveLength(7 * 3 * 3);
    for (const id of ['justiciar', 'wildwalker', 'rustmancer']) expect(r.heroes[id].dealt).toBeGreaterThan(0);
    expect(printReport(r)).toContain('LAB · roster');
  });
  it('fills skill slots and upgrades gear with the sensible policy', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {} });
    const used = Object.keys(r.heroes.ravager.bySource);
    expect(used).toContain('gnash'); // the build's second active, from level 5
  });
});
