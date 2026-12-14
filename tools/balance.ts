// Headless balance runner: plays whole games with default answers at every stop
// (random fork, always fight, presets, keep going) and prints what happened.
// Usage: npm run balance -- [games=5] [runsPerGame=4] [seed=1]
import { Game, newGame } from '../src/sim/game';

const [games = 5, runsPerGame = 4, seed0 = 1] = process.argv.slice(2).map(Number);

interface RunReport { run: number; depth: number; level: number; minutes: number; fights: number; result: string }

function play(seed: number): RunReport[] {
  const g = new Game(newGame(seed));
  const out: RunReport[] = [];
  let fightsAtStart = 0;
  let fights = 0;
  let runStartTime = 0;
  const origLog = g.log.bind(g);
  g.log = (text, kind) => { if (text.startsWith('Victory')) fights++; origLog(text, kind); };
  for (let r = 0; r < runsPerGame; r++) {
    if (g.s.umbraShrine === 0 && g.s.shards >= 3) g.raiseUmbraShrine();
    g.startRun();
    runStartTime = g.s.time;
    fightsAtStart = fights;
    let depth = 0;
    let result = 'timeout';
    let guard = 0;
    while (g.s.run && guard++ < 200000) {
      depth = Math.max(depth, g.s.run.depth + 1);
      const st = g.s.stop;
      if (!st) { g.advance(10); continue; }
      if (st.kind === 'fork') g.chooseFork(g.rng.int(0, st.options.length - 1));
      else if (st.kind === 'boss') g.confirmBoss();
      else if (st.kind === 'levelup') g.spendByPreset();
      else if (st.kind === 'fullpack') g.keepGoing();
      else if (st.kind === 'fallen') { result = 'fell'; g.acknowledgeFall(); }
      // A long run without a fall is cut off at 2 hours of game time.
      if (g.s.time - runStartTime > 7200) { result = 'returned (2h cap)'; g.s.stop = null; g.returnToCamp(); }
    }
    if (g.s.stop?.kind === 'levelup') g.spendByPreset();
    out.push({ run: r + 1, depth, level: g.s.level, minutes: +((g.s.time - runStartTime) / 60).toFixed(1), fights: fights - fightsAtStart, result });
  }
  return out;
}

for (let i = 0; i < games; i++) {
  const seed = seed0 + i;
  console.log(`\n=== game seed ${seed} ===`);
  for (const r of play(seed)) {
    console.log(`run ${r.run}: depth ${r.depth}, level ${r.level}, ${r.minutes} min, ${r.fights} fights won, ${r.result}`);
  }
}
