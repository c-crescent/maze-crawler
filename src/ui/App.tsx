import { useEffect, useMemo, useState } from 'preact/hooks';
import { Runtime } from './runtime';
import { MazeTab } from './MazeTab';
import { PartyTab } from './PartyTab';
import { CampTab } from './CampTab';
import { UnitCard, HeroCard } from './Cards';
import { xpToNext } from '../sim/formulas';
import type { Game } from '../sim/game';

export type Tab = 'maze' | 'party' | 'camp' | 'codex';

let rt: Runtime | null = null;
function runtime(): Runtime {
  if (!rt) { rt = new Runtime(); rt.start(); }
  return rt;
}

export function App() {
  const r = useMemo(runtime, []);
  const [, setTick] = useState(0);
  const [tab, setTab] = useState<Tab>(r.game.s.run ? 'maze' : 'camp');
  useEffect(() => r.subscribe(() => setTick((n) => n + 1)), [r]);
  const g = r.game;
  r.paused = tab === 'party' && !!g.s.run;

  const go = (t: Tab) => { setTab(t); r.paused = t === 'party' && !!g.s.run; r.emit(); };

  return (
    <div class="app">
      <header class="top">
        <div class="brand">Maze Crawler <span class="ver">0.1 test build</span></div>
        <div class="res">
          <span>Level {g.s.level} <small>({Math.floor(g.s.xp)}/{Math.round(xpToNext(g.s.level))} XP)</small></span>
          <span>{g.s.gold} Gold</span>
          <span title="For the Forge (coming in 0.2)">{g.s.scrap} Scrap</span>
          <span>{g.s.shards} Shards</span>
          <span>Record: depth {g.s.depthRecord + (g.s.runs ? 1 : 0)}</span>
          <Speed g={g} />
        </div>
      </header>
      {r.loadError && <div class="notice warn">{r.loadError} <button onClick={() => { r.loadError = null; r.emit(); }}>OK</button></div>}
      {r.away && <AwayPanel r={r} />}
      <div class="main">
        <aside class="party-panel">
          <h3>Party</h3>
          <PartyPanel g={g} />
        </aside>
        <section class="center">
          <nav class="tabs">
            {(['maze', 'party', 'camp', 'codex'] as Tab[]).map((t) => (
              <button class={tab === t ? 'on' : ''} onClick={() => go(t)}>
                {label(t)}{t === 'maze' && g.s.stop ? ' (!)' : ''}
              </button>
            ))}
          </nav>
          <div class="tab-body">
            {tab === 'maze' && <MazeTab g={g} go={go} />}
            {tab === 'party' && <PartyTab g={g} />}
            {tab === 'camp' && <CampTab r={r} go={go} />}
            {tab === 'codex' && <div class="stub">Codex: <b>Not ready yet</b> (coming in 0.6).</div>}
          </div>
        </section>
        <aside class="log-panel">
          <h3>Log</h3>
          <Log g={g} />
        </aside>
      </div>
    </div>
  );
}

function label(t: Tab): string {
  return { maze: 'Maze', party: 'Party', camp: 'Camp', codex: 'Codex' }[t];
}

function Speed({ g }: { g: Game }) {
  if (g.s.falls === 0) return <span class="muted" title="2× unlocks after the first fall">1×</span>;
  return (
    <span class="speed">
      <button class={g.s.speed === 1 ? 'on' : ''} onClick={() => g.setSpeed(1)}>1×</button>
      <button class={g.s.speed === 2 ? 'on' : ''} onClick={() => g.setSpeed(2)}>2×</button>
    </span>
  );
}

function PartyPanel({ g }: { g: Game }) {
  const b = g.battle;
  if (b) {
    const allies = b.units.filter((u) => u.side === 0 && (u.alive || u.kind === 'hero'));
    return <div class="cards">{allies.map((u) => <UnitCard b={b} u={u} key={u.uid} />)}</div>;
  }
  return <div class="cards">{g.s.party.map((id) => <HeroCard g={g} id={id} key={id} />)}</div>;
}

function Log({ g }: { g: Game }) {
  const lines = g.s.log.slice(-80).reverse();
  return (
    <div class="log">
      {lines.map((l, i) => <div key={g.s.log.length - i} class={`ll ${l.kind ?? ''}`}>{l.text}</div>)}
    </div>
  );
}

function AwayPanel({ r }: { r: Runtime }) {
  const a = r.away!;
  const g = r.game;
  const mins = Math.round(a.seconds / 60);
  return (
    <div class="notice">
      <b>While you were away</b> ({mins < 1 ? 'under a minute' : `${mins} min`} played):{' '}
      {a.fights} fights won, {a.xp} XP{a.levels ? `, ${a.levels} level${a.levels > 1 ? 's' : ''}` : ''}, {a.items} items, {a.gold} Gold.
      {g.s.stop && <> The party is waiting at a stop.</>}{' '}
      <button onClick={() => { r.away = null; r.emit(); }}>OK</button>
    </div>
  );
}
