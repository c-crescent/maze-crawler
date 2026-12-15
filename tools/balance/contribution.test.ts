import { describe, expect, it } from 'vitest';
import { contributionLab, PARTIES } from './contribution';
import { CHARACTERS } from '../../src/content/characters';

describe('contribution lab', () => {
  it('measures what each character adds, in parties with every attribute', () => {
    expect(PARTIES).toHaveLength(288);
    for (const p of PARTIES) expect(new Set(p.map((id) => CHARACTERS[id].cls)).size).toBe(3);
    const rows = contributionLab([[20, 3]], [PARTIES[0]]);
    expect(rows.map((x) => x.id).sort()).toEqual([...PARTIES[0]].sort());
    for (const x of rows) expect(x.damage + x.support).toBeCloseTo(Math.log2(1 + x.total));
  }, 60000);
});
