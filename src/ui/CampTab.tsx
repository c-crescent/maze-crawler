import { useState } from 'preact/hooks';
import { Game, newGame, PARTY_MAX } from '../sim/game';
import { TUNING } from '../sim/tuning';
import { exportSave, importSave } from '../sim/save';
import type { Runtime } from './runtime';
import type { Tab } from './App';
import { LevelUp } from './MazeTab';

export function CampTab({ r, go }: { r: Runtime; go: (t: Tab) => void }) {
  const g = r.game;
  const [msg, setMsg] = useState<string | null>(null);
  const [text, setText] = useState('');
  const inRun = !!g.s.run;

  return (
    <div class="camp">
      {inRun && <div class="notice small">The party is in the maze. Camp changes wait until it returns.</div>}
      {!inRun && g.s.stop?.kind === 'levelup' && <div class="stop"><LevelUp g={g} /></div>}

      <section>
        <h4>Party ({g.s.party.length}/{PARTY_MAX})</h4>
        <div class="muted small">Choose who goes. The order here is the order of the cards; rows are set in the Party tab.</div>
        {g.s.unlocked.map((id) => {
          const on = g.s.party.includes(id);
          return (
            <div class="pack-row">
              <label><input type="checkbox" disabled={inRun || (!on && g.s.party.length >= PARTY_MAX)} checked={on} onChange={() => g.togglePartyMember(id)} /> {g.heroName(id)} <span class="muted">· {g.s.heroes[id].row} row</span></label>
              {on && !inRun && (
                <span>
                  <button class="quiet" onClick={() => g.movePartyMember(id, -1)}>▲</button>
                  <button class="quiet" onClick={() => g.movePartyMember(id, 1)}>▼</button>
                </span>
              )}
            </div>
          );
        })}
        {!inRun && (
          <button class="primary" disabled={!!g.canStartRun() || g.s.stop?.kind === 'levelup'} onClick={() => { g.startRun(); go('maze'); }}>
            Descend into the maze
          </button>
        )}
      </section>

      <section>
        <h4>Shrines</h4>
        <div class="pack-row">
          <span><b>Umbra shrine</b> · {g.s.umbraShrine ? 'Level 1: the Obsidian has joined.' : `Level 1 costs ${TUNING.economy.umbraShrineCost} Relic Shards and unlocks the Obsidian.`}</span>
          {!g.s.umbraShrine && <button disabled={inRun || g.s.shards < TUNING.economy.umbraShrineCost} onClick={() => setMsg(g.raiseUmbraShrine())}>Raise</button>}
        </div>
        <div class="muted small">Primal, Machina and Devotion shrines, the Forge, the Quartermaster and the Waygate: <b>Not ready yet</b> (coming in 0.2).</div>
      </section>

      <section>
        <h4>Tester notes (0.1)</h4>
        <ul class="desc">
          <li>Balance isn't tuned yet (that's 0.7). The first fall comes after about 3–5 minutes instead of 15, and after the first run the party outgrows the Mire and rarely falls.</li>
          <li>Rooms marked <b>Not ready yet</b> (Shrine, Event, Merchant, Recruit hint) do nothing for now.</li>
          <li>All names and text are placeholders.</li>
        </ul>
      </section>

      <section>
        <h4>Save</h4>
        <div class="muted small">The game autosaves in this browser. Export to keep a copy or move it to another device.</div>
        <div class="choices">
          <button onClick={() => { setText(exportSave(g.s)); setMsg('Save exported below. Copy the text.'); }}>Export</button>
          <button onClick={() => {
            try { r.replace(new Game(importSave(text))); setMsg('Save imported.'); } catch (e) { setMsg(`Import failed: ${(e as Error).message}`); }
          }}>Import from the box</button>
          <button class="quiet" onClick={() => {
            if (confirm('Start a new game? This erases the current save in this browser.')) { r.replace(new Game(newGame())); setText(''); setMsg('New game started.'); go('camp'); }
          }}>New game</button>
        </div>
        <textarea rows={4} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} placeholder="Paste a save here to import it." />
      </section>
      {msg && <div class="notice small">{msg}</div>}
    </div>
  );
}
