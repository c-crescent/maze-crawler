// Plays games headless with a policy, gathers statistics, and prints the report.
import { Battle } from '../../src/sim/battle';
import { Game, newGame } from '../../src/sim/game';
import { tierOf } from '../../src/sim/formulas';
import { buildHeroUnit, newHero } from '../../src/sim/hero';
import { generateRegion, type NodeType } from '../../src/sim/maze';
import { Rng } from '../../src/sim/rng';
import { TUNING } from '../../src/sim/tuning';
import { THEMES, THEME_IDS } from '../../src/content/regions';
import { BUILDS } from './policy';
import { activeSlots, applyLevelFixed, passiveSlots } from '../../src/sim/hero';
import { CHARACTERS } from '../../src/content/characters';
import { Policy, type PolicyName } from './policy';
import { Recorder, type FightRecord, type HeroTotals } from './stats';
import { retier } from '../../src/sim/items';
import { checkTargets, median, percentile, type TargetResult } from './targets';

export interface RunRecord {
  seed: number; run: number; firstRun: boolean; depth: number; level: number; minutes: number;
  result: 'fell' | 'cap'; fallNode?: string; fallDepth?: number; fallCause?: string;
}

export interface Options { games: number; runs: number; seed: number; minutes: number; policy: PolicyName; overrides: Record<string, number>; party?: string[]; /** Fights per roster-lab cell (12 characters × 6 themes × 3 kinds); default 40. */ labFights?: number; /** Also play the two other parties of BALANCED_PARTIES. */ parties?: boolean }

/** For --parties: with the starting four, every character once, and every attribute in each party. */
export const BALANCED_PARTIES: [string, string[]][] = [
  ['party 2', ['justiciar', 'wildwalker', 'stalker', 'marrow']],
  ['party 3', ['ironclad', 'penitent', 'rustmancer', 'augur']],
];

export interface Report {
  options: Options;
  runs: RunRecord[];
  fights: FightRecord[];
  heroes: Record<string, HeroTotals>;
  takenFrom: Record<string, number>;
  killers: Record<string, number>;
  notes: Record<string, number>;
  caps: Recorder['caps'];
  time: { total: number; fights: number };
  regions: { tier1: { count: number; gold: number; shards: number } };
  lab: {
    level1Fight: { medianSeconds?: number; p90Seconds?: number; winRate: number; n: number };
    generation: { fights: number; elites: number; rooms: number };
    roster: RosterLabRow[];
    levels: LevelLabRow[];
  };
  /** --parties: the same games played by the starting four and by each of BALANCED_PARTIES. */
  parties?: { name: string; runs: RunRecord[] }[];
  targets: TargetResult[];
}

export function runBalance(o: Options): Report {
  const parties = o.parties ? [{ name: 'mixed', party: o.party }, ...BALANCED_PARTIES.map(([name, party]) => ({ name, party }))]
    .map(({ name, party }) => ({ name, runs: playGames({ ...o, party }).runs })) : undefined;
  const { rec, runs, regions, totalTime } = playGames(o);

  const fightTime = rec.fights.reduce((a, f) => a + f.seconds, 0);
  const report: Report = {
    options: o, runs, parties, fights: rec.fights, heroes: rec.heroes, takenFrom: rec.takenFrom, killers: rec.killers, notes: rec.notes, caps: rec.caps,
    time: { total: totalTime, fights: fightTime }, regions,
    lab: { level1Fight: level1FightLab(300), generation: generationLab(2000), roster: rosterLab(o.labFights ?? 40), levels: levelLab(o.labFights ?? 40) },
    targets: [],
  };
  report.targets = checkTargets(report);
  return report;
}

function playGames(o: Options) {
  const rec = new Recorder();
  const runs: RunRecord[] = [];
  const regions = { tier1: { count: 0, gold: 0, shards: 0 } };
  let totalTime = 0;

  for (let i = 0; i < o.games; i++) {
    const seed = o.seed + i;
    const g = new Game(newGame(seed));
    const policy = new Policy(o.policy, seed);
    policy.party = o.party;
    rec.attach(g);
    for (let r = 0; r < o.runs; r++) {
      policy.camp(g);
      g.startRun();
      const run0 = g.s.run!;
      const firstRun = run0.firstRun;
      const t0 = g.s.time;
      let depth = run0.depth;
      let gold0 = g.s.gold + policy.spent;
      let shards0 = g.s.shards;
      let maxDepth = depth;
      let result: RunRecord['result'] = 'cap';
      let fall: FightRecord | undefined;
      let guard = 0;
      while (g.s.run && guard++ < 1_000_000) {
        const st = g.s.stop;
        if (st) {
          if (st.kind === 'fallen') { result = 'fell'; fall = rec.fights.at(-1); }
          policy.answer(g, st);
        } else {
          g.advance(5);
        }
        const run = g.s.run;
        if (run && run.depth !== depth) {
          // A region was cleared: book its Gold and Shards by tier.
          if (tierOf(depth) === 1) { regions.tier1.count++; regions.tier1.gold += g.s.gold + policy.spent - gold0; regions.tier1.shards += g.s.shards - shards0; }
          depth = run.depth;
          maxDepth = Math.max(maxDepth, depth);
          gold0 = g.s.gold + policy.spent;
          shards0 = g.s.shards;
        }
        if (g.s.run && !g.battle && !g.s.stop && g.s.time - t0 > o.minutes * 60) g.returnToCamp();
      }
      const minutes = (g.s.time - t0) / 60;
      totalTime += g.s.time - t0;
      runs.push({
        seed, run: r + 1, firstRun, depth: maxDepth + 1, level: g.s.level, minutes, result,
        fallNode: fall?.node, fallDepth: result === 'fell' ? depth + 1 : undefined, fallCause: fall?.cause,
      });
    }
  }
  return { rec, runs, regions, totalTime };
}

/** The 3 starters at level 1 (first god skill, starting gear) against exactly 4 Mire enemies. */
function level1FightLab(n: number): Report['lab']['level1Fight'] {
  const E = TUNING.enemies;
  const keep = [E.fightSizeMin, E.fightSizeMax];
  E.fightSizeMin = 4;
  E.fightSizeMax = 4;
  const times: number[] = [];
  let won = 0;
  try {
    for (let s = 1; s <= n; s++) {
      const rng = Rng.seed(1000 + s);
      const b = new Battle({ tier: 1, rng, ...THEMES.mire.battle() });
      for (const id of ['ravager', 'pistoleer', 'zealot']) b.add(buildHeroUnit(newHero(id), 1));
      for (const e of THEMES.mire.encounter(rng, 'fight', 1, false, 0)) b.add(e);
      const r = b.runToEnd(TUNING.combat.timeLimit + 1);
      if (r.result === 'won') { won++; times.push(r.time); }
    }
  } finally {
    [E.fightSizeMin, E.fightSizeMax] = keep;
  }
  return { medianSeconds: median(times), p90Seconds: percentile(times, 0.9), winRate: won / n, n };
}

export interface RosterLabRow { id: string; theme: string; node: 'fight' | 'elite' | 'boss'; winRate: number; medianSeconds?: number; share: number }

/** The lab party: each character joins the same three partners (another if it is one of them). */
const LAB_PARTNERS = ['ravager', 'pistoleer', 'zealot', 'obsidian'];
const LAB_LEVEL = 15;
/** Levels for the by-level lab, with the tier a mixed party fights at around then (0.6 runs). */
const LAB_LEVELS: [level: number, tier: number][] = [[15, 2], [30, 6], [45, 16]];

export interface LevelLabRow { id: string; level: number; tier: number; winRate: number; seconds?: number; share: number }

/** A character at a level: its build, its preset's points and starting gear at that tier. */
export function labUnit(id: string, level: number, tier: number) {
  const h = newHero(id);
  for (let l = 1; l < level; l++) { applyLevelFixed(h); h.attrs[h.preset] += TUNING.hero.levelFree; }
  if (tier > 1) for (const it of Object.values(h.gear)) if (it) retier(it, tier);
  h.actives = BUILDS[id].actives.slice(0, activeSlots(level));
  h.passives = BUILDS[id].passives.slice(0, passiveSlots(level));
  h.hp = 1e9;
  return buildHeroUnit(h, level);
}

/** Each character's damage share as it grows, averaged over every theme's Fights, Elites and bosses. */
function levelLab(n: number): LevelLabRow[] {
  const fights = Math.max(1, Math.round(n / 8));
  return Object.keys(CHARACTERS).flatMap((id) => LAB_LEVELS.map(([level, tier]) => {
    const party = [id, ...LAB_PARTNERS.filter((x) => x !== id)].slice(0, 4);
    const times: number[] = [], shares: number[] = [];
    let total = 0;
    for (const theme of THEME_IDS) for (const node of ['fight', 'elite', 'boss'] as const) for (let s = 1; s <= fights; s++) {
      const rng = Rng.seed(9000 + s);
      const b = new Battle({ tier, rng, ...THEMES[theme].battle() });
      const me = party.map((pid) => b.add(labUnit(pid, level, tier)))[0].uid;
      for (const e of THEMES[theme].encounter(rng, node, tier, false, 0)) b.add(e);
      const r = b.runToEnd(TUNING.combat.timeLimit + 1);
      total++;
      if (r.result === 'won') times.push(r.time);
      const ours = b.units.filter((u) => u.side === 0), all = ours.reduce((a, u) => a + u.dmgDealt, 0);
      if (all) shares.push(ours.filter((u) => u.uid === me || u.owner === me).reduce((a, u) => a + u.dmgDealt, 0) / all);
    }
    return { id, level, tier, winRate: times.length / total, seconds: median(times), share: shares.reduce((a, x) => a + x, 0) / Math.max(1, shares.length) };
  }));
}

/**
 * Each character in a mixed party at level 15 (its build, starting gear), against each theme's
 * normal fights, elites and boss at tier 1. Shows each character's damage share and the fight
 * times per theme, so new characters and regions can be compared without playing whole games.
 */
function rosterLab(n: number): RosterLabRow[] {
  const rows: RosterLabRow[] = [];
  for (const id of Object.keys(CHARACTERS)) {
    const party = [id, ...LAB_PARTNERS.filter((x) => x !== id)].slice(0, 4);
    for (const theme of THEME_IDS) {
      for (const node of ['fight', 'elite', 'boss'] as const) {
        const times: number[] = [];
        let won = 0, mine = 0, all = 0;
        for (let s = 1; s <= n; s++) {
          const rng = Rng.seed(9000 + s);
          const b = new Battle({ tier: 1, rng, ...THEMES[theme].battle() });
          const units = party.map((pid) => {
            const h = newHero(pid);
            for (let l = 1; l < LAB_LEVEL; l++) { applyLevelFixed(h); h.attrs[h.preset] += TUNING.hero.levelFree; }
            h.actives = [...BUILDS[pid].actives];
            h.passives = [...BUILDS[pid].passives];
            h.hp = 1e9;
            return b.add(buildHeroUnit(h, LAB_LEVEL));
          });
          for (const e of THEMES[theme].encounter(rng, node, 1, false, 0)) b.add(e);
          const r = b.runToEnd(TUNING.combat.timeLimit + 1);
          if (r.result === 'won') { won++; times.push(r.time); }
          const me = units[0].uid;
          for (const u of b.units) if (u.side === 0) { all += u.dmgDealt; if (u.uid === me || u.owner === me) mine += u.dmgDealt; }
        }
        rows.push({ id, theme, node, winRate: won / n, medianSeconds: median(times), share: all ? mine / all : 0 });
      }
    }
  }
  return rows;
}

/** Average rooms of each type along a random path through a region (tier 1, not the first run). */
function generationLab(n: number): Report['lab']['generation'] {
  let fights = 0;
  let elites = 0;
  let rooms = 0;
  for (let s = 1; s <= n; s++) {
    const rng = Rng.seed(5000 + s);
    const reg = generateRegion(rng, 0, false);
    const walk: NodeType[] = [];
    for (const st of reg.steps) {
      if (st.t === 'node') walk.push(st.node);
      else walk.push(...st.paths[rng.int(0, st.paths.length - 1)]);
    }
    const before = walk.slice(0, -1); // everything before the boss
    rooms += before.length;
    fights += before.filter((x) => x === 'fight').length;
    elites += before.filter((x) => x === 'elite').length;
  }
  return { fights: fights / n, elites: elites / n, rooms: rooms / n };
}

// ---------------------------------------------------------------- printing

const pad = (s: string, n: number) => (s.length >= n ? s : s + ' '.repeat(n - s.length));
const lpad = (s: string, n: number) => (s.length >= n ? s : ' '.repeat(n - s.length) + s);
const f1 = (n: number | undefined) => (n === undefined ? 'n/a' : n.toFixed(1));
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(0)}%` : 'n/a');

export function table(head: string[], rows: string[][]): string {
  const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] ?? '').length)));
  // Numeric columns align right, text columns left.
  const numeric = head.map((_, i) => rows.every((r) => /^(-?[\d.]+(%| s| min)?|n\/a|)$/.test((r[i] ?? '').trim())));
  const line = (r: string[]) => r.map((c, i) => (numeric[i] ? lpad(c, w[i]) : pad(c, w[i]))).join('  ').trimEnd();
  return [line(head), w.map((x) => '-'.repeat(x)).join('  '), ...rows.map(line)].join('\n');
}

const partyName = (name: string) => { const p = BALANCED_PARTIES.find((x) => x[0] === name); return p ? `${name}: ${p[1].map((id) => CHARACTERS[id].name).join(', ')}` : name; };

export function printReport(r: Report): string {
  const o = r.options;
  const out: string[] = [];
  const over = Object.entries(o.overrides).map(([k, v]) => `${k}=${v}`).join(', ');
  out.push(`BALANCE REPORT · ${o.games} games × ${o.runs} runs · seeds ${o.seed}–${o.seed + o.games - 1} · policy ${o.policy} · run cap ${o.minutes} min${over ? ` · overrides: ${over}` : ''}`);

  out.push('\nTARGETS (from the GDD)');
  out.push(table(['', 'Check', 'Target', 'Measured', 'Source'],
    r.targets.map((t) => [t.pass === null ? ' ?  ' : t.pass ? 'PASS' : 'FAIL', t.name, t.target, t.measured, t.source])));

  out.push('\nRUNS (median across games)');
  const byRun: string[][] = [];
  for (let i = 1; i <= o.runs; i++) {
    const rs = r.runs.filter((x) => x.run === i);
    const fell = rs.filter((x) => x.result === 'fell');
    const causes = count(fell.map((x) => `${x.fallNode ?? '?'} at depth ${x.fallDepth}`));
    byRun.push([`run ${i}`, f1(median(rs.map((x) => x.depth))), f1(median(rs.map((x) => x.level))), f1(median(rs.map((x) => x.minutes))), `${fell.length}/${rs.length}`, top(causes, 3)]);
  }
  out.push(table(['', 'Depth', 'Level', 'Minutes', 'Fell', 'Where the party fell'], byRun));

  if (r.parties) {
    out.push('\nPARTIES (median depth · minutes · fell, per run)');
    out.push(table(['', ...Array.from({ length: o.runs }, (_, i) => `run ${i + 1}`)], r.parties.map((p) => [partyName(p.name), ...Array.from({ length: o.runs }, (_, i) => {
      const rs = p.runs.filter((x) => x.run === i + 1);
      return `${f1(median(rs.map((x) => x.depth)))} · ${f1(median(rs.map((x) => x.minutes)))} · ${rs.filter((x) => x.result === 'fell').length}/${rs.length}`;
    })])));
  }

  out.push('\nNORMAL FIGHTS around each Warden (median s, after the first run)');
  const normal = r.fights.filter((f) => f.node === 'fight' && !f.firstRun);
  const at = (lo: number, hi: number, t: number) => median(normal.filter((f) => f.tier === t && (f.depth - 1) % 10 >= lo && (f.depth - 1) % 10 <= hi).map((f) => f.seconds));
  out.push(table(['', 'regions 1–2', 'regions 5–6', 'regions 9–10'], Array.from({ length: Math.min(8, Math.max(1, ...normal.map((f) => f.tier))) }, (_, i) => [`tier ${i + 1}`, f1(at(0, 1, i + 1)), f1(at(4, 5, i + 1)), f1(at(8, 9, i + 1))])));

  out.push('\nFIGHTS by type and tier');
  const groups = new Map<string, FightRecord[]>();
  for (const f of r.fights) {
    const k = `${f.node} · tier ${f.tier}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(f);
  }
  const order = ['fight', 'elite', 'boss', 'warden'];
  const keys = [...groups.keys()].sort((a, b) => {
    const [na, ta] = a.split(' · tier '); const [nb, tb] = b.split(' · tier ');
    return Number(ta) - Number(tb) || order.indexOf(na) - order.indexOf(nb);
  });
  out.push(table(['', 'Count', 'Won', 'Median s', '90th pct s', 'Hit 300 s'], keys.map((k) => {
    const fs = groups.get(k)!;
    const won = fs.filter((f) => f.result === 'won');
    return [k, String(fs.length), pct(won.length, fs.length), f1(median(won.map((f) => f.seconds))), f1(percentile(won.map((f) => f.seconds), 0.9)), String(fs.filter((f) => f.cause === 'time limit').length)];
  })));

  out.push('\nFIGHTS by theme (all tiers)');
  const themes = [...new Set(r.fights.map((f) => f.theme))];
  out.push(table(['', 'Count', 'Won', 'Median s', '90th pct s'], themes.flatMap((th) => order.slice(0, 3).map((n) => {
    const fs = r.fights.filter((f) => f.theme === th && f.node === n);
    const won = fs.filter((f) => f.result === 'won');
    return [`${th} · ${n}`, String(fs.length), pct(won.length, fs.length), f1(median(won.map((f) => f.seconds))), f1(percentile(won.map((f) => f.seconds), 0.9))];
  })).filter((row) => row[1] !== '0')));

  out.push('\nMAZE CONTENT (0.5)');
  const notes = (kind: string) => Object.entries(r.notes).filter(([k]) => k.startsWith(`${kind}:`)).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k.slice(kind.length + 1), v] as const);
  for (const [kind, name] of [['shrine', 'Shrines met'], ['blessing', 'Blessings gained'], ['boon', 'Boons'], ['curse', 'Curses'], ['lifted', 'Curses lifted'], ['event', 'Events']]) {
    const ns = notes(kind);
    out.push(`  ${name}: ${ns.reduce((a, [, v]) => a + v, 0)}${ns.length ? ` (${ns.map(([k, v]) => `${k} ${v}`).join(', ')})` : ''}`);
  }
  const elites = r.fights.filter((f) => f.node === 'elite' && f.eliteMods);
  const mods = [...new Set(elites.flatMap((f) => f.eliteMods!))].sort();
  out.push(table(['Elites with', 'Count', 'Won', 'Median s'], [
    ...[1, 2, 3].map((n) => [`${n} modifier${n > 1 ? 's' : ''}`, elites.filter((f) => f.eliteMods!.length === n)] as const),
    ...mods.map((m) => [m, elites.filter((f) => f.eliteMods!.includes(m))] as const),
  ].filter(([, fs]) => fs.length).map(([k, fs]) => {
    const won = fs.filter((f) => f.result === 'won');
    return [k, String(fs.length), pct(won.length, fs.length), f1(median(won.map((f) => f.seconds)))];
  })));

  out.push('\nPARTY (all fights)');
  const ids = Object.keys(r.heroes);
  const dealtAll = ids.reduce((a, id) => a + r.heroes[id].dealt, 0);
  out.push(table(['', 'Damage share', 'DPS', 'Healing/s', 'Ward/s', 'Taken/s', 'Deaths per 100 fights'], ids.map((id) => {
    const h = r.heroes[id];
    const s = Math.max(1, h.fightSeconds);
    return [CHARACTERS[id]?.name ?? id, pct(h.dealt, dealtAll), (h.dealt / s).toFixed(1), (h.healed / s).toFixed(1), (h.warded / s).toFixed(1), (h.taken / s).toFixed(1), ((h.deaths / Math.max(1, h.fights)) * 100).toFixed(1)];
  })));

  for (const id of ids) {
    const h = r.heroes[id];
    const rows = Object.entries(h.bySource).filter(([, v]) => v.dmg || v.heal || v.ward || v.uses)
      .sort((a, b) => (b[1].dmg + b[1].heal + b[1].ward) - (a[1].dmg + a[1].heal + a[1].ward)).slice(0, 8)
      .map(([k, v]) => [k, pct(v.dmg, h.dealt), pct(v.heal, h.healed), pct(v.ward, h.warded), v.uses ? (v.uses / Math.max(1, h.fights)).toFixed(1) : '']);
    out.push(`\n  ${CHARACTERS[id]?.name ?? id}: where it comes from`);
    out.push(indent(table(['Source', 'Damage', 'Healing', 'Ward', 'Uses/fight'], rows)));
  }

  out.push('\nTHREATS');
  const takenAll = Object.values(r.takenFrom).reduce((a, b) => a + b, 0);
  out.push(indent(table(['Damage the party took, from', 'Share'], Object.entries(r.takenFrom).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, pct(v, takenAll)]))));
  out.push('');
  const deaths = Object.values(r.killers).reduce((a, b) => a + b, 0);
  out.push(indent(table(['Party members killed by', 'Share'], Object.entries(r.killers).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, pct(v, deaths)]))));

  out.push('\nCAPS (sampled once per second per unit; "binds" = the raw total is over the cap)');
  const C = TUNING.combat;
  out.push(table(['', 'Cap', 'Highest raw', 'Binds'], [
    ['Party net haste', `${C.hasteCap * 100}%`, `${(r.caps.haste.max * 100).toFixed(0)}%`, pct(r.caps.haste.over, r.caps.haste.n)],
    ['Enemy deals less', `${C.dealLessCap * 100}%`, `${(r.caps.dealLess.max * 100).toFixed(0)}%`, pct(r.caps.dealLess.over, r.caps.dealLess.n)],
    ['Party takes less', `${C.takeLessCap * 100}%`, `${(r.caps.takeLess.max * 100).toFixed(0)}%`, pct(r.caps.takeLess.over, r.caps.takeLess.n)],
  ]));

  const lab = r.lab.level1Fight;
  out.push(`\nLAB · level-1 fight (3 starters vs 4 Mire enemies, ${lab.n} fights): median ${f1(lab.medianSeconds)} s, 90th percentile ${f1(lab.p90Seconds)} s, ${(lab.winRate * 100).toFixed(0)}% won`);
  out.push(`\nLAB · roster (each character + ${LAB_PARTNERS.join('/')} at level ${LAB_LEVEL}, builds and starting gear, tier 1; won % · median s · its damage share)`);
  const labThemes = [...new Set(r.lab.roster.map((x) => x.theme))];
  const nodes = ['fight', 'elite', 'boss'] as const;
  out.push(table(['', ...labThemes.flatMap((th) => nodes.map((n) => `${th} ${n}`))], Object.keys(CHARACTERS).map((id) => [
    CHARACTERS[id].name,
    ...labThemes.flatMap((th) => nodes.map((n) => {
      const x = r.lab.roster.find((y) => y.id === id && y.theme === th && y.node === n);
      return x ? `${(x.winRate * 100).toFixed(0)}·${f1(x.medianSeconds)}·${(x.share * 100).toFixed(0)}` : '';
    })),
  ])));
  out.push(`\nLAB · by level (same parties, gear at the tier; average damage share · median s · won)`);
  out.push(table(['', ...LAB_LEVELS.map(([l, t]) => `level ${l}, tier ${t}`)], Object.keys(CHARACTERS).map((id) => [CHARACTERS[id].name, ...r.lab.levels.filter((x) => x.id === id).map((x) => `${(x.share * 100).toFixed(0)}% · ${f1(x.seconds)} · ${(x.winRate * 100).toFixed(0)}%`)])));
  const g = r.lab.generation;
  out.push(`LAB · region generation (2000 regions, random paths): ${g.rooms.toFixed(1)} rooms before the boss, ${g.fights.toFixed(2)} Fights, ${g.elites.toFixed(2)} Elites`);
  return out.join('\n');
}

function count(xs: string[]): Record<string, number> {
  const c: Record<string, number> = {};
  for (const x of xs) c[x] = (c[x] ?? 0) + 1;
  return c;
}
function top(c: Record<string, number>, n: number): string {
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ×${v}`).join(', ');
}
function indent(s: string): string { return s.split('\n').map((l) => `  ${l}`).join('\n'); }
