import { useState } from 'preact/hooks';
import { Game, newGame } from '../sim/game';
import { exportSave, importSave } from '../sim/save';
import type { Runtime } from './runtime';
import { Feedback } from './CampView';

/** Export, import and new game, plus the tester note and feedback (R4 c); opened from the header in either mode. */
export function SavePanel({ r, onDone }: { r: Runtime; onDone: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [text, setText] = useState('');
  const g = r.game;
  return (
    <section>
      <div class="muted small">The game autosaves in this browser. Export to keep a copy or move it to another device.</div>
      <div class="choices">
        <button onClick={() => { setText(exportSave(g.s)); setMsg('Save exported below. Copy the text.'); }}>Export</button>
        <button onClick={() => {
          try { r.replace(new Game(importSave(text))); setMsg('Save imported.'); onDone(); } catch (e) { setMsg(`Import failed: ${(e as Error).message}`); }
        }}>Import from the box</button>
        <button class="quiet" onClick={() => {
          if (confirm('Start a new game? This erases the current save in this browser.')) { r.replace(new Game(newGame())); setText(''); setMsg('New game started.'); onDone(); }
        }}>New game</button>
      </div>
      <textarea rows={5} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} placeholder="Paste a save here to import it." />
      {msg && <div class="notice small">{msg}</div>}
      <Feedback g={g} />
    </section>
  );
}
