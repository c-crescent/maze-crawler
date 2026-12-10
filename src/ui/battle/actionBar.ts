/**
 * The floating action bar's logic (designer, 2026-12-10): undo, Attack, Spells,
 * end turn; Attack and Spells open a list with Cancel; a picked command shows
 * Confirm and Cancel instead, except End turn, which is tapped twice.
 * Pure (no DOM), so tests can use it.
 */

import type { BattleCommand } from "../../core/battle/commands";
import type { BattleState, UnitId } from "../../core/battle/types";
import type { ActionOption } from "./options";
import { type Selection, viewSelection } from "./selection";

export type Menu = "attack" | "spells";

/**
 * Which list an option lives in. Attack holds the attacks (the basic one and
 * Pinning Shot, as the rules define them) plus Guard and Swap weapon; Spells
 * holds every other ability, Raise, and the form shifts.
 */
export function menuOf(id: string): Menu | null {
  if (["attack", "ability:pinningShot", "guard", "swapWeapon"].includes(id)) return "attack";
  if (/^(ability|raise|shift):/.test(id)) return "spells";
  return null;
}

export function menuOptions(options: readonly ActionOption[], menu: Menu): ActionOption[] {
  return options.filter((o) => menuOf(o.id) === menu);
}

export type BarKind = "confirm" | "hidden" | "menu" | "deploy" | "summons" | "main";

export interface BarInput {
  selection: Selection;
  inspect: UnitId | null;
  menu: Menu | null;
}

export function barKind(state: BattleState, v: BarInput): BarKind {
  const command = viewSelection(state, v.selection).command;
  // End turn confirms on its own button, so the bar stays as it is.
  if (command && command.type !== "EndTurn") return "confirm";
  // Looking at another unit with nothing being picked: the bar gets out of the way.
  const idle = v.selection.option === null && v.selection.taps.length === 0;
  if (idle && v.inspect !== null && v.inspect !== state.active) return "hidden";
  if (v.menu) return "menu";
  if (state.phase === "deploy") return "deploy";
  return state.active ? "main" : "summons";
}

/** Whether a picked command gets the forecast popup: attacks, and spells that touch units. */
export function hasForecast(cmd: BattleCommand): boolean {
  return cmd.type === "Attack" || (cmd.type === "Ability" && cmd.ability !== "snare");
}
