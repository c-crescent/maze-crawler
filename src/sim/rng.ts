// Seeded, serializable RNG (mulberry32). All randomness in the sim goes through this,
// so a given state + inputs always plays out the same (catch-up == live play).
export interface RngState { s: number }

export class Rng {
  constructor(public state: RngState) {}
  static seed(seed: number): Rng { return new Rng({ s: seed >>> 0 }); }
  next(): number {
    let t = (this.state.s = (this.state.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  chance(p: number): boolean { return this.next() < p; }
  int(min: number, max: number): number { return min + Math.floor(this.next() * (max - min + 1)); }
  pick<T>(arr: readonly T[]): T { return arr[Math.floor(this.next() * arr.length)]; }
  weighted<T>(items: readonly { item: T; w: number }[]): T {
    const total = items.reduce((a, b) => a + b.w, 0);
    let r = this.next() * total;
    for (const it of items) { r -= it.w; if (r < 0) return it.item; }
    return items[items.length - 1].item;
  }
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
}
