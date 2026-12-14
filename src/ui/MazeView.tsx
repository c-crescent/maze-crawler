import { TUNING as T } from '../sim/tuning';
import type { Game } from '../sim/game';
import { NODE_LABEL, NOT_READY, type NodeType } from '../sim/maze';
import { themeOf } from '../content/regions';
import type { ComponentChildren } from 'preact';
import type { Battle, Unit } from '../sim/battle';
import { HeroCard, ItemLines, ItemName, UnitCard } from './Cards';
import { CampIcon, GodIcon, GoldIcon, ItemIcon, StatusIcon } from './Icons';
import { buyPrice } from '../sim/items';
import { GODS, type GodId } from '../content/characters';
import { useState } from 'preact/hooks';
import type { Ui } from './App';

function NodeName({ n, god }: { n: NodeType; god?: GodId }) {
  // A recruit hint shows its god (camp.md → Recruitment).
  if (n === 'recruit' && god) {
    return <span class={`node n-${n} god-${god}`}><StatusIcon k={`node-${n}`} />{NODE_LABEL[n]}<span class="node-god" title={`${GODS[god].theme} (${GODS[god].name})`}><GodIcon god={god} />{GODS[god].theme}</span></span>;
  }
  return <span class={`node n-${n}`}><StatusIcon k={`node-${n}`} />{NODE_LABEL[n]}{NOT_READY[n] ? <em class="unready"> (Not ready yet)</em> : null}</span>;
}

export function MazeView({ g, ui }: { g: Game; ui: Ui }) {
  const run = g.s.run!;
  const b = g.battle;
  const ahead = b ? g.visibleAhead().slice(1) : g.visibleAhead(); // while fighting, the first entry is the current room
  const theme = themeOf(run.region.theme);
  return (
    <div class="maze">
      <header class="region">
        <div class="kick">Depth {run.depth + 1}</div>
        <h2>The {theme.name}</h2>
        <div class="line">{theme.line}</div>
        <div class="rule"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l6 9-6 9-6-9z" fill="currentColor" /></svg></div>
        <div class="sub" title="Region rule">{theme.rule()}</div>
      </header>
      <div class="ahead">
        <span class="tl">Ahead</span>
        {ahead.length === 0 && <span class="muted">the region's end</span>}
        {ahead.map((a, i) => (
          <span key={i} class="step">
            {i > 0 && <span class="arr">→</span>}
            {a.node && <NodeName n={a.node} god={run.region.recruitGod} />}
            {!a.node && !a.fork && <span class="node n-unknown"><StatusIcon k="node-unknown" />Unknown</span>}
            {a.fork && <span class="node n-fork"><StatusIcon k="node-fork" />A fork ({a.fork.length} paths)</span>}
          </span>
        ))}
      </div>

      {g.s.stop && <StopPrompt g={g} ui={ui} />}

      {/* While a choice is showing, the party steps aside so the choice has the room. */}
      {!g.s.stop && <Formation g={g} b={b} />}

      {!b && !g.s.stop && (
        <div class="return-camp">
          <button onClick={() => g.returnToCamp()}><CampIcon k="camp" />Return to camp</button>
          <div class="rc-note">The maze shifts behind you: this path is lost.</div>
        </div>
      )}
    </div>
  );
}

function StopPrompt({ g, ui }: { g: Game; ui: Ui }) {
  const st = g.s.stop!;
  const theme = themeOf(g.s.run?.region.theme);
  const card = (kick: string, title: ComponentChildren, flavor: ComponentChildren, buttons: ComponentChildren, tone = '') => (
    <div class={`stop ${tone}`}>
      <div class="kick">{kick}</div>
      <h4>{title}</h4>
      {flavor && <p>{flavor}</p>}
      <div class="choices">{buttons}</div>
    </div>
  );
  if (st.kind === 'fork') {
    return card('Crossroads', 'Which way?', "The paths are dark; you can't tell what lies down either one.",
      st.options.map((n, i) => (
        <button class="primary" key={n + i} onClick={() => g.chooseFork(i)}>
          {i === 0 ? <><StatusIcon k="turn-left" />Left path</> : <>Right path<StatusIcon k="turn-right" /></>}
        </button>
      )));
  }
  if (st.kind === 'boss') {
    const warden = st.node === 'warden';
    return card(warden ? 'Warden' : 'Boss', warden ? theme.warden : theme.boss,
      <>{warden ? 'A Warden blocks the way down.' : "The region's boss waits."}{g.s.run?.firstRun && warden ? ' It looks far too strong.' : ''}</>,
      <>
        <button class="primary" onClick={() => g.confirmBoss()}>Fight</button>
        <button onClick={() => ui.sheet(g.s.party[0])}>Prepare first</button>
        <button class="quiet" onClick={() => g.returnToCamp()}>Return to camp</button>
      </>, 'danger');
  }
  if (st.kind === 'levelup') return <div class="stop"><LevelUp g={g} /></div>;
  if (st.kind === 'fullpack') {
    return card('Pack full', 'The pack is full.', 'Keep going and new finds are salvaged into Scrap, for the Forge.',
      <>
        <button class="primary" onClick={() => g.returnToCamp()}>Return to camp</button>
        <button onClick={() => g.keepGoing()}>Keep going</button>
        <button onClick={() => ui.pack()}>Sort the pack</button>
      </>);
  }
  if (st.kind === 'merchant') return <Merchant g={g} ui={ui} />;
  if (st.kind === 'loot') {
    const items = st.items.map((id) => g.s.pack.find((i) => i.id === id)).filter((i) => !!i);
    return (
      <div class="stop loot">
        <div class="kick">Notable find</div>
        <h4>{items.length > 1 ? `${items.length} uniques` : 'A unique'}</h4>
        <p>Something old and singular lies among the spoils.</p>
        <div class="wares">
          {items.map((it) => (
            <div class="ware">
              <div class={`ware-icon rar-${it.rarity}`}><ItemIcon base={it.base} /></div>
              <div class="ware-info"><ItemName it={it} /><ItemLines it={it} /></div>
            </div>
          ))}
        </div>
        <div class="choices">
          <button class="primary" onClick={() => g.takeLoot()}>Take {items.length > 1 ? 'them' : 'it'}</button>
          <button onClick={() => ui.pack()}>Open the pack</button>
        </div>
      </div>
    );
  }
  if (st.kind === 'fallen') {
    return card('Defeat', 'The party has fallen.', 'Levels, gear and the pack are kept. The maze shifts.',
      <button class="primary" onClick={() => g.acknowledgeFall()}>Back to camp</button>, 'danger');
  }
  return null;
}

/** A merchant's wares: buy with Gold; sell from the Pack pane while the merchant is here. */
function Merchant({ g, ui }: { g: Game; ui: Ui }) {
  const [msg, setMsg] = useState<string | null>(null);
  const wares = g.s.run?.merchant ?? [];
  return (
    <div class="stop merchant">
      <div class="kick">Merchant</div>
      <h4>A wandering trader</h4>
      <p>Goods of this depth, for Gold. Sell from the Pack while you're here.</p>
      <div class="wares">
        {wares.length === 0 && <div class="muted small">Sold out.</div>}
        {wares.map((it) => {
          const price = buyPrice(it);
          return (
            <div class="ware">
              <div class={`ware-icon rar-${it.rarity}`}><ItemIcon base={it.base} /></div>
              <div class="ware-info"><ItemName it={it} /><ItemLines it={it} /></div>
              <button class="buy" disabled={g.s.gold < price} title={g.s.gold < price ? `Needs ${price} Gold` : `Buy for ${price} Gold`}
                onClick={() => setMsg(g.buy(it.id))}><GoldIcon />{price}</button>
            </div>
          );
        })}
      </div>
      {msg && <div class="em-note warn">{msg}</div>}
      <div class="choices">
        <button class="primary" onClick={() => g.leaveMerchant()}>Walk on</button>
        <button onClick={() => ui.pack()}>Sell from the pack</button>
      </div>
    </div>
  );
}

const ATTRS = ['str', 'agi', 'int', 'vit'] as const;

export function LevelUp({ g }: { g: Game }) {
  const entries = Object.entries(g.s.pendingPoints).filter(([, n]) => n > 0);
  return (
    <div class="levelup">
      <div class="kick">Level up</div>
      <h4>The roster is level {g.s.level}.</h4>
      <p>Each level gives +1 to the main attribute and +1 Vit automatically, plus 2 free points.</p>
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

/**
 * Both sides in formation: Back · Front ‖ Front · Back on wide screens; on phones
 * (CSS reorders) enemy back, enemy front, the separator, ally front, ally back.
 * Between fights the party stands alone.
 */
function Formation({ g, b }: { g: Game; b: Battle | null }) {
  const run = g.s.run!;
  let ally: { front: ComponentChildren[]; back: ComponentChildren[] };
  let foe: { front: ComponentChildren[]; back: ComponentChildren[] } | null = null;
  if (b) {
    // A side whose front row has fallen is hit through its back row, so those units show as Front.
    const place = (list: Unit[]) => ({
      front: list.filter((u) => b.effectiveRow(u) === 'front').map((u) => <UnitCard b={b} u={u} key={u.uid} />),
      back: list.filter((u) => b.effectiveRow(u) === 'back').map((u) => <UnitCard b={b} u={u} key={u.uid} />),
    });
    ally = place(b.units.filter((u) => u.side === 0 && (u.alive || u.kind === 'hero')));
    foe = place(b.units.filter((u) => u.side === 1 && u.alive));
  } else {
    const card = (id: string) => <HeroCard g={g} id={id} key={id} />;
    ally = {
      front: g.s.party.filter((id) => g.s.heroes[id].row === 'front').map(card),
      back: g.s.party.filter((id) => g.s.heroes[id].row === 'back').map(card),
    };
  }
  const col = (cls: string, label: string, cards: ComponentChildren[]) => (
    <div class={`fcol ${cls}`}>
      <div class="flabel">{label}</div>
      <div class="cards">{cards.length ? cards : <div class="muted small empty">—</div>}</div>
    </div>
  );
  return (
    <div class={`formation ${b ? 'fighting' : ''}`}>
      {col('ally back', 'Back', ally.back)}
      {col('ally front', 'Front', ally.front)}
      <div class="fsep">
        {b ? <FightTimer t={b.time} /> : <span class="muted">vs</span>}
      </div>
      {foe ? (
        <>
          {col('foe front', 'Front', foe.front)}
          {col('foe back', 'Back', foe.back)}
        </>
      ) : (
        <div class="fcol foe idle">
          {g.s.stop || run.phase !== 'travel' ? <span class="muted">The party waits.</span>
            : <span>The party walks on… <span class="muted">({Math.max(0, run.travelT).toFixed(0)} s)</span></span>}
        </div>
      )}
    </div>
  );
}

/** The divider's timer: a slim ring for time against the fight limit, red in the last minute (GO g). */
function FightTimer({ t }: { t: number }) {
  const limit = T.combat.timeLimit;
  const late = t >= limit - 60;
  const C = 2 * Math.PI * 15;
  const f = Math.min(1, t / limit);
  return (
    <div class={`ftimer ${late ? 'late' : ''}`} title={`Fight time: ${t.toFixed(0)} of ${limit} s. A fight that reaches ${limit} s is a loss.`}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15" class="track" />
        <circle cx="18" cy="18" r="15" class="prog" stroke-dasharray={`${(f * C).toFixed(2)} ${C.toFixed(2)}`} transform="rotate(-90 18 18)" />
      </svg>
      <span>Fighting · {t.toFixed(0)} s</span>
    </div>
  );
}
