import { useState } from 'preact/hooks';
import { PARTY_MAX, type Game } from '../sim/game';
import { TUNING } from '../sim/tuning';
import { LevelUp } from './MazeView';

/** The middle of the screen while the party is at camp. */
export function CampView({ g }: { g: Game }) {
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div class="camp">
      {g.s.stop?.kind === 'levelup' && <div class="stop"><LevelUp g={g} /></div>}

      <section>
        <h4>Party ({g.s.party.length}/{PARTY_MAX})</h4>
        <div class="muted small">Choose who goes. The order here is the order of the cards; rows are switched in the Party pane.</div>
        {g.s.unlocked.map((id) => {
          const on = g.s.party.includes(id);
          return (
            <div class="pack-row">
              <label><input type="checkbox" disabled={!on && g.s.party.length >= PARTY_MAX} checked={on} onChange={() => g.togglePartyMember(id)} /> {g.heroName(id)} <span class="muted">· {g.s.heroes[id].row} row</span></label>
              {on && (
                <span>
                  <button class="quiet" onClick={() => g.movePartyMember(id, -1)}>▲</button>
                  <button class="quiet" onClick={() => g.movePartyMember(id, 1)}>▼</button>
                </span>
              )}
            </div>
          );
        })}
        <button class="primary" disabled={!!g.canStartRun() || g.s.stop?.kind === 'levelup'} onClick={() => g.startRun()}>
          Descend into the maze
        </button>
      </section>

      <section>
        <h4>Record</h4>
        <div>Deepest reached: <b>depth {g.s.depthRecord + (g.s.runs ? 1 : 0)}</b> <span class="muted small">· {g.s.runs} run{g.s.runs === 1 ? '' : 's'}, {g.s.falls} fall{g.s.falls === 1 ? '' : 's'}</span></div>
      </section>

      <section>
        <h4>Shrines</h4>
        <div class="pack-row">
          <span><b>Umbra shrine</b> · {g.s.umbraShrine ? 'Level 1: the Obsidian has joined.' : `Level 1 costs ${TUNING.economy.umbraShrineCost} Relic Shards and unlocks the Obsidian.`}</span>
          {!g.s.umbraShrine && <button disabled={g.s.shards < TUNING.economy.umbraShrineCost} onClick={() => setMsg(g.raiseUmbraShrine())}>Raise</button>}
        </div>
        <div class="muted small">Primal, Machina and Devotion shrines, the Forge, the Quartermaster and the Waygate: <b>Not ready yet</b> (coming in 0.2).</div>
      </section>

      <section>
        <h4>Tester notes (0.1)</h4>
        <ul class="desc">
          <li>Balance isn't tuned yet (that's 0.7). After the first run the party outgrows the Mire and rarely falls.</li>
          <li>Rooms marked <b>Not ready yet</b> (Shrine, Event, Merchant, Recruit hint) do nothing for now.</li>
          <li>All names and text are placeholders.</li>
        </ul>
      </section>

      {msg && <div class="notice small">{msg}</div>}
    </div>
  );
}
