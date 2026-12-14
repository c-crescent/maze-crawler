// Versioned saves (tech.md: Saving). The save is the GameState as JSON, base64-wrapped for export.
// A fight in progress isn't saved: on load, the party re-enters that fight from its pre-fight HP.
import { newGame, SAVE_VERSION, type GameState } from './game';

export const SAVE_KEY = 'maze-crawler-save';

/** Upgrades older saves step by step. Add one entry per version bump. */
const MIGRATIONS: Record<number, (s: any) => any> = {
  // 1 → 2: (example) (s) => ({ ...s, newField: 0, v: 2 }),
};

export function serialize(s: GameState): string {
  return JSON.stringify({ ...s, savedAt: Date.now() });
}

export function deserialize(json: string): GameState {
  let s = JSON.parse(json);
  if (typeof s !== 'object' || s === null || typeof s.v !== 'number') throw new Error('Not a Maze Crawler save');
  if (s.v > SAVE_VERSION) throw new Error(`This save is from a newer version (v${s.v})`);
  while (s.v < SAVE_VERSION) {
    const m = MIGRATIONS[s.v];
    if (!m) throw new Error(`No upgrade path from save v${s.v}`);
    s = m(s);
  }
  // Fill any field a hand-edited save is missing, so loading never crashes.
  const fresh = newGame(1);
  for (const k of Object.keys(fresh) as (keyof GameState)[]) if (s[k] === undefined) s[k] = fresh[k];
  return s as GameState;
}

export function exportSave(s: GameState): string {
  return btoa(unescape(encodeURIComponent(serialize(s))));
}

export function importSave(text: string): GameState {
  const t = text.trim();
  const json = t.startsWith('{') ? t : decodeURIComponent(escape(atob(t)));
  return deserialize(json);
}
