/**
 * Words for the screen: the battle log's lines and the preview shown before
 * Confirm. Previews use the real rules (TECH.md: "forecasts run the same rules
 * on a copy of the state"): attacks show the forecast odds; everything else
 * never rolls, so it is played on a copy and its outcome listed.
 */

import type { BattleCommand, BattleEvent, DamageSource } from "../../core/battle/commands";
import { forecastAttack } from "../../core/battle/forecast";
import { battleRules } from "../../core/battle/rules";
import type { BattleState } from "../../core/battle/types";
import { apply } from "../../core/engine";
import { ABILITY_NAMES, FORM_NAMES, STATUS_NAMES, unitName } from "./names";

const SOURCES: Partial<Record<DamageSource, string>> = {
  collision: "collision",
  snare: "Snare",
  burning: "Burning",
  poisoned: "Poison",
};

/** One log line per event worth reading (null: shown by the board or timeline alone). */
export function describeEvent(state: BattleState, e: BattleEvent): string | null {
  const n = (id: string) => unitName(state, id);
  switch (e.type) {
    case "Swapped":
      return `${n(e.a)} and ${n(e.b)} swap places`;
    case "RoundStarted":
      return `Round ${e.round}`;
    case "TurnSkipped":
      return `${n(e.unit)} is Stunned and loses the turn`;
    case "Attacked": {
      const verb = e.counter ? "counters" : "attacks";
      const result = !e.hit ? "miss" : e.crits >= 2 ? "Red Crit!" : e.crits === 1 ? "crit!" : "hit";
      return `${n(e.attacker)} ${verb} ${n(e.target)}: ${result}`;
    }
    case "AbilityUsed":
      return `${n(e.unit)} uses ${ABILITY_NAMES[e.ability]}`;
    case "Damaged": {
      const src = SOURCES[e.source];
      const ward = e.absorbed > 0 ? `, Ward absorbs ${e.absorbed}` : "";
      return `${n(e.unit)} takes ${e.amount}${src ? ` (${src})` : ""}${ward} → ${e.hp} HP`;
    }
    case "Healed":
      return `${n(e.unit)} heals ${e.amount} → ${e.hp} HP`;
    case "HpLost":
      return `${n(e.unit)} loses ${e.amount} HP → ${e.hp}`;
    case "StatusApplied":
      return e.status === "guarded"
        ? `${n(e.unit)} is Guarded`
        : `${n(e.unit)} is ${STATUS_NAMES[e.status]} (${e.turns})`;
    case "StatusEnded":
      return `${n(e.unit)}: ${STATUS_NAMES[e.status]} ends`;
    case "PressureChanged":
      return `${n(e.unit)}: Pressure ${e.pressure}`;
    case "Vented":
      return `${n(e.unit)} vents!`;
    case "BloodChanged":
      return `${n(e.unit)}: Blood ${e.blood}`;
    case "Knockback": {
      const into =
        e.collided === "wall" ? " into a wall" : e.collided ? ` into ${n(e.collided)}` : "";
      return `${n(e.unit)} is knocked back ${e.path.length}${into}`;
    }
    case "Pulled":
      return `${n(e.unit)} is pulled ${e.path.length}`;
    case "Leapt":
      return `${n(e.unit)} leaps`;
    case "SnareSet":
      return "A Snare is set";
    case "SnareTriggered":
      return `${n(e.unit)} springs the Snare`;
    case "WeaponSwapped":
      return `${n(e.unit)} swaps weapons`;
    case "Shifted":
      return e.form ? `${n(e.unit)} takes ${FORM_NAMES[e.form]} form` : `${n(e.unit)} shifts back`;
    case "Raised":
      return `${n(e.unit)} rises`;
    case "Died":
      return `${n(e.unit)} dies`;
    case "Crumbled":
      return `${n(e.unit)} crumbles`;
    case "Undone":
      return `${n(e.unit)} takes back a step`;
    case "BattleWon":
      return "Victory";
    case "BattleLost":
      return "Defeat";
    default:
      return null;
  }
}

export interface Preview {
  lines: string[];
}

function attackLines(state: BattleState, attackerId: string, targetId: string): string[] {
  const attacker = state.units.find((u) => u.id === attackerId);
  const target = state.units.find((u) => u.id === targetId);
  if (!attacker || !target) return [];
  const f = forecastAttack(state, attacker, target);
  const a = f.attack;
  const lines = [`${a.hit}% to hit · ${a.damage} damage${a.damage >= target.hp ? " (kills)" : ""}`];
  if (a.crit > 0) {
    lines.push(
      a.crit > 100
        ? `Red Crit: one crit sure, ${a.crit - 100}% for a second`
        : `${a.crit}% crit · ${a.critDamage} damage`,
    );
  }
  lines.push(
    f.counter
      ? `Counter: ${f.counter.hit}% to hit · ${f.counter.damage} damage`
      : `${unitName(state, target.id)} can't counter`,
  );
  return lines;
}

/** What a command would do, for the panel before Confirm. */
export function previewCommand(state: BattleState, cmd: BattleCommand): Preview {
  const active = state.active;
  if (cmd.type === "Attack" && active) return { lines: attackLines(state, active, cmd.target) };
  if (cmd.type === "Ability" && cmd.ability === "pinningShot" && active) {
    const target = state.units.find((u) => u.alive && u.pos === cmd.target);
    if (target)
      return { lines: [...attackLines(state, active, target.id), "Roots the target on a hit"] };
  }
  if (cmd.type === "Begin") return { lines: ["Start round 1 with the party where it stands"] };

  // Never rolls: play it on a copy, up to the next unit's turn.
  const r = apply(battleRules, state, cmd);
  if (!r.ok) return { lines: [] };
  const lines: string[] = [];
  for (const e of r.events) {
    if (e.type === "TurnStarted" && e.unit !== active) break;
    if (e.type === "RoundStarted") break;
    if (e.type === "Moved") {
      lines.push(`Move ${e.path.length} hex${e.path.length === 1 ? "" : "es"}`);
      continue;
    }
    if (e.type === "AbilityUsed" || e.type === "TurnEnded" || e.type === "Swapped") continue;
    const line = describeEvent(r.state, e);
    if (line) lines.push(line);
  }
  if (cmd.type === "EndTurn" && lines.length === 0) lines.push("End the turn");
  return { lines };
}
