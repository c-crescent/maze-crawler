/**
 * Statuses (GDD §5): reapplying refreshes the duration (Poisoned stacks);
 * durations tick at the end of the unit's own turn; damage and healing over
 * time land at its start. Guarded lasts until a named unit's next turn.
 */

import { TUNING } from "../tuning";
import type { BattleEvent } from "./commands";
import {
  type BattleState,
  DEBUFFS,
  type StatusId,
  type StatusState,
  type Unit,
  type UnitId,
} from "./types";

export interface StatusOptions {
  turns?: number;
  /** Burning damage or a Warded shield. */
  amount?: number;
  until?: UnitId;
}

function defaultTurns(id: StatusId): number {
  return id === "guarded" ? 0 : TUNING.statuses[id].turns;
}

export function applyStatus(
  u: Unit,
  id: StatusId,
  events: BattleEvent[],
  opts: StatusOptions = {},
): void {
  if (!u.alive) return;
  const t = TUNING.statuses;
  const turns = opts.turns ?? defaultTurns(id);
  const next: StatusState = { turns };
  if (id === "poisoned")
    next.stacks = Math.min(t.poisoned.maxStacks, (u.statuses.poisoned?.stacks ?? 0) + 1);
  if (id === "burning") next.amount = opts.amount ?? t.burning.damage;
  if (id === "warded") next.amount = opts.amount ?? t.warded.shield;
  if (id === "guarded") next.until = opts.until ?? u.id;
  u.statuses[id] = next;
  events.push({ type: "StatusApplied", unit: u.id, status: id, turns });
}

export function removeStatus(u: Unit, id: StatusId, events: BattleEvent[]): void {
  if (!u.statuses[id]) return;
  delete u.statuses[id];
  events.push({ type: "StatusEnded", unit: u.id, status: id });
}

export function debuffsOf(u: Unit): StatusId[] {
  return DEBUFFS.filter((id) => u.statuses[id]);
}

/** End of the unit's own turn: every timed status loses a round. */
export function tickStatuses(u: Unit, events: BattleEvent[]): void {
  for (const id of Object.keys(u.statuses) as StatusId[]) {
    const st = u.statuses[id];
    if (!st || id === "guarded") continue;
    st.turns -= 1;
    if (st.turns <= 0) removeStatus(u, id, events);
  }
}

/** Start of a unit's turn: Guarded statuses waiting on it end (its own Guard, or a Bulwark it gave). */
export function clearGuardsUntil(state: BattleState, id: UnitId, events: BattleEvent[]): void {
  for (const u of state.units) {
    if (u.statuses.guarded?.until === id) removeStatus(u, "guarded", events);
  }
}
