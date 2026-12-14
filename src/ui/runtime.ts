// The browser side of the clock: real time in, fixed sim steps out; autosave; the waiting marker.
import { TUNING } from '../sim/tuning';
import { Game, newGame, type Summary } from '../sim/game';
import { deserialize, SAVE_KEY, serialize } from '../sim/save';

/** Gaps longer than this (tab hidden, laptop asleep) count as time away and show a summary. */
const AWAY_THRESHOLD = 5;
const AUTOSAVE_EVERY = 10_000;

type Listener = () => void;

export class Runtime {
  game: Game;
  paused = false; // an open character sheet pauses the maze
  userPaused = false; // the header's pause button
  away: Summary | null = null;
  loadError: string | null = null;
  private last = performance.now();
  private lastSave = Date.now();
  private listeners = new Set<Listener>();
  private timer: number | undefined;

  constructor() {
    this.game = new Game(newGame());
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      try {
        const s = deserialize(raw);
        this.game = new Game(s);
        const awayFor = (Date.now() - s.savedAt) / 1000;
        if (awayFor > AWAY_THRESHOLD) this.catchUp(awayFor);
      } catch (e) {
        this.loadError = `The saved game couldn't be loaded (${(e as Error).message}). A new game was started; the old save is kept under "${SAVE_KEY}-broken".`;
        localStorage.setItem(`${SAVE_KEY}-broken`, raw);
      }
    }
    document.addEventListener('visibilitychange', this.onHide);
    window.addEventListener('beforeunload', this.onUnload);
  }

  private onHide = () => { if (document.hidden) this.save(); };
  private onUnload = () => this.save();

  /** Saves and shuts this runtime down for good (a dev hot reload replaces it with a new one). */
  dispose(): void {
    this.save();
    this.stop();
    document.removeEventListener('visibilitychange', this.onHide);
    window.removeEventListener('beforeunload', this.onUnload);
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
    this.emit();
  }

  catchUp(seconds: number): void {
    const capped = Math.min(seconds, TUNING.time.catchUpCap) * this.game.s.speed;
    const sum = this.game.catchUp(capped);
    if (sum.seconds <= 1) return;
    // A hidden tab may catch up many times (browsers wake it about once a minute): add them up
    // until the player closes the panel.
    const a = this.away;
    this.away = a
      ? { seconds: a.seconds + sum.seconds, fights: a.fights + sum.fights, xp: a.xp + sum.xp, items: a.items + sum.items, levels: a.levels + sum.levels, gold: a.gold + sum.gold }
      : sum;
  }

  save(): void {
    localStorage.setItem(SAVE_KEY, serialize(this.game.s));
    this.lastSave = Date.now();
  }

  replace(g: Game): void {
    this.game = g;
    this.away = null;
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
