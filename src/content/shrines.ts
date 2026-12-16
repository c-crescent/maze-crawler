// Shrines and their followers in unlock order (camp.md → Unlock order).
// A follower whose character isn't in the game yet shows when it arrives (Q1 a: those shrine
// levels can't be raised until then; Shards and hints wait). Since 0.4 every follower exists.
import type { GodId } from './characters';

export interface Follower { id: string; name: string; attr: 'Str' | 'Agi' | 'Int'; arrives?: string }
export interface ShrineDef { god: GodId; start: boolean; followers: Follower[] }

export const SHRINES: ShrineDef[] = [
  { god: 'primal', start: true, followers: [
    { id: 'ravager', name: 'Ravager', attr: 'Str' },
    { id: 'wildwalker', name: 'Wildwalker', attr: 'Agi' },
    { id: 'augur', name: 'Augur', attr: 'Int' },
  ] },
  { god: 'machina', start: true, followers: [
    { id: 'pistoleer', name: 'Pistoleer', attr: 'Agi' },
    { id: 'rustmancer', name: 'Rustmancer', attr: 'Int' },
    { id: 'ironclad', name: 'Ironclad', attr: 'Str' },
  ] },
  { god: 'devotion', start: true, followers: [
    { id: 'zealot', name: 'Inquisitor', attr: 'Int' },
    { id: 'justiciar', name: 'Justiciar', attr: 'Str' },
    { id: 'penitent', name: 'Penitent', attr: 'Agi' },
  ] },
  { god: 'umbra', start: false, followers: [
    { id: 'obsidian', name: 'Obsidian', attr: 'Str' },
    { id: 'stalker', name: 'Stalker', attr: 'Agi' },
    { id: 'marrow', name: 'Marrow', attr: 'Int' },
  ] },
];

export const GOD_IDS: GodId[] = ['primal', 'machina', 'devotion', 'umbra'];
export function shrineOf(god: GodId): ShrineDef { return SHRINES.find((s) => s.god === god)!; }
/** Shrine levels that exist: one per follower after the starter. */
export function shrineMax(god: GodId): number { const s = shrineOf(god); return s.followers.length - (s.start ? 1 : 0); }
/** The follower the next shrine level would call, or undefined when the shrine is complete. */
export function nextFollower(god: GodId, level: number): Follower | undefined {
  const s = shrineOf(god);
  return s.followers[level + (s.start ? 1 : 0)];
}
