/** The shared animations (UI doc, "Skill and healing animations"). A skill is one move, one colour and a weight; add new skills to RECIPES. */
import type { UtilityFlask } from '../data/flasks';
import type { SkillId } from '../data/skills';

export type Shape = 'swing' | 'front' | 'drop' | 'wave' | 'spin' | 'reach' | 'pull' | 'rise' | 'guard' | 'pulse';
/** `weight` from 0 to 1: how big the strokes are and how hard a hit shakes the card. */
export interface Recipe { move: Shape; color: string; weight: number; jagged?: boolean }
export interface Box { x: number; y: number; w: number; h: number }
export type Point = [number, number];

export const COLORS = { physical: '#BFE6DC', primal: '#F5A968', cold: '#BFD9F0', devotion: '#F0DC98', blood: '#F0525A', rage: '#FF8A73', life: '#A9E3C4', mana: '#7FB8E8' };
const PEARL = ['#BFE6DC', '#F3F0E0', '#EBC3DA', '#BFD9F0'];

export const RECIPES: Record<SkillId | 'attack', Recipe> = {
  attack: { move: 'swing', color: COLORS.physical, weight: 0.35 },
  cleave: { move: 'swing', color: COLORS.physical, weight: 0.6 },
  shieldBash: { move: 'front', color: COLORS.devotion, weight: 0.7 },
  smite: { move: 'drop', color: COLORS.devotion, weight: 0.5, jagged: true },
  crushingBlow: { move: 'drop', color: COLORS.physical, weight: 1 },
  infernalBlow: { move: 'drop', color: COLORS.primal, weight: 0.8 },
  crushingFist: { move: 'drop', color: COLORS.physical, weight: 1 },
  iceCrash: { move: 'wave', color: COLORS.cold, weight: 1 },
  rageVortex: { move: 'spin', color: COLORS.rage, weight: 0.8 },
  exsanguinate: { move: 'reach', color: COLORS.blood, weight: 0.6 },
  meatHook: { move: 'pull', color: COLORS.physical, weight: 0.6 },
  devouringTotem: { move: 'rise', color: COLORS.life, weight: 0.4 },
  shockWaveTotem: { move: 'rise', color: COLORS.physical, weight: 0.7 },
  steelskin: { move: 'guard', color: COLORS.physical, weight: 0.5 },
  moltenShell: { move: 'guard', color: COLORS.primal, weight: 0.8 },
  enduringCry: { move: 'pulse', color: COLORS.physical, weight: 0.8 },
  ancestralCry: { move: 'pulse', color: COLORS.devotion, weight: 0.8 },
  berserk: { move: 'pulse', color: COLORS.rage, weight: 0.7 },
  determination: { move: 'pulse', color: COLORS.physical, weight: 0.4 },
  vitality: { move: 'pulse', color: COLORS.life, weight: 0.4 },
  fireball: { move: 'drop', color: COLORS.primal, weight: 0.6 },
  chainLightning: { move: 'drop', color: COLORS.primal, weight: 0.45, jagged: true },
  holyFlameTotem: { move: 'rise', color: COLORS.primal, weight: 0.5 },
  ancestralWarchief: { move: 'rise', color: COLORS.physical, weight: 0.8 },
  clarity: { move: 'pulse', color: COLORS.mana, weight: 0.4 },
  anger: { move: 'pulse', color: COLORS.primal, weight: 0.4 },
};
/** Flasks with a bonus: Guard for what protects you, Pulse for what makes you hit harder. */
export const FLASK_RECIPES: Record<UtilityFlask | 'cleanse', Recipe> = {
  cleanse: { move: 'guard', color: COLORS.physical, weight: 0.4 },
  raincoat: { move: 'guard', color: COLORS.mana, weight: 0.4 },
  monsoon: { move: 'guard', color: COLORS.primal, weight: 0.4 },
  incense: { move: 'guard', color: COLORS.devotion, weight: 0.4 },
  grease: { move: 'guard', color: COLORS.physical, weight: 0.4 },
  daylight: { move: 'guard', color: COLORS.devotion, weight: 0.4 },
  pangolin: { move: 'guard', color: COLORS.physical, weight: 0.6 },
  turtle: { move: 'guard', color: COLORS.physical, weight: 0.6 },
  smoke: { move: 'guard', color: COLORS.cold, weight: 0.4 },
  fog: { move: 'guard', color: COLORS.cold, weight: 0.4 },
  glass: { move: 'guard', color: COLORS.cold, weight: 0.6 },
  mountain: { move: 'guard', color: COLORS.physical, weight: 0.8 },
  razor: { move: 'pulse', color: COLORS.physical, weight: 0.4 },
  pepper: { move: 'pulse', color: COLORS.primal, weight: 0.4 },
  hornet: { move: 'pulse', color: COLORS.devotion, weight: 0.4 },
};
/** What totems and enemies use: the same moves. */
export const POUND: Recipe = { move: 'wave', color: COLORS.physical, weight: 0.5 };
/** A Holy Flame Totem burning its lane, and a Warchief's slam. */
export const BURN: Recipe = { move: 'wave', color: COLORS.primal, weight: 0.45 };
export const SLAM: Recipe = { move: 'drop', color: COLORS.physical, weight: 0.8 };
export const FOE_GUARD: Recipe = { move: 'guard', color: COLORS.physical, weight: 0.5 };
export const FOE_CALL: Recipe = { move: 'rise', color: COLORS.physical, weight: 0.4 };
/** The share of a move after which it lands. */
export const LANDS: Record<Shape, number> = { swing: 0.42, front: 0.4, drop: 0.45, wave: 0.4, spin: 0.45, reach: 0.5, pull: 0.45, rise: 0.6, guard: 0.5, pulse: 0.3 };

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const slowing = (x: number) => 1 - (1 - clamp(x)) ** 3;
const gaining = (x: number) => clamp(x) ** 3;
/** A scatter that stays the same from frame to frame. */
const rnd = (i: number, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const middle = (b: Box): Point => [b.x + b.w / 2, b.y + b.h / 2];
const path = (n: number, f: (q: number) => Point) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/** Draws effects on a canvas laid over the fight. It only runs while something is playing. */
export class Stage {
  private live: { from: number; ms: number; draw: (t: number) => void }[] = [];
  private g: CanvasRenderingContext2D;
  private running = false;
  constructor(private canvas: HTMLCanvasElement) { this.g = canvas.getContext('2d')!; }

  clear() { this.live = []; }
  private add(ms: number, draw: (t: number) => void) {
    this.live.push({ from: performance.now(), ms, draw });
    if (!this.running) { this.running = true; requestAnimationFrame(this.frame); }
  }
  private frame = () => {
    const { canvas: c, g } = this;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(c.clientWidth * ratio), Math.round(c.clientHeight * ratio)];
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    const now = performance.now();
    this.live = this.live.filter((e) => now - e.from < e.ms);
    for (const e of this.live) { g.save(); e.draw(clamp((now - e.from) / e.ms)); g.restore(); }
    if (this.live.length) requestAnimationFrame(this.frame); else this.running = false;
  };

  // ---------- The brush ----------
  /** One pass of a loaded brush: hairs side by side, full where it lands and running dry towards the end. */
  private brush(line: Point[], half: number, color: string, alpha = 1) {
    const g = this.g;
    const last = line.length - 1;
    const hairs = Math.max(7, Math.min(28, Math.round(half * 1.1)));
    const side = line.map((_, i): Point => { const [a, b] = [line[Math.max(0, i - 2)]!, line[Math.min(last, i + 2)]!]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]; });
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = color;
    const hair = (from: number, to: number, o: number, width: number, a: number) => {
      if (to - from < 2) return;
      g.beginPath();
      for (let i = from; i <= to; i++) {
        const press = half * o * Math.min(1, 0.55 + (i / last) * 2) * (1 - 0.25 * (i / last));
        g.lineTo(line[i]![0] + side[i]![0] * press, line[i]![1] + side[i]![1] * press);
      }
      g.lineWidth = width; g.globalAlpha = alpha * a; g.stroke();
    };
    for (let k = 0; k < hairs; k++) {
      const o = (k / (hairs - 1)) * 2 - 1;
      const edge = 1 - Math.abs(o) ** 2.2;
      const from = Math.round(last * (0.1 * (1 - edge) + 0.05 * rnd(k, 11)));
      const to = Math.round(last * (0.72 + 0.2 * edge + 0.1 * rnd(k, 12)));
      const dry = rnd(k, 13) < 0.35 ? Math.round(last * (0.45 + 0.3 * rnd(k, 14))) : to;
      const width = ((half * 2) / hairs) * (1.15 + 0.7 * rnd(k, 15));
      hair(from, dry, o, width, 0.95);
      hair(dry + 2, to, o, width * 0.5, 0.7);
    }
    g.globalAlpha = 1;
  }
  /** A stroke that grows from its start, then lets go of it. */
  private stroke(pts: Point[], t: number, color: string, half: number) {
    const last = pts.length - 1;
    const head = slowing(t / 0.5) * last;
    const tail = gaining((t - 0.4) / 0.6) * last;
    if (head - tail < 0.5) return;
    this.brush(path(36, (s) => {
      const q = tail + (head - tail) * s;
      const i = Math.min(last - 1, Math.floor(q));
      const [a, b] = [pts[i]!, pts[i + 1]!];
      return [a[0] + (b[0] - a[0]) * (q - i), a[1] + (b[1] - a[1]) * (q - i)];
    }), half, color);
  }
  private arc([x, y]: Point, r: number, t: number, color: string, half: number, from = 0, to = Math.PI * 2) {
    if (t > 0 && t < 1) this.brush(path(40, (q) => { const a = from + (to - from) * q; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), half, color, 1 - gaining(t));
  }
  /** Drops thrown off where a hit lands. */
  private drops([x, y]: Point, t: number, color: string, weight: number) {
    if (t <= 0 || t >= 1) return;
    const g = this.g;
    const count = Math.round(7 + weight * 11);
    g.fillStyle = color; g.globalAlpha = 0.85 * (1 - gaining(t));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd(i) * 0.8;
      const d = (34 + weight * 46) * slowing(t) * (0.45 + 0.75 * rnd(i, 2));
      g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d + 26 * t * t, 2 + 6 * rnd(i, 3), 1.5 + 3 * rnd(i, 5), a, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }

  // ---------- The ten moves ----------
  /** `you` is where the move starts; for a wave, the ground it covers; for a guard, what it closes around; for a rise, the lane. */
  play(r: Recipe, you: Box, targets: Box[], ms: number) {
    const land = LANDS[r.move];
    const hits = targets.map(middle);
    const me = middle(you);
    const half = 10.5 + r.weight * 13.5;
    const after = (t: number, lag = 0) => (t - land - lag) / (1 - land);
    const splash = (t: number, lag = 0) => hits.forEach((p, i) => this.drops(p, after(t, i * lag), r.color, r.weight));
    const first = hits[0];
    if (r.move === 'swing' && first) {
      const x0 = Math.min(...targets.map((b) => b.x)) - 14;
      const x1 = Math.max(...targets.map((b) => b.x + b.w)) + 14;
      const y = hits.reduce((a, p) => a + p[1], 0) / hits.length;
      const pts = path(30, (q) => [x0 + (x1 - x0) * q, y + 46 - 84 * Math.sin(Math.PI * (0.15 + 0.62 * q))]);
      this.add(ms, (t) => { this.stroke(pts, t, r.color, half); splash(t, 0.12); });
    } else if (r.move === 'front') {
      // Straight ahead from your side: a blunt stroke drives into the card, then a wide front pushes on past it.
      this.add(ms, (t) => {
        hits.forEach(([x, y], k) => {
          const b = targets[k]!;
          const low = b.y + b.h + 64;
          this.stroke(path(12, (q) => [x, low + (y - low) * gaining(0.45 + 0.55 * q)]), t * 1.25, r.color, half * 1.9);
          const q = after(t);
          const wide = Math.min(b.w, 210) * (0.5 + 0.22 * slowing(q));
          this.arc([x, y + wide * 0.75 - 46 * slowing(q)], wide, q, r.color, 7 + 7 * r.weight, Math.PI * 1.17, Math.PI * 1.83);
        });
        splash(t);
      });
    } else if (r.move === 'drop') {
      const lines = hits.map(([x, y], k) => {
        const top = Math.max(0, Math.min(targets[k]!.y - 70, y - 110));
        return r.jagged ? path(5, (q) => [x + (q === 1 ? 0 : Math.round(q * 5) % 2 ? 24 : -20), top + (y - top) * q]) : path(12, (q) => [x + 26 * (1 - q) ** 2, top + (y - top) * q]);
      });
      this.add(ms, (t) => {
        hits.forEach((p, k) => { this.stroke(lines[k]!, t * 1.1, r.color, half * 1.3); this.arc(p, 16 + 58 * r.weight * slowing(after(t)), after(t), r.color, 3 + 4.5 * r.weight); });
        splash(t);
      });
    } else if (r.move === 'wave' && first) {
      const ground = Math.max(...targets.map((b) => b.y + b.h));
      const count = Math.max(6, Math.round(you.w / 23));
      const n = Math.min(24, count);
      this.add(ms, (t) => {
        this.stroke(path(12, (q) => [first[0], ground - 190 * r.weight * (1 - q)]), t * 1.3, r.color, half);
        for (let i = 0; i < n; i++) {
          const x = you.x + ((i + 0.5) / n) * you.w;
          const q = clamp((t - land * 0.75 - (Math.abs(x - first[0]) / you.w) * 0.3) / 0.45);
          if (q <= 0 || q >= 1) continue;
          const h = (0.4 + 0.6 * r.weight) * (55 + 65 * rnd(i, 6)) * Math.sin(Math.PI * q ** 0.55);
          const lean = (rnd(i, 8) - 0.5) * 0.7;
          this.brush(path(12, (s) => [x + lean * h * s * s, ground + 4 - h * s]), (you.w / n) * (0.25 + 0.17 * rnd(i, 7)), r.color);
        }
        splash(t, 0.12);
      });
    } else if (r.move === 'spin') {
      this.add(ms, (t) => {
        hits.forEach((p, k) => {
          const size = Math.min(targets[k]!.w, 190) * 0.52;
          for (const s of [0, Math.PI]) this.stroke(path(40, (q) => { const a = s + q * 7.5; const d = size * (1.05 - 0.75 * q); return [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.85]; }), t, r.color, half * 0.42);
        });
        splash(t, 0.08);
      });
    } else if (r.move === 'reach') {
      const x = you.x + you.w * 0.2;
      this.add(ms, (t) => {
        hits.forEach((p, k) => [-1, 0, 1].forEach((s) => this.stroke(path(24, (q) => [x + (p[0] + s * 16 - x) * q + Math.sin(q * Math.PI) * s * 34, you.y + (p[1] + s * 10 - you.y) * q]), t * 1.05 - 0.04 * Math.abs(s) - 0.05 * k, r.color, half * 0.36)));
        splash(t);
      });
    } else if (r.move === 'pull' && first) {
      const angle = Math.atan2(first[1] - me[1], first[0] - me[0]);
      this.add(ms, (t) => {
        const q = t < land ? slowing(t / land) : 1 - slowing(after(t)) * 0.65;
        const tip: Point = [me[0] + (first[0] - me[0]) * q, me[1] + (first[1] - me[1]) * q];
        const g = this.g;
        const fade = 1 - gaining(after(t));
        g.fillStyle = r.color; g.globalAlpha = fade;
        for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(me[0] + ((tip[0] - me[0]) * i) / 16, me[1] + ((tip[1] - me[1]) * i) / 16, 7, 4, angle, 0, 7); g.fill(); }
        this.brush(path(20, (s) => { const a = angle - 0.4 + s * 4.2; return [tip[0] + Math.cos(a) * 15, tip[1] + Math.sin(a) * 15]; }), 4, r.color, fade);
        this.drops(first, after(t) * 1.4, r.color, r.weight);
      });
    } else if (r.move === 'rise') {
      const [x, y] = [me[0], you.y + you.h];
      this.add(ms, (t) => {
        for (const s of [-1, 1]) this.stroke(path(10, (q) => [x + s * 30, y + 6 - 130 * q]), t, r.color, half * 0.7);
        this.arc([x, y], 20 + 46 * slowing(after(t)), after(t), r.color, 6, Math.PI, Math.PI * 2);
        this.drops([x, y - 10], after(t) * 1.2, r.color, 0.5);
      });
    } else if (r.move === 'guard') {
      const n = Math.max(4, Math.min(12, Math.round(you.w / 34)));
      this.add(ms, (t) => {
        const open = 48 * (1 - slowing(t / land));
        const alpha = clamp(t * 6) * (1 - gaining((t - 0.65) / 0.35));
        for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
          const [x, y, w] = [you.x + ((i + 0.5) / n) * you.w, s < 0 ? you.y - 7 - open : you.y + you.h + 7 + open, you.w / n];
          this.brush(path(12, (q) => [x + (q - 0.5) * w * 1.1, y + Math.sin(q * 3 + i) * 1.5]), 5 + 3 * r.weight, r.color, alpha);
        }
        for (const x of [you.x, you.x + you.w]) this.drops([x, me[1]], after(t), r.color, 0.4);
      });
    } else if (r.move === 'pulse') {
      const strong = r.weight > 0.6;
      this.add(ms, (t) => {
        for (let k = 0; k < (strong ? 3 : 1); k++) { const q = clamp((t - k * 0.13) / 0.75); this.arc(me, 24 + you.w * (strong ? 0.62 : 0.4) * slowing(q), q, r.color, 4.5 + 4.5 * r.weight, Math.PI, Math.PI * 2); }
        this.drops(me, t * 1.2, r.color, r.weight);
      });
    }
  }

  // ---------- Healing ----------
  /** Leaves fly from `from` into the part of a bar that just filled, `a` to `b` of it, and that part shines. */
  heal(bar: Box, a: number, b: number, from: Point[], strength: number, color: string, ms = 800) {
    const g = this.g;
    const [x0, x1] = [bar.x + bar.w * clamp(a), bar.x + bar.w * clamp(b)];
    const y = bar.y + bar.h / 2;
    const count = Math.round(5 + 13 * clamp(strength));
    this.add(ms, (t) => {
      if (x1 - x0 >= 1) {
        const shine = g.createLinearGradient(x0, 0, x1, 0);
        PEARL.forEach((c, i) => shine.addColorStop(i / (PEARL.length - 1), c));
        g.globalAlpha = Math.min(1, t * 4, (1 - t) * 2.5); g.fillStyle = shine;
        g.beginPath(); g.roundRect(x0, bar.y + 1, x1 - x0, bar.h - 2, Math.min((x1 - x0) / 2, bar.h / 2)); g.fill();
      }
      for (let i = 0; i < count; i++) {
        const q = clamp((t - (i / count) * 0.35) / 0.55);
        if (q <= 0 || q >= 1) continue;
        const e = q * q * (3 - 2 * q);
        const arch = Math.sin(q * Math.PI);
        const [sx, sy] = [from[i % from.length]![0] + (rnd(i, 3) - 0.5) * 34, from[i % from.length]![1] + (rnd(i, 4) - 0.5) * 20];
        const size = 6 + 5 * rnd(i, 7);
        g.save();
        g.translate(sx + (x0 + (x1 - x0) * rnd(i, 2) - sx) * e + arch * (rnd(i, 5) - 0.5) * 90, sy + (y - sy) * e - arch * (24 + 40 * rnd(i, 6)));
        g.rotate(i + q * 5); g.globalAlpha = Math.sqrt(Math.sin(Math.PI * q ** 0.6)); g.fillStyle = [color, ...PEARL][i % 5]!;
        g.beginPath(); g.moveTo(-size, 0); g.quadraticCurveTo(0, -size * 0.85, size, 0); g.quadraticCurveTo(0, size * 0.85, -size, 0); g.fill();
        g.restore();
      }
    });
  }
}
