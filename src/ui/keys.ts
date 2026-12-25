/** Keyboard bindings, kept apart from the save (U7 c). */
export const KEY_NAMES = {
  main: 'Skill in the first place', second1: 'Skill in the second place', second2: 'Skill in the third place', attack: 'Attack', advance: 'Advance', wait: 'Wait',
  flask1: 'Flask 1', flask2: 'Flask 2', flask3: 'Flask 3', flask4: 'Flask 4', flask5: 'Flask 5', prevTarget: 'Previous enemy', nextTarget: 'Next enemy', totem: 'Totem in front or behind', log: 'Open the log', flee: 'Flee',
  go: 'Main button: enter, go on', close: 'Close a menu', gear: 'Gear', skills: 'Skills', passives: 'Passives', shop: 'Merchant', memories: 'Memories', settings: 'Settings', bench: 'Crafting bench', shrines: 'Shrines', characters: 'Characters',
  path1: 'Choice 1', path2: 'Choice 2', path3: 'Choice 3', path4: 'Choice 4', path5: 'Choice 5', path6: 'Choice 6', path7: 'Choice 7', path8: 'Choice 8', life: 'Drink a life flask', back: 'Step back', walk: 'Walk past an event', leave: 'Return to the entrance',
  equip: 'Buy, equip or take off', equip2: 'Equip in the second slot', move: 'Take, or move to bag or stash', all: 'Take or store everything', salvage: 'Salvage', sell: 'Sell',
};
export type KeyId = keyof typeof KEY_NAMES;
export type Keys = Record<KeyId, string>;
export const DEFAULT_KEYS: Keys = {
  main: 'q', second1: 'e', second2: 'r', attack: 't', advance: 'a', wait: 'w', flask1: '1', flask2: '2', flask3: '3', flask4: '4', flask5: '5', prevTarget: 'ArrowLeft', nextTarget: 'ArrowRight', totem: 'z', log: 'l', flee: 'f',
  go: 'Enter', close: 'Escape', gear: 'g', skills: 's', passives: 'p', shop: 'h', memories: 'm', settings: 'o', bench: 'c', shrines: 'b', characters: 'n',
  path1: '1', path2: '2', path3: '3', path4: '4', path5: '5', path6: '6', path7: '7', path8: '8', life: 'q', back: 'b', walk: 'w', leave: 'x',
  equip: 'e', equip2: 'r', move: 't', all: 'a', salvage: 'x', sell: 'v',
};
/** The numbered choices on a screen: paths, passive branches, starting weapons. */
export const CHOICE_KEYS = ['path1', 'path2', 'path3', 'path4', 'path5', 'path6', 'path7', 'path8'] as const satisfies KeyId[];
/** Your belt, in order. */
export const FLASK_KEYS = ['flask1', 'flask2', 'flask3', 'flask4', 'flask5'] as const satisfies KeyId[];
/** How the settings list the keys. */
export const KEY_GROUPS: [string, KeyId[]][] = [
  ['Fights', ['main', 'second1', 'second2', 'attack', 'advance', 'wait', ...FLASK_KEYS, 'prevTarget', 'nextTarget', 'totem', 'log', 'flee']],
  ['Menus', ['go', 'close', 'gear', 'skills', 'passives', 'shop', 'memories', 'settings', 'bench', 'shrines', 'characters']],
  ['Maze and choices', [...CHOICE_KEYS, 'life', 'back', 'walk', 'leave']],
  ['Items', ['equip', 'equip2', 'move', 'all', 'salvage', 'sell']],
];
/** Keys used together on a screen, so they must differ. Others may share a key. */
const MENUS: KeyId[] = [...KEY_GROUPS[1]![1].filter((id) => id !== 'shrines'), ...CHOICE_KEYS];
// The shrines are only at the entrance, so they may share a key with the maze's buttons.
const TOGETHER: KeyId[][] = [[...MENUS, 'shrines'], [...KEY_GROUPS[0]![1], 'go', 'close'], [...MENUS, 'life', 'back', 'walk', 'leave'], [...MENUS, ...KEY_GROUPS[3]![1]]];

/** Letters count the same with Caps Lock or Shift. */
export const plainKey = (key: string) => (key.length === 1 ? key.toLowerCase() : key);
const LABELS: Record<string, string> = { ' ': 'Space', Escape: 'Esc', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' };
export const keyLabel = (key: string) => LABELS[key] ?? key;

const clashes = (k: Partial<Keys>, id: KeyId, key: string) =>
  [...new Set(TOGETHER.filter((t) => t.includes(id)).flat())].filter((x) => x !== id && k[x] === key);
/** The first of these keys, or else any letter or digit, that nothing on the same screens uses. */
const freeKey = (k: Partial<Keys>, id: KeyId, wanted: string[]) =>
  [...wanted, ...'abcdefghijklmnopqrstuvwxyz0123456789'].find((key) => !clashes(k, id, key).length) ?? wanted[0]!;

/** The fight keys before 0.2 (SR7 c). */
const OLD_KEYS: Partial<Keys> = { main: '1', second1: '2', second2: '3', attack: '4', totem: 't' };
/** Your saved keys. A key you chose wins over the default of a button added later. */
export function completeKeys(saved: Partial<Keys>): Keys {
  const ids = Object.keys(DEFAULT_KEYS) as KeyId[];
  const k: Partial<Keys> = {};
  // Keys saved before 0.2 still hold the old defaults; only the ones you changed count.
  const old = saved.flask1 === undefined ? OLD_KEYS : {};
  for (const id of ids) if (typeof saved[id] === 'string' && plainKey(saved[id]) !== old[id]) k[id] = plainKey(saved[id]);
  for (const id of ids) k[id] ??= freeKey(k, id, [DEFAULT_KEYS[id]]);
  return k as Keys;
}
/** Gives a button a key. Whatever used it on the same screens gets the old key if that's free there, or another one. */
export function bind(k: Keys, id: KeyId, pressed: string): Keys {
  const key = plainKey(pressed);
  const next = { ...k, [id]: key };
  for (const x of clashes(next, id, key)) next[x] = freeKey(next, x, [k[id], DEFAULT_KEYS[x]]);
  return next;
}

const STORE = 'maze-crawler-keys';
export function loadKeys(): Keys {
  try {
    // Salvage took the place of Discard, and its key.
    const { discard, ...saved } = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Partial<Keys> & { discard?: string };
    return completeKeys({ ...(discard ? { salvage: discard } : {}), ...saved });
  } catch {
    return DEFAULT_KEYS;
  }
}
export function saveKeys(k: Keys) {
  try { localStorage.setItem(STORE, JSON.stringify(k)); } catch { /* Keys then last until the page closes. */ }
}
