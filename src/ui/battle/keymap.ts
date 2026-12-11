/**
 * The default keys (designer, 2026-12-11), in one table so they can be changed
 * in one place later. Single keys only: no Shift, Ctrl, or Alt combinations.
 * Keys are `KeyboardEvent.code` values, so they don't move with the layout.
 */

import type { KeyName } from "./keys";

export const DEFAULT_KEYMAP: Readonly<Record<string, KeyName>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyZ: "select",
  KeyX: "back",
  Escape: "back",
  KeyC: "control",
  KeyR: "undo",
  Enter: "endTurn",
  NumpadEnter: "endTurn",
  KeyH: "help",
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, d) => [
      [`Digit${d}`, { digit: d }],
      [`Numpad${d}`, { digit: d }],
    ]).flat(),
  ),
};

/** The key a press means, or null. A press with Shift, Ctrl, Alt or Meta held means nothing. */
export function keyFor(
  e: Pick<KeyboardEvent, "code" | "shiftKey" | "ctrlKey" | "altKey" | "metaKey">,
  map: Readonly<Record<string, KeyName>> = DEFAULT_KEYMAP,
): KeyName | null {
  if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return null;
  return map[e.code] ?? null;
}

/** The keys as the help overlay lists them (keep in step with DEFAULT_KEYMAP). */
export const KEY_HELP: readonly { keys: string; what: string }[] = [
  { keys: "Arrows", what: "Move the hex cursor" },
  { keys: "Z", what: "Select: command the active unit, open a list, confirm" },
  { keys: "X or Esc", what: "Back one level" },
  { keys: "C", what: "Command the active unit" },
  { keys: "1–9, 0", what: "Use that row of the list at once" },
  { keys: "Up / Down", what: "Scroll the list, or choose among options" },
  { keys: "R", what: "Undo the last move" },
  { keys: "Enter", what: "End the turn (not while a list or aim is open)" },
  { keys: "H", what: "Show or hide this help" },
  { keys: "Z or X", what: "Skip an animation" },
];
