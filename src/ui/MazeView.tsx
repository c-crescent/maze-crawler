import { TUNING as T } from '../sim/tuning';
import type { Game } from '../sim/game';
import { NODE_LABEL, type NodeType } from '../sim/maze';
import { blessingText, effectChips } from '../content/effects';
import { themeOf } from '../content/regions';
import type { ComponentChildren } from 'preact';
import type { Battle, Unit } from '../sim/battle';
import { HeroCard, ItemLines, ItemName, SummonChip, UnitCard } from './Cards';
import { CampIcon, GodIcon, GoldIcon, ItemIcon, StatusIcon } from './Icons';
import { Improves } from './Compare';
import { DefeatCard } from './DefeatCard';
import { buyPrice } from '../sim/items';
import { domainGods, GODS, type GodId } from '../content/characters';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { usePhone } from './usePhone';
import type { Ui } from './App';

function NodeName({ n, god }: { n: NodeType; god?: GodId }) {
  // Recruit hints and Shrines show their god.
  if (god) {
    return <span class={`node n-${n} god-${god}`}><StatusIcon k={`node-${n}`} />{NODE_LABEL[n]}<span class="node-god" title={`${GODS[god].theme} (${domainGods(god).join(', ')})`}><GodIcon god={god} />{GODS[god].theme}</span></span>;
  }
  return <span class={`node n-${n}`}><StatusIcon k={`node-${n}`} />{NODE_LABEL[n]}</span>;
}

export function MazeView({ g, ui }: { g: Game; ui: Ui }) {
  const run = g.s.run!;
  const b = g.battle;
  const phone = usePhone();
  const slim = phone && !!b && !g.s.stop; // phones: the header steps back while a fight is on
  const bare = phone && g.s.stop?.kind === 'fallen' && !!g.s.lastDefeat; // and away for the defeat card, which names the region
  const ahead = b ? g.visibleAhead().slice(1) : g.visibleAhead(); // while fighting, the first entry is the current room
  const theme = themeOf(run.region.theme);
  return (
    <div class="maze">
      {bare ? null : slim ? (
        <header class="region slim">
          <h2>{theme.name}</h2>
          <span class="slim-depth">Depth {run.depth + 1}</span>
          <Effects g={g} symbols />
          <div class="sub" title="Region rule">{theme.rule()}</div>
        </header>
      ) : (
        <header class="region">
          <div class="kick">Depth {run.depth + 1}</div>
          <h2>{theme.name}</h2>
          <div class="line">{theme.line}</div>
          <div class="rule"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l6 9-6 9-6-9z" fill="currentColor" /></svg></div>
          <div class="sub" title="Region rule">{theme.rule()}</div>
          <Effects g={g} />
        </header>
      )}
      {!slim && !bare && (
        <div class="ahead">
          <span class="tl">Ahead</span>
          {ahead.length === 0 && <span class="muted">the region's end</span>}
          {ahead.map((a, i) => (
            <span key={i} class="step">
              {i > 0 && <span class="arr">→</span>}
              {a.node && <NodeName n={a.node} god={a.god} />}
              {!a.node && !a.fork && <span class="node n-unknown"><StatusIcon k="node-unknown" />Unknown</span>}
              {a.fork && <span class="node n-fork"><StatusIcon k="node-fork" />A fork ({a.fork} paths)</span>}
              {a.revealed && <span class="fork-rooms">{a.revealed.map((r, j) => <>{j > 0 && <span class="or">or</span>}<NodeName n={r.node} god={r.god} /></>)}</span>}
            </span>
          ))}
        </div>
      )}

      {g.s.stop && <StopPrompt g={g} ui={ui} />}

      {/* While a choice is showing, the party steps aside so the choice has the room. */}
      {!g.s.stop && <Formation g={g} b={b} ui={ui} phone={phone} />}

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
    const rooms = g.forkRooms();
    return card('Crossroads', 'Which way?', rooms ? "The first room down each path is known." : "The paths are dark; you can't tell what lies down either one.",
      st.options.map((n, i) => (
        <button class="primary" key={n + i} onClick={() => g.chooseFork(i)}>
          {i === 0 && <StatusIcon k="turn-left" />}
          <span class="path-name">{i === 0 ? 'Left path' : 'Right path'}{rooms && <NodeName n={rooms[i].node} god={rooms[i].god} />}</span>
          {i > 0 && <StatusIcon k="turn-right" />}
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
  if (st.kind === 'shrine') {
    const name = GODS[st.god].theme;
    const cost = g.offeringCost();
    const poor = g.s.gold < cost;
    const extra = (g.s.run?.effects.curses.length ?? 0) > 0 ? 'It also lifts your oldest curse and shows the next fork.' : 'It also shows the next fork.';
    return (
      <div class={`stop event god-${st.god}`}>
        <div class="kick">Shrine</div>
        <h4><GodIcon god={st.god} /> {name} shrine</h4>
        <p>No one in the party follows its gods, but an offering may do.</p>
        <div class="options">
          <Option label="Leave an offering" text={`−${cost} Gold, then at half strength until the region ends: ${blessingText(st.god, T.effects.offeringShare)}. ${extra}`}
            error={poor ? `Needs ${cost} Gold` : undefined} onClick={() => g.answerShrine(true)} />
          <Option label="Walk on" text="nothing happens" onClick={() => g.answerShrine(false)} />
        </div>
      </div>
    );
  }
  if (st.kind === 'event') {
    const ev = g.eventNow();
    if (!ev) return null;
    return (
      <div class="stop event">
        <div class="kick">Event</div>
        <h4>{ev.def.title}{ev.god && <span class={`follows god-${ev.god}`} title={`Follows ${GODS[ev.god].theme}`}><GodIcon god={ev.god} />{GODS[ev.god].theme}</span>}</h4>
        <p>{ev.def.line}</p>
        <div class="options">
          {g.eventChoices().map((c) => <Option key={c.i} label={c.label} text={c.text} lock={c.lock} error={c.error} onClick={() => g.chooseEvent(c.i)} />)}
        </div>
      </div>
    );
  }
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
        </div>
      </div>
    );
  }
  if (st.kind === 'fallen') {
    const back = <button class="primary" onClick={() => g.acknowledgeFall()}>Back to camp</button>;
    // A save that stopped here before defeats were recorded has no summary.
    return g.s.lastDefeat ? <DefeatCard d={g.s.lastDefeat}>{back}</DefeatCard>
      : card('Defeat', 'The party has fallen.', 'Levels, gear and the pack are kept. The maze shifts.', back, 'danger');
  }
  return null;
}

/** One choice on an event or shrine card: what it's called and what it does. */
function Option({ label, text, lock, error, onClick }: { label: string; text: string; lock?: string; error?: string; onClick: () => void }) {
  return (
    <button class={`option ${lock ? 'unlocked' : ''}`} disabled={!!error} onClick={onClick}>
      <span class="opt-label">{lock && <span class="opt-lock" title={`Open because the party has this: ${lock}`}>🔒 {lock}</span>}{label}</span>
      <span class="opt-text">{text}</span>
      {error && <span class="opt-error">{error}</span>}
    </button>
  );
}

/** Blessings, boons and curses on the party, under the region banner. They end with the region. */
function Effects({ g, symbols }: { g: Game; symbols?: boolean }) {
  const run = g.s.run!;
  // On phones only the names show; a tap opens the effect (C6 a).
  const [open, setOpen] = useState<string | null>(null);
  const chips = [
    ...effectChips(run.effects).map((c) => ({ key: c.key, cls: `e-${c.kind} ${c.god ? `god-${c.god}` : ''}`, icon: c.god ? <GodIcon god={c.god} /> : <StatusIcon k={c.kind === 'curse' ? 'down' : 'up'} />, name: c.name, text: c.text, title: `${c.name}: ${c.text}. Until the region ends.` })),
    ...(run.scoutCarry > 0 ? [{ key: 'scout', cls: 'e-info', icon: <StatusIcon k="node-fork" />, name: 'Scouted ahead', text: `shows the next region's first fork${run.scoutCarry > 1 ? 's' : ''}`, title: "Scouted past this region's last fork" }] : []),
  ];
  if (!chips.length) return null;
  const toggle = (k: string) => setOpen(open === k ? null : k);
  return (
    <div class={`effects ${symbols ? 'symbols' : ''}`}>
      {chips.map((c) => (
        <span key={c.key} class={`effect ${c.cls} ${open === c.key ? 'open' : ''}`} title={c.title} role="button" tabIndex={0} aria-expanded={open === c.key} aria-label={symbols ? c.name : undefined}
          onClick={() => toggle(c.key)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(c.key); } }}>
          {c.icon}<b>{c.name}</b><span class="e-text">{c.text}</span>
        </span>
      ))}
    </div>
  );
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
              <div class="ware-info"><ItemName it={it} /><ItemLines it={it} /><Improves g={g} it={it} /></div>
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
function Formation({ g, b, ui, phone }: { g: Game; b: Battle | null; ui: Ui; phone: boolean }) {
  const run = g.s.run!;
  type Rows = { front: ComponentChildren[]; back: ComponentChildren[] };
  let ally: Rows, foe: Rows | null = null;
  const chips: Record<string, ComponentChildren[]> = {}; // phones: summons as chips under their row
  if (b) {
    // A side whose front row has fallen is hit through its back row, so those units show as Front.
    const place = (side: 'ally' | 'foe', list: Unit[]): Rows => {
      const out: Rows = { front: [], back: [] };
      for (const u of list) {
        const row = b.effectiveRow(u), onOpen = () => ui.card({ uid: u.uid });
        if (phone && u.kind === 'summon') (chips[`${side} ${row}`] ??= []).push(<SummonChip b={b} u={u} key={u.uid} onOpen={onOpen} />);
        else out[row].push(<UnitCard b={b} u={u} key={u.uid} compact={phone} onOpen={onOpen} />);
      }
      return out;
    };
    ally = place('ally', b.units.filter((u) => u.side === 0 && (u.alive || u.kind === 'hero')));
    foe = place('foe', b.units.filter((u) => u.side === 1 && u.alive));
  } else {
    const card = (id: string) => <HeroCard g={g} id={id} key={id} compact={phone} onOpen={() => ui.card({ hero: id })} />;
    ally = {
      front: g.s.party.filter((id) => g.s.heroes[id].row === 'front').map(card),
      back: g.s.party.filter((id) => g.s.heroes[id].row === 'back').map(card),
    };
  }
  const col = (cls: string, label: string, cards: ComponentChildren[]) => {
    const under = chips[cls];
    if (phone && !cards.length && !under) return null; // no room for an empty row
    return (
      <div class={`fcol ${cls}`}>
        <div class="flabel">{label}</div>
        {(cards.length > 0 || !under) && <div class="cards">{cards.length ? cards : <div class="muted small empty">—</div>}</div>}
        {under && <div class="summon-chips">{under}</div>}
      </div>
    );
  };
  return (
    <div class={`formation ${b ? 'fighting' : ''}`}>
      {col('ally back', 'Back', ally.back)}
      {col('ally front', 'Front', ally.front)}
      <div class="fsep">
        {b ? <FightTimer t={b.time} short={phone} /> : <span class="muted">vs</span>}
      </div>
      {foe ? (
        <FoeArea b={b!} phone={phone}>
          {col('foe front', 'Front', foe.front)}
          {col('foe back', 'Back', foe.back)}
        </FoeArea>
      ) : (
        <div class="fcol foe idle">
          {g.s.stop || run.phase !== 'travel' ? <span class="muted">The party waits.</span>
            : <TravelBar g={g} />}
        </div>
      )}
    </div>
  );
}

/** The enemy rows. On phones they stand above the party, so the area keeps its greatest height until the fight ends and the party stays put. */
function FoeArea({ b, phone, children }: { b: Battle; phone: boolean; children: ComponentChildren }) {
  const el = useRef<HTMLDivElement>(null);
  const kept = useRef<{ b: Battle; width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const d = el.current;
    if (!d) return;
    // A new fight, or a turned phone, starts over.
    if (kept.current?.b !== b || kept.current.width !== d.offsetWidth) { d.style.minHeight = ''; kept.current = { b, width: d.offsetWidth, height: 0 }; }
    if (d.offsetHeight > kept.current.height) { kept.current.height = d.offsetHeight; d.style.minHeight = `${d.offsetHeight}px`; }
  });
  return phone ? <div class="foes" ref={el}>{children}</div> : <>{children}</>;
}

/** Between rooms: the party's lantern moves down a flagstone corridor toward the next room (or fork). */
function TravelBar({ g }: { g: Game }) {
  const run = g.s.run!;
  const dur = run.travelDur ?? T.time.travelMax;
  const f = Math.min(1, Math.max(0, 1 - run.travelT / dur));
  const next = g.nextNode();
  return (
    <div class="travel" title={`The party walks on toward ${next ? NODE_LABEL[next] : 'a fork'}.`}>
      <div class="travel-label">The party walks on…</div>
      <div class="travel-track" role="progressbar" aria-label="Walking to the next room" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f * 100)}>
        <div class="travel-lit" style={{ width: `${(f * 100).toFixed(1)}%` }} />
        <div class="travel-lantern" style={{ left: `${(f * 100).toFixed(1)}%` }} aria-hidden="true" />
        <div class="travel-door" aria-hidden="true"><StatusIcon k={next ? `node-${next}` : 'node-fork'} /></div>
      </div>
    </div>
  );
}

/** The divider's timer: a slim ring for time against the fight limit, red in the last minute (GO g). */
function FightTimer({ t, short }: { t: number; short?: boolean }) {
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
      <span>{short ? '' : 'Fighting · '}{t.toFixed(0)} s</span>
    </div>
  );
}
