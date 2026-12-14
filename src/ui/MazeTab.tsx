import type { Game } from '../sim/game';
import { NODE_LABEL, NOT_READY, type NodeType } from '../sim/maze';
import { MIRE } from '../content/mire';
import { UnitCard } from './Cards';
import type { Tab } from './App';

function NodeName({ n }: { n: NodeType }) {
  return <span class={`node n-${n}`}>{NODE_LABEL[n]}{NOT_READY[n] ? <em class="unready"> (Not ready yet)</em> : null}</span>;
}

export function MazeTab({ g, go }: { g: Game; go: (t: Tab) => void }) {
  const run = g.s.run;
  if (!run) {
    return (
      <div>
        <p>The party rests at camp.</p>
        {g.s.stop?.kind === 'levelup' && <LevelUp g={g} />}
        <button class="primary" onClick={() => go('camp')}>Go to Camp</button>
      </div>
    );
  }
  const b = g.battle;
  const ahead = b ? g.visibleAhead().slice(1) : g.visibleAhead(); // while fighting, the first entry is the current room
  return (
    <div>
      <div class="region">
        <b>Depth {run.depth + 1}</b> · the {MIRE.name} · <span class="muted">Region rule: {MIRE.rule}</span>
      </div>
      <div class="ahead">
        Ahead:{' '}
        {ahead.length === 0 && <span class="muted">the region's end</span>}
        {ahead.map((a, i) => (
          <span key={i}>
            {i > 0 && ' → '}
            {a.node && <NodeName n={a.node} />}
            {!a.node && !a.fork && <span class="muted">?</span>}
            {a.fork && <span>fork ({a.fork.map((n, j) => <span key={j}>{j > 0 && ' / '}<NodeName n={n} /></span>)})</span>}
          </span>
        ))}
      </div>

      {g.s.stop && <StopPrompt g={g} go={go} />}

      {!g.s.stop && run.phase === 'travel' && (
        <div class="activity">The party walks on… <span class="muted">({Math.max(0, run.travelT).toFixed(0)} s)</span></div>
      )}

      {b && (
        <div class="fight">
          <div class="activity">Fighting · {b.time.toFixed(0)} s</div>
          <div class="cards enemies">
            {b.units.filter((u) => u.side === 1 && u.alive).map((u) => <UnitCard b={b} u={u} key={u.uid} />)}
          </div>
        </div>
      )}

      {!b && !g.s.stop && (
        <button class="quiet" onClick={() => g.returnToCamp()}>Return to camp (the maze shifts)</button>
      )}
    </div>
  );
}

function StopPrompt({ g, go }: { g: Game; go: (t: Tab) => void }) {
  const st = g.s.stop!;
  return (
    <div class="stop">
      {st.kind === 'fork' && (
        <>
          <div class="stop-title">A fork. Which way?</div>
          <div class="choices">
            {st.options.map((n, i) => (
              <button class="primary" onClick={() => g.chooseFork(i)}>{i === 0 ? 'Left' : 'Right'}: <NodeName n={n} /></button>
            ))}
          </div>
          <div class="muted">You see only the first room of each path.</div>
        </>
      )}
      {st.kind === 'boss' && (
        <>
          <div class="stop-title">{st.node === 'warden' ? `A Warden blocks the way: ${MIRE.warden}.` : `The region's boss waits: ${MIRE.boss}.`}</div>
          {g.s.run?.firstRun && st.node === 'warden' && <div class="muted">It looks far too strong.</div>}
          <div class="choices">
            <button class="primary" onClick={() => g.confirmBoss()}>Fight</button>
            <button onClick={() => go('party')}>Prepare first (Party tab)</button>
            <button class="quiet" onClick={() => g.returnToCamp()}>Return to camp</button>
          </div>
        </>
      )}
      {st.kind === 'levelup' && <LevelUp g={g} />}
      {st.kind === 'fullpack' && (
        <>
          <div class="stop-title">The pack is full.</div>
          <div class="choices">
            <button class="primary" onClick={() => g.returnToCamp()}>Return to camp (the maze shifts)</button>
            <button onClick={() => g.keepGoing()}>Keep going (new finds are salvaged)</button>
            <button onClick={() => go('party')}>Sort the pack (Party tab)</button>
          </div>
          <div class="muted">Salvage gives Scrap from 0.2; in 0.1 salvaged items are just lost.</div>
        </>
      )}
      {st.kind === 'fallen' && (
        <>
          <div class="stop-title">The party has fallen.</div>
          <div class="muted">Levels, gear and the pack are kept. The maze shifts.</div>
          <div class="choices"><button class="primary" onClick={() => { g.acknowledgeFall(); go('camp'); }}>Back to camp</button></div>
        </>
      )}
    </div>
  );
}

const ATTRS = ['str', 'agi', 'int', 'vit'] as const;

export function LevelUp({ g }: { g: Game }) {
  const entries = Object.entries(g.s.pendingPoints).filter(([, n]) => n > 0);
  return (
    <div class="levelup">
      <div class="stop-title">Level up! The roster is level {g.s.level}.</div>
      <div class="muted">Each level gives +1 to the main attribute and +1 Vit automatically, plus 2 free points.</div>
      {entries.map(([id, n]) => {
        const h = g.s.heroes[id];
        return (
          <div class="lv-row">
            <b>{g.heroName(id)}</b>: {n} point{n > 1 ? 's' : ''} left
            <div class="attr-btns">
              {ATTRS.map((a) => (
                <button onClick={() => g.spendPoint(id, a)}>+{a.toUpperCase()} <small>({h.attrs[a]})</small></button>
              ))}
            </div>
          </div>
        );
      })}
      <div class="choices">
        <button class="primary" onClick={() => g.finishLevelUp()}>{entries.length ? 'Spend the rest by preset and go on' : 'Go on'}</button>
      </div>
    </div>
  );
}
