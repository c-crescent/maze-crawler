// Looks for a better test build for one character at the main level: swaps one skill (or the skill order)
// at a time and keeps what helps. It only reports; BUILDS in policy.ts is changed by hand.
import { activePool, activeSlots, passivePool, passiveSlots } from '../../src/sim/hero';
import { CHARACTERS } from '../../src/content/characters';
import { MAIN, PARTIES, type Job, type RunJobs } from './contribution';
import { BUILDS } from './policy';

type Build = { actives: string[]; passives: string[] };
/** Parties per build in the quick look at every swap, then for the best few of them. */
const QUICK = 18, CLOSE = 72, FEW = 10;
/** A swap has to raise the party's log2 strength by this much to be kept. */
const MIN_GAIN = 0.02;
const MAX_SWAPS = 8;

export interface Search {
  id: string; from: Build; to: Build;
  /** How much stronger the enemies can be thanks to the character, with each build, on parties and seeds the search didn't use. */
  before: number; after: number;
  /** The gain in log2 strength, and its standard error. */
  gain: number; error: number;
}

const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;

/** Every build one change away: a skill swapped, or two slots trading places. Only slots open at the main level count. */
export function neighbors(id: string, b: Build): Build[] {
  const out: Build[] = [];
  const open = { actives: activeSlots(MAIN[0]), passives: passiveSlots(MAIN[0]) };
  const pool = { actives: activePool(id).map((s) => s.id), passives: passivePool(id).map((s) => s.id) };
  for (const kind of ['actives', 'passives'] as const) {
    for (let i = 0; i < open[kind]; i++) for (const s of pool[kind]) {
      const at = b[kind].indexOf(s);
      if (at === i || (at >= 0 && at < open[kind])) continue;
      // A skill from a slot that's still closed trades places, so it isn't equipped twice.
      out.push({ ...b, [kind]: b[kind].map((x, j) => (j === i ? s : j === at ? b[kind][i] : x)) });
    }
  }
  // Actives go off in slot order; the order of passives makes no difference.
  for (let i = 0; i < open.actives; i++) for (let j = i + 1; j < open.actives; j++) {
    const actives = [...b.actives];
    [actives[i], actives[j]] = [actives[j], actives[i]];
    out.push({ ...b, actives });
  }
  return out;
}

export async function searchBuild(id: string, run: RunJobs, log: (line: string) => void = () => {}): Promise<Search> {
  const parties = PARTIES.filter((p) => p.includes(id));
  /** Each build's strength with the same parties and seeds. `round` picks which. */
  const measure = async (builds: Build[], count: number, round: number): Promise<number[][]> => {
    const step = 7; // no common factor with the 96 parties, so a few of them are spread over all
    const jobs: Job[] = builds.flatMap((b) => Array.from({ length: count }, (_, i) => ({
      ids: parties[(i * step + round * 5) % parties.length], point: MAIN, seed: 10000 * round + i, builds: { [id]: b },
    })));
    const res = await run(jobs);
    return builds.map((_, k) => res.slice(k * count, (k + 1) * count).map((r) => r.strength));
  };

  const from = BUILDS[id];
  let best = from, round = 1;
  for (let n = 0; n < MAX_SWAPS; n++) {
    const all = neighbors(id, best);
    const quick = (await measure(all, QUICK, round++)).map(mean);
    const few = all.map((b, i) => ({ b, s: quick[i] })).sort((a, b) => b.s - a.s).slice(0, FEW).map((x) => x.b);
    const close = (await measure([best, ...few], CLOSE, round++)).map(mean);
    const top = close.indexOf(Math.max(...close));
    if (close[top] - close[0] < MIN_GAIN) break;
    best = few[top - 1];
    log(`  better: ${show(id, best)}`);
  }

  // The winner again on seeds the search never saw, so a lucky pick doesn't count. The party without the character uses the same seeds.
  const count = parties.length * 2;
  const [a, b] = await measure([from, best], count, 90);
  const alone = (await run(parties.map((p, i) => ({ ids: p.filter((x) => x !== id), point: MAIN, seed: 990000 + i })))).map((r) => r.strength);
  const diff = b.map((x, i) => x - a[i]), gain = mean(diff);
  const error = Math.sqrt(mean(diff.map((x) => (x - gain) ** 2)) / (count - 1));
  return { id, from, to: best, before: 2 ** (mean(a) - mean(alone)) - 1, after: 2 ** (mean(b) - mean(alone)) - 1, gain, error };
}

function show(id: string, b: Build): string {
  const name = (pool: { id: string; name: string }[], s: string) => pool.find((x) => x.id === s)?.name ?? s;
  return `${b.actives.map((s) => name(activePool(id), s)).join(', ')} | ${b.passives.slice(0, passiveSlots(MAIN[0])).map((s) => name(passivePool(id), s)).join(', ')}`;
}

export function printSearch(s: Search): string {
  const pct = (x: number) => `+${(x * 100).toFixed(1)}%`;
  const sure = s.from !== s.to && s.gain > 2 * s.error;
  return [
    `BUILDS · ${CHARACTERS[s.id].name} at level ${MAIN[0]}, tier ${MAIN[1]} (how much stronger the enemies can be thanks to the character)`,
    `old: ${show(s.id, s.from)}  ${pct(s.before)}`,
    s.from === s.to ? 'No single change was better.' : `new: ${show(s.id, s.to)}  ${pct(s.after)}`,
    ...(s.from === s.to ? [] : [sure ? 'The gain holds on fresh seeds.' : 'The gain is within the noise on fresh seeds: treat the builds as equal.']),
  ].join('\n');
}
