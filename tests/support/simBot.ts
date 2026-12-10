/**
 * Battle simulation bots, for balance passes (docs/HANDOFF.md "Balance check").
 * They play whole battles through the real engine and report win rate, party
 * HP lost, deaths, rounds, and the Ironclad's Pressure, so a change to
 * `src/core/tuning.ts` can be judged by what a run survives, not just by hits
 * to kill. Run it with `npm run sim`; reuse `simulate` from any scratch test.
 *
 * Two bots bracket a real player:
 * - **naive**: every unit walks at the nearest enemy and hits the weakest one
 *   in reach. Never Guards. A lower bound.
 * - **smart**: holds its ground until an enemy is in reach, moves only to a
 *   hex it can attack from (the one with the fewest enemies nearby), Guards
 *   when it has nothing to attack. An upper bound.
 *
 * Both fire a full-Pressure-ready Ironclad's Piston Strike (`pistonAt`),
 * and the Marrow raises a skeleton or drains. The party is the M1 trio.
 * Targets (designer, 2026-12-10): wins about 90% or better and at most 40%
 * party HP lost in the correct band.
 */

import { legalCommands } from "../../src/core/battle/actions";
import type { BattleCommand } from "../../src/core/battle/commands";
import type { HexId } from "../../src/core/battle/hex";
import { battleRules } from "../../src/core/battle/rules";
import { createBattle } from "../../src/core/battle/setup";
import { atRange, distance, foes } from "../../src/core/battle/state";
import type { BattleState, Unit } from "../../src/core/battle/types";
import { attackWeapon, characterUnit } from "../../src/core/battle/units";
import { apply } from "../../src/core/engine";
import type { Dir } from "../../src/core/maze/grid";
import { streamState } from "../../src/core/rng";
import { TUNING } from "../../src/core/tuning";

export type BotStyle = "naive" | "smart";

export interface BotConfig {
  style: BotStyle;
  /** The Ironclad uses Piston Strike at this much Pressure or more. */
  pistonAt: number;
}

export const NAIVE: BotConfig = { style: "naive", pistonAt: 4 };
export const SMART: BotConfig = { style: "smart", pistonAt: 4 };

/** One battle: party level and enemy band. */
export interface SimCase {
  level: number;
  band: number;
}

/** The default cases: early and late in band 1, early and late in band 2. */
export const CASES: SimCase[] = [
  { level: 1, band: 1 },
  { level: 3, band: 1 },
  { level: 5, band: 2 },
  { level: 8, band: 2 },
];

export interface BattleResult {
  won: boolean;
  rounds: number;
  /** Percent of the party's max HP lost. */
  hpLostPct: number;
  /** Party members (not minions) dead at the end. */
  deaths: number;
  pistons: number;
  vents: number;
  /** The Ironclad's Pressure at the start of each of his turns. */
  ironclad: number[];
}

const unitAt = (state: BattleState, hex: HexId): Unit | undefined =>
  state.units.find((u) => u.alive && u.pos === hex);

function chooseCommand(state: BattleState, cfg: BotConfig): BattleCommand {
  const legal = legalCommands(state);
  const begin = legal.find((c) => c.type === "Begin");
  if (begin) return begin;
  const act = state.units.find((u) => u.id === state.active);
  const end = legal.find((c) => c.type === "EndTurn");
  // The summon slot with no minion picked: wake one (ending the slot would skip them all).
  if (!act) return legal.find((c) => c.type === "Activate") ?? end ?? (legal[0] as BattleCommand);
  const enemies = foes(state, act);
  const hp = (id: string) => state.units.find((u) => u.id === id)?.hp ?? 0;
  const hostile = (hex: HexId) => {
    const t = unitAt(state, hex);
    return t !== undefined && t.side !== act.side;
  };

  if (act.kind === "ironclad" && act.pressure >= cfg.pistonAt) {
    const piston = legal.find(
      (c) => c.type === "Ability" && c.ability === "piston" && hostile(c.target),
    );
    if (piston) return piston;
  }
  if (act.kind === "marrow") {
    const raise = legal.find((c) => c.type === "Raise" && c.minion === "skeleton");
    if (raise) return raise;
    const drain = legal.find(
      (c) => c.type === "Ability" && c.ability === "drain" && hostile(c.target),
    );
    if (drain) return drain;
  }

  const attacks = legal.filter((c) => c.type === "Attack");
  attacks.sort(
    (a, b) => hp(a.type === "Attack" ? a.target : "") - hp(b.type === "Attack" ? b.target : ""),
  );
  if (attacks[0]) return attacks[0];

  const moves = legal.filter((c) => c.type === "Move");
  if (cfg.style === "smart") {
    const range = attackWeapon(act).range;
    const crowd = (hex: HexId) => enemies.filter((f) => distance(hex, f.pos) <= 4).length;
    const good = moves
      .filter((c) => c.type === "Move" && enemies.some((f) => atRange(state, c.to, f.pos, range)))
      .sort((a, b) => crowd((a as { to: HexId }).to) - crowd((b as { to: HexId }).to));
    if (good[0]) return good[0];
    return legal.find((c) => c.type === "Guard") ?? end ?? (legal[0] as BattleCommand);
  }
  const here = Math.min(...enemies.map((f) => distance(act.pos, f.pos)));
  let best: BattleCommand | undefined;
  let bestDistance = here;
  for (const c of moves) {
    if (c.type !== "Move") continue;
    const d = Math.min(...enemies.map((f) => distance(c.to, f.pos)));
    if (d < bestDistance) {
      bestDistance = d;
      best = c;
    }
  }
  return best ?? end ?? (legal[0] as BattleCommand);
}

/** Plays one seeded battle of the M1 trio through the engine. */
export function playBattle(seed: string, sim: SimCase, cfg: BotConfig): BattleResult {
  const rng = streamState(seed, "battle:2,2");
  const party = TUNING.m1Party.map((id) => {
    const u = characterUnit(id, sim.level);
    return { id, hp: u.maxHp, weapon: TUNING.characters[id].weapon, spare: u.spare };
  });
  const doors: Dir[] = ["N", "S"];
  let { state } = createBattle({
    room: "2,2",
    band: sim.band,
    level: sim.level,
    doors,
    enteredFrom: "S",
    party,
    rng,
  });
  const out: BattleResult = {
    won: false,
    rounds: 0,
    hpLostPct: 0,
    deaths: 0,
    pistons: 0,
    vents: 0,
    ironclad: [],
  };
  for (let steps = 0; state.phase === "deploy" || state.phase === "fight"; steps++) {
    if (steps > 3000) throw new Error(`simBot: ${seed} never ended`);
    const r = apply(battleRules, state, chooseCommand(state, cfg));
    if (!r.ok) throw new Error(`simBot: ${seed}: ${r.error.message}`);
    for (const e of r.events) {
      if (e.type === "RoundStarted") out.rounds = e.round;
      else if (e.type === "AbilityUsed" && e.ability === "piston") out.pistons++;
      else if (e.type === "Vented") out.vents++;
      else if (e.type === "TurnStarted") {
        const u = r.state.units.find((x) => x.id === e.unit);
        if (u?.kind === "ironclad") out.ironclad.push(u.pressure);
      }
    }
    state = r.state;
  }
  const members = state.units.filter(
    (u) => u.side === "party" && TUNING.m1Party.includes(u.kind as never),
  );
  const maxHp = members.reduce((a, u) => a + u.maxHp, 0);
  const lost = members.reduce((a, u) => a + (u.maxHp - u.hp), 0);
  out.won = state.phase === "won";
  out.hpLostPct = Math.round((100 * lost) / maxHp);
  out.deaths = members.filter((u) => !u.alive).length;
  return out;
}

export interface SimRow extends SimCase {
  label: string;
  seeds: number;
  winPct: number;
  rounds: number;
  hpLostPct: number;
  deaths: number;
  pressureAtTurnStart: number;
  pistonsPerBattle: number;
  ventsPerBattle: number;
}

const mean = (xs: number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

/** Plays `seeds` battles of each case and averages them. The current `TUNING` is used as it stands. */
export function simulate(
  label: string,
  cfg: BotConfig,
  opts: { seeds?: number; cases?: SimCase[] } = {},
): SimRow[] {
  const seeds = opts.seeds ?? 50;
  return (opts.cases ?? CASES).map((c) => {
    const rs = Array.from({ length: seeds }, (_, i) => playBattle(`sim${i}`, c, cfg));
    return {
      ...c,
      label,
      seeds,
      winPct: Math.round((100 * rs.filter((r) => r.won).length) / seeds),
      rounds: mean(rs.map((r) => r.rounds)),
      hpLostPct: mean(rs.map((r) => r.hpLostPct)),
      deaths: mean(rs.map((r) => r.deaths)),
      pressureAtTurnStart: mean(rs.flatMap((r) => r.ironclad)),
      pistonsPerBattle: mean(rs.map((r) => r.pistons)),
      ventsPerBattle: mean(rs.map((r) => r.vents)),
    };
  });
}

export function formatRows(rows: SimRow[]): string {
  return rows
    .map(
      (r) =>
        `${r.label.padEnd(8)} L${r.level} band ${r.band}: win ${String(r.winPct).padStart(3)}%  HP lost ${r.hpLostPct.toFixed(0).padStart(2)}%  deaths ${r.deaths.toFixed(1)}  rounds ${r.rounds.toFixed(1)}  | Ironclad Pressure ${r.pressureAtTurnStart.toFixed(1)}, Pistons ${r.pistonsPerBattle.toFixed(1)}, Vents ${r.ventsPerBattle.toFixed(1)}`,
    )
    .join("\n");
}
