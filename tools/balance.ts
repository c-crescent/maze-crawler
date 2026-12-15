// Headless balance runner. Plays whole games, then prints targets, runs, fights, the party's
// damage sources, threats and caps. See docs/gdd/tech.md (Testing and balance).
//
//   npm run balance                               defaults: 8 games × 3 runs, seed 1, 60-min run cap
//   npm run balance -- --games 20 --runs 4 --seed 7 --minutes 90
//   npm run balance -- --set enemies.mult.boss.hp=4 --set combat.armorK=120
//   npm run balance -- --policy naive              the 0.1 runner's old way of playing
//   npm run balance -- --party justiciar,wildwalker,rustmancer,zealot   always send these 4
//   npm run balance -- --parties                  also play two more parties, so every character is in one
//   npm run balance -- --contribution             only measure what each character adds to a party (about 3 min)
//   npm run balance -- --json out.json             also write every number as JSON
//   npm run balance -- --list                      list every tunable value and its path
import { writeFileSync } from 'node:fs';
import { listTuning, setTuning } from '../src/sim/tuning';
import { printReport, runBalance, type Options } from './balance/report';
import { contributionLab, printContribution } from './balance/contribution';
import { CHARACTERS } from '../src/content/characters';

function parse(argv: string[]): Options & { json?: string; list: boolean; contribution: boolean } {
  const o: Options & { json?: string; list: boolean; contribution: boolean } = { contribution: false, games: 8, runs: 3, seed: 1, minutes: 60, policy: 'sensible', overrides: {}, list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--games') o.games = Number(next());
    else if (a === '--runs') o.runs = Number(next());
    else if (a === '--seed') o.seed = Number(next());
    else if (a === '--minutes') o.minutes = Number(next());
    else if (a === '--policy') {
      const p = next();
      if (p !== 'sensible' && p !== 'naive') throw new Error('--policy is sensible or naive');
      o.policy = p;
    } else if (a === '--set') {
      const [k, v] = next().split('=');
      setTuning(k, Number(v));
      o.overrides[k] = Number(v);
    } else if (a === '--party') o.party = next().split(',').map((x) => x.trim()).filter(Boolean);
    else if (a === '--parties') o.parties = true;
    else if (a === '--contribution') o.contribution = true;
    else if (a === '--lab') o.labFights = Number(next());
    else if (a === '--json') o.json = next();
    else if (a === '--list') o.list = true;
    else throw new Error(`Unknown option ${a}`);
  }
  for (const id of o.party ?? []) if (!CHARACTERS[id]) throw new Error(`--party: no character "${id}"`);
  if (o.party && (o.party.length < 1 || o.party.length > 4)) throw new Error('--party takes 1 to 4 characters');
  for (const k of ['games', 'runs', 'seed', 'minutes'] as const) if (!Number.isFinite(o[k]) || o[k] < (k === 'seed' ? 0 : 1)) throw new Error(`--${k} needs a positive number`);
  return o;
}

try {
  const o = parse(process.argv.slice(2));
  if (o.list) {
    for (const t of listTuning()) console.log(`${t.path} = ${t.value}`);
  } else if (o.contribution) {
    const rows = contributionLab();
    console.log(printContribution(rows));
    if (o.json) writeFileSync(o.json, JSON.stringify(rows, null, 1));
  } else {
    const started = Date.now();
    const report = runBalance(o);
    console.log(printReport(report));
    console.log(`\n(${((Date.now() - started) / 1000).toFixed(1)} s)`);
    if (o.json) {
      writeFileSync(o.json, JSON.stringify(report, null, 1));
      console.log(`JSON written to ${o.json}`);
    }
    const failed = report.targets.filter((t) => t.pass === false).length;
    if (failed) console.log(`${failed} target${failed > 1 ? 's' : ''} not met.`);
  }
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
