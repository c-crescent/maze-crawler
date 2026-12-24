/** Whole games, from a new character on. Slow, so they have a file of their own. */
import { expect, it } from 'vitest';
import type { BuildId } from '../data/builds';
import { BAG_SIZE, MAX_FLOOR } from '../data/economy';
import { godOf } from '../data/builds';
import { playThrough } from './bot';
import { currentLife, parseSave } from './game';

function check(build: BuildId, seed: number, lastFloor: number) {
  const { g, log } = playThrough(seed, build, { lastFloor });
  expect(g.deepest).toBe(lastFloor);
  expect(g.finished).toBe(lastFloor === MAX_FLOOR);
  expect(g.memories).toHaveLength(lastFloor);
  expect(new Set(g.memories).size).toBe(lastFloor);
  expect(new Set(g.regions).size).toBe(7);
  expect(Math.abs(log.find((l) => l.floor === 15)!.level - 15)).toBeLessThanOrEqual(4);
  expect(currentLife(g)).toBeGreaterThan(0);
  expect(parseSave(JSON.stringify(g))).not.toBeNull();
  expect(g.bag.length).toBeLessThanOrEqual(BAG_SIZE);
  return g;
}
it('the pure build can go from nothing to floor 70, and win its aspect', () => { expect(check('pure', 1, 70).god).toBe(godOf('pure')); }, 90000);
it('the totem build can go from nothing to floor 70, and win its aspect', () => { expect(check('totems', 1, 70).god).toBe(godOf('totems')); }, 90000);
it('the rage and mana builds can go from nothing to floor 30', () => { for (const build of ['rage', 'mana'] as const) check(build, 100, 30); }, 90000);
