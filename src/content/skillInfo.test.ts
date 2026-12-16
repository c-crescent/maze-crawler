import { describe, expect, it } from 'vitest';
import { CHARACTER_ORDER } from './characters';
import { SKILL_INFO } from './skillInfo';
import { activePool, passivePool } from '../sim/hero';
import { Game, newGame } from '../sim/game';

describe('Skills tab', () => {
  const pool = CHARACTER_ORDER.flatMap((id) => [...activePool(id), ...passivePool(id)]);

  it('has an icon and tags for every skill, and no leftovers', () => {
    const ids = new Set(pool.map((s) => s.id));
    expect([...ids].filter((id) => !SKILL_INFO[id])).toEqual([]);
    expect(Object.keys(SKILL_INFO).filter((id) => !ids.has(id))).toEqual([]);
    for (const i of Object.values(SKILL_INFO)) expect(i.tags.every((t) => t.trim().length > 0)).toBe(true);
  });

  it('only active skills wait for something', () => {
    expect(pool.filter((s) => s.kind === 'passive' && SKILL_INFO[s.id].waits)).toEqual([]);
  });

  it('moving a skill to the next slot swaps the two', () => {
    const g = new Game(newGame());
    g.s.level = 15;
    const id = g.s.party[0];
    const h = g.s.heroes[id];
    const [a, b] = activePool(id);
    h.actives = [a.id, b.id, null, null];
    expect(g.setSkill(id, 'active', 1, a.id)).toBeNull();
    expect(h.actives).toEqual([b.id, a.id, null, null]);
    expect(g.setSkill(id, 'active', 2, a.id)).toBeNull();
    expect(h.actives).toEqual([b.id, null, a.id, null]);
  });
});
