import { describe, expect, it } from 'vitest';
import { bind, completeKeys, DEFAULT_KEYS, KEY_GROUPS, KEY_NAMES } from './keys';

describe('keys', () => {
  it('lists every key once in the settings', () => {
    expect(KEY_GROUPS.flatMap(([, ids]) => ids).sort()).toEqual(Object.keys(KEY_NAMES).sort());
  });
  it('has defaults that never clash on a screen', () => {
    expect(completeKeys({})).toEqual(DEFAULT_KEYS);
  });
  it('swaps keys used on the same screen, and leaves other screens alone', () => {
    const k = bind(DEFAULT_KEYS, 'gear', 'S');
    expect([k.gear, k.skills]).toEqual(['s', 'g']);
    expect(bind(DEFAULT_KEYS, 'main', 'g').gear).toBe('g');
  });
  it('finds another key when a swap would clash elsewhere', () => {
    // The life flask is used in fights and in the maze, where 1 is the first path.
    const k = bind(DEFAULT_KEYS, 'main', 'q');
    expect(k.main).toBe('q');
    expect(k.path1).toBe('1');
    expect(completeKeys(k)).toEqual(k);
    expect(['1', 'q']).not.toContain(k.life);
  });
  it('keeps saved keys when a new button has the same default', () => {
    const k = completeKeys({ back: 'g' });
    expect(k.back).toBe('g');
    expect(k.gear).not.toBe('g');
  });
});
