// What each character adds to a party (characters.md → Balance). Parties have at least one character of
// each attribute. A party's strength is how strong a Warden it can still beat; a character's contribution
// is how much of that goes away without it, split into its damage and everything else it brings.
import { Battle, type Unit } from '../../src/sim/battle';
import { Rng } from '../../src/sim/rng';
import { CHARACTERS } from '../../src/content/characters';
import { THEMES, THEME_IDS } from '../../src/content/regions';
import { TUNING } from '../../src/sim/tuning';
import { labUnit, table } from './report';

/** Levels, and the tier a party fights at around then. */
const POINTS: [level: number, tier: number][] = [[20, 3], [35, 5], [45, 8]];
/** Enemy strength is searched from 2^-RANGE to 2^RANGE times the tier's first region, halving the gap STEPS times. */
const RANGE = 2.5, STEPS = 4;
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
  total: number; damage: number; support: number;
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

/** log2 of the strongest Warden the party beats, averaged over the six. */
function strength(ids: string[], level: number, tier: number, seed: number, mute?: string, onWin?: (b: Battle) => void): number {
  let sum = 0;
  THEME_IDS.forEach((theme, k) => {
    let lo = -RANGE, hi = RANGE;
    for (let i = 0; i < STEPS; i++) {
      const mid = (lo + hi) / 2;
      const r = fight(ids, level, tier, theme, 2 ** mid, seed + k * 101 + i, mute);
      if (r.won) { lo = mid; onWin?.(r.b); } else hi = mid;
    }
    sum += (lo + hi) / 2;
  });
  return sum / THEME_IDS.length;
}

export function contributionLab(points = POINTS, parties = PARTIES.filter((_, i) => i % 3 === 0)): ContributionRow[] {
  const rows: ContributionRow[] = [];
  for (const [level, tier] of points) {
    const t = Object.fromEntries(IDS.map((id) => [id, { n: 0, total: 0, damage: 0, share: 0, wins: 0, down: 0 }]));
    const trios = new Map<string, number>();
    const trio = (ids: string[]) => {
      const key = ids.join();
      if (!trios.has(key)) trios.set(key, strength(ids, level, tier, 7));
      return trios.get(key)!;
    };
    parties.forEach((p, i) => {
      const full = strength(p, level, tier, 1000 + i, undefined, (b) => {
        const all = b.units.filter((u) => u.side === 0), sum = all.reduce((a, u) => a + u.dmgDealt, 0) || 1;
        for (const u of all) {
          const id = ownerId(b, u);
          if (!id || !t[id]) continue;
          t[id].share += u.dmgDealt / sum;
          if (u.kind === 'hero') { t[id].wins++; if (!u.alive) t[id].down++; }
        }
      });
      for (const id of p) {
        const x = t[id];
        x.n++;
        x.total += full - trio(p.filter((y) => y !== id));
        x.damage += full - strength(p, level, tier, 1000 + i, id);
      }
    });
    for (const id of IDS) {
      const x = t[id];
      if (!x.n) continue;
      const total = x.total / x.n, damage = x.damage / x.n;
      rows.push({ id, level, tier, total: 2 ** total - 1, damage, support: total - damage, share: x.share / Math.max(1, x.wins), down: x.down / Math.max(1, x.wins) });
    }
  }
  return rows;
}

/** Contribution against the average character at that level (1 = average), over the levels measured. */
export function relative(rows: ContributionRow[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of IDS) {
    const mine = rows.filter((r) => r.id === id);
    if (!mine.length) continue;
    out[id] = mine.reduce((a, r) => { const same = rows.filter((x) => x.level === r.level); return a + r.total / (same.reduce((s, x) => s + x.total, 0) / same.length); }, 0) / mine.length;
  }
  return out;
}

export function printContribution(rows: ContributionRow[]): string {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const levels = [...new Set(rows.map((r) => r.level))];
  const rel = relative(rows);
  const head = ['', 'against average', ...levels.map((l) => `level ${l}, tier ${rows.find((r) => r.level === l)!.tier}`)];
  const body = Object.keys(rel).sort((a, b) => rel[b] - rel[a]).map((id) => [CHARACTERS[id].name, pct(rel[id]), ...levels.map((l) => {
    const r = rows.find((x) => x.id === id && x.level === l)!;
    const whole = r.damage + r.support || 1;
    return `+${pct(r.total)} · ${pct(r.damage / whole)} dmg · share ${pct(r.share)} · down ${pct(r.down)}`;
  })]);
  return `CONTRIBUTION (parties with every attribute, against all six Wardens)\nHow much stronger the enemies can be thanks to the character · part of that from its damage · damage share · down at the end of won fights\n${table(head, body)}`;
}
