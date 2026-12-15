// Region generation (maze.md: Structure, Node types, Node frequencies).
import type { Rng } from './rng';
import { TUNING as T } from './tuning';
import type { GodId } from '../content/characters';
import { GOD_IDS } from '../content/shrines';
import type { ThemeId } from '../content/regions';

export type NodeType =
  | 'fight' | 'elite' | 'treasure' | 'rest' | 'shrine' | 'event' | 'merchant' | 'recruit' | 'boss' | 'warden';

export type Step = { t: 'node'; node: NodeType } | { t: 'fork'; paths: NodeType[][] };

/** recruitGod: the god of the region's recruit-hint node, if it has one (shown on the node). */
export interface Region { theme: ThemeId; depth: number; steps: Step[]; recruitGod?: GodId }

export const NODE_LABEL: Record<NodeType, string> = {
  fight: 'Fight', elite: 'Elite', treasure: 'Treasure', rest: 'Rest', shrine: 'Shrine', event: 'Event',
  merchant: 'Merchant', recruit: 'Recruit hint', boss: 'Boss', warden: 'Warden',
};

/** Node types that do nothing yet; they show as "Not ready yet" for testers. */
export const NOT_READY: Partial<Record<NodeType, string>> = {
  shrine: '0.5', event: '0.5',
};

/** Tuning 5 chances, from tuning.ts. */
export function nodeChances(): { item: NodeType; w: number }[] {
  return Object.entries(T.maze.nodeChances).map(([item, w]) => ({ item: item as NodeType, w }));
}

interface Ctx { recruitUsed: boolean }

function roll(rng: Rng, prev: NodeType | undefined, ctx: Ctx, exclude: NodeType[] = []): NodeType {
  for (;;) {
    const n = rng.weighted(nodeChances());
    if (exclude.includes(n)) continue;
    if (n === 'elite' && prev === 'elite') continue; // no two Elites in a row
    if (n === 'merchant') continue; // the last fork always offers one; at most one per region
    if (n === 'recruit' && ctx.recruitUsed) continue;
    if (n === 'recruit') ctx.recruitUsed = true;
    return n;
  }
}

function path(rng: Rng, prev: NodeType, ctx: Ctx, len: number, notFirst?: NodeType): NodeType[] {
  const out: NodeType[] = [];
  let p = prev;
  for (let i = 0; i < len; i++) {
    const n = roll(rng, p, ctx, i === 0 && notFirst ? [notFirst] : []);
    out.push(n);
    p = n;
  }
  return out;
}

/** The scripted first run's Warden ends the region at this depth (shown as Depth 2). */
export const SCRIPTED_WARDEN_DEPTH = 1;

/**
 * Shape: first node is always a Fight; 2–3 regular forks of 2 paths (each 2 nodes), each followed by a node
 * (EU a: a 3rd fork 1 time in 3, for about 9 rooms before the boss);
 * the last fork is Rest or Merchant; then the boss (or Warden at the end of a tier, or the
 * scripted first-run Warden at depth 1, which is where the party reaches depth 2).
 */
export function generateRegion(rng: Rng, depth: number, firstRun: boolean, theme: ThemeId = 'mire'): Region {
  const ctx: Ctx = { recruitUsed: false };
  const steps: Step[] = [{ t: 'node', node: 'fight' }];
  let prev: NodeType = 'fight';
  const forks = rng.chance(T.maze.thirdForkChance) ? 3 : 2;
  for (let f = 0; f < forks; f++) {
    const a = path(rng, prev, ctx, 2);
    const b = path(rng, prev, ctx, 2, a[0]); // a fork's paths never start with the same type (matters once hints reveal them)
    steps.push({ t: 'fork', paths: [a, b] });
    // The room after the fork follows either path, so it can't be an Elite if either path ends in one.
    const mid = roll(rng, a[1] === 'elite' || b[1] === 'elite' ? 'elite' : undefined, ctx);
    steps.push({ t: 'node', node: mid });
    prev = mid;
  }
  steps.push({ t: 'fork', paths: [['rest'], ['merchant']] });
  const end: NodeType = depth % T.scaling.regionsPerTier === T.scaling.regionsPerTier - 1 || (firstRun && depth === SCRIPTED_WARDEN_DEPTH) ? 'warden' : 'boss';
  steps.push({ t: 'node', node: end });
  const region: Region = { theme, depth, steps };
  if (ctx.recruitUsed) region.recruitGod = rng.pick(GOD_IDS);
  return region;
}
