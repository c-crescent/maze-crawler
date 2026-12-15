import { afterEach, describe, expect, it } from 'vitest';
import { resetTuning } from '../../src/sim/tuning';
import { BALANCED_PARTIES, printReport, runBalance } from './report';
import { contributionLab, PARTIES } from './contribution';
import { CHARACTERS } from '../../src/content/characters';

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
  it('--parties covers every character, with every attribute in each party', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 5, policy: 'sensible', overrides: {}, labFights: 1, parties: true });
    expect(r.parties!.map((p) => p.name)).toEqual(['mixed', 'party 2', 'party 3']);
    expect(r.targets.filter((t) => t.name.includes('against mixed'))).toHaveLength(2);
    for (const [, p] of BALANCED_PARTIES) expect(new Set(p.map((id) => CHARACTERS[id].cls)).size).toBe(3);
    expect(new Set(['ravager', 'pistoleer', 'zealot', 'obsidian', ...BALANCED_PARTIES.flatMap((p) => p[1])]).size).toBe(12);
    expect(r.lab.levels).toHaveLength(12 * 3);
    const text = printReport(r);
    for (const x of ['PARTIES', 'LAB · by level', 'NORMAL FIGHTS around each Warden', 'Second run: time']) expect(text).toContain(x);
  });
  it('measures what each character adds, in parties with every attribute', () => {
    expect(PARTIES).toHaveLength(288);
    for (const p of PARTIES) expect(new Set(p.map((id) => CHARACTERS[id].cls)).size).toBe(3);
    const rows = contributionLab([[20, 3]], [PARTIES[0]]);
    expect(rows.map((r) => r.id).sort()).toEqual([...PARTIES[0]].sort());
    for (const r of rows) expect(r.damage + r.support).toBeCloseTo(Math.log2(1 + r.total));
  }, 60000);
  it('fills skill slots and upgrades gear with the sensible policy', () => {
    const r = runBalance({ games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, labFights: 2 });
    const used = Object.keys(r.heroes.ravager.bySource);
    expect(used).toContain('gnash'); // the build's second active, from level 5
  });
});
