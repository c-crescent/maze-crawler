import { afterEach, describe, expect, it } from 'vitest';
import { resetTuning } from '../../src/sim/tuning';
import { printReport, runBalance } from './report';

afterEach(() => resetTuning());

describe('balance runner', () => {
  it('plays, records every party member, and checks the targets', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, labFights: 2 });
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
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, labFights: 2, party: ['justiciar', 'wildwalker', 'rustmancer', 'zealot'] });
    expect(r.lab.roster).toHaveLength(12 * 6 * 3);
    for (const id of ['justiciar', 'wildwalker', 'rustmancer']) expect(r.heroes[id].dealt).toBeGreaterThan(0);
    expect(printReport(r)).toContain('LAB · roster');
  });
  it('--parties plays one party per attribute and checks how even they are', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 5, policy: 'sensible', overrides: {}, labFights: 1, parties: true });
    expect(r.parties!.map((p) => p.name)).toEqual(['mixed', '4 str', '4 agi', '4 int']);
    expect(r.targets.filter((t) => t.name.includes('against mixed'))).toHaveLength(3);
    expect(r.lab.levels).toHaveLength(12 * 3);
    const text = printReport(r);
    for (const x of ['PARTIES', 'LAB · by level', 'NORMAL FIGHTS around each Warden', 'Second run: time']) expect(text).toContain(x);
  });
  it('fills skill slots and upgrades gear with the sensible policy', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, labFights: 2 });
    const used = Object.keys(r.heroes.ravager.bySource);
    expect(used).toContain('gnash'); // the build's second active, from level 5
  });
});
