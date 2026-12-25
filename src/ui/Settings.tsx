import { useLayoutEffect, useState } from 'preact/hooks';
import { BUILDS, type BuildId } from '../data/builds';
import { MAX_FLOOR } from '../data/economy';
import { nameProblem } from '../rules/characters';
import { DEFAULT_NAME } from '../rules/game';
import { NameField, WeaponChoice } from './Characters';
import { endingFor } from './Ending';
import { ImportSave, SaveTools } from './SaveCode';
import { REGION_IDS, REGIONS } from '../data/enemies';
import { NO_TUNING, type GameState } from '../rules/game';
import type { WeaponType } from '../data/numbers';
import { Arch, Fit, Head, SureButton, Willow } from './common';
import { Kbd, useHot } from './hotkeys';
import { bind, DEFAULT_KEYS, KEY_GROUPS, KEY_NAMES, keyLabel, type KeyId, type Keys } from './keys';
import { TEST_TOOLS } from './testTools';

export function SettingsScreen({ g, commit, keys, setKeys, onBack, onNew, onJump, onTest, onImport, onRestore }: { g: GameState; commit: () => void; keys: Keys; setKeys: (k: Keys) => void; onBack: () => void; onNew: () => void; onJump: (floor: number, build: BuildId) => void; onTest: () => void; onImport: (s: GameState) => void; onRestore: (s: GameState) => void }) {
  const [wait, setWait] = useState<KeyId | null>(null);
  const [floor, setFloor] = useState(10);
  useLayoutEffect(() => {
    if (!wait) return;
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation(); // so the key doesn't also press its button
      if (e.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      e.preventDefault();
      if (e.key !== 'Escape') setKeys(bind(keys, wait, e.key));
      setWait(null);
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [wait, keys]);
  const tune = (over: Partial<GameState['tuning']>) => { g.tuning = { ...g.tuning, ...over }; commit(); };
  return (
    <main class="page narrow">
      <Head title="Settings" opener="settings" onBack={onBack} />
      <SaveTools g={g} onImport={onImport} onRestore={onRestore} />
      <details>
        <summary>Keyboard</summary>
        {KEY_GROUPS.map(([title, ids]) => <section key={title} class="key-group"><h3>{title}</h3>{ids.map((id) => (
          <div key={id} class="node"><span class="grow">{KEY_NAMES[id]}</span><button aria-label={`Change the key for ${KEY_NAMES[id]}`} onClick={() => setWait(id)}><Fit now={wait === id ? 1 : 0} all={[keyLabel(keys[id]), 'Press a key…']} /></button></div>
        ))}</section>)}
        <button onClick={() => setKeys(DEFAULT_KEYS)}>Reset the keys</button>
      </details>
      {TEST_TOOLS && (
        <details open>
          <summary>Test tools</summary>
          <div class="choice" role="group" aria-label="Enemy numbers"><span class="legend">Enemy numbers, from the next fight on</span>
            <div>{([[false, 'Today’s'], [true, 'Build test (BT1–BT3)']] as const).map(([v, t]) => <button key={t} aria-pressed={g.tuning.buildTest === v} onClick={() => tune({ buildTest: v })}>{t}</button>)}</div></div>
          <label class="slider">Enemy life <output>{Math.round(g.tuning.life * 100)}%</output><input type="range" min={25} max={400} step={5} value={g.tuning.life * 100} onInput={(e) => tune({ life: +e.currentTarget.value / 100 })} /></label>
          <label class="slider">Enemy damage <output>{Math.round(g.tuning.damage * 100)}%</output><input type="range" min={25} max={400} step={5} value={g.tuning.damage * 100} onInput={(e) => tune({ damage: +e.currentTarget.value / 100 })} /></label>
          <button onClick={() => { g.tuning = NO_TUNING; commit(); }}>Reset to today’s numbers</button>
          <label class="slider">Jump to floor <output>{floor}</output><input type="range" min={2} max={MAX_FLOOR} value={floor} onInput={(e) => setFloor(+e.currentTarget.value)} /></label>
          <p class="small">Replaces the whole save with one character ready for that floor.</p>
          {(Object.keys(BUILDS) as BuildId[]).map((b) => <SureButton key={b} sure="Replace your whole save?" onClick={() => onJump(floor, b)}>{BUILDS[b].name} build</SureButton>)}
          <p><button onClick={onTest}>Test a single fight</button></p>
        </details>
      )}
      <details>
        <summary>Start over</summary>
        <p class="small">Deletes every character, the stash, the Gold and the currencies. There’s no way back. To begin again beside them, use Characters at the entrance.</p>
        <SureButton sure="Delete everything and start over?" onClick={onNew}>Start over</SureButton>
      </details>
    </main>
  );
}

export function MemoriesScreen({ g, onBack }: { g: GameState; onBack: () => void }) {
  const known = new Set(g.memories);
  return (
    <main class="page narrow">
      <Head title="Memories" opener="memories" onBack={onBack} />
      {!known.size && <p>Nothing yet. Every floor’s boss is keeping one.</p>}
      {REGION_IDS.filter((r) => REGIONS[r].memories.some((m) => known.has(m))).map((r) => (
        <section key={r}><h2>{REGIONS[r].name}</h2><ol class="memories">{REGIONS[r].memories.map((m, i) => <li key={i}>{known.has(m) ? <i>{m}</i> : '…'}</li>)}</ol></section>
      ))}
      {g.finished && <section class="ending-text"><h2>The heart</h2>{endingFor(g).map((x, i) => <p key={i}>{x}</p>)}</section>}
    </main>
  );
}

export function TitleScreen({ broken, old, onStart, onImport }: { broken: boolean; old: boolean; onStart: (w: WeaponType, name: string) => void; onImport: (s: GameState) => void }) {
  const [name, setName] = useState('');
  const why = name.trim() ? nameProblem(null, name) : null;
  const [weapon, setWeapon] = useState<WeaponType>('axe');
  const hot = useHot();
  return (
    <main class="page narrow title">
      <Willow />
      <Arch />
      <h1>Maze Crawler</h1>
      <p>You don’t know your name. You’re holding something heavy. There is a door, and it goes down.</p>
      {old && <p class="card rebuilt">The maze was rebuilt again. It says this is the last time. It said that last time. Everyone starts over: your old character can’t come along.</p>}
      {broken && <p class="problems">Your save couldn’t be read by this version. It’s kept in the browser, but this starts a new game.</p>}
      <NameField label="What should people call you?" value={name} hint={DEFAULT_NAME} onInput={setName} />
      {why && <p class="problems" role="status">{why}.</p>}
      <WeaponChoice value={weapon} onPick={setWeapon} />
      <button class="primary start" disabled={!!why} {...hot('go')} onClick={() => onStart(weapon, name.trim() || DEFAULT_NAME)}>Begin<Kbd id="go" /></button>
      <details><summary>I have a save code</summary><ImportSave g={null} onImport={onImport} /></details>
    </main>
  );
}
