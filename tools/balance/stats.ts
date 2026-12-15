// Collects fight statistics from the game's observer hooks: who dealt and took what, with which
// skill, how long fights last, what kills the party, and how often the stacking caps bind.
import type { Battle, Unit } from '../../src/sim/battle';
import type { FightInfo, Game } from '../../src/sim/game';
import { TUNING } from '../../src/sim/tuning';

export interface FightRecord {
  node: FightInfo['node'];
  theme: FightInfo['theme'];
  tier: number;
  /** 1-based depth (regions). */
  depth: number;
  level: number;
  firstRun: boolean;
  seconds: number;
  result: 'won' | 'lost';
  enemies: number;
  /** The elite's random modifiers, if there is one. */
  eliteMods?: string[];
  /** For losses: what dealt the last blow to the last hero, or "time limit". */
  cause?: string;
}

/** Totals per party member. */
export interface HeroTotals {
  fights: number;
  fightSeconds: number;
  dealt: number;
  healed: number;
  warded: number;
  taken: number;
  deaths: number;
  /** Damage, healing and ward by source label (skill id, basic, shot, dot:…, proc). */
  bySource: Record<string, { dmg: number; heal: number; ward: number; uses: number }>;
}

/** One sample per second per unit: raw (uncapped) totals, to see how often caps bind. */
export interface CapSamples { n: number; over: number; max: number }

export class Recorder {
  fights: FightRecord[] = [];
  heroes: Record<string, HeroTotals> = {};
  /** Damage the party took, by enemy (elite prefixes folded into "(elite)"). */
  takenFrom: Record<string, number> = {};
  /** Hero deaths by what killed them. */
  killers: Record<string, number> = {};
  /** Maze content met (0.5): "event:gambler", "blessing:primal", "curse:frail" … */
  notes: Record<string, number> = {};
  caps = {
    haste: { n: 0, over: 0, max: 0 } as CapSamples,
    dealLess: { n: 0, over: 0, max: 0 } as CapSamples,
    takeLess: { n: 0, over: 0, max: 0 } as CapSamples,
  };
  /** What killed the most recent hero to fall in the current fight. */
  private lastKill: string | undefined;

  attach(g: Game): void {
    g.observer = {
      fightStart: (b) => this.start(b),
      fightEnd: (b, result, info) => this.end(b, result, info),
      note: (kind, id) => { const k = `${kind}:${id}`; this.notes[k] = (this.notes[k] ?? 0) + 1; },
    };
  }

  private hero(id: string): HeroTotals {
    return (this.heroes[id] ??= { fights: 0, fightSeconds: 0, dealt: 0, healed: 0, warded: 0, taken: 0, deaths: 0, bySource: {} });
  }

  private src(h: HeroTotals, label: string) {
    return (h.bySource[label] ??= { dmg: 0, heal: 0, ward: 0, uses: 0 });
  }

  /** The party member a unit counts for (summons count for their owner). */
  private heroOf(b: Battle, u: Unit | undefined): string | undefined {
    if (!u || u.side !== 0) return undefined;
    if (u.heroId) return u.heroId;
    if (u.owner !== undefined) return b.units.find((x) => x.uid === u.owner)?.heroId;
    return undefined;
  }

  private start(b: Battle): void {
    this.lastKill = undefined;
    b.observer = {
      damage: (src, tgt, amount, label) => {
        const id = this.heroOf(b, src);
        if (id && tgt.side !== 0) { const h = this.hero(id); h.dealt += amount; this.src(h, label).dmg += amount; }
        if (tgt.side === 0 && tgt.heroId) {
          this.hero(tgt.heroId).taken += amount;
          const name = src ? enemyName(src) : 'self';
          if (!src || src.side !== 0) this.takenFrom[name] = (this.takenFrom[name] ?? 0) + amount;
        }
      },
      heal: (src, tgt, amount, label) => {
        const id = this.heroOf(b, src);
        if (id && tgt.side === 0) { const h = this.hero(id); h.healed += amount; this.src(h, label).heal += amount; }
      },
      ward: (src, tgt, amount, label) => {
        const id = this.heroOf(b, src);
        if (id && tgt.side === 0) { const h = this.hero(id); h.warded += amount; this.src(h, label).ward += amount; }
      },
      skill: (u, id) => {
        const hid = this.heroOf(b, u);
        if (hid) this.src(this.hero(hid), id).uses++;
      },
      death: (victim, killer, label) => {
        if (victim.side !== 0 || !victim.heroId) return;
        this.hero(victim.heroId).deaths++;
        const what = `${killer ? enemyName(killer) : 'unknown'}${label.startsWith('dot:') ? ` (${label.slice(4)})` : ''}`;
        this.killers[what] = (this.killers[what] ?? 0) + 1;
        this.lastKill = what;
      },
    };
    // Cap sampling, once per second of fight time.
    let t = 0;
    b.globalHooks.push({
      onTick: (bb, dt) => {
        t += dt;
        if (t < 1) return;
        t -= 1;
        const C = TUNING.combat;
        for (const u of bb.units) {
          if (!u.alive) continue;
          const haste = bb.stat(u, 'haste') - bb.stat(u, 'slow');
          if (u.side === 0) {
            sample(this.caps.haste, haste, C.hasteCap);
            sample(this.caps.takeLess, bb.stat(u, 'dmgReduce'), C.takeLessCap);
          } else {
            sample(this.caps.dealLess, bb.stat(u, 'dealLess'), C.dealLessCap);
          }
        }
      },
    });
  }

  private end(b: Battle, result: 'won' | 'lost', info: FightInfo): void {
    for (const u of b.units) {
      if (u.side === 0 && u.kind === 'hero' && u.heroId) {
        const h = this.hero(u.heroId);
        h.fights++;
        h.fightSeconds += b.time;
      }
    }
    let cause: string | undefined;
    if (result === 'lost') {
      if (b.time >= TUNING.combat.timeLimit) cause = 'time limit';
      else cause = this.lastKill ?? 'unknown';
    }
    this.fights.push({
      node: info.node, theme: info.theme, tier: info.tier, depth: info.depth + 1, level: info.level, firstRun: info.firstRun,
      seconds: b.time, result, enemies: b.units.filter((u) => u.side === 1).length, cause,
      eliteMods: b.units.find((u) => u.eliteMods)?.eliteMods,
    });
  }
}

function sample(c: CapSamples, v: number, cap: number): void {
  c.n++;
  if (v > cap) c.over++;
  if (v > c.max) c.max = v;
}

/** "Toxic Bog Brute" → "Bog Brute (elite)": the theme's modifier comes off. */
export function enemyName(u: Unit): string {
  if (u.side === 0) return u.name;
  return u.flags.has('elite') ? `${u.name.replace(/^\S+ /, '')} (elite)` : u.name;
}
