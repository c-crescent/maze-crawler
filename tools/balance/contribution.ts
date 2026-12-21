// What each character adds to a party (characters.md → Balance). Parties have at least one character of
// each attribute. A party's strength is how strong a Warden it can still beat; a character's contribution
// is how much of that goes away without it, split into its damage and everything else it brings.
import { Battle, type Unit } from '../../src/sim/battle';
import { Rng } from '../../src/sim/rng';
import { CHARACTERS } from '../../src/content/characters';
import { THEMES, THEME_IDS } from '../../src/content/regions';
import { TUNING } from '../../src/sim/tuning';
import { BUILDS } from './policy';
import { labUnit, table } from './report';

/** Levels, and the tier a party fights at around then. */
export type Point = [level: number, tier: number];
/** The goal is checked here: the strongest character contributes at most GOAL times the weakest (docs/gdd/characters.md → Balance). */
export const MAIN: Point = [35, 5];
export const GOAL = 1.2;
/** Shown for information, without a pass or fail. */
const INFO: Point[] = [[20, 3], [45, 8]];
/**
 * Enemy strength is searched from 2^LOW to 2^HIGH times the tier's first region, halving the gap STEPS times.
 * If parties get close to HIGH on average, raise both: a ceiling makes everyone look alike.
 */
const LOW = -1, HIGH = 4, STEPS = 4;
/** Real Warden fights take 35–75 s; a party that needs longer than this counts as losing. */
const SECONDS = 180;

export const IDS = Object.keys(CHARACTERS);
const attr = (id: string) => CHARACTERS[id].cls;

/** Every party of 4 with at least one Str, one Agi and one Int character. */
export const PARTIES: string[][] = [];
for (let a = 0; a < IDS.length; a++) for (let b = a + 1; b < IDS.length; b++) for (let c = b + 1; c < IDS.length; c++) for (let d = c + 1; d < IDS.length; d++) {
  const p = [a, b, c, d].map((i) => IDS[i]);
  if (new Set(p.map(attr)).size === 3) PARTIES.push(p);
}

export interface ContributionRow {
  id: string; level: number; tier: number;
  /** How much stronger the enemies can be because the character is there (0.3 = +30%). */
  total: number; damage?: number; support?: number;
  /** Share of the party's damage, and how often it was down at the end of a fight the party won. */
  share: number; down: number;
}

const ownerId = (b: Battle, src?: Unit) => src?.heroId ?? b.units.find((x) => x.uid === src?.owner)?.heroId;

function fight(ids: string[], level: number, tier: number, theme: (typeof THEME_IDS)[number], strength: number, seed: number, mute?: string) {
  const rng = Rng.seed(seed);
  const b = new Battle({ tier, rng, ...THEMES[theme].battle() });
  if (mute) {
    // The muted character still hits, stuns, heals and gets hit; its damage just doesn't count.
    const apply = b.applyDamage.bind(b);
    b.applyDamage = (tgt, dmg, src, crit, label) => apply(tgt, tgt.side === 1 && ownerId(b, src) === mute ? 0 : dmg, src, crit, label);
  }
  for (const id of ids) b.add(labUnit(id, level, tier));
  // Region growth scales enemy HP and damage, adds and abilities included, so it doubles as a strength dial.
  for (const e of THEMES[theme].encounter(rng, 'warden', tier, false, (strength - 1) / TUNING.scaling.regionGrowth)) b.add(e);
  return { won: b.runToEnd(SECONDS).result === 'won', b };
}

type Build = { actives: string[]; passives: string[] };
/** One measurement: how strong a Warden this party beats. `mute`: that character's damage doesn't count. */
export interface Job { ids: string[]; point: Point; seed: number; mute?: string; builds?: Record<string, Build> }
export interface JobResult {
  /** log2 of the strongest Warden the party beats, averaged over the six. */
  strength: number;
  /** Fights won, and for each character the sum of its damage shares and how often it was down at the end, over those. */
  wins: number; share: Record<string, number>; down: Record<string, number>;
}
export type RunJobs = (jobs: Job[]) => Promise<JobResult[]>;

export function runJob({ ids, point: [level, tier], seed, mute, builds }: Job): JobResult {
  const keep = { ...BUILDS };
  Object.assign(BUILDS, builds);
  const out: JobResult = { strength: 0, wins: 0, share: {}, down: {} };
  try {
    THEME_IDS.forEach((theme, k) => {
      let lo = LOW, hi = HIGH;
      for (let i = 0; i < STEPS; i++) {
        const mid = (lo + hi) / 2;
        const { won, b } = fight(ids, level, tier, theme, 2 ** mid, seed + k * 101 + i, mute);
        if (!won) { hi = mid; continue; }
        lo = mid;
        out.wins++;
        const all = b.units.filter((u) => u.side === 0), sum = all.reduce((a, u) => a + u.dmgDealt, 0) || 1;
        for (const u of all) {
          const id = ownerId(b, u);
          if (!id) continue;
          out.share[id] = (out.share[id] ?? 0) + u.dmgDealt / sum;
          if (u.kind === 'hero' && !u.alive) out.down[id] = (out.down[id] ?? 0) + 1;
        }
      }
      out.strength += (lo + hi) / 2 / THEME_IDS.length;
    });
  } finally { Object.assign(BUILDS, keep); }
  return out;
}

/** Runs jobs one after another, in this process. The balance runner uses a Pool instead (pool.ts). */
export const runHere: RunJobs = async (jobs) => jobs.map(runJob);

export interface LabOptions { main?: Point; info?: Point[]; parties?: string[][]; /** Each party is measured once per seed. */ seeds?: number[] }

/** Contribution at the main level (with the damage split, from the first seed) and at the levels shown for information. */
export async function contributionLab(run: RunJobs = runHere, { main = MAIN, info = INFO, parties = PARTIES, seeds = [1000, 5000] }: LabOptions = {}): Promise<ContributionRow[]> {
  const jobs: Job[] = [], at = new Map<string, number>();
  const add = (j: Job) => {
    const key = [j.ids, j.point, j.seed, j.mute].join('|');
    if (!at.has(key)) { at.set(key, jobs.length); jobs.push(j); }
    return at.get(key)!;
  };
  // A party and the same party without the character, on every seed.
  const pairs: { id: string; point: Point; full: number; without: number; muted?: number }[] = [];
  for (const point of [main, ...info]) for (const seed of seeds) parties.forEach((ids, i) => {
    const full = add({ ids, point, seed: seed + i });
    for (const id of ids) pairs.push({
      id, point, full, without: add({ ids: ids.filter((x) => x !== id), point, seed: seed + 7 }),
      muted: point === main && seed === seeds[0] ? add({ ids, point, seed: seed + i, mute: id }) : undefined,
    });
  });
  const res = await run(jobs);
  const rows: ContributionRow[] = [];
  for (const point of [main, ...info]) for (const id of IDS) {
    const mine = pairs.filter((p) => p.point === point && p.id === id);
    if (!mine.length) continue;
    const mean = (ps: typeof mine, f: (p: (typeof mine)[number]) => number) => ps.reduce((a, p) => a + f(p), 0) / ps.length;
    const total = mean(mine, (p) => res[p.full].strength - res[p.without].strength);
    // The split uses only the first seed, so take its share of that seed's total.
    const split = mine.filter((p) => p.muted !== undefined);
    const whole = split.length ? mean(split, (p) => res[p.full].strength - res[p.without].strength) : 0;
    const damage = whole ? total * mean(split, (p) => res[p.full].strength - res[p.muted!].strength) / whole : undefined;
    const wins = Math.max(1, mine.reduce((a, p) => a + res[p.full].wins, 0));
    const sum = (k: 'share' | 'down') => mine.reduce((a, p) => a + (res[p.full][k][id] ?? 0), 0) / wins;
    rows.push({ id, level: point[0], tier: point[1], total: 2 ** total - 1, damage, support: damage === undefined ? undefined : total - damage, share: sum('share'), down: sum('down') });
  }
  return rows;
}

/** Contribution against the average character at that level (1 = average). */
export function relative(rows: ContributionRow[], level: number): Record<string, number> {
  const same = rows.filter((r) => r.level === level);
  const average = same.reduce((a, r) => a + r.total, 0) / same.length;
  return Object.fromEntries(same.map((r) => [r.id, r.total / average]));
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function printContribution(rows: ContributionRow[], [level, tier]: Point = MAIN): string {
  const main = rows.filter((r) => r.level === level).sort((a, b) => b.total - a.total);
  const rel = relative(rows, level);
  const others = [...new Set(rows.map((r) => r.level))].filter((l) => l !== level);
  const info = others.map((l) => relative(rows, l));
  const gap = main[0].total / main.at(-1)!.total;
  const body = main.map((r) => [CHARACTERS[r.id].name, pct(rel[r.id]), `+${pct(r.total)}`, r.damage === undefined ? '' : pct(r.damage / (Math.log2(1 + r.total) || 1)), pct(r.share), pct(r.down), ...info.map((x) => pct(x[r.id]))]);
  return [
    `CONTRIBUTION at level ${level}, tier ${tier} (parties with every attribute, against all six Wardens)`,
    'How much stronger the enemies can be thanks to the character (Adds), and how much of that is its damage. Levels after "Down" are for information only.',
    table(['', 'Against average', 'Adds', 'From damage', 'Damage share', 'Down', ...others.map((l) => `Level ${l}`)], body),
    '',
    `${gap <= GOAL ? 'PASS' : 'FAIL'}  strongest to weakest: ${gap.toFixed(2)}× (goal: ${GOAL}× or less)`,
  ].join('\n');
}
