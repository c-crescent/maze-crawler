/**
 * Forecasts (GDD §5, TECH.md): the numbers an attack would show, from the same
 * math the attack uses, including whether the target counters from where it
 * stands and what that counter would do.
 */

import { canCounter } from "./combat";
import type { HexId } from "./hex";
import { attackNumbers, type StrikeNumbers } from "./math";
import type { BattleState, Unit } from "./types";

export interface AttackForecast {
  attack: StrikeNumbers;
  /** The target's counter, if it can strike back (alive after the hit or not: the worst case is shown). */
  counter: StrikeNumbers | null;
}

/** `from`: preview the attack as if the attacker stood there (move-then-attack previews). */
export function forecastAttack(
  state: BattleState,
  attacker: Unit,
  target: Unit,
  from?: HexId,
): AttackForecast {
  const ghost: Unit = from ? { ...attacker, pos: from } : attacker;
  const board = {
    map: state.map,
    units: state.units.map((u) => (u.id === attacker.id ? ghost : u)),
  };
  const counters = canCounter({ ...state, units: board.units }, target, ghost);
  return {
    attack: attackNumbers(board, ghost, target),
    counter: counters ? attackNumbers(board, target, ghost) : null,
  };
}
