/** Keyboard bindings, kept apart from the save (U7 c). */
export const KEY_NAMES = {
  main: 'Main skill', second1: 'Secondary skill 1', second2: 'Secondary skill 2', attack: 'Attack', advance: 'Advance', wait: 'Wait',
  life: 'Life flask', mana: 'Mana flask', cleanse: 'Cleansing flask', path1: 'Path 1', path2: 'Path 2', path3: 'Path 3', path4: 'Path 4', back: 'Step back',
};
export type KeyId = keyof typeof KEY_NAMES;
export type Keys = Record<KeyId, string>;
export const DEFAULT_KEYS: Keys = { main: '1', second1: '2', second2: '3', attack: '4', advance: 'a', wait: 'w', life: 'q', mana: 'e', cleanse: 'r', path1: '1', path2: '2', path3: '3', path4: '4', back: 'b' };
/** Fight keys and path keys are never used on the same screen, so they may share a key. */
export const FIGHT_KEYS: KeyId[] = ['main', 'second1', 'second2', 'attack', 'advance', 'wait', 'life', 'mana', 'cleanse'];
const STORE = 'maze-crawler-keys';
export function loadKeys(): Keys {
  try {
    return { ...DEFAULT_KEYS, ...(JSON.parse(localStorage.getItem(STORE) ?? '{}') as Partial<Keys>) };
  } catch {
    return DEFAULT_KEYS;
  }
}
export function saveKeys(k: Keys) {
  try { localStorage.setItem(STORE, JSON.stringify(k)); } catch { /* Keys then last until the page closes. */ }
}
export function bind(k: Keys, id: KeyId, key: string): Keys {
  const group = FIGHT_KEYS.includes(id) ? FIGHT_KEYS : (Object.keys(k) as KeyId[]).filter((x) => !FIGHT_KEYS.includes(x));
  const clash = group.find((x) => x !== id && k[x] === key);
  return { ...k, [id]: key, ...(clash ? { [clash]: k[id] } : {}) };
}
