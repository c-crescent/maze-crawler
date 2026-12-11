/**
 * Debug menu actions (TECH.md "Debug menu", dev build only). Each one doctors
 * a copy of the run and starts a fresh session from it, so the saved log
 * replays from the doctored state.
 */

import type { Game } from "../app/game";
import { newSeed } from "../app/storage";
import { createBattle } from "../core/battle/setup";
import { characterMaxHp, effMaxHp } from "../core/battle/units";
import { cloneState } from "../core/engine";
import type { Dir, RoomShape } from "../core/maze/grid";
import { xpForLevel } from "../core/progress/xp";
import { streamState } from "../core/rng";
import { newParty, newRun } from "../core/run/rules";
import { normalizeSeed } from "../core/seed";
import type { EnemyKind } from "../core/tuning";
import type { RunState } from "../core/types";

export const SHAPE_DOORS: Record<RoomShape, Dir[]> = {
  chamber: ["S"],
  corridor: ["N", "S"],
  bend: ["E", "S"],
  hall: ["N", "E", "S"],
};

function doctor(ctl: Game, change: (run: RunState) => void, note: string): void {
  const run = cloneState(ctl.view.get().run);
  change(run);
  ctl.restart(ctl.seed, run, [`Debug: ${note}`]);
}

/** A new run; returns false if the seed isn't valid. */
export function runWithSeed(ctl: Game, input: string): boolean {
  const seed = input.trim() === "" ? newSeed() : normalizeSeed(input);
  if (!seed) return false;
  ctl.newRun(seed);
  return true;
}

export function jumpToBattle(
  ctl: Game,
  opts: {
    band: number;
    shape: RoomShape;
    enemies: (EnemyKind | "random")[];
    /** The battle's seed (tests); a fresh random one by default. */
    seed?: string;
  },
): void {
  let run = cloneState(ctl.view.get().run);
  if (run.status !== "active") run = newRun(ctl.seed);
  if (!run.party.members.some((m) => m.alive)) run.party = newParty(run.party.level);
  const kinds: EnemyKind[] = ["brute", "skirmisher", "caster"];
  const enemies = opts.enemies.map((k) =>
    k === "random" ? (kinds[Math.floor(Math.random() * kinds.length)] as EnemyKind) : k,
  );
  const doors = SHAPE_DOORS[opts.shape];
  const { state } = createBattle({
    room: run.position,
    band: opts.band,
    level: run.party.level,
    doors,
    enteredFrom: "S",
    party: run.party.members.filter((m) => m.alive),
    rng: streamState(opts.seed ?? newSeed(), `battle:${run.position}`),
    ...(enemies.length > 0 ? { enemies } : {}),
  });
  run.phase = { kind: "battle", room: run.position, enteredFrom: "S", battle: state };
  ctl.restart(ctl.seed, run, [`Debug: ${opts.shape}, band ${opts.band}, ${enemies.join(", ")}`]);
}

/** Sets the shared level and the XP that buys it; the living are healed to the new max. A battle in progress keeps its units. */
export function setLevel(ctl: Game, level: number): void {
  doctor(
    ctl,
    (run) => {
      run.party.level = level;
      run.party.xp = xpForLevel(level);
      for (const m of run.party.members) if (m.alive) m.hp = characterMaxHp(m.id, level);
    },
    `level ${level}`,
  );
}

/** Puts the party in the event room with the gate's event open; it can be tried again. */
export function goToEvent(ctl: Game): void {
  doctor(
    ctl,
    (run) => {
      const id = run.maze.gate.room;
      const room = run.maze.rooms[id];
      if (!room) return;
      room.visited = true;
      room.cleared = false;
      run.position = id;
      run.phase = { kind: "event", room: id };
    },
    "at the rusted gate",
  );
}

export function revealMap(ctl: Game): void {
  doctor(
    ctl,
    (run) => {
      for (const room of Object.values(run.maze.rooms)) room.visited = true;
    },
    "map revealed",
  );
}

/** Heals the living to full (in the current battle too); `revive` brings the dead back first. */
export function healParty(ctl: Game, revive: boolean): void {
  doctor(
    ctl,
    (run) => {
      for (const m of run.party.members) {
        if (revive) m.alive = true;
        if (m.alive) m.hp = characterMaxHp(m.id, run.party.level);
      }
      if (run.phase.kind === "battle") {
        for (const u of run.phase.battle.units) {
          if (u.side === "party" && u.alive) u.hp = effMaxHp(u);
        }
      }
    },
    revive ? "party revived and healed" : "party healed",
  );
}
