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
    // Closing a menu works in fights and in the maze, where Q drinks a life flask.
    const k = bind(DEFAULT_KEYS, 'main', 'Escape');
    expect(k.main).toBe('Escape');
    expect(k.life).toBe('q');
    expect(completeKeys(k)).toEqual(k);
    expect(['q', 'Escape']).not.toContain(k.close);
  });
  it('moves keys saved before 0.2 to the new layout, except the ones you changed', () => {
    const k = completeKeys({ main: '1', second1: '2', second2: 'y', attack: '4', totem: 't', life: 'q' });
    expect([k.main, k.second1, k.second2, k.attack, k.totem, k.flask1, k.life]).toEqual(['q', 'e', 'y', 't', 'z', '1', 'q']);
    expect(completeKeys({ ...DEFAULT_KEYS, main: '1', flask1: 'q' }).main).toBe('1');
  });
  it('the shrines are only at the entrance, so B can also step back in the maze', () => {
    expect([DEFAULT_KEYS.shrines, DEFAULT_KEYS.back]).toEqual(['b', 'b']);
    expect(['b', 'g']).not.toContain(bind(DEFAULT_KEYS, 'shrines', 'g').gear);
  });
  it('keeps saved keys when a new button has the same default', () => {
    const k = completeKeys({ back: 'g' });
    expect(k.back).toBe('g');
    expect(k.gear).not.toBe('g');
  });
});
