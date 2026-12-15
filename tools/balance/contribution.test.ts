import { describe, expect, it } from 'vitest';
import { contributionLab, PARTIES, printContribution, runHere } from './contribution';
import { neighbors } from './builds';
import { BUILDS } from './policy';
import { CHARACTERS } from '../../src/content/characters';

describe('contribution lab', () => {
  it('measures what each character adds, in parties with every attribute', async () => {
    expect(PARTIES).toHaveLength(288);
    for (const p of PARTIES) expect(new Set(p.map((id) => CHARACTERS[id].cls)).size).toBe(3);
    const rows = await contributionLab(runHere, { main: [20, 3], info: [], parties: [PARTIES[0]], seeds: [1000] });
    expect(rows.map((x) => x.id).sort()).toEqual([...PARTIES[0]].sort());
    for (const x of rows) expect(x.damage! + x.support!).toBeCloseTo(Math.log2(1 + x.total));
  }, 60000);

  it('passes only when the strongest adds at most 1.2 times the weakest', () => {
    const rows = (low: number) => [['zealot', 0.24], ['ravager', low]].map(([id, total]) => ({ id: id as string, total: total as number, level: 35, tier: 5, share: 0, down: 0 }));
    expect(printContribution(rows(0.21))).toContain('PASS');
    expect(printContribution(rows(0.19))).toContain('FAIL');
  });
});

describe('build tester', () => {
  it('tries only builds one change away, without doubled skills', () => {
    for (const id of Object.keys(BUILDS)) for (const b of neighbors(id, BUILDS[id])) {
      for (const kind of ['actives', 'passives'] as const) {
        expect(b[kind]).toHaveLength(BUILDS[id][kind].length);
        expect(new Set(b[kind]).size).toBe(b[kind].length);
        expect(b[kind].filter((s, i) => s !== BUILDS[id][kind][i]).length).toBeLessThanOrEqual(2);
      }
    }
  });
});
