/**
 * A session ties the command loop to storage: every successful command is
 * saved before the caller sees its result, so a reload can't reroll an outcome
 * (TECH.md: phone browsers don't reliably report closing). Storage is passed
 * in, so core never touches localStorage; the app supplies the real one.
 */

import { type ApplyResult, apply, type Rules } from "./engine";
import { parseSave, type SaveFile, serializeSave } from "./save";

export interface SaveStore {
  read(): string | null;
  write(text: string): void;
  clear(): void;
}

export interface SessionConfig<S, C, E> {
  rules: Rules<S, C, E>;
  store: SaveStore;
  version: number;
}

export interface Session<S, C, E> {
  readonly seed: string;
  readonly state: S;
  readonly commands: readonly C[];
  legalCommands(): C[];
  /** Applies a command; on success the new state is saved before this returns. */
  dispatch(command: C): ApplyResult<S, E>;
  /** The save text: seed, state, and command list (the debug menu's "copy run log"). */
  exportLog(): string;
}

function makeSession<S, C, E>(
  config: SessionConfig<S, C, E>,
  initial: SaveFile<S, C>,
): Session<S, C, E> {
  let state = initial.state;
  const commands = [...initial.commands];
  const snapshot = (): SaveFile<S, C> => ({
    version: config.version,
    seed: initial.seed,
    state,
    commands,
  });
  return {
    seed: initial.seed,
    get state() {
      return state;
    },
    get commands() {
      return commands;
    },
    legalCommands: () => config.rules.legalCommands(state),
    dispatch(command) {
      const result = apply(config.rules, state, command);
      if (result.ok) {
        state = result.state;
        commands.push(command);
        config.store.write(serializeSave(snapshot()));
      }
      return result;
    },
    exportLog: () => serializeSave(snapshot()),
  };
}

/** Starts a new run and saves it at once (overwriting any old save). */
export function startSession<S, C, E>(
  config: SessionConfig<S, C, E>,
  seed: string,
  initialState: S,
): Session<S, C, E> {
  const file: SaveFile<S, C> = { version: config.version, seed, state: initialState, commands: [] };
  config.store.write(serializeSave(file));
  return makeSession(config, file);
}

export type LoadResult<S, C, E> =
  | { kind: "none" }
  | { kind: "discarded"; reason: "version" | "corrupt" }
  | { kind: "loaded"; session: Session<S, C, E> };

/** Continues the saved run. A save from another version, or an unreadable one, is cleared and reported. */
export function loadSession<S, C, E>(config: SessionConfig<S, C, E>): LoadResult<S, C, E> {
  const text = config.store.read();
  if (text === null) return { kind: "none" };
  const parsed = parseSave<S, C>(text, config.version);
  if (!parsed.ok) {
    config.store.clear();
    return { kind: "discarded", reason: parsed.reason };
  }
  return { kind: "loaded", session: makeSession(config, parsed.save) };
}
