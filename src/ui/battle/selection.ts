/**
 * The tap flow as pure functions (designer, 2026-12-10): pick an action, tap
 * its targets to preview, then Confirm or tap the same target again. Move is
 * the default when nothing is picked; a stray tap never commits anything.
 */

import type { BattleCommand } from "../../core/battle/commands";
import type { HexId } from "../../core/battle/hex";
import type { BattleState } from "../../core/battle/types";
import { type ActionOption, battleOptions, nextHexes, pickedCommands } from "./options";

export interface Selection {
  /** The option picked in the panel, or null for the default. */
  option: string | null;
  /** Hexes tapped so far for it. */
  taps: HexId[];
  /** Which picked command, when the taps leave a choice (Purify's debuffs). */
  choice: number;
}

export const NO_SELECTION: Selection = { option: null, taps: [], choice: 0 };

export interface SelectionView {
  options: ActionOption[];
  /** The option in effect (the picked one, or the default), or null. */
  current: ActionOption | null;
  /** Hexes to light up for the next tap. */
  targets: HexId[];
  /** Fully picked commands (more than one: the panel offers a choice). */
  picked: BattleCommand[];
  /** The command Confirm would send, or null. */
  command: BattleCommand | null;
}

/** Options are derived from legalCommands, which isn't cheap: once per state. */
const optionsCache = new WeakMap<BattleState, ActionOption[]>();
export function optionsFor(state: BattleState): ActionOption[] {
  let opts = optionsCache.get(state);
  if (!opts) {
    opts = battleOptions(state);
    optionsCache.set(state, opts);
  }
  return opts;
}

const DEFAULTS = ["move", "swap", "activate"];

export function viewSelection(state: BattleState, sel: Selection): SelectionView {
  const options = optionsFor(state);
  const usable = options.filter((o) => !o.disabled);
  const current = sel.option
    ? (usable.find((o) => o.id === sel.option) ?? null)
    : (usable.find((o) => DEFAULTS.includes(o.id)) ?? null);
  if (!current) return { options, current: null, targets: [], picked: [], command: null };
  const picked = pickedCommands(state, current, sel.taps);
  return {
    options,
    current,
    targets: nextHexes(state, current, sel.taps),
    picked,
    command: picked[Math.min(sel.choice, picked.length - 1)] ?? null,
  };
}

export type TapResult =
  | { kind: "select"; selection: Selection }
  | { kind: "confirm"; command: BattleCommand };

/** What a tap on a board hex does. */
export function tapHex(state: BattleState, sel: Selection, hex: HexId): TapResult {
  const v = viewSelection(state, sel);
  if (!v.current) return { kind: "select", selection: { ...sel, taps: [], choice: 0 } };
  // The same final target again commits.
  if (v.command && sel.taps.length > 0 && sel.taps[sel.taps.length - 1] === hex) {
    return { kind: "confirm", command: v.command };
  }
  if (v.targets.includes(hex)) {
    return { kind: "select", selection: { ...sel, taps: [...sel.taps, hex], choice: 0 } };
  }
  // Start the same action over from this hex, if it's a first target.
  if (nextHexes(state, v.current, []).includes(hex)) {
    return { kind: "select", selection: { ...sel, taps: [hex], choice: 0 } };
  }
  // A stray tap clears the targets picked so far, keeping the action.
  return { kind: "select", selection: { ...sel, taps: [], choice: 0 } };
}

/** What tapping an option's button does: pick it, or commit it when it's picked and needs no target. */
export function tapOption(state: BattleState, sel: Selection, id: string): TapResult {
  const v = viewSelection(state, sel);
  if (v.current?.id === id && sel.option === id && v.command && !v.current.needsTarget) {
    return { kind: "confirm", command: v.command };
  }
  if (sel.option === id) return { kind: "select", selection: NO_SELECTION };
  return { kind: "select", selection: { option: id, taps: [], choice: 0 } };
}
