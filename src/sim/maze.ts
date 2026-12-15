// Region generation (maze.md: Structure, Node types, Node frequencies).
import type { Rng } from './rng';
import { TUNING as T } from './tuning';
import type { GodId } from '../content/characters';
import { GOD_IDS } from '../content/shrines';
import type { ThemeId } from '../content/regions';

export type NodeType =
  | 'fight' | 'elite' | 'treasure' | 'rest' | 'shrine' | 'event' | 'merchant' | 'recruit' | 'boss' | 'warden';

export type Step = { t: 'node'; node: NodeType } | { t: 'fork'; paths: NodeType[][] };

export interface Region {
  theme: ThemeId; depth: number; steps: Step[];
  /** The god of the region's recruit-hint node, if it has one (shown on the node). */
  recruitGod?: GodId;
  /** Each Shrine's god, by room key (see roomKey). A region can have more than one Shrine. */
  shrineGods: Record<string, GodId>;
}

/** Where a room is in a region: a step, or a room on one of a fork's paths. */
export function roomKey(step: number, path?: number, i = 0): string { return path === undefined ? `${step}` : `${step}.${path}.${i}`; }

/** The god a room shows, if it belongs to one. */
export function roomGod(r: Region, node: NodeType, key: string): GodId | undefined {
  return node === 'shrine' ? r.shrineGods[key] : node === 'recruit' ? r.recruitGod : undefined;
}

/** Give every Shrine in the region a god. */
export function rollShrineGods(steps: Step[], pick: () => GodId): Record<string, GodId> {
  const out: Record<string, GodId> = {};
  steps.forEach((s, i) => {
    if (s.t === 'node') { if (s.node === 'shrine') out[roomKey(i)] = pick(); } else {
      s.paths.forEach((p, j) => p.forEach((n, k) => { if (n === 'shrine') out[roomKey(i, j, k)] = pick(); }));
    }
  });
  return out;
}

export const NODE_LABEL: Record<NodeType, string> = {
  fight: 'Fight', elite: 'Elite', treasure: 'Treasure', rest: 'Rest', shrine: 'Shrine', event: 'Event',
  merchant: 'Merchant', recruit: 'Recruit hint', boss: 'Boss', warden: 'Warden',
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
  // Rest and Merchant on a random side: this fork is as blind as the others.
  steps.push({ t: 'fork', paths: rng.chance(0.5) ? [['rest'], ['merchant']] : [['merchant'], ['rest']] });
  const end: NodeType = depth % T.scaling.regionsPerTier === T.scaling.regionsPerTier - 1 || (firstRun && depth === SCRIPTED_WARDEN_DEPTH) ? 'warden' : 'boss';
  steps.push({ t: 'node', node: end });
  const region: Region = { theme, depth, steps, shrineGods: rollShrineGods(steps, () => rng.pick(GOD_IDS)) };
  if (ctx.recruitUsed) region.recruitGod = rng.pick(GOD_IDS);
  return region;
}
