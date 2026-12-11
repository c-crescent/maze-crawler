/**
 * The title screen (TECH.md: New run, Continue). The app always opens here.
 * Continue shows only for a saved run that hasn't ended; New run asks first
 * when it would replace one (designer, 2026-12-10).
 */

import { useState } from "preact/hooks";
import type { Game, View } from "../app/game";
import { SettingsButton } from "./SettingsPanel";

export function Title({ ctl, view }: { ctl: Game; view: View }) {
  const [confirming, setConfirming] = useState(false);
  const { run } = view;
  const canContinue = ctl.canContinue;

  return (
    <div class="title-screen">
      <h1>Maze Crawler</h1>
      <SettingsButton ctl={ctl} />
      {confirming ? (
        <div class="card">
          <p>Start a new run? Your current run will be lost.</p>
          <div class="confirm-row">
            <button type="button" class="primary" onClick={() => ctl.chooseOrder()}>
              Start a new run
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div class="title-buttons">
          {canContinue ? (
            <button type="button" class="primary" onClick={() => ctl.continueRun()}>
              Continue
              <small>
                Level {run.party.level} · {run.moves} moves
              </small>
            </button>
          ) : null}
          <button
            type="button"
            class={canContinue ? "" : "primary"}
            onClick={() => (canContinue ? setConfirming(true) : ctl.chooseOrder())}
          >
            New run
          </button>
        </div>
      )}
    </div>
  );
}
