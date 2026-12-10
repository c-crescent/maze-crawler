/**
 * The battle simulation report (`npm run sim`): both bots play the default
 * cases against the current `src/core/tuning.ts` and print win rate, party HP
 * lost, and deaths. Skipped in `npm test`. Targets (docs/HANDOFF.md,
 * "Difficulty"): wins about 90% or better, at most 40% HP lost, in-band.
 * `SIM_SEEDS=100 npm run sim` plays more battles per case.
 */

import { describe, expect, it } from "vitest";
import { formatRows, NAIVE, playBattle, SMART, simulate } from "./support/simBot";

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;

describe("simBot", () => {
  it("plays a whole battle to a win or a loss, and the same seed gives the same result", () => {
    for (const cfg of [NAIVE, SMART]) {
      const a = playBattle("sim-check", { level: 5, band: 2 }, cfg);
      expect(playBattle("sim-check", { level: 5, band: 2 }, cfg)).toEqual(a);
      expect(a.rounds).toBeGreaterThan(0);
      expect(a.hpLostPct).toBeGreaterThanOrEqual(0);
    }
  });

  it("the smart bot does at least as well as the naive one", () => {
    const win = (cfg: typeof SMART) =>
      simulate("x", cfg, { seeds: 20, cases: [{ level: 5, band: 2 }] })[0]?.winPct ?? 0;
    expect(win(SMART)).toBeGreaterThanOrEqual(win(NAIVE));
  });

  if (env?.SIM_REPORT) {
    it("prints the simulation report", () => {
      const seeds = Number(env.SIM_SEEDS ?? 50);
      console.log(
        `\n${formatRows([...simulate("naive", NAIVE, { seeds }), ...simulate("smart", SMART, { seeds })])}\n`,
      );
    }, 600_000);
  }
});
