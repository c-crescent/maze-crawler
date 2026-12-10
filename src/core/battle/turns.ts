/**
 * Rounds and turns (GDD §5 "Turn structure"). The order is set when each round
 * starts: Agility, highest first; ties put the party first, then party order,
 * then spawn order. A Dreadlord's minions share one slot right after it.
 * Enemy turns run inside the command that reaches them.
 */

import { TUNING } from "../tuning";
import { lockIntent, runEnemyTurn } from "./ai";
import { gainPressure, heal, takeDamage } from "./combat";
import type { BattleEvent } from "./commands";
import { getUnit, minionsOf } from "./state";
import { clearGuardsUntil, removeStatus, tickStatuses } from "./statuses";
import type { BattleState, Slot, Unit } from "./types";
import { effStats, isMinion } from "./units";

export function isDreadlord(u: Unit): boolean {
  return u.kind === "marrow" && u.subclass;
}

export function buildOrder(state: BattleState): Slot[] {
  const index = new Map(state.units.map((u, i) => [u.id, i]));
  const actors = state.units.filter((u) => u.alive && !isMinion(u));
  actors.sort(
    (a, b) =>
      effStats(b).agi - effStats(a).agi ||
      (a.side === b.side ? 0 : a.side === "party" ? -1 : 1) ||
      (index.get(a.id) ?? 0) - (index.get(b.id) ?? 0),
  );
  const order: Slot[] = [];
  for (const u of actors) {
    order.push({ kind: "unit", unit: u.id });
    if (isDreadlord(u)) order.push({ kind: "summons", owner: u.id });
  }
  return order;
}

/** The battle is over when either side has no one left (minions don't keep the party in it). */
export function checkEnd(state: BattleState, events: BattleEvent[]): boolean {
  if (state.phase === "won" || state.phase === "lost") return true;
  if (!state.units.some((u) => u.side === "enemy" && u.alive)) {
    state.phase = "won";
    state.active = null;
    events.push({ type: "BattleWon" });
    return true;
  }
  if (!state.units.some((u) => u.side === "party" && u.alive && !isMinion(u))) {
    state.phase = "lost";
    state.active = null;
    events.push({ type: "BattleLost" });
    return true;
  }
  return false;
}

/**
 * Start of a unit's turn: its Guards end, damage and healing over time land,
 * and a Stunned unit loses the turn. Returns true if the unit now acts.
 */
export function startTurn(state: BattleState, u: Unit, events: BattleEvent[]): boolean {
  const t = TUNING.statuses;
  events.push({ type: "TurnStarted", unit: u.id });
  const burning = u.statuses.burning;
  if (burning)
    takeDamage(state, u, burning.amount ?? t.burning.damage, events, {
      source: "burning",
      by: null,
    });
  const poisoned = u.statuses.poisoned;
  if (poisoned && u.alive) {
    const dmg = (poisoned.stacks ?? 1) * t.poisoned.damagePerStack;
    takeDamage(state, u, dmg, events, { source: "poisoned", by: null });
  }
  if (!u.alive) return false;
  if (u.statuses.regenerating) heal(u, t.regenerating.heal, events);
  u.turn = { guarded: false, shifted: false, undo: null };
  if (u.statuses.stunned) {
    removeStatus(u, "stunned", events);
    events.push({ type: "TurnSkipped", unit: u.id });
    endTurn(state, u, events, true);
    return false;
  }
  u.ap = TUNING.ap.perTurn;
  return true;
}

/** End of a unit's turn: the Ironclad turns unspent AP into Pressure; statuses tick. */
export function endTurn(state: BattleState, u: Unit, events: BattleEvent[], skipped = false): void {
  if (u.alive && u.kind === "ironclad" && !skipped) gainPressure(state, u, u.ap, events);
  u.ap = 0;
  u.turn.undo = null;
  if (u.alive) tickStatuses(u, events);
  events.push({ type: "TurnEnded", unit: u.id });
}

/**
 * Moves the battle on from the current slot: starts the next turns, runs
 * enemy turns, and stops at the next party decision or the end of the battle.
 */
export function proceed(state: BattleState, events: BattleEvent[]): void {
  state.active = null;
  // Each round every unit acts once, so this loop always reaches a party turn or the end.
  for (;;) {
    if (checkEnd(state, events)) return;
    state.slot += 1;
    if (state.slot >= state.order.length) {
      state.round += 1;
      state.order = buildOrder(state);
      state.slot = 0;
      events.push({ type: "RoundStarted", round: state.round });
    }
    const slot = state.order[state.slot];
    if (!slot) continue;
    if (slot.kind === "summons") {
      if (minionsOf(state, slot.owner).length === 0) continue;
      state.summonsActed = [];
      return;
    }
    const u = getUnit(state, slot.unit);
    clearGuardsUntil(state, u.id, events);
    if (!u.alive || !startTurn(state, u, events)) continue;
    if (u.side === "enemy") {
      state.active = u.id;
      runEnemyTurn(state, u, events);
      endTurn(state, u, events);
      state.active = null;
      if (u.alive && !checkEnd(state, events)) lockIntent(state, u, events);
      continue;
    }
    state.active = u.id;
    return;
  }
}

/** The current slot, if it is a summon slot. */
export function summonSlot(state: BattleState): { owner: string } | null {
  const slot = state.order[state.slot];
  return slot?.kind === "summons" ? { owner: slot.owner } : null;
}

/** Minions that still have to act in the current summon slot. */
export function waitingMinions(state: BattleState): Unit[] {
  const slot = summonSlot(state);
  if (!slot) return [];
  return minionsOf(state, slot.owner).filter((m) => !state.summonsActed.includes(m.id));
}

/** Ends the active unit's turn (or the summon slot) and moves on. */
export function finishTurn(state: BattleState, events: BattleEvent[]): void {
  const active = state.active ? getUnit(state, state.active) : null;
  if (summonSlot(state)) {
    if (active) {
      endTurn(state, active, events);
      state.summonsActed.push(active.id);
      state.active = null;
    } else {
      // Ending the slot: the minions that didn't act still have their turn's start and end.
      for (const m of waitingMinions(state)) {
        clearGuardsUntil(state, m.id, events);
        if (startTurn(state, m, events)) endTurn(state, m, events);
        state.summonsActed.push(m.id);
      }
    }
    if (checkEnd(state, events)) return;
    if (waitingMinions(state).length > 0) return;
    proceed(state, events);
    return;
  }
  if (active) endTurn(state, active, events);
  proceed(state, events);
}
