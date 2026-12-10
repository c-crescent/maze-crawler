/**
 * The battle panel's actions and the tap flow (designer, 2026-12-10: pick,
 * preview, confirm). Everything here is derived from `legalCommands`, so the
 * screen can never offer something the rules refuse.
 *
 * - An option groups commands (Move, Attack, one ability…). Options the unit
 *   has but can't use now stay listed, disabled, with the reason.
 * - Each command has tap paths: the hexes tapped in order to pick it (Pounce:
 *   landing hex, then the enemy; a swap: either unit first). No-target
 *   commands have an empty path and go straight to preview.
 */

import {
  abilityCost,
  attackCost,
  kitOf,
  legalCommands,
  SELF_ABILITIES,
} from "../../core/battle/actions";
import type { BattleCommand } from "../../core/battle/commands";
import type { HexId } from "../../core/battle/hex";
import { summonSlot } from "../../core/battle/turns";
import type { BattleState, Unit } from "../../core/battle/types";
import { type FormId, type MinionKind, TUNING } from "../../core/tuning";
import { ABILITY_NAMES, FORM_NAMES, weaponName } from "./names";

export interface ActionOption {
  id: string;
  label: string;
  /** AP cost to show (null: none shown). */
  ap: number | null;
  /** The legal commands it covers (empty when disabled). */
  commands: BattleCommand[];
  /** Why it can't be used now, or null. */
  disabled: string | null;
  /** True when it needs a tap on the board. */
  needsTarget: boolean;
}

const unitById = (state: BattleState, id: string) => state.units.find((u) => u.id === id);

export function activeUnit(state: BattleState): Unit | null {
  return state.active ? (unitById(state, state.active) ?? null) : null;
}

/** The hex sequences that pick `cmd` on the board ([] = no tap needed). */
export function tapPaths(state: BattleState, cmd: BattleCommand): HexId[][] {
  const pos = (id: string) => unitById(state, id)?.pos;
  switch (cmd.type) {
    case "Move":
      return [[cmd.to]];
    case "Attack": {
      const p = pos(cmd.target);
      return p ? [[p]] : [];
    }
    case "Ability":
      if (SELF_ABILITIES.includes(cmd.ability)) return [[]];
      return [cmd.to ? [cmd.to, cmd.target] : [cmd.target]];
    case "Raise":
      return [[cmd.at]];
    case "Swap": {
      const a = pos(cmd.a);
      const b = pos(cmd.b);
      return a && b
        ? [
            [a, b],
            [b, a],
          ]
        : [];
    }
    case "Activate": {
      const p = pos(cmd.unit);
      return p ? [[p]] : [];
    }
    default:
      return [[]];
  }
}

function option(
  id: string,
  label: string,
  ap: number | null,
  commands: BattleCommand[],
  reasons: () => string,
  needsTarget = false,
): ActionOption {
  return { id, label, ap, commands, disabled: commands.length > 0 ? null : reasons(), needsTarget };
}

function abilityReason(state: BattleState, u: Unit, id: keyof typeof ABILITY_NAMES): string {
  const ready = u.cooldowns[id] ?? 0;
  if (ready > state.round) {
    const n = ready - state.round;
    return `Ready in ${n} round${n === 1 ? "" : "s"}`;
  }
  if (u.ap < abilityCost(id)) return "Not enough AP";
  if (id === "bloodWard" && u.blood < TUNING.marrow.bloodWard.blood) {
    return `Needs ${TUNING.marrow.bloodWard.blood} Blood`;
  }
  if (id === "pinningShot" && u.weapon?.type !== "bow") return "Needs the Bow";
  if (id === "bulwark") return "No adjacent ally";
  if (id === "roar") return "No adjacent enemy";
  if (id === "bloom") return "No wounded ally in range";
  if (id === "purify") return "No debuff in range";
  return "No target in range";
}

export function battleOptions(state: BattleState): ActionOption[] {
  const legal = legalCommands(state);
  const of = <T extends BattleCommand["type"]>(type: T) =>
    legal.filter((c): c is Extract<BattleCommand, { type: T }> => c.type === type);

  if (state.phase === "deploy") {
    return [
      option("swap", "Swap places", null, of("Swap"), () => "Only one unit", true),
      option("begin", "Begin battle", null, of("Begin"), () => ""),
    ];
  }
  if (state.phase !== "fight") return [];

  const u = activeUnit(state);
  if (!u) {
    if (!summonSlot(state)) return [];
    return [
      option("activate", "Pick a minion", null, of("Activate"), () => "All have acted", true),
      option("endTurn", "End summons", null, of("EndTurn"), () => ""),
    ];
  }

  const out: ActionOption[] = [];
  out.push(
    option(
      "move",
      "Move",
      TUNING.ap.move,
      of("Move"),
      () =>
        u.statuses.rooted ? "Rooted" : u.ap < TUNING.ap.move ? "Not enough AP" : "Nowhere to go",
      true,
    ),
  );
  const undo = of("UndoMove");
  if (undo.length > 0) out.push(option("undo", "Undo move", null, undo, () => ""));
  out.push(
    option(
      "attack",
      u.kind === "ironclad" ? "Heavy Blow" : "Attack",
      attackCost(u),
      of("Attack"),
      () => (u.ap < attackCost(u) ? "Not enough AP" : "No target in range"),
      true,
    ),
  );
  const abilities = of("Ability");
  for (const id of kitOf(u)) {
    const cmds = abilities.filter((c) => c.ability === id);
    out.push(
      option(
        `ability:${id}`,
        ABILITY_NAMES[id],
        abilityCost(id),
        cmds,
        () => abilityReason(state, u, id),
        !SELF_ABILITIES.includes(id),
      ),
    );
  }
  if (u.kind === "marrow" && u.subclass) {
    for (const minion of ["zombie", "skeleton"] as MinionKind[]) {
      const blood = TUNING.marrow.minions[minion].blood;
      const label = `Raise ${minion === "zombie" ? "Zombie" : "Skeleton"} (${blood} Blood)`;
      out.push(
        option(
          `raise:${minion}`,
          label,
          TUNING.marrow.raiseAp,
          of("Raise").filter((c) => c.minion === minion),
          () =>
            u.ap < TUNING.marrow.raiseAp
              ? "Not enough AP"
              : state.units.filter((m) => m.summoner === u.id && m.alive).length >=
                  TUNING.marrow.maxMinions
                ? `At most ${TUNING.marrow.maxMinions} minions`
                : "No empty adjacent hex",
          true,
        ),
      );
    }
  }
  out.push(
    option("guard", "Guard", TUNING.ap.guard, of("Guard"), () =>
      u.turn.guarded ? "Already guarded" : "Not enough AP",
    ),
  );
  if (u.kind === "feral" && u.spare) {
    out.push(
      option(
        `swapWeapon`,
        `Swap to ${weaponName(u.spare)}`,
        TUNING.ap.swapWeapon,
        of("SwapWeapon"),
        () => (u.form ? "Not in a form" : "Not enough AP"),
      ),
    );
  }
  if (u.kind === "feral" && u.subclass) {
    for (const form of ["bear", "wolf", "stag", null] as (FormId | null)[]) {
      if (form === u.form) continue;
      out.push(
        option(
          `shift:${form ?? "self"}`,
          form ? `${FORM_NAMES[form]} form` : "Shift back",
          TUNING.feral.shiftAp,
          of("Shift").filter((c) => c.form === form),
          () => (u.turn.shifted ? "Already shifted this turn" : "Not enough AP"),
        ),
      );
    }
  }
  out.push(option("endTurn", "End turn", null, of("EndTurn"), () => ""));
  return out;
}

const samePrefix = (path: readonly HexId[], prefix: readonly HexId[]) =>
  prefix.every((h, i) => path[i] === h);

/** The hexes to light up next, given the taps so far. */
export function nextHexes(state: BattleState, opt: ActionOption, taps: readonly HexId[]): HexId[] {
  const out = new Set<HexId>();
  for (const cmd of opt.commands) {
    for (const path of tapPaths(state, cmd)) {
      const next = path[taps.length];
      if (next && samePrefix(path, taps)) out.add(next);
    }
  }
  return [...out];
}

/** Commands fully picked by these taps (more than one: the panel lists them, e.g. Purify's debuffs). */
export function pickedCommands(
  state: BattleState,
  opt: ActionOption,
  taps: readonly HexId[],
): BattleCommand[] {
  return opt.commands.filter((cmd) =>
    tapPaths(state, cmd).some((path) => path.length === taps.length && samePrefix(path, taps)),
  );
}
