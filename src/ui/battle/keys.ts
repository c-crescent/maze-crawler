/**
 * The keyboard flow as pure functions (designer, 2026-12-11), for the list
 * layout. Three modes:
 *
 * - browse: the arrows move a hex cursor; the unit under it shows its card.
 * - control: the active unit is being commanded. The cursor previews a Move on
 *   an empty hex, and on a unit shows that unit's skill rows. A digit key
 *   confirms a row at once; Select enters list mode (own hex: the self skills).
 * - list: Up and Down scroll the rows, Select confirms. Back goes up a level.
 *
 * Rows are numbered 1 to 9 then 0 (ten at most). Blocked rows stay in place,
 * so each number keeps its meaning on a given kind of tile.
 */

import type { BattleCommand } from "../../core/battle/commands";
import { fromOffset, type HexId, hexId, parseHex, toOffset } from "../../core/battle/hex";
import { isWall } from "../../core/battle/map";
import { occupant } from "../../core/battle/state";
import type { BattleState, Unit } from "../../core/battle/types";
import { type ActionOption, activeUnit, tapPaths } from "./options";
import { NO_SELECTION, optionsFor, type Selection } from "./selection";

export type KbMode = "browse" | "control" | "list" | "aim";

/**
 * A skill that needs more than one decision on its target (Pounce's landing
 * hex, Purify's debuff) is settled step by step. The target is the hex the row
 * was on; `pre` holds the extra hexes picked so far, in the order the rules
 * want them (before the target).
 */
export interface Aim {
  option: string;
  /** The hex the skill is aimed at; null for a skill with no target. */
  target: HexId | null;
  pre: HexId[];
  /** Which command, when only the choice among them is left. */
  choice: number;
  /** The mode Back returns to once nothing is picked. */
  from: "control" | "list";
}

export interface Kb {
  /** The hex cursor; null until the battle gives it a first place. */
  cursor: HexId | null;
  mode: KbMode;
  /** The highlighted row (control and list modes). */
  row: number;
  /** The skill being settled (aim mode), else null. */
  aim: Aim | null;
}

export const NO_KB: Kb = { cursor: null, mode: "browse", row: 0, aim: null };

export type KeyName =
  | "up"
  | "down"
  | "left"
  | "right"
  | "select"
  | "back"
  | "control"
  | "undo"
  | "endTurn"
  | "help"
  | { digit: number };

/** One row of the skill list shown for the hex under the cursor. */
export interface Row {
  option: ActionOption;
  /** The hexes that pick it (what the board's tap flow would take). */
  taps: HexId[];
  /** Why it can't be used on this hex, or null when it can. */
  blocked: string | null;
  /**
   * `taps` is only the start of the path: this hex is picked first (Pounce's
   * landing hex), and the target is chosen in the steps that follow.
   */
  lead?: boolean;
}

/** Ten rows are reachable by key (1 to 9, then 0). */
export const MAX_ROWS = 10;

const SELF_HIDDEN = ["undo", "endTurn", "begin"];

/** The player's unit that is being commanded, or null (not the party's turn, or no fight). */
export function controlled(state: BattleState): Unit | null {
  if (state.phase !== "fight") return null;
  const u = activeUnit(state);
  return u && u.side === "party" ? u : null;
}

/** The hexes a command's last tap lands on, for commands that take taps. */
function lastTaps(state: BattleState, option: ActionOption): Map<HexId, HexId[]> {
  const out = new Map<HexId, HexId[]>();
  for (const cmd of option.commands) {
    for (const path of tapPaths(state, cmd)) {
      const last = path[path.length - 1];
      if (last !== undefined && !out.has(last)) out.set(last, path);
    }
  }
  return out;
}

/** Skills aimed at an empty hex (they show greyed there when this hex doesn't suit them). */
function isHexSkill(id: string): boolean {
  return (
    id === "move" || id === "ability:snare" || id === "ability:pounce" || id.startsWith("raise:")
  );
}

/** Whether some way of using the option picks `hex` first and then something else. */
function leadsWith(state: BattleState, option: ActionOption, hex: HexId): boolean {
  return option.commands.some((cmd) =>
    tapPaths(state, cmd).some((p) => p.length > 1 && p[0] === hex),
  );
}

/** The aim a row starts: a fixed target at the end, or (a lead row) a hex picked first. */
function aimOf(row: Row, from: "control" | "list"): Aim {
  return row.lead
    ? { option: row.option.id, target: null, pre: row.taps, choice: 0, from }
    : {
        option: row.option.id,
        target: row.taps[row.taps.length - 1] ?? null,
        pre: [],
        choice: 0,
        from,
      };
}

/** The rows for a hex while the active unit is being commanded. */
export function rowsAt(state: BattleState, hex: HexId): Row[] {
  const u = controlled(state);
  if (!u) return [];
  const options = optionsFor(state);
  const rows: Row[] = [];
  if (hex === u.pos) {
    // Its own hex: what needs no target.
    for (const o of options) {
      if (o.needsTarget || SELF_HIDDEN.includes(o.id)) continue;
      rows.push({ option: o, taps: [], blocked: o.commands.length > 0 ? null : o.disabled });
    }
  } else if (occupant(state, hex)) {
    // Another unit: every targeted skill, greyed where it can't reach.
    for (const o of options) {
      if (!o.needsTarget || o.id === "move" || o.id.startsWith("raise:")) continue;
      const path = lastTaps(state, o).get(hex);
      rows.push({
        option: o,
        taps: path ?? [],
        blocked: path ? null : (o.disabled ?? "Can't target this unit"),
      });
    }
  } else if (!isWall(state.map, hex)) {
    // An empty hex: Move first, then whatever else can land here (Snare, Raise),
    // then skills that move you there before they act (Pounce).
    for (const o of options) {
      if (!o.needsTarget) continue;
      const path = lastTaps(state, o).get(hex);
      if (path) rows.push({ option: o, taps: path, blocked: null });
      else if (leadsWith(state, o, hex))
        rows.push({ option: o, taps: [hex], blocked: null, lead: true });
      else if (isHexSkill(o.id)) {
        // A skill that works on empty hexes, just not this one: kept in place, greyed.
        rows.push({ option: o, taps: [], blocked: o.disabled ?? "No valid hex here" });
      }
    }
  }
  return rows.slice(0, MAX_ROWS);
}

function firstOpen(rows: readonly Row[]): number {
  const i = rows.findIndex((r) => r.blocked === null);
  return Math.max(0, i);
}

const onMap = (state: BattleState, hex: HexId) => state.map.tiles[hex] !== undefined;

/**
 * An arrow's step. Flat-top hexes have no east or west neighbour, so Left and
 * Right keep the offset row (a gentle zigzag); Up and Down follow the column.
 */
export function moveCursor(
  state: BattleState,
  from: HexId,
  dir: "up" | "down" | "left" | "right",
): HexId {
  const { col, row } = toOffset(parseHex(from));
  const to = {
    up: [col, row - 1],
    down: [col, row + 1],
    left: [col - 1, row],
    right: [col + 1, row],
  }[dir] as [number, number];
  const hex = hexId(fromOffset(to[0], to[1]));
  return onMap(state, hex) ? hex : from;
}

/** One way a skill's taps can still go, given the target and what is picked so far. */
interface Way {
  command: BattleCommand;
  path: HexId[];
  /** Extra hexes still to pick before the target. */
  rest: number;
}

function waysOf(state: BattleState, aim: Aim): Way[] {
  const option = optionsFor(state).find((o) => o.id === aim.option);
  if (!option) return [];
  const tail = aim.target === null ? 0 : 1;
  const out: Way[] = [];
  for (const command of option.commands) {
    for (const path of tapPaths(state, command)) {
      if (aim.target !== null && path[path.length - 1] !== aim.target) continue;
      if (!aim.pre.every((h, i) => path[i] === h)) continue;
      const rest = path.length - aim.pre.length - tail;
      if (rest >= 0) out.push({ command, path, rest });
    }
  }
  return out;
}

/** What an aim waits for: a hex among `hexes`, or a pick among `commands`. */
export type AimStep =
  | { kind: "hex"; hexes: HexId[] }
  | { kind: "choice"; commands: BattleCommand[] }
  | { kind: "done"; command: BattleCommand }
  | null;

export function aimStep(state: BattleState, aim: Aim): AimStep {
  const ways = waysOf(state, aim);
  const more = ways.filter((w) => w.rest > 0);
  if (more.length > 0) {
    const hexes = [...new Set(more.map((w) => w.path[aim.pre.length] as HexId))];
    return { kind: "hex", hexes };
  }
  const commands = [...new Set(ways.map((w) => w.command))];
  const first = commands[0];
  if (!first) return null;
  return commands.length === 1 ? { kind: "done", command: first } : { kind: "choice", commands };
}

/** The taps that pick the aim's command (or as much as is picked so far). */
function aimTaps(aim: Aim, extra: readonly HexId[] = []): HexId[] {
  return [...aim.pre, ...extra, ...(aim.target ? [aim.target] : [])];
}

/** The command a row would send, for describing it (null when blocked, or still needing steps). */
export function rowCommand(state: BattleState, row: Row): BattleCommand | null {
  if (row.blocked) return null;
  const step = aimStep(state, aimOf(row, "control"));
  if (step?.kind === "done") return step.command;
  if (step?.kind === "choice") return step.commands[0] ?? null;
  return null;
}

/** The selection the board shows for the current key state: the move path, or the row's target. */
export function previewSelection(state: BattleState, kb: Kb): Selection {
  if (kb.mode === "browse" || kb.cursor === null) return NO_SELECTION;
  if (kb.mode === "aim" && kb.aim) {
    const step = aimStep(state, kb.aim);
    if (step?.kind === "hex") {
      // The hex under the cursor, if it is one of the choices; else just what is picked so far.
      const on = step.hexes.includes(kb.cursor);
      const pre = on ? [...kb.aim.pre, kb.cursor] : kb.aim.pre;
      const next = { ...kb.aim, pre };
      const more = waysOf(state, next).some((w) => w.rest > 0);
      return { option: kb.aim.option, taps: more ? pre : aimTaps(next), choice: 0 };
    }
    return { option: kb.aim.option, taps: aimTaps(kb.aim), choice: kb.aim.choice };
  }
  const row = rowsAt(state, kb.cursor)[kb.row];
  if (!row || row.blocked) return NO_SELECTION;
  return { option: row.option.id, taps: row.taps, choice: 0 };
}

export interface KeyResult {
  kb: Kb;
  /** A command to send. */
  command?: BattleCommand;
  /** In deploy and summon slots there are no rows: the key is a tap on this hex. */
  tap?: HexId;
  /** Toggle the help overlay. */
  help?: boolean;
}

/** The party unit's own hex, where control starts. */
function startOf(state: BattleState): HexId | null {
  return controlled(state)?.pos ?? null;
}

/** The kb for a fresh turn or phase: back to browsing, cursor on the active unit. */
export function resetKb(state: BattleState): Kb {
  const u = activeUnit(state);
  const cursor = u?.pos ?? state.units.find((x) => x.alive && x.side === "party")?.pos ?? null;
  return { cursor, mode: "browse", row: 0, aim: null };
}

/** Control from a hex: the first open row is what Select and a preview mean. */
function controlAt(state: BattleState, cursor: HexId): Kb {
  return { cursor, mode: "control", row: firstOpen(rowsAt(state, cursor)), aim: null };
}

/** Moves the cursor and picks the row to preview there. */
function landOn(state: BattleState, kb: Kb, cursor: HexId): Kb {
  return kb.mode === "browse"
    ? { ...kb, cursor, row: 0 }
    : { ...controlAt(state, cursor), mode: "control" };
}

/** The kb once the state has moved on: a new turn or phase starts over, the same turn re-reads its rows. */
export function settleKb(before: BattleState | null, after: BattleState, kb: Kb): Kb {
  if (!before || before.active !== after.active || before.phase !== after.phase) {
    return resetKb(after);
  }
  if (kb.cursor === null || kb.mode === "browse") return kb;
  if (!controlled(after)) return resetKb(after);
  return controlAt(after, kb.cursor);
}

export function endTurnCommand(state: BattleState): BattleCommand | null {
  const o = optionsFor(state).find((x) => x.id === "begin" || x.id === "endTurn");
  return o?.commands[0] ?? null;
}

/** Sends the aim's command if it is settled; otherwise moves on to its next step. */
function advance(state: BattleState, k: Kb, aim: Aim): KeyResult {
  let now = aim;
  for (;;) {
    const step = aimStep(state, now);
    if (!step) return { kb: k };
    if (step.kind === "done") {
      return { kb: { ...k, mode: "control", aim: null }, command: step.command };
    }
    if (step.kind === "hex" && step.hexes.length === 1) {
      // Only one place to go: no need to ask.
      now = { ...now, pre: [...now.pre, step.hexes[0] as HexId] };
      continue;
    }
    const cursor = step.kind === "hex" ? (step.hexes[0] as HexId) : (now.target ?? k.cursor);
    return { kb: { ...k, mode: "aim", cursor, aim: now } };
  }
}

/** Confirms a row: sends its command, or starts the steps it needs. */
function confirmRow(state: BattleState, k: Kb, index: number, from: "control" | "list"): KeyResult {
  const row = k.cursor === null ? undefined : rowsAt(state, k.cursor)[index];
  if (!row || row.blocked) return { kb: k };
  return advance(state, { ...k, row: index }, aimOf(row, from));
}

/** Keys while a skill's steps are being settled. */
function pressAim(state: BattleState, k: Kb, aim: Aim, key: KeyName): KeyResult {
  const step = aimStep(state, aim);
  if (key === "back") {
    if (aim.pre.length > 0) {
      return { kb: { ...k, aim: { ...aim, pre: aim.pre.slice(0, -1), choice: 0 } } };
    }
    return { kb: { ...k, mode: aim.from, aim: null, cursor: aim.target ?? k.cursor } };
  }
  if (!step) return { kb: k };
  if (typeof key === "object") {
    // The choices are numbered rows too.
    const command =
      step.kind === "choice" ? step.commands[key.digit === 0 ? 9 : key.digit - 1] : null;
    return command ? { kb: { ...k, mode: "control", aim: null }, command } : { kb: k };
  }
  if (step.kind === "hex") {
    if (key === "up" || key === "down" || key === "left" || key === "right") {
      return { kb: { ...k, cursor: moveCursor(state, k.cursor as HexId, key) } };
    }
    if (key === "select" && k.cursor && step.hexes.includes(k.cursor)) {
      return advance(state, k, { ...aim, pre: [...aim.pre, k.cursor], choice: 0 });
    }
    return { kb: k };
  }
  if (step.kind === "choice") {
    if (key === "up" || key === "down") {
      const choice = Math.max(
        0,
        Math.min(step.commands.length - 1, aim.choice + (key === "down" ? 1 : -1)),
      );
      return { kb: { ...k, aim: { ...aim, choice } } };
    }
    if (key === "select") {
      const command = step.commands[aim.choice];
      return command ? { kb: { ...k, mode: "control", aim: null }, command } : { kb: k };
    }
  }
  return { kb: k };
}

/**
 * A click (or tap) on a board hex, in the list layout. It moves the cursor
 * there, and does what Select would where that is natural: a click on the
 * active unit starts control, a click on an empty hex fires the Move at once,
 * a second click on a unit opens its list, and a click on a landing hex picks it.
 */
export function clickHex(state: BattleState, kb: Kb, hex: HexId): KeyResult {
  if (!onMap(state, hex)) return { kb };
  // Deploy and summon slots have no rows: the board's own tap flow runs, with the cursor following.
  if (!controlled(state)) return { kb: { ...kb, cursor: hex }, tap: hex };
  if (kb.mode === "aim") return pressKey(state, { ...kb, cursor: hex }, "select");
  if (kb.mode === "list") return { kb: hex === kb.cursor ? kb : landOn(state, kb, hex) };
  if (kb.mode === "browse") {
    const moved = landOn(state, kb, hex);
    return hex === startOf(state) ? pressKey(state, moved, "control") : { kb: moved };
  }
  // Control. A second click on the same hex is Select.
  if (hex === kb.cursor) return pressKey(state, kb, "select");
  const moved = landOn(state, kb, hex);
  const first = rowsAt(state, hex)[moved.row];
  // Move is the one thing that fires on a single click.
  if (!occupant(state, hex) && first?.option.id === "move" && !first.blocked) {
    return pressKey(state, moved, "select");
  }
  return { kb: moved };
}

/** What a key does. Never throws: a key with nothing to do returns the same kb. */
export function pressKey(state: BattleState, kb: Kb, key: KeyName): KeyResult {
  const cursor = kb.cursor ?? resetKb(state).cursor;
  if (cursor === null) return { kb };
  const k: Kb = { ...kb, cursor };
  const fight = controlled(state) !== null;

  if (key === "help") return { kb, help: true };

  if (key === "endTurn") {
    // List and aim modes keep Enter quiet, so a stray press can't end the turn.
    if (k.mode === "list" || k.mode === "aim") return { kb };
    const command = endTurnCommand(state);
    return command ? { kb: resetKb(state), command } : { kb };
  }

  if (key === "undo") {
    const o = optionsFor(state).find((x) => x.id === "undo");
    const command = o?.commands[0];
    return command ? { kb: k, command } : { kb };
  }

  if (k.mode === "aim" && k.aim) return pressAim(state, k, k.aim, key);

  if (key === "up" || key === "down" || key === "left" || key === "right") {
    if (k.mode === "list") {
      if (key !== "up" && key !== "down") return { kb: k };
      const n = rowsAt(state, cursor).length;
      const row = Math.max(0, Math.min(n - 1, k.row + (key === "down" ? 1 : -1)));
      return { kb: { ...k, row } };
    }
    return { kb: landOn(state, k, moveCursor(state, cursor, key)) };
  }

  if (key === "back") {
    if (k.mode === "list") return { kb: { ...k, mode: "control" } };
    if (k.mode === "control") return { kb: { ...k, mode: "browse", row: 0 } };
    return { kb: k };
  }

  if (key === "control") {
    const start = startOf(state);
    return start ? { kb: controlAt(state, start) } : { kb: k };
  }

  if (key === "select") {
    // No rows outside a fight (deploy, summon slot): it taps the hex, like the board does.
    if (!fight) return { kb: k, tap: cursor };
    const start = startOf(state);
    if (k.mode === "browse") {
      return cursor === start ? { kb: controlAt(state, cursor) } : { kb: k };
    }
    if (k.mode === "control") {
      // An empty hex has a Move (or Snare, Raise) to confirm; a unit's hex opens its list.
      if (!occupant(state, cursor)) return confirmRow(state, k, k.row, "control");
      return rowsAt(state, cursor).length > 0 ? { kb: { ...k, mode: "list" } } : { kb: k };
    }
    return confirmRow(state, k, k.row, "list");
  }

  // A digit: 1 to 9 are rows 1 to 9, 0 is the tenth.
  if (!fight || k.mode === "browse") return { kb: k };
  const index = key.digit === 0 ? 9 : key.digit - 1;
  return confirmRow(state, k, index, k.mode === "list" ? "list" : "control");
}
