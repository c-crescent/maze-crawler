/**
 * The app controller: it owns the session (every command is saved before the
 * screen sees it), the screen's selection, and playback. The Phaser scenes and
 * the Preact panels only read `view` and call these methods.
 */

import type { BattleEvent } from "../core/battle/commands";
import type { HexId } from "../core/battle/hex";
import { battleRules } from "../core/battle/rules";
import { occupant } from "../core/battle/state";
import type { BattleState, UnitId } from "../core/battle/types";
import type { Command, GameEvent } from "../core/commands";
import { apply } from "../core/engine";
import type { Dir } from "../core/maze/grid";
import { newRun, runRules } from "../core/run/rules";
import type { SaveStore } from "../core/session";
import { loadSession, type Session, type SessionConfig, startSession } from "../core/session";
import type { CharacterId } from "../core/tuning";
import type { RunState } from "../core/types";
import { SAVE_VERSION } from "../core/version";
import type { Menu } from "../ui/battle/actionBar";
import { describeEvent } from "../ui/battle/describe";
import {
  clickHex,
  endTurnCommand,
  type Kb,
  type KeyName,
  type KeyResult,
  NO_KB,
  pressKey,
  previewSelection,
  resetKb,
  settleKb,
} from "../ui/battle/keys";
import {
  NO_SELECTION,
  type Selection,
  type TapResult,
  tapHex,
  tapOption,
  viewSelection,
} from "../ui/battle/selection";
import {
  type LayoutPref,
  loadSettings,
  resolveLayout,
  type Settings,
  saveSettings,
} from "./settings";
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

/**
 * Which screen is up (TECH.md "Screens"). The app always opens on the title;
 * `order` is the party order screen before a new run starts; `run` is the maze
 * and battles, with the run's own cards over them.
 */
export type Screen = "title" | "order" | "run";

export interface View {
  screen: Screen;
  /** A run is in storage (not just the stand-in run the title draws over). */
  saved: boolean;
  /** The party order card is open over the maze. */
  ordering: boolean;
  run: RunState;
  /** The battle on screen; kept after it ends until the player moves on. */
  battle: BattleState | null;
  selection: Selection;
  /** Battle: the action list open in the floating bar. */
  menu: Menu | null;
  /** Battle: the unit whose card is open. */
  inspect: UnitId | null;
  /** Maze: the door picked to walk through (tap again or Confirm). */
  mazeTarget: Dir | null;
  /** Input is locked while a batch plays. */
  playing: boolean;
  /** Recent log lines, newest last. */
  log: string[];
  notice: string | null;
  /** The board's clear area: CSS px kept free by the panels on each side of #game. */
  insets: Insets;
  /** Battle, list layout: the keyboard's hex cursor and mode. */
  kb: Kb;
  /** The shortcut overlay is open. */
  helpOpen: boolean;
  settings: Settings;
  /** The settings card is open. */
  settingsOpen: boolean;
}

const LOG_LINES = 200;

const config: SessionConfig<RunState, Command, GameEvent> = {
  rules: runRules,
  store: localSaveStore(),
  version: SAVE_VERSION,
};

/** For the stand-in run behind the title when nothing is saved: it is never written. */
const NO_STORE: SaveStore = { read: () => null, write: () => {}, clear: () => {} };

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
      // Nothing to continue: a stand-in run for the board behind the title, not saved.
      const seed = newSeed();
      this.session = startSession({ ...config, store: NO_STORE }, seed, newRun(seed));
    }
    const run = this.session.state;
    this.view = new Store<View>({
      screen: "title",
      saved: loaded.kind === "loaded",
      ordering: false,
      run,
      battle: battleOf(run),
      selection: NO_SELECTION,
      inspect: null,
      menu: null,
      mazeTarget: null,
      playing: false,
      log: [],
      notice,
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
      kb: run && battleOf(run) ? resetKb(battleOf(run) as BattleState) : NO_KB,
      helpOpen: false,
      settings: loadSettings(),
      settingsOpen: false,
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

  setSettingsOpen(open: boolean): void {
    this.view.set({ settingsOpen: open });
  }

  setLayoutPref(layout: LayoutPref): void {
    const settings = { ...this.view.get().settings, layout };
    saveSettings(settings);
    this.view.set({ settings });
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
      inspect: null,
      menu: null,
      mazeTarget: null,
      playing: !!play,
      log: [...v.log, ...lines].slice(-LOG_LINES),
      notice: null,
      kb: after ? settleKb(before, after, v.kb) : NO_KB,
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

  // Keyboard (list layout).

  /** Shows the keyboard state on the board: the cursor's unit card and the previewed pick. */
  private showKb(kb: Kb): void {
    const battle = this.view.get().battle;
    if (!battle) return;
    const hover = kb.cursor ? occupant(battle, kb.cursor) : undefined;
    this.view.set({
      kb,
      selection: previewSelection(battle, kb),
      inspect: hover && hover.id !== battle.active ? hover.id : null,
    });
  }

  /** The list's End turn button (also Begin battle, End summons): the same as Enter, in any mode. */
  endTurn(): void {
    const battle = this.view.get().battle;
    const command = battle ? endTurnCommand(battle) : null;
    if (command) this.dispatch({ type: "Battle", command });
  }

  /** A key from the keymap. Does nothing outside a battle, or while a card is over it. */
  pressKey(key: KeyName): void {
    const v = this.view.get();
    const battle = v.battle;
    if (v.settingsOpen || !battle || v.screen !== "run") return;
    if (v.playing) {
      if (key === "select" || key === "back") this.skip();
      return;
    }
    if (v.run.phase.kind !== "battle") return;
    if (key === "help") {
      this.view.set({ helpOpen: !v.helpOpen });
      return;
    }
    if (v.helpOpen) {
      if (key === "back") this.view.set({ helpOpen: false });
      return;
    }
    if (battle.phase === "won" || battle.phase === "lost") return;
    this.applyKey(battle, pressKey(battle, v.kb, key));
  }

  /** Carries out what a key or click meant: a tap, a command, or just a new cursor state. */
  private applyKey(battle: BattleState, r: KeyResult): void {
    if (r.tap) {
      this.tapHexFlow(r.tap);
      this.view.set({ kb: r.kb });
      return;
    }
    if (r.command) {
      this.dispatch({ type: "Battle", command: r.command });
      const now = this.view.get();
      if (now.battle && !now.playing) this.showKb(settleKb(battle, now.battle, r.kb));
      return;
    }
    this.showKb(r.kb);
  }

  // Battle input.

  private applyTap(result: TapResult): void {
    if (result.kind === "confirm") this.dispatch({ type: "Battle", command: result.command });
    else this.view.set({ selection: result.selection });
  }

  setHelpOpen(open: boolean): void {
    this.view.set({ helpOpen: open });
  }

  /** A click on the board: the keyboard's cursor flow in the list layout, else the tap flow. */
  tapBattleHex(hex: HexId): void {
    const v = this.view.get();
    if (v.playing) {
      this.skip();
      return;
    }
    const battle = v.battle;
    const list = resolveLayout(
      v.settings.layout,
      window.matchMedia("(orientation: landscape)").matches,
    );
    if (battle && list === "list" && v.run.phase.kind === "battle" && !v.helpOpen) {
      if (battle.phase === "won" || battle.phase === "lost") return;
      this.applyKey(battle, clickHex(battle, v.kb, hex));
      return;
    }
    this.tapHexFlow(hex);
  }

  /** The tap flow: pick a target, then Confirm or tap it again. */
  private tapHexFlow(hex: HexId): void {
    const v = this.view.get();
    if (!v.battle) return;
    // Any tap on a unit opens its card, on top of whatever the tap does; elsewhere closes it.
    this.view.set({ inspect: occupant(v.battle, hex)?.id ?? null });
    this.applyTap(tapHex(v.battle, v.selection, hex));
  }

  /** A timeline chip: open that unit's card, dropping any half-made pick. */
  inspectUnit(id: UnitId): void {
    const v = this.view.get();
    if (v.playing || !v.battle?.units.some((u) => u.id === id && u.alive)) return;
    this.view.set({ inspect: id, selection: { ...v.selection, taps: [], choice: 0 } });
  }

  closeInspect(): void {
    this.view.set({ inspect: null });
  }

  tapOption(id: string): void {
    const v = this.view.get();
    if (v.playing || !v.battle) return;
    this.view.set({ inspect: null });
    this.applyTap(tapOption(v.battle, v.selection, id));
  }

  openMenu(menu: Menu): void {
    this.view.set({ menu, selection: NO_SELECTION, inspect: null });
  }

  /** The list's Cancel: back to the main bar, dropping the pick. */
  closeMenu(): void {
    this.view.set({ menu: null, selection: NO_SELECTION, inspect: null });
  }

  /** Confirm's Cancel: drop the target, keeping a targeted action picked in its list. */
  cancelPick(): void {
    const v = this.view.get();
    if (!v.battle) return;
    const keep = v.selection.option && viewSelection(v.battle, v.selection).current?.needsTarget;
    this.view.set({
      selection: keep ? { option: v.selection.option, taps: [], choice: 0 } : NO_SELECTION,
      inspect: null,
    });
  }

  /** Undo takes effect at once. */
  undo(): void {
    this.dispatch({ type: "Battle", command: { type: "Undo" } });
  }

  chooseCommand(index: number): void {
    const v = this.view.get();
    this.view.set({ selection: { ...v.selection, choice: index } });
  }

  clearSelection(): void {
    this.view.set({ selection: NO_SELECTION, inspect: null });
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

  // Screens (designer, 2026-12-10): the title, the party order, and the run.

  /** The title's Continue: only for a saved run that hasn't ended. */
  get canContinue(): boolean {
    const v = this.view.get();
    return v.saved && v.run.status === "active";
  }

  continueRun(): void {
    if (this.canContinue) this.view.set({ screen: "run" });
  }

  /** The title's New run (confirmed first if a run would be lost): on to the party order. */
  chooseOrder(): void {
    this.view.set({ screen: "order", notice: null });
  }

  toTitle(): void {
    this.view.set({ screen: "title", ordering: false });
  }

  /** Starts a new run in the order picked (the old save is replaced only now). */
  beginRun(order: CharacterId[]): void {
    const seed = newSeed();
    this.restart(seed, newRun(seed, order));
  }

  /** Opens or closes the party order card in the maze. */
  setOrdering(open: boolean): void {
    this.view.set({ ordering: open && this.view.get().run.phase.kind === "maze" });
  }

  /** The party order card's Done: sends the new order if it changed. */
  setPartyOrder(order: CharacterId[]): void {
    const now = this.view.get().run.party.members.map((m) => m.id);
    if (order.some((id, i) => id !== now[i])) this.dispatch({ type: "SetPartyOrder", order });
    this.view.set({ ordering: false });
  }

  // New runs (the debug menu's doctored states).

  newRun(seed = newSeed()): void {
    this.restart(seed, newRun(seed));
  }

  /** Starts over from a given state (saved at once); the debug menu uses this. */
  restart(seed: string, state: RunState, log: string[] = []): void {
    this.playback?.skip();
    this.playback = null;
    this.session = startSession(config, seed, state);
    this.view.set({
      screen: "run",
      saved: true,
      ordering: false,
      run: state,
      battle: battleOf(state),
      selection: NO_SELECTION,
      inspect: null,
      menu: null,
      mazeTarget: null,
      playing: false,
      log,
      notice: null,
      kb: battleOf(state) ? resetKb(battleOf(state) as BattleState) : NO_KB,
      helpOpen: false,
    });
  }
}
