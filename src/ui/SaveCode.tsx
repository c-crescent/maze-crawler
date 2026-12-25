import { useState } from 'preact/hooks';
import type { GameState } from '../rules/game';
import { exportCode, readCode, saveSummary } from '../rules/save';
import { n, SureButton } from './common';
import { dropBackup, readBackup } from './storage';

function Summary({ title, g }: { title: string; g: GameState }) {
  const s = saveSummary(g);
  return (
    <section class="card"><h3>{title}</h3>
      <ul>{s.characters.map((c) => <li key={c.name}><b>{c.name}</b>, level {c.level}, {c.deepest ? `floor ${c.deepest} beaten` : 'no floor beaten'}</li>)}</ul>
      <p class="small">{n(s.gold)} Gold, {s.stash} thing{s.stash === 1 ? '' : 's'} in the stash</p></section>
  );
}

/** Paste or open a code, see both saves side by side, then replace (SV4 a). `g` is null on the title screen. */
export function ImportSave({ g, onImport }: { g: GameState | null; onImport: (s: GameState) => void }) {
  const [text, setText] = useState('');
  const [found, setFound] = useState<GameState | null>(null);
  const [problem, setProblem] = useState('');
  const read = async (code: string) => {
    setText(code);
    setFound(null);
    if (!code.trim()) { setProblem(''); return; }
    const r = await readCode(code);
    if ('g' in r) { setFound(r.g); setProblem(''); } else setProblem(r.problem);
  };
  return (
    <div class="import">
      <label>Paste a save code<textarea rows={3} value={text} spellcheck={false} onInput={(e) => void read(e.currentTarget.value)} /></label>
      <label>Or open a downloaded one<input type="file" accept=".txt,text/plain" onChange={async (e) => { const f = e.currentTarget.files?.[0]; if (f) void read(await f.text()); }} /></label>
      {problem && <p class="problems" role="status">{problem}</p>}
      {found && <>
        <div class="both">{g && <Summary title="In this browser now" g={g} />}<Summary title="In the code" g={found} /></div>
        {g ? <><p class="small">The code replaces everything in this browser. You can bring the replaced save back once.</p><SureButton class="primary" sure="Replace this save?" onClick={() => onImport(found)}>Import</SureButton></> : <button class="primary" onClick={() => onImport(found)}>Import</button>}
      </>}
    </div>
  );
}

/** Copy, download, import, and the way back from an import. */
export function SaveTools({ g, onImport, onRestore }: { g: GameState; onImport: (s: GameState) => void; onRestore: (s: GameState) => void }) {
  const [said, setSaid] = useState('');
  const [code, setCode] = useState('');
  const [importing, setImporting] = useState(false);
  const backup = readBackup();
  const copy = async () => {
    const x = await exportCode(g);
    try { await navigator.clipboard.writeText(x); setSaid('Copied. Paste it somewhere safe.'); setCode(''); } catch { setCode(x); setSaid('The browser didn’t let the game copy it. Copy it from here.'); }
  };
  const download = async () => {
    const url = URL.createObjectURL(new Blob([await exportCode(g)], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maze-crawler-save.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaid('Downloaded.');
  };
  return (
    <section class="card save-tools"><h2>Your save</h2>
      <p class="small">The game saves by itself, in this browser only. A code holds everything: every character, the stash and the currencies. Your settings and keys aren’t in it.</p>
      <div class="buttons"><button onClick={() => void copy()}>Copy save</button><button onClick={() => void download()}>Download save</button><button aria-expanded={importing} onClick={() => setImporting(!importing)}>Import</button></div>
      {said && <p role="status">{said}</p>}
      {code && <textarea readOnly rows={4} aria-label="Save code" onFocus={(e) => e.currentTarget.select()}>{code}</textarea>}
      {importing && <ImportSave g={g} onImport={onImport} />}
      {backup && <div class="restore"><Summary title="The save from before" g={backup} /><SureButton sure="Replace this save with it?" onClick={() => { dropBackup(); onRestore(backup); }}>Restore the save from before</SureButton></div>}
    </section>
  );
}
