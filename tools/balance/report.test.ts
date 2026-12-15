import { beforeAll, describe, expect, it } from 'vitest';
import { BALANCED_PARTIES, playGames, printReport, runBalance, type Options, type Report } from './report';
import { BUILDS } from './policy';
import { CHARACTERS } from '../../src/content/characters';

describe('balance runner', () => {
  // A report plays hundreds of fights, so the tests that only read one share it.
  const options: Options = { games: 1, runs: 2, seed: 3, minutes: 10, policy: 'sensible', overrides: {}, labFights: 1, parties: true };
  let r: Report, text: string;
  beforeAll(() => { r = runBalance(options); text = printReport(r); }, 60000);

  it('plays, records every party member, and checks the targets', () => {
    expect(r.runs).toHaveLength(2);
    expect(r.runs[0].firstRun).toBe(true);
    expect(r.fights.length).toBeGreaterThan(5);
    for (const id of ['ravager', 'pistoleer', 'zealot']) expect(r.heroes[id].dealt).toBeGreaterThan(0);
    expect(r.targets.length).toBeGreaterThan(8);
    expect(text).toContain('TARGETS');
    expect(text).toContain('Ravager: where it comes from');
  });
  it('runs the roster lab over every character and theme', () => {
    expect(r.lab.roster).toHaveLength(12 * 6 * 3);
    expect(text).toContain('LAB · roster');
  });
  it('plays a chosen party', () => {
    const { rec } = playGames({ ...options, party: ['justiciar', 'wildwalker', 'rustmancer', 'zealot'] });
    for (const id of ['justiciar', 'wildwalker', 'rustmancer']) expect(rec.heroes[id].dealt).toBeGreaterThan(0);
  });
  it('--parties covers every character, with every attribute in each party', () => {
    expect(r.parties!.map((p) => p.name)).toEqual(['mixed', 'party 2', 'party 3']);
    expect(r.targets.filter((t) => t.name.includes('against mixed'))).toHaveLength(2);
    for (const [, p] of BALANCED_PARTIES) expect(new Set(p.map((id) => CHARACTERS[id].cls)).size).toBe(3);
    expect(new Set(['ravager', 'pistoleer', 'zealot', 'obsidian', ...BALANCED_PARTIES.flatMap((p) => p[1])]).size).toBe(12);
    expect(r.lab.levels).toHaveLength(12 * 3);
    for (const x of ['PARTIES', 'LAB · by level', 'NORMAL FIGHTS around each Warden', 'Second run: time']) expect(text).toContain(x);
  });
  it('fills skill slots and upgrades gear with the sensible policy', () => {
    expect(Object.keys(r.heroes.ravager.bySource)).toContain(BUILDS.ravager.actives[1]); // from level 5
  });
});
