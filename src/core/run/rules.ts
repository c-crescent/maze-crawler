import type { Command, GameEvent } from "../commands";
import type { Rules } from "../engine";
import { streamState } from "../rng";
import type { RunState } from "../types";

export function newRun(seed: string): RunState {
  return {
    seed,
    status: "active",
    rng: {
      maze: streamState(seed, "maze"),
      events: streamState(seed, "events"),
    },
  };
}

export const runRules: Rules<RunState, Command, GameEvent> = {
  legalCommands(state) {
    if (state.status !== "active") return [];
    return [];
  },
  resolve(_draft, command) {
    // Unreachable until the first command exists (step 3).
    return command;
  },
};
