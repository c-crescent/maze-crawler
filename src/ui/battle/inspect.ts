/**
 * Unit inspection (designer, 2026-12-10): what the unit card says about any
 * unit, and the hexes it could move to and attack. Reading only, no commands:
 * inspecting costs nothing. Pure (no DOM), so tests can use it.
 */

import { attackCost } from "../../core/battle/actions";
import { intendedAttacks } from "../../core/battle/ai";
import type { HexId } from "../../core/battle/hex";
import { attackPower, magicalDefense, onRubble, physicalDefense } from "../../core/battle/math";
import { moveDestinations } from "../../core/battle/moves";
import { atRange } from "../../core/battle/state";
import type { BattleState, StatusId, StatusState, Unit } from "../../core/battle/types";
import { attackWeapon, effMaxHp, effMove, effStats } from "../../core/battle/units";
import { type Force, STATS, type Stat, TUNING } from "../../core/tuning";
import { unitArtUrl } from "./artUrl";
import { FORM_NAMES, STATUS_NAMES, unitName, weaponName } from "./names";

const STAT_NAMES: Record<Stat, string> = {
  bru: "Brutality",
  agi: "Agility",
  dom: "Dominion",
  vig: "Vigor",
  arc: "Arcana",
};

const FORCE_NAMES: Record<Force, string> = {
  machina: "Machina",
  primal: "Primal",
  umbra: "Umbra",
  devotion: "Devotion",
};

export interface UnitCard {
  name: string;
  /** Temporary art (npm run art), or null. */
  art: string | null;
  side: "Ally" | "Enemy";
  force: string;
  /** HP, Move, and its own meters. */
  vitals: string[];
  /** The acting unit's AP, drawn as pips (null: it isn't acting). */
  ap: { left: number; total: number } | null;
  stats: { name: string; value: number }[];
  defense: string;
  attack: string;
  statuses: { name: string; effect: string }[];
  /** An enemy's plan, and cover. */
  notes: string[];
}

function statusEffect(state: BattleState, id: StatusId, st: StatusState): string {
  const t = TUNING.statuses;
  const rounds = `${st.turns} round${st.turns === 1 ? "" : "s"}`;
  switch (id) {
    case "burning":
      return `${st.amount ?? t.burning.damage} damage at turn start · ${rounds}`;
    case "poisoned": {
      const stacks = st.stacks ?? 1;
      return `${stacks * t.poisoned.damagePerStack} damage at turn start (×${stacks}) · ${rounds}`;
    }
    case "slowed":
      return `Move −${t.slowed.move} · ${rounds}`;
    case "rooted":
      return `Can't move · ${rounds}`;
    case "stunned":
      return "Loses its next turn";
    case "exposed":
      return `Defense −${t.exposed.defense} · ${rounds}`;
    case "weakened":
      return `Power −${t.weakened.power} · ${rounds}`;
    case "blinded":
      return `Attack hit −${t.blinded.hit}% · ${rounds}`;
    case "guarded":
      return `Defense +${TUNING.guard.defense} until ${unitName(state, st.until ?? "")}'s next turn`;
    case "warded":
      return `Absorbs ${st.amount ?? 0} damage · ${rounds}`;
    case "regenerating":
      return `Heals ${t.regenerating.heal} at turn start · ${rounds}`;
    case "hastened":
      return `Move +${t.hastened.move} · ${rounds}`;
  }
}

export function unitCard(state: BattleState, u: Unit): UnitCard {
  const stats = effStats(u);
  const w = attackWeapon(u);

  const vitals = [`HP ${u.hp}/${effMaxHp(u)}`, `Move ${effMove(u)}`];
  if (u.kind === "ironclad") vitals.push(`Pressure ${u.pressure}`);
  if (u.kind === "marrow") vitals.push(`Blood ${u.blood}`);
  if (u.form) vitals.push(`${FORM_NAMES[u.form]} form`);

  const weapon = !u.form && u.weapon ? weaponName(u.weapon.type) : "Natural attack";
  const crit = w.crit + Math.floor(stats.agi / TUNING.combat.critAgilityDivisor);
  const attack = [
    `${weapon} (${attackCost(u)} AP)`,
    `range ${w.range}`,
    `power ${attackPower(state, u)} ${w.magical ? "magical" : "physical"}`,
    ...(w.hit !== 0 ? [`hit ${w.hit > 0 ? "+" : ""}${w.hit}%`] : []),
    `crit ${crit}%`,
  ].join(" · ");

  const notes: string[] = [];
  const intent = state.intents[u.id];
  if (u.side === "enemy" && intent) {
    notes.push(
      intent.kind === "attack"
        ? `Intends to attack ${unitName(state, intent.target)} ×${intendedAttacks(state, u)}`
        : "Intends to advance",
    );
  }
  if (onRubble(state, u)) notes.push("On rubble: light cover");

  return {
    name: unitName(state, u.id),
    art: unitArtUrl(u),
    side: u.side === "party" ? "Ally" : "Enemy",
    force: FORCE_NAMES[u.force],
    vitals,
    // Units that aren't acting hold no AP, so empty pips would mislead.
    ap: state.active === u.id ? { left: u.ap, total: Math.max(u.ap, TUNING.ap.perTurn) } : null,
    stats: STATS.map((s) => ({ name: STAT_NAMES[s], value: stats[s] })),
    defense: `Defense: ${physicalDefense(state, u)} physical · ${magicalDefense(state, u)} magical`,
    attack,
    statuses: (Object.entries(u.statuses) as [StatusId, StatusState][]).map(([id, st]) => ({
      name: STATUS_NAMES[id],
      effect: statusEffect(state, id, st),
    })),
    notes,
  };
}

export interface Reach {
  /** Hexes it can end one Move on. */
  move: HexId[];
  /** Hexes it could attack on a turn, from where it stands or after one Move. */
  attack: HexId[];
}

/** What the unit threatens from the board as it is now (a Stunned unit: nothing). */
export function unitReach(state: BattleState, u: Unit): Reach {
  if (!u.alive || u.statuses.stunned) return { move: [], attack: [] };
  const move = moveDestinations(state, u);
  // The Ironclad's Heavy Blow takes all 3 AP, so he can't move and attack.
  const canMoveAndAttack = TUNING.ap.move + attackCost(u) <= TUNING.ap.perTurn;
  const from = canMoveAndAttack ? [u.pos, ...move] : [u.pos];
  const range = attackWeapon(u).range;
  const attack = (Object.keys(state.map.tiles) as HexId[]).filter(
    (hex) => state.map.tiles[hex] !== "pillar" && from.some((at) => atRange(state, at, hex, range)),
  );
  return { move, attack };
}
