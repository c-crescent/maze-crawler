/**
 * The app controller: it owns the session (every command is saved before the
 * screen sees it), the screen's selection, and playback. The Phaser scenes and
 * the Preact panels only read `view` and call these methods.
 */

import type { BattleEvent } from "../core/battle/commands";
import type { HexId } from "../core/battle/hex";
import { battleRules } from "../core/battle/rules";
import type { BattleState } from "../core/battle/types";
import type { Command, GameEvent } from "../core/commands";
import { apply } from "../core/engine";
import type { Dir } from "../core/maze/grid";
import { newRun, runRules } from "../core/run/rules";
import { loadSession, type Session, type SessionConfig, startSession } from "../core/session";
import type { RunState } from "../core/types";
import { SAVE_VERSION } from "../core/version";
import { describeEvent } from "../ui/battle/describe";
import {
  NO_SELECTION,
  type Selection,
  type TapResult,
  tapHex,
  tapOption,
} from "../ui/battle/selection";
import { localSaveStore, newSeed } from "./storage";
import { Store } from "./store";

export type RunSession = Session<RunState, Command, GameEvent>;

/** A running animation of one batch of events. */
export interface Playback {
  done: Promise<void>;
  /** Jump to the end of the batch. */
  skip(): void;
}
export type Player = (events: BattleEvent[], before: BattleState, after: BattleState) => Playback;

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface View {
  run: RunState;
  /** The battle on screen; kept after it ends until the player moves on. */
  battle: BattleState | null;
  selection: Selection;
  /** Maze: the door picked to walk through (tap again or Confirm). */
  mazeTarget: Dir | null;
  /** Input is locked while a batch plays. */
  playing: boolean;
  /** Recent log lines, newest last. */
  log: string[];
  notice: string | null;
  /** The board's clear area: CSS px kept free by the panels on each side of #game. */
  insets: Insets;
}

const LOG_LINES = 40;

const config: SessionConfig<RunState, Command, GameEvent> = {
  rules: runRules,
  store: localSaveStore(),
  version: SAVE_VERSION,
};

function battleOf(run: RunState): BattleState | null {
  return run.phase.kind === "battle" ? run.phase.battle : null;
}

export class Game {
  readonly view: Store<View>;
  private session: RunSession;
  private player: Player | null = null;
  private playback: Playback | null = null;

  constructor() {
    const loaded = loadSession(config);
    let notice: string | null = null;
    if (loaded.kind === "loaded") {
      this.session = loaded.session;
    } else {
      if (loaded.kind === "discarded") {
        notice =
          loaded.reason === "version"
            ? "Your saved run was from an older build and was cleared."
            : "Your saved run couldn't be read and was cleared.";
      }
      const seed = newSeed();
      this.session = startSession(config, seed, newRun(seed));
    }
    const run = this.session.state;
    this.view = new Store<View>({
      run,
      battle: battleOf(run),
      selection: NO_SELECTION,
      mazeTarget: null,
      playing: false,
      log: [],
      notice,
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    });
  }

  get seed(): string {
    return this.session.seed;
  }

  exportLog(): string {
    return this.session.exportLog();
  }

  /** The battle scene registers how it plays events; without one, results show at once. */
  setPlayer(player: Player | null): void {
    this.player = player;
  }

  setInsets(insets: Insets): void {
    const old = this.view.get().insets;
    if (
      old.top !== insets.top ||
      old.right !== insets.right ||
      old.bottom !== insets.bottom ||
      old.left !== insets.left
    ) {
      this.view.set({ insets });
    }
  }

  dismissNotice(): void {
    this.view.set({ notice: null });
  }

  /** Sends a command; battle events then play on the board with input locked. */
  dispatch(command: Command): void {
    const v = this.view.get();
    if (v.playing) return;
    const before = v.battle;
    const r = this.session.dispatch(command);
    if (!r.ok) {
      this.view.set({ notice: `That can't be done: ${r.error.message}` });
      return;
    }
    let after = battleOf(r.state);
    if (!after && before && command.type === "Battle") {
      // The battle ended and the run moved on; replay it on a copy for the final board.
      const end = apply(battleRules, before, command.command);
      if (end.ok) after = end.state;
    }
    const events = r.events.flatMap((e) => (e.type === "Battle" ? [e.event] : []));
    const names = after ?? before;
    const lines = names
      ? events.map((e) => describeEvent(names, e)).filter((l): l is string => l !== null)
      : [];
    // `playing` goes up in the same update as the new battle, so the board doesn't jump to it.
    const play = before && after && this.player && events.length > 0;
    this.view.set({
      run: r.state,
      battle: after,
      selection: NO_SELECTION,
      mazeTarget: null,
      playing: !!play,
      log: [...v.log, ...lines].slice(-LOG_LINES),
      notice: null,
    });
    if (play && this.player && before && after) {
      const playback = this.player(events, before, after);
      this.playback = playback;
      void playback.done.then(() => {
        if (this.playback !== playback) return;
        this.playback = null;
        this.view.set({ playing: false });
      });
    }
  }

  skip(): void {
    this.playback?.skip();
  }

  // Battle input.

  private applyTap(result: TapResult): void {
    if (result.kind === "confirm") this.dispatch({ type: "Battle", command: result.command });
    else this.view.set({ selection: result.selection });
  }

  tapBattleHex(hex: HexId): void {
    const v = this.view.get();
    if (v.playing) {
      this.skip();
      return;
    }
    if (!v.battle) return;
    this.applyTap(tapHex(v.battle, v.selection, hex));
  }

  tapOption(id: string): void {
    const v = this.view.get();
    if (v.playing || !v.battle) return;
    this.applyTap(tapOption(v.battle, v.selection, id));
  }

  chooseCommand(index: number): void {
    const v = this.view.get();
    this.view.set({ selection: { ...v.selection, choice: index } });
  }

  clearSelection(): void {
    this.view.set({ selection: NO_SELECTION });
  }

  /** Closes the battle results screen: back to the maze. */
  closeResults(): void {
    const v = this.view.get();
    if (v.playing || v.run.phase.kind !== "results") return;
    this.dispatch({ type: "CloseResults" });
    this.view.set({ log: [] });
  }

  // Maze input.

  tapMazeDoor(dir: Dir): void {
    const v = this.view.get();
    if (v.playing) return;
    const legal = this.session.legalCommands().some((c) => c.type === "Move" && c.dir === dir);
    if (!legal) this.view.set({ mazeTarget: null });
    else if (v.mazeTarget === dir) this.dispatch({ type: "Move", dir });
    else this.view.set({ mazeTarget: dir });
  }

  clearMazeTarget(): void {
    this.view.set({ mazeTarget: null });
  }

  legalCommands(): Command[] {
    return this.session.legalCommands();
  }

  // New runs (the end screen, and the debug menu's doctored states).

  newRun(seed = newSeed()): void {
    this.restart(seed, newRun(seed));
  }

  /** Starts over from a given state (saved at once); the debug menu uses this. */
  restart(seed: string, state: RunState, log: string[] = []): void {
    this.playback?.skip();
    this.playback = null;
    this.session = startSession(config, seed, state);
    this.view.set({
      run: state,
      battle: battleOf(state),
      selection: NO_SELECTION,
      mazeTarget: null,
      playing: false,
      log,
      notice: null,
    });
  }
}
