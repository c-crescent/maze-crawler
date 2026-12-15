import { useRef, useState } from 'preact/hooks';
import { Game, newGame, STOP_KEYS } from '../sim/game';
import { exportSave, importSave } from '../sim/save';
import type { Runtime } from './runtime';
import { Feedback } from './CampView';
import { notifyBlocked, notifyOn, setNotify } from './notify';
import { STOP_INFO } from './stops';

/** Settings, the save, and the tester note with feedback (R4 c); opened from the header in either mode. */
export function MenuPanel({ r, onDone }: { r: Runtime; onDone: () => void }) {
  return (
    <>
      <Settings r={r} />
      <SaveBox r={r} onDone={onDone} />
      <section><Feedback g={r.game} /></section>
    </>
  );
}

/** A labelled on/off switch. */
function Switch({ name, note, on, disabled, onChange }: { name: string; note: string; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <button class={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)}>
      <span class="sw-text"><span class="sw-name">{name}</span><span class="sw-note">{note}</span></span>
      <span class="sw-state">{on ? 'On' : 'Off'}</span>
    </button>
  );
}

function Settings({ r }: { r: Runtime }) {
  const g = r.game;
  const [msg, setMsg] = useState<string | null>(null);
  const blocked = notifyBlocked();
  return (
    <section>
      <h3>Decision stops</h3>
      <p class="muted small">What pauses the game and waits for you. A defeat always does. These settings are part of the save.</p>
      <div class="switches">
        {STOP_KEYS.map((k) => (
          <Switch key={k} name={STOP_INFO[k].name} on={g.s.stops[k]} note={g.s.stops[k] ? 'Stops and waits for you.' : `The party ${STOP_INFO[k].off}.`}
            onChange={(on) => { g.setStopOn(k, on); r.save(); r.emit(); }} />
        ))}
      </div>
      <h3>Notifications</h3>
      <div class="switches">
        <Switch name="Browser notifications" on={notifyOn()} disabled={!!blocked}
          note={blocked ?? 'One when the party starts waiting while this tab is hidden. Kept for this browser only.'}
          onChange={async (on) => { setMsg(await setNotify(on)); r.emit(); }} />
      </div>
      {msg && <div class="notice small">{msg}</div>}
    </section>
  );
}

const about = (g: Game) => `level ${g.s.level}, deepest depth ${g.s.depthRecord}`;

function SaveBox({ r, onDone }: { r: Runtime; onDone: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [text, setText] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  const g = r.game;
  const copy = async () => {
    const t = exportSave(g.s);
    setText(t);
    try { await navigator.clipboard.writeText(t); setMsg('Save copied. Paste it somewhere safe.'); }
    catch { setMsg("Couldn't copy here. Select the text below and copy it yourself."); setTimeout(() => box.current?.select()); }
  };
  const load = () => {
    let next: Game;
    try { next = new Game(importSave(text)); } catch (e) { setMsg(`Import failed: ${(e as Error).message}. Your game is unchanged.`); return; }
    if (!confirm(`Replace your game (${about(g)}) with the imported one (${about(next)})? This can't be undone.`)) return;
    r.replace(next);
    setMsg('Save imported.');
    onDone();
  };
  return (
    <section>
      <h3>Save</h3>
      <div class="muted small">The game autosaves in this browser. Export to keep a copy or move it to another device.</div>
      <div class="choices">
        <button onClick={copy}>Copy save</button>
        <button onClick={() => { setText(exportSave(g.s)); setMsg('Save shown below.'); }}>Show save</button>
        <button disabled={!text.trim()} onClick={load}>Import from the box</button>
        <button class="quiet" onClick={() => {
          if (confirm('Start a new game? This erases the current save in this browser.')) { r.replace(new Game(newGame())); setText(''); setMsg('New game started.'); onDone(); }
        }}>New game</button>
      </div>
      <textarea ref={box} rows={4} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} placeholder="Paste a save here to import it." aria-label="Save text" />
      {msg && <div class="notice small">{msg}</div>}
    </section>
  );
}
