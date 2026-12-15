// The browser side of the clock: real time in, fixed sim steps out; autosave; the waiting marker.
import { TUNING } from '../sim/tuning';
import { Game, newGame, type Summary } from '../sim/game';
import { deserialize, SAVE_KEY, serialize } from '../sim/save';
import { clearNotice, notice } from './notify';
import { waitingAt } from './stops';

/** Gaps longer than this while the page is open (tab hidden, laptop asleep) count as time away and show a summary. */
const AWAY_THRESHOLD = 5;
const AUTOSAVE_EVERY = 10_000;

type Listener = () => void;

export class Runtime {
  game: Game;
  paused = false; // an open character sheet pauses the maze
  userPaused = false; // the header's pause button
  away: Summary | null = null;
  loadError: string | null = null;
  /** The last autosave failed (storage full or blocked). Cleared by the next one that works. */
  saveError: string | null = null;
  /** Another tab of this browser has the game open: the two overwrite each other's saves (C7 a). */
  otherTab = false;
  private tabs: BroadcastChannel | null = null;
  /** The stop last seen, so each one is announced once. */
  private lastStop: unknown = null;
  private last = performance.now();
  private lastSave = Date.now();
  private listeners = new Set<Listener>();
  private timer: number | undefined;

  constructor() {
    this.game = new Game(newGame());
    let raw: string | null = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch { this.loadError = "This browser blocks saving, so the game can't be loaded or kept."; }
    if (raw) {
      try {
        // No offline progress (V1 a): the game picks up where the save left off. Only an open page catches up.
        this.game = new Game(deserialize(raw));
      } catch (e) {
        this.loadError = `The saved game couldn't be loaded (${(e as Error).message}). A new game was started; the old save is kept under "${SAVE_KEY}-broken".`;
        try { localStorage.setItem(`${SAVE_KEY}-broken`, raw); } catch { this.loadError = `The saved game couldn't be loaded (${(e as Error).message}), and a copy of it couldn't be kept. Nothing new is saved over it while this message shows.`; this.holdSaves = true; }
      }
    }
    this.lastStop = this.game.s.stop;
    document.addEventListener('visibilitychange', this.onHide);
    window.addEventListener('beforeunload', this.onUnload);
    if ('BroadcastChannel' in window) {
      this.tabs = new BroadcastChannel(SAVE_KEY);
      this.tabs.onmessage = (e) => {
        if (e.data === 'hello') { this.otherTab = true; this.tabs?.postMessage('here'); }
        else if (e.data === 'here') this.otherTab = true;
        else if (e.data === 'bye') { this.otherTab = false; this.tabs?.postMessage('hello'); } // a third tab would answer
        this.emit();
      };
      this.tabs.postMessage('hello');
      window.addEventListener('pagehide', this.onLeave);
      window.addEventListener('pageshow', this.onReturn);
    }
  }
  /** A broken save that couldn't be backed up is not overwritten until the player has seen the message. */
  holdSaves = false;

  private onLeave = () => this.tabs?.postMessage('bye');
  /** Back from the browser's page cache: say hello again. */
  private onReturn = (e: PageTransitionEvent) => { if (e.persisted) this.tabs?.postMessage('hello'); };

  private onHide = () => { if (document.hidden) this.save(); else clearNotice(); };
  private onUnload = () => this.save();

  /** Saves and shuts this runtime down for good (a dev hot reload replaces it with a new one). */
  dispose(): void {
    this.save();
    this.stop();
    document.removeEventListener('visibilitychange', this.onHide);
    window.removeEventListener('beforeunload', this.onUnload);
    window.removeEventListener('pagehide', this.onLeave);
    window.removeEventListener('pageshow', this.onReturn);
    this.tabs?.postMessage('bye');
    this.tabs?.close();
    this.listeners.clear();
  }

  start(): void {
    this.last = performance.now();
    this.timer = window.setInterval(() => this.frame(), 100);
  }

  stop(): void { window.clearInterval(this.timer); }

  private frame(): void {
    const now = performance.now();
    const dt = (now - this.last) / 1000;
    this.last = now;
    if (!this.paused && !this.userPaused) {
      if (dt > AWAY_THRESHOLD) this.catchUp(dt);
      else this.game.advance(dt * this.game.s.speed);
    }
    if (Date.now() - this.lastSave > AUTOSAVE_EVERY) this.save();
    this.updateTitle();
    this.announce();
    this.emit();
  }

  /** One notification per stop, only if it was reached while the tab is hidden (H6). */
  private announce(): void {
    const st = this.game.s.stop;
    if (st === this.lastStop) return;
    this.lastStop = st;
    if (st && document.hidden) notice(`The party is waiting ${waitingAt(this.game)}.`);
  }

  catchUp(seconds: number): void {
    const capped = Math.min(seconds, TUNING.time.catchUpCap) * this.game.s.speed;
    const sum = this.game.catchUp(capped);
    if (sum.seconds <= 1) return;
    // A hidden tab may catch up many times (browsers wake it about once a minute): add them up
    // until the player closes the panel.
    const a = this.away;
    this.away = a
      ? { seconds: a.seconds + sum.seconds, fights: a.fights + sum.fights, xp: a.xp + sum.xp, items: a.items + sum.items, levels: a.levels + sum.levels, gold: a.gold + sum.gold, uniques: [...a.uniques, ...sum.uniques] }
      : sum;
  }

  save(): void {
    if (!this.holdSaves) {
      try { localStorage.setItem(SAVE_KEY, serialize(this.game.s)); this.saveError = null; }
      catch { this.saveError = "The game couldn't be saved: this browser's storage is full or blocked. Copy your save from the Menu before you close the page."; }
    }
    this.lastSave = Date.now();
  }

  replace(g: Game): void {
    this.game = g;
    this.away = null;
    this.holdSaves = false;
    this.loadError = null;
    this.lastStop = g.s.stop;
    this.save();
    this.emit();
  }

  private updateTitle(): void {
    const waiting = !!this.game.s.stop;
    const t = `${waiting ? '(!) ' : ''}Maze Crawler`;
    if (document.title !== t) {
      document.title = t;
      const link = document.getElementById('favicon') as HTMLLinkElement | null;
      if (link) link.href = favicon(waiting);
    }
  }

  subscribe(f: Listener): () => void { this.listeners.add(f); return () => this.listeners.delete(f); }
  emit(): void { for (const f of this.listeners) f(); }
}

function favicon(alert: boolean): string {
  const fill = alert ? '%23c0392b' : '%23241c1c';
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='${fill}'/%3E%3Cpath d='M3 3h10v10H3z' fill='none' stroke='%23b08a5a' stroke-width='2'/%3E%3C/svg%3E`;
}
