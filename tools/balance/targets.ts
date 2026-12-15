// The GDD's balance targets, checked against a balance report. Each target names its source
// in the GDD. The pass ranges around "about" values are the runner's tolerance, not GDD decisions.
import type { Report } from './report';

export interface TargetResult { name: string; source: string; target: string; measured: string; pass: boolean | null }

const fmt = (n: number | undefined, d = 1) => (n === undefined || Number.isNaN(n) ? 'n/a' : n.toFixed(d));
const within = (v: number | undefined, lo: number, hi: number) => (v === undefined || Number.isNaN(v) ? null : v >= lo && v <= hi);

export function checkTargets(r: Report): TargetResult[] {
  const out: TargetResult[] = [];
  const firstFalls = r.runs.filter((x) => x.firstRun && x.result === 'fell');

  const ffMin = median(firstFalls.map((x) => x.minutes));
  out.push({ name: 'First fall: time', source: 'maze.md Onboarding', target: 'about 5 min (pass 4–6)', measured: `${fmt(ffMin)} min (median of ${firstFalls.length})`, pass: within(ffMin, 4, 6) });

  const ffLvl = median(firstFalls.map((x) => x.level));
  out.push({ name: 'First fall: level', source: 'characters.md Levels', target: 'about 9 (pass 8–10)', measured: `${fmt(ffLvl, 0)} (median)`, pass: within(ffLvl, 8, 10) });

  const atWarden = firstFalls.length ? firstFalls.filter((x) => x.fallNode === 'warden').length / firstFalls.length : undefined;
  out.push({ name: 'First fall: at the scripted Warden', source: 'maze.md Onboarding', target: '80% or more of first falls', measured: atWarden === undefined ? 'n/a' : `${fmt(atWarden * 100, 0)}%`, pass: atWarden === undefined ? null : atWarden >= 0.8 });

  // K1 a and U1 (0.7); about 90 min since item 2 (Q2 d, was about 60). They need a second run, and a --minutes cap long enough to see it end.
  const second = r.runs.filter((x) => x.run === 2);
  const capped = second.filter((x) => x.result === 'cap').length > second.length / 2;
  const m2 = capped ? undefined : median(second.map((x) => x.minutes));
  out.push({ name: 'Second run: time', source: 'maze.md Scaling', target: 'about 90 min (pass 75–105)', measured: capped ? 'most hit the time cap' : `${fmt(m2, 0)} min (median of ${second.length})`, pass: within(m2, 75, 105) });
  const deep = (name: string) => median(r.parties?.find((p) => p.name === name)?.runs.filter((x) => x.run === 2).map((x) => x.depth) ?? []);
  const mixed = deep('mixed');
  if (r.parties && mixed) {
    for (const p of r.parties.filter((x) => x.name !== 'mixed')) {
      const ratio = (deep(p.name) ?? NaN) / mixed;
      out.push({ name: `Second run: ${p.name} against mixed`, source: 'characters.md Balance', target: '67–150% of its depth', measured: `${fmt(ratio * 100, 0)}%`, pass: within(ratio, 2 / 3, 1.5) });
    }
  }

  const lab = r.lab.level1Fight;
  out.push({ name: 'Level-1 fight, 4 enemies', source: 'combat.md Base stats', target: '15–20 s', measured: `${fmt(lab.medianSeconds)} s (median), ${fmt(lab.winRate * 100, 0)}% won`, pass: within(lab.medianSeconds, 15, 20) });

  const share = r.time.total ? r.time.fights / r.time.total : undefined;
  out.push({ name: 'Fights take most of the time', source: 'maze.md Travel', target: 'over 50% of run time', measured: share === undefined ? 'n/a' : `${fmt(share * 100, 0)}%`, pass: share === undefined ? null : share > 0.5 });

  // Region averages need enough tier-1 regions (a full tier is 10) to mean anything.
  const enough = r.regions.tier1.count >= 20;
  const gold = enough ? r.regions.tier1.gold / r.regions.tier1.count : undefined;
  out.push({ name: 'Gold per tier-1 region', source: 'items-economy.md Currencies', target: '75–90', measured: `${fmt(gold, 0)} (${r.regions.tier1.count} regions${enough ? '' : ', too few'})`, pass: within(gold, 75, 90) });

  const shardsTier = enough ? (r.regions.tier1.shards / r.regions.tier1.count) * 10 : undefined;
  out.push({ name: 'Relic Shards per full tier (tier 1)', source: 'items-economy.md Currencies', target: 'about 14 (pass 12–16)', measured: fmt(shardsTier), pass: within(shardsTier, 12, 16) });

  const g = r.lab.generation;
  out.push({ name: 'Fights per region', source: 'maze.md Node frequencies', target: 'about 4–5', measured: fmt(g.fights), pass: within(g.fights, 4, 5) });
  out.push({ name: 'Elites per region', source: 'maze.md Node frequencies', target: 'about 1–2', measured: fmt(g.elites, 2), pass: within(g.elites, 1, 2) });
  out.push({ name: 'Rooms before the boss', source: 'maze.md Node frequencies', target: 'about 9', measured: fmt(g.rooms), pass: within(g.rooms, 8.5, 9.5) });

  const normal = r.fights.filter((f) => f.node === 'fight' || f.node === 'elite');
  const stale = normal.length ? normal.filter((f) => f.cause === 'time limit').length / normal.length : undefined;
  out.push({ name: 'Fights hitting the 300 s limit', source: 'combat.md Time limit', target: '1% or less of Fights and Elites', measured: stale === undefined ? 'n/a' : `${fmt(stale * 100, 2)}%`, pass: stale === undefined ? null : stale <= 0.01 });

  return out;
}

export function median(xs: number[]): number | undefined {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function percentile(xs: number[], p: number): number | undefined {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))];
}
