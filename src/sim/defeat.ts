// The defeat summary (ui.md → Defeat summary): listens to a fight and, if it is lost, says how close it was,
// who fell and what hurt the party. It only listens: the fight plays out the same with or without it.
import type { Battle, BattleObserver, Unit } from './battle';
import type { ThemeId } from '../content/regions';
import { TUNING as T } from './tuning';

export interface Fallen { name: string; /** Seconds into the fight. None: already fallen before it. */ t?: number; by?: string; how?: string; /** HP % at the start of the fight, if under half. */ start?: number }
export interface Hurt { name: string; /** How many enemies of this kind took part in it. */ n: number; how: string; pct: number }
/** What a run has brought in so far. */
export interface Tally { fights: number; level: number; gold: number; items: number }

export interface Defeat {
  depth: number;
  theme: ThemeId;
  seconds: number;
  /** The fight hit the time limit. */
  late: boolean;
  /** Enemies still standing, the most important first, with their HP %. */
  foes: { name: string; pct: number }[];
  fell: Fallen[];
  hurt: Hurt[];
  /** None for a run begun before the game kept count. */
  run?: Tally & { to: number };
  /** Relic Shards for the first fall. */
  firstShards?: number;
}

const OTHER: Record<string, string> = { basic: 'attacks', shot: 'attacks', thorned: 'thorns' };
const rank = (u: Unit): number => (u.flags.has('warden') ? 3 : u.boss ? 2 : u.flags.has('elite') ? 1 : 0);
const pct = (n: number) => Math.min(100, Math.max(1, Math.ceil(n * 100 - 1e-9)));

/** What a damage label means to a player: a skill's name, a lingering effect's, or plain attacks. */
export function howText(src: Unit | undefined, tgt: Unit, label: string): string {
  if (label.startsWith('dot:')) return tgt.dots.find((d) => d.id === label.slice(4))?.label.replace(/ ×\d+$/, '') ?? 'damage over time'; // "Toxin ×7" → "Toxin"
  return OTHER[label] ?? src?.skills.find((s) => s.def.id === label)?.def.name ?? (label === 'proc' ? 'other effects' : label[0].toUpperCase() + label.slice(1).replace(/-/g, ' '));
}

export class DefeatRecorder implements BattleObserver {
  private from = new Map<string, { name: string; how: string; who: Set<number>; dmg: number }>();
  private fell = new Map<number, Fallen>(); // by unit, in the order they fell
  private start = new Map<number, number>();

  constructor(private b: Battle, private absent: string[]) {}

  /** Call once the fight has started, when everyone's HP is set. */
  begin(): void {
    for (const u of this.b.units) if (u.kind === 'hero') this.start.set(u.uid, u.hp / this.b.maxHp(u));
  }

  damage(src: Unit | undefined, tgt: Unit, amount: number, label: string): void {
    if (tgt.side !== 0 || tgt.kind !== 'hero') return;
    const name = src?.name ?? 'The maze', how = howText(src, tgt, label), key = `${name}|${how}`;
    const e = this.from.get(key) ?? { name, how, who: new Set<number>(), dmg: 0 };
    if (src) e.who.add(src.uid);
    e.dmg += Math.min(amount, tgt.hp + tgt.ward); // what was really lost, not the overkill
    this.from.set(key, e);
  }

  death(u: Unit, killer: Unit | undefined, label: string): void {
    if (u.side !== 0 || u.kind !== 'hero') return;
    const s = this.start.get(u.uid) ?? 1;
    this.fell.delete(u.uid); // revived and fallen again: only the last time counts
    this.fell.set(u.uid, { name: u.name, t: this.b.time, by: killer?.name, how: howText(killer, u, label).replace(/^attacks$/, 'attack'), ...(s < 0.5 ? { start: pct(s) } : {}) });
  }

  summary(where: { depth: number; theme: ThemeId }): Defeat {
    const b = this.b;
    const foes = b.units.filter((u) => u.side === 1 && u.alive)
      .sort((x, y) => rank(y) - rank(x) || y.hp - x.hp)
      .map((u) => ({ name: u.name, pct: pct(u.hp / b.maxHp(u)) }));
    const standing = new Set(b.units.filter((u) => u.alive).map((u) => u.uid));
    const all = [...this.from.values()], total = all.reduce((a, e) => a + e.dmg, 0);
    return {
      depth: where.depth, theme: where.theme, seconds: b.time,
      late: b.time >= T.combat.timeLimit && b.units.some((u) => u.kind === 'hero' && u.alive),
      foes,
      fell: [...this.absent.map((name) => ({ name })), ...[...this.fell].filter(([id]) => !standing.has(id)).map(([, f]) => f)],
      hurt: all.sort((x, y) => y.dmg - x.dmg).slice(0, 3).map((e) => ({ name: e.name, n: Math.max(1, e.who.size), how: e.how, pct: Math.round((e.dmg / total) * 100) })),
    };
  }
}
