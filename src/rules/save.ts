/** Saving, and moving a save to another browser as text (docs/gdd/0.4/saves.md). */
import { REGION_IDS, type RegionId } from '../data/enemies';
import { GOD_IDS } from '../data/passives';
import { SUPPORTS } from '../data/skills';
import { characterOf } from './characters';
import { REPLAY_VERSION } from './fight';
import { attemptPrice, type Character, type GameState } from './game';
import { baseOf, GEAR_SLOTS, isFlask, isScroll, type Scroll, type Thing } from './items';
import { SCROLL_IDS } from './scrolls';

export const SAVE_KEY = 'maze-crawler-0.4-save';
/** Where games from before 0.4 are. They stay there, but nothing uses them any more (SV5 c). */
export const OLD_SAVE_KEYS = ['maze-crawler-0.3-save', 'maze-crawler-mvp-save'];

// Anything that doesn't exist in this version would break the screens.
const goodScroll = (s: Scroll) => SCROLL_IDS.includes(s.scroll) && typeof s.xp === 'number' && (!s.core || s.core in SUPPORTS);
const known = (x: Thing) => (isScroll(x) ? goodScroll(x) : isFlask(x) || !!baseOf(x));
const goodCharacter = (c: Character) =>
  typeof c.id === 'number' && typeof c.name === 'string' && typeof c.level === 'number' && typeof c.deepest === 'number' && Array.isArray(c.flasks) && Array.isArray(c.memories) && c.bag.every(known) && GEAR_SLOTS.every((s) => !c.worn[s] || known(c.worn[s]))
  && c.skills.length === 3 && c.skills.every((p) => (!p.skill || goodScroll(p.skill)) && p.supports.every(goodScroll)) && c.spare.every(goodScroll) && (!c.god || GOD_IDS.includes(c.god));

export function parseSave(text: string): GameState | null {
  try {
    const g = JSON.parse(text) as GameState;
    if (g.v !== 3 || typeof g.gold !== 'number' || !g.purse?.currencies || !g.regions.every((r: RegionId) => REGION_IDS.includes(r)) || !g.stash.every(known)) return null;
    if (![g, ...g.others].every(goodCharacter)) return null;
    if (g.stock && !g.stock.every(known)) g.stock = null;
    // A fight saved by an older build would play out differently: you're back in front of it instead. A trial you paid for is free to start again.
    if (g.delve && g.delve.fight?.v !== REPLAY_VERSION) g.delve.fight = null;
    if (g.trial && g.trial.v !== REPLAY_VERSION) {
      if (g.won.length) g.gold += attemptPrice(g);
      g.trial = null;
    }
    return g;
  } catch {
    return null;
  }
}

// ---------- Codes ----------
/** Raised when older versions couldn't read a new code. */
export const CODE_VERSION = 4;
const PREFIX = 'MAZE';
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(text: string): string {
  let c = 0xffffffff;
  for (let i = 0; i < text.length; i++) c = crcTable[(c ^ text.charCodeAt(i)) & 0xff]! ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
const through = async (bytes: BlobPart, stream: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** The whole save as text: every character, the stash and the currencies (SV3 a). */
export async function exportCode(g: GameState): Promise<string> {
  const packed = await through(new TextEncoder().encode(JSON.stringify(g)), new CompressionStream('deflate-raw'));
  let raw = '';
  for (const b of packed) raw += String.fromCharCode(b);
  const body = btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${PREFIX}${CODE_VERSION}.${crc32(body)}.${body}`;
}
export type CodeResult = { g: GameState } | { problem: string };
/** Reads a code, or says why it can't. Spaces and line breaks don't matter. */
export async function readCode(text: string): Promise<CodeResult> {
  const damaged = { problem: 'This code is cut off or damaged. Nothing has changed.' };
  const [, version, check, body] = /^MAZE(\d+)\.([0-9a-f]{8})\.([\w-]+)$/.exec(text.replace(/\s+/g, '')) ?? [];
  if (!version || !check || !body) return /^\s*MAZE/.test(text) ? damaged : { problem: 'This isn’t a save code.' };
  if (+version > CODE_VERSION) return { problem: 'This code is from a newer version of the game. Reload the page and try again.' };
  if (crc32(body) !== check) return damaged;
  try {
    const raw = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
    const g = parseSave(new TextDecoder().decode(await through(Uint8Array.from(raw, (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))));
    return g ? { g } : damaged;
  } catch {
    return damaged;
  }
}
/** The whole save in a few words, to compare two of them. */
export const saveSummary = (g: GameState) => ({ characters: [characterOf(g), ...g.others].sort((a, b) => a.id - b.id).map(({ name, level, deepest }) => ({ name, level, deepest })), gold: g.gold + (g.delve?.gold ?? 0), stash: g.stash.length });
