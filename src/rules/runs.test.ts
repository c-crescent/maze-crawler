/** Whole games, from a new character on. Slow, so they have a file of their own. */
import { expect, it } from 'vitest';
import type { BuildId } from '../data/builds';
import { BAG_SIZE, MAX_FLOOR } from '../data/economy';
import { godOf } from '../data/builds';
import { playThrough } from './bot';
import { currentLife } from './game';
import { parseSave } from './save';

/** Past here every floor is a different place, and there's nothing left to remember. */
const MEMORY_FLOORS = 70;
function check(build: BuildId, seed: number, lastFloor: number, tries?: number) {
  const { g, log } = playThrough(seed, build, { lastFloor, ...(tries ? { tries } : {}) });
  expect(g.deepest).toBe(lastFloor);
  expect(g.finished).toBe(lastFloor === MAX_FLOOR);
  expect(g.memories).toHaveLength(Math.min(lastFloor, MEMORY_FLOORS));
  expect(new Set(g.memories).size).toBe(Math.min(lastFloor, MEMORY_FLOORS));
  expect(new Set(g.regions).size).toBe(7);
  expect(Math.abs(log.find((l) => l.floor === 15)!.level - 15)).toBeLessThanOrEqual(4);
  expect(currentLife(g)).toBeGreaterThan(0);
  expect(parseSave(JSON.stringify(g))).not.toBeNull();
  expect(g.bag.length).toBeLessThanOrEqual(BAG_SIZE);
  return g;
}
it('the pure build can go from nothing to floor 70, and win its aspect', () => { expect(check('pure', 4, 70, 260).god).toBe(godOf('pure')); }, 90000);
it('the totem build can go from nothing to the heart', () => { expect(check('totems', 1, MAX_FLOOR, 260).god).toBe(godOf('totems')); }, 90000);
it('the mana build can go from nothing to the heart', () => { expect(check('mana', 1, MAX_FLOOR, 260).god).toBe(godOf('mana')); }, 90000);
it('the rage build can go from nothing to floor 30', () => { check('rage', 100, 30); }, 90000);
