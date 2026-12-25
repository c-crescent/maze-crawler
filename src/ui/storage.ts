/** The save in this browser: loading, the backup from before an import, and keeping two open tabs apart (docs/gdd/0.4/saves.md). */
import type { GameState } from '../rules/game';
import { OLD_SAVE_KEYS, parseSave, SAVE_KEY } from '../rules/save';

const BACKUP_KEY = `${SAVE_KEY}-before-import`;
const TAB_KEY = 'maze-crawler-tab';
const me = `${Date.now()}-${Math.random()}`;

/** `old`: there's a game from before 0.4 that can't come along (SV5 c). */
export function loadSave(): { g: GameState | null; broken: boolean; old: boolean } {
  try {
    localStorage.setItem(TAB_KEY, me);
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return { g: null, broken: false, old: OLD_SAVE_KEYS.some((k) => localStorage.getItem(k) !== null) };
    const g = parseSave(text);
    if (!g) localStorage.setItem(`${SAVE_KEY}-unreadable`, text);
    return { g, broken: !g, old: false };
  } catch {
    return { g: null, broken: false, old: false };
  }
}
/** The game was opened in another tab since, so this one mustn't save any more. */
export function isStale(): boolean {
  try { return (localStorage.getItem(TAB_KEY) ?? me) !== me; } catch { return false; }
}
export function onStale(f: () => void): () => void {
  const check = (e: StorageEvent) => { if (e.key === TAB_KEY && isStale()) f(); };
  addEventListener('storage', check);
  return () => removeEventListener('storage', check);
}
/** Whether it worked. */
export function writeSave(g: GameState): boolean {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); return true; } catch { return false; }
}
/** Keeps the save an import replaces, so it can come back once (SV4 a). */
export function keepBackup(g: GameState): boolean {
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify(g)); return true; } catch { return false; }
}
export function readBackup(): GameState | null {
  try { const text = localStorage.getItem(BACKUP_KEY); return text ? parseSave(text) : null; } catch { return null; }
}
export function dropBackup() {
  try { localStorage.removeItem(BACKUP_KEY); } catch { /* nothing to drop */ }
}
