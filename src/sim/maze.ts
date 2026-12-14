// Region generation (maze.md: Structure, Node types, Node frequencies).
import type { Rng } from './rng';

export type NodeType =
  | 'fight' | 'elite' | 'treasure' | 'rest' | 'shrine' | 'event' | 'merchant' | 'recruit' | 'boss' | 'warden';

export type Step = { t: 'node'; node: NodeType } | { t: 'fork'; paths: NodeType[][] };

export interface Region { theme: 'mire'; depth: number; steps: Step[] }

export const NODE_LABEL: Record<NodeType, string> = {
  fight: 'Fight', elite: 'Elite', treasure: 'Treasure', rest: 'Rest', shrine: 'Shrine', event: 'Event',
  merchant: 'Merchant', recruit: 'Recruit hint', boss: 'Boss', warden: 'Warden',
};

/** Node types that do nothing yet in 0.1; they show as "Not ready yet" for testers. */
export const NOT_READY: Partial<Record<NodeType, string>> = {
  shrine: '0.5', event: '0.5', merchant: '0.2', recruit: '0.2',
};

/** Tuning 5 chances. */
export const NODE_CHANCES: { item: NodeType; w: number }[] = [
  { item: 'fight', w: 50 }, { item: 'elite', w: 15 }, { item: 'event', w: 10 }, { item: 'treasure', w: 8 },
  { item: 'shrine', w: 6 }, { item: 'rest', w: 5 }, { item: 'merchant', w: 4 }, { item: 'recruit', w: 2 },
];

interface Ctx { recruitUsed: boolean }

function roll(rng: Rng, prev: NodeType | undefined, ctx: Ctx, exclude: NodeType[] = []): NodeType {
  for (;;) {
    const n = rng.weighted(NODE_CHANCES);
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

/**
 * Shape: first node is always a Fight; 2 forks of 2 paths (each 2 nodes) with a node between;
 * the last fork is Rest or Merchant; then the boss (or Warden at the end of a tier, or the
 * scripted first-run Warden at depth 1, which is where the party reaches depth 2).
 */
export function generateRegion(rng: Rng, depth: number, firstRun: boolean): Region {
  const ctx: Ctx = { recruitUsed: false };
  const steps: Step[] = [{ t: 'node', node: 'fight' }];
  let prev: NodeType = 'fight';
  for (let f = 0; f < 2; f++) {
    const a = path(rng, prev, ctx, 2);
    const b = path(rng, prev, ctx, 2, a[0]); // a fork's paths never start with the same type (matters once hints reveal them)
    steps.push({ t: 'fork', paths: [a, b] });
    prev = 'fight';
    const mid = roll(rng, undefined, ctx);
    steps.push({ t: 'node', node: mid });
    prev = mid;
  }
  steps.push({ t: 'fork', paths: [['rest'], ['merchant']] });
  const end: NodeType = depth % 10 === 9 || (firstRun && depth === 1) ? 'warden' : 'boss';
  steps.push({ t: 'node', node: end });
  return { theme: 'mire', depth, steps };
}
