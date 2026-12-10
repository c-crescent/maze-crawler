/**
 * The command loop (TECH.md "Architecture"): apply(state, command) → new state
 * and events. Generic over the rules, so the same loop serves the run, and the
 * tests can drive it with a toy rule set.
 *
 * - legalCommands is the single source of truth: apply refuses any command it
 *   doesn't list, so the UI highlights, the enemy AI, and the fuzz test can't
 *   disagree with the rules.
 * - apply never throws and never changes the state it was given: resolve works
 *   on a deep copy, and on any failure the original state comes back unchanged.
 */

export interface Rules<S, C, E> {
  /** Every command the player (or AI) may issue now. Empty when the game is over. */
  legalCommands(state: S): C[];
  /** Carries out a command already known to be legal. May mutate `draft`, its own copy. */
  resolve(draft: S, command: C): E[];
}

export type CommandErrorCode = "illegal" | "internal";

export interface CommandError {
  code: CommandErrorCode;
  message: string;
}

export type ApplyResult<S, E> =
  | { ok: true; state: S; events: E[] }
  | { ok: false; state: S; error: CommandError };

/** Deep copy of plain data. State must be JSON-safe (no Map, Set, undefined, or class instances). */
export function cloneState<S>(state: S): S {
  return JSON.parse(JSON.stringify(state)) as S;
}

/** A stable string for a command: same fields → same key, whatever the property order. */
export function commandKey(command: unknown): string {
  return JSON.stringify(command, (_key, value: unknown) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
        a < b ? -1 : a > b ? 1 : 0,
      );
      return Object.fromEntries(entries);
    }
    return value;
  });
}

export function isLegal<S, C>(rules: Rules<S, C, unknown>, state: S, command: C): boolean {
  const key = commandKey(command);
  return rules.legalCommands(state).some((legal) => commandKey(legal) === key);
}

export function apply<S, C, E>(rules: Rules<S, C, E>, state: S, command: C): ApplyResult<S, E> {
  try {
    if (!isLegal(rules, state, command)) {
      return {
        ok: false,
        state,
        error: { code: "illegal", message: `Not a legal command: ${commandKey(command)}` },
      };
    }
    const draft = cloneState(state);
    const events = rules.resolve(draft, command);
    return { ok: true, state: draft, events };
  } catch (err) {
    // A rules bug, not bad input. The fuzz test fails on these; players keep their save.
    return {
      ok: false,
      state,
      error: { code: "internal", message: err instanceof Error ? err.message : String(err) },
    };
  }
}

export type ReplayResult<S> =
  | { ok: true; state: S }
  | { ok: false; state: S; index: number; error: CommandError };

/** Applies a command list in order (tests, bug reports). Stops at the first failure. */
export function replay<S, C, E>(
  rules: Rules<S, C, E>,
  initial: S,
  commands: readonly C[],
): ReplayResult<S> {
  let state = initial;
  for (let i = 0; i < commands.length; i++) {
    const result = apply(rules, state, commands[i] as C);
    if (!result.ok) return { ok: false, state, index: i, error: result.error };
    state = result.state;
  }
  return { ok: true, state };
}
