/**
 * A tiny dice game used to test the engine and saves before the real run has
 * any commands: roll a die from the events stream until you stop or run out.
 */

import type { Rules } from "../src/core/engine";
import { type RngState, rollInt, streamState } from "../src/core/rng";

export interface ToyState {
  seed: string;
  rng: RngState;
  total: number;
  rollsLeft: number;
  done: boolean;
}

export type ToyCommand = { type: "Roll"; sides: 6 | 20 } | { type: "Stop" } | { type: "Explode" };

export type ToyEvent = { type: "Rolled"; value: number } | { type: "Stopped"; total: number };

export function newToy(seed: string, rolls = 5): ToyState {
  return { seed, rng: streamState(seed, "events"), total: 0, rollsLeft: rolls, done: false };
}

export const toyRules: Rules<ToyState, ToyCommand, ToyEvent> = {
  legalCommands(state) {
    if (state.done) return [];
    const out: ToyCommand[] = [{ type: "Stop" }, { type: "Explode" }];
    if (state.rollsLeft > 0) out.unshift({ type: "Roll", sides: 6 }, { type: "Roll", sides: 20 });
    return out;
  },
  resolve(draft, command) {
    switch (command.type) {
      case "Roll": {
        const value = rollInt(draft.rng, 1, command.sides);
        draft.total += value;
        draft.rollsLeft -= 1;
        return [{ type: "Rolled", value }];
      }
      case "Stop":
        draft.done = true;
        return [{ type: "Stopped", total: draft.total }];
      case "Explode":
        // A rules bug: mutates the draft, then throws.
        draft.total = -999;
        throw new Error("boom");
    }
  },
};

export function memoryStore(initial: string | null = null) {
  let text = initial;
  let writes = 0;
  return {
    read: () => text,
    write: (t: string) => {
      text = t;
      writes++;
    },
    clear: () => {
      text = null;
    },
    get text() {
      return text;
    },
    get writes() {
      return writes;
    },
  };
}
