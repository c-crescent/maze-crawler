/**
 * The win and lose screens (designer, 2026-12-10): the run's summary, then
 * back to the title, where New run is the only choice left.
 */

import type { Game, View } from "../app/game";
import { runSummary } from "../core/run/summary";
import { cap } from "./Results";

const names = (ids: string[]) => (ids.length ? ids.map(cap).join(", ") : "no one");

export function RunEnd({ ctl, view }: { ctl: Game; view: View }) {
  const s = runSummary(view.run);
  const won = s.status === "won";
  return (
    <div class="overlay">
      <div class="card run-end">
        <h2>{won ? "You found the exit" : "Defeat"}</h2>
        <p>{won ? "The run is won." : "The party has fallen. The run is over."}</p>
        <dl class="summary">
          <dt>Moves</dt>
          <dd>{s.moves}</dd>
          <dt>Rooms explored</dt>
          <dd>
            {s.roomsVisited} of {s.roomsTotal}
          </dd>
          <dt>Battles won</dt>
          <dd>
            {s.battlesWon} of {s.battlesTotal}
          </dd>
          <dt>Level</dt>
          <dd>{s.level}</dd>
          <dt>Survived</dt>
          <dd>{names(s.survived)}</dd>
          <dt>Fell</dt>
          <dd>{names(s.fell)}</dd>
          <dt>Seed</dt>
          <dd class="seed">{s.seed}</dd>
        </dl>
        <button type="button" class="primary" onClick={() => ctl.toTitle()}>
          Back to title
        </button>
      </div>
    </div>
  );
}
