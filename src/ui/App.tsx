import { useEffect, useMemo, useState } from 'preact/hooks';
import { Runtime } from './runtime';
import { MazeView } from './MazeView';
import { CampView } from './CampView';
import { CharacterSheet } from './CharacterSheet';
import { MenuPanel } from './MenuPanel';
import { Codex } from './Codex';
import { waitingAt } from './stops';
import { CodexIcon, GoldIcon, PauseIcon, SalvageIcon, ScrapIcon, ShardIcon } from './Icons';
import { xpToNext } from '../sim/formulas';
import { Game, newGame, packSize } from '../sim/game';
import { CardDetails, ItemLines, ItemName } from './Cards';
import { canEquip, type Hero } from '../sim/hero';
import { VERSION } from '../version';
import { sellPrice, type GearSlot, type Item } from '../sim/items';

/** What the UI can open, besides the Camp or Maze view in the middle. */
export type CardOf = { uid: number } | { hero: string };
export type Ui = {
  /** Open a character's slider (null closes it). */
  sheet: (id: string | null) => void;
  /** Open the details of a battle card, by unit or hero (null closes them). The game waits while they're open. */
  card: (of: CardOf | null) => void;
  /** Show the pack: on phones its slide-out opens; on wider screens the pane flashes. */
  pack: () => void;
};

type Overlay = 'codex' | 'menu' | null;
type Drawer = 'party' | 'pack' | 'log' | null;

const PHONE = '(max-width: 900px)';

let rt: Runtime | null = null;
function runtime(): Runtime {
  if (!rt) { rt = new Runtime(); rt.start(); }
  return rt;
}
// A dev hot reload runs this module again with a fresh runtime: the old one must stop, or two
// game clocks run at once, fight over the tab title and overwrite each other's saves.
if (import.meta.hot) import.meta.hot.dispose(() => { rt?.dispose(); rt = null; });

function usePhone(): boolean {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const f = () => setPhone(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return phone;
}

export function App() {
  const r = useMemo(runtime, []);
  const [, setTick] = useState(0);
  const [sheet, setSheet] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [card, setCard] = useState<CardOf | null>(null);
  const [flash, setFlash] = useState(0);
  const phone = usePhone();
  useEffect(() => r.subscribe(() => setTick((n) => n + 1)), [r]);
  const g = r.game;
  const mode = g.s.run ? 'maze' : 'camp';

  // A character sheet that is open pauses the maze (fights too: the sheet is read-only then).
  const open = sheet && g.s.unlocked.includes(sheet) ? sheet : null;
  // So do a battle card's details, while what they show is still on screen.
  const detail = card && g.s.run && !g.s.stop && ('hero' in card ? !g.battle : g.battle?.units.some((u) => u.uid === card.uid)) ? card : null;
  r.paused = (!!open || !!detail) && !!g.s.run;

  const ui: Ui = {
    card: (of) => { setCard(of); r.paused = (!!of || !!open) && !!g.s.run; r.emit(); },
    sheet: (id) => {
      const next = id === open ? null : id;
      setSheet(next);
      if (next) { setOverlay(null); setCard(null); if (phone) setDrawer('party'); }
      r.paused = !!next && !!g.s.run;
      r.emit();
    },
    pack: () => {
      if (phone) { setSheet(null); setDrawer('pack'); } else setFlash(Date.now());
      r.paused = false;
      r.emit();
    },
  };
  const closeSheet = () => { setSheet(null); r.paused = false; r.emit(); };
  const toggleDrawer = (d: Drawer) => {
    const next = drawer === d ? null : d;
    setDrawer(next);
    if (next !== 'party' && open) closeSheet(); // one slide-out at a time on phones
  };
  const toggleOverlay = (o: Overlay) => {
    setOverlay(overlay === o ? null : o);
    setCard(null);
    if (open) closeSheet();
    setDrawer(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (detail) ui.card(null);
      else if (open) closeSheet();
      else if (overlay) setOverlay(null);
      else if (drawer) setDrawer(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // A sheet left open for a character who is gone (new game, import) closes itself.
  if (sheet && !open) setSheet(null);
  if (card && !detail) setCard(null);

  const sheetEl = open && <CharacterSheet key={open} g={g} id={open} onClose={closeSheet} phone={phone} />;
  const partyEl = phone && open ? sheetEl : <PartyPane g={g} open={open} ui={ui} />;

  return (
    <div class={`app mode-${mode} ${mode === 'maze' && g.s.run ? `theme-${g.s.run.region.theme}` : ''}`}>
      <header class="top">
        <div class="top-left">
          <div class="brand">Maze Crawler <span class="ver">{VERSION} test build</span></div>
          <div class="res speedbox"><Speed r={r} /></div>
        </div>
        <div class="res main-res">
          <span class="lvl">Level {g.s.level} <small>({Math.floor(g.s.xp)}/{Math.round(xpToNext(g.s.level))} XP)</small></span>
          <span class="resv" title="Gold" aria-label={`${g.s.gold} Gold`}><GoldIcon />{g.s.gold}</span>
          <span class="resv" title="Scrap, for the Forge" aria-label={`${g.s.scrap} Scrap`}><ScrapIcon />{g.s.scrap}</span>
          <span class="resv" title="Relic Shards" aria-label={`${g.s.shards} Relic Shards`}><ShardIcon />{g.s.shards}</span>
          <button class={`iconbtn ${overlay === 'codex' ? 'on' : ''}`} title="Codex" aria-label="Codex" data-k="codex" onClick={() => toggleOverlay('codex')}><CodexIcon /></button>
          <button class={`menubtn ${overlay === 'menu' ? 'on' : ''}`} onClick={() => toggleOverlay('menu')}>Menu</button>
          <button class="newgame" onClick={() => {
            if (!confirm('Start a new game? This erases the current save in this browser.')) return;
            r.replace(new Game(newGame()));
            setSheet(null); setOverlay(null); setDrawer(null); setCard(null); r.paused = false;
          }}>New game</button>
        </div>
      </header>
      {r.loadError && <div class="notice warn">{r.loadError} <button onClick={() => { r.loadError = null; r.holdSaves = false; r.emit(); }}>OK</button></div>}
      {r.saveError && <div class="notice warn" role="alert">{r.saveError}</div>}
      {r.otherTab && <div class="notice warn" role="alert">The game is also open in another tab, and the two overwrite each other's saves. Close one of them.</div>}
      {r.away && <AwayPanel r={r} />}

      {detail && <CardDetails g={g} of={detail} onClose={() => ui.card(null)} onSheet={(id) => ui.sheet(id)} />}

      {phone && (
        <>
          <div class={`edge left ${drawer === 'party' || drawer === 'pack' ? 'pushed' : ''}`}>
            <button class={drawer === 'party' ? 'on' : ''} onClick={() => toggleDrawer('party')}>Party</button>
            <button class={drawer === 'pack' ? 'on' : ''} onClick={() => toggleDrawer('pack')}>Pack</button>
          </div>
          <div class={`edge right ${drawer === 'log' ? 'pushed' : ''}`}>
            <button class={drawer === 'log' ? 'on' : ''} onClick={() => toggleDrawer('log')}>Log</button>
          </div>
          {drawer && <div class="scrim" onClick={() => { setDrawer(null); if (open) closeSheet(); }} />}
        </>
      )}

      <div class="main">
        <aside class={`left-col ${phone ? 'drawer from-left' : ''} ${phone && (drawer === 'party' || drawer === 'pack') ? 'shown' : ''}`}>
          {(!phone || drawer === 'party') && <div class="pane party-pane">{partyEl}</div>}
          {(!phone || drawer === 'pack') && (
            <div class={`pane pack-pane ${Date.now() - flash < 1200 ? 'flash' : ''}`}><PackPane g={g} /></div>
          )}
        </aside>
        <section class="center">
          <div class="center-body">{mode === 'maze' ? <MazeView g={g} ui={ui} /> : <CampView g={g} />}</div>
          {!phone && open && <div class="slider sheet-slider">{sheetEl}</div>}
          {overlay && (
            <div class="slider overlay">
              <div class="slider-head">
                <h3>{overlay === 'codex' ? 'Codex' : 'Menu'}</h3>
                <button class="quiet" onClick={() => setOverlay(null)}>✕ Close</button>
              </div>
              {overlay === 'codex' && <Codex g={g} />}
              {overlay === 'menu' && <MenuPanel r={r} onDone={() => { setSheet(null); setCard(null); }} />}
            </div>
          )}
        </section>
        <aside class={`pane log-pane ${phone ? 'drawer from-right' : ''} ${phone && drawer === 'log' ? 'shown' : ''}`}>
          {(!phone || drawer === 'log') && (
            <>
              <h3>Log</h3>
              <Log g={g} />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

/** Pause, 1× and 2×. Any pause (the button, or an open character sheet) lights Pause instead of the speed. */
function Speed({ r }: { r: Runtime }) {
  const g = r.game;
  const paused = r.userPaused || r.paused;
  const locked = g.s.falls === 0;
  const set = (speed: 1 | 2) => { r.userPaused = false; g.setSpeed(speed); r.emit(); };
  return (
    <span class="speed">
      <button class={`iconbtn ${paused ? 'on' : ''}`} title={r.paused && !r.userPaused ? 'Paused while a character sheet or card is open' : r.userPaused ? 'Paused: click to resume' : 'Pause'}
        aria-label="Pause" onClick={() => { r.userPaused = !r.userPaused; r.emit(); }}><PauseIcon /></button>
      <button class={!paused && g.s.speed === 1 ? 'on' : ''} onClick={() => set(1)}>1×</button>
      <button class={!paused && g.s.speed === 2 ? 'on' : ''} disabled={locked} title={locked ? '2× unlocks after the first fall' : undefined} onClick={() => set(2)}>2×</button>
    </span>
  );
}

/** Names (open the sheet) and rows (click to switch, outside fights). HP and statuses live in the battle view. */
function PartyPane({ g, open, ui }: { g: Game; open: string | null; ui: Ui }) {
  const b = g.battle;
  const fallen = (id: string) => b ? !b.units.find((u) => u.heroId === id)?.alive : g.s.heroes[id].hp <= 0;
  const entry = (id: string, bench = false) => {
    const row = g.s.heroes[id].row;
    return (
      <div class={`pentry ${bench ? 'bench' : ''} ${fallen(id) ? 'dead' : ''}`} key={id}>
        <button class={`namebtn ${open === id ? 'on' : ''}`} title="Open the character sheet" onClick={() => ui.sheet(id)}>{g.heroName(id)}</button>
        <button class="rowbtn" disabled={!g.canEdit()} title={g.canEdit() ? `Switch to the ${row === 'front' ? 'back' : 'front'} row` : 'Rows can\'t change during a fight'}
          onClick={() => g.setRow(id, row === 'front' ? 'back' : 'front')}>{row === 'front' ? 'Front' : 'Back'}</button>
      </div>
    );
  };
  const bench = g.s.run ? [] : g.s.unlocked.filter((id) => !g.s.party.includes(id));
  return (
    <>
      <h3>Party</h3>
      <div class="plist">{g.s.party.map((id) => entry(id))}</div>
      {bench.length > 0 && (
        <>
          <h4 class="bench-h">Bench</h4>
          <div class="plist">{bench.map((id) => entry(id, true))}</div>
        </>
      )}
    </>
  );
}

/** Where an item goes on a character: its slot, or for a trinket the first free trinket slot. */
function slotFor(h: Hero, it: Item): GearSlot {
  if (it.slot !== 'trinket') return it.slot;
  return !h.gear.t1 ? 't1' : !h.gear.t2 ? 't2' : 't1';
}

/** Auto-salvage: finds up to this rarity become Scrap on the spot. Uniques never. */
const SALVAGE_STEPS = ['Off', 'Common', 'Uncommon', 'Rare'];

function PackPane({ g }: { g: Game }) {
  const [open, setOpen] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const toggle = (id: number) => { setMsg(null); setOpen(open === id ? null : id); };
  // Party first, then the bench.
  const roster = [...g.s.party, ...g.s.unlocked.filter((id) => !g.s.party.includes(id))];
  const merchant = g.s.stop?.kind === 'merchant';
  return (
    <>
      <h3>Pack <span class="muted small">({g.s.pack.length}/{packSize(g.s)})</span></h3>
      <div class="auto-salvage" title="Finds of this rarity or lower are salvaged into Scrap as they drop. Uniques never are.">
        <span class="as-label">Auto-salvage</span>
        <span class="seg">
          {SALVAGE_STEPS.map((name, i) => (
            <button class={g.s.salvageBelow === i ? 'on' : ''} onClick={() => g.setSalvageBelow(i)}
              title={i === 0 ? 'Keep every find' : `Salvage ${SALVAGE_STEPS.slice(1, i + 1).join(' and ')} finds`}>{name}</button>
          ))}
        </span>
      </div>
      {merchant && <div class="pack-merchant small">A merchant is here: sell items for Gold.</div>}
      {g.s.pack.length === 0 && <div class="muted small">Empty.</div>}
      {g.s.pack.map((p) => {
        return (
          <div class={`pack-entry ${open === p.id ? 'open' : ''}`} key={p.id}>
            <div class="pack-item">
              <div class="pack-text" role="button" tabIndex={0} aria-expanded={open === p.id} title="Equip on…"
                onClick={() => toggle(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p.id); } }}>
                <div><ItemName it={p} /></div>
                <ItemLines it={p} />
              </div>
              {merchant && (
                <button class="sellbtn" title={`Sell to the merchant for ${sellPrice(p)} Gold`} aria-label={`Sell ${p.name} for ${sellPrice(p)} Gold`} onClick={() => setMsg(g.sell(p.id))}>
                  <GoldIcon />{sellPrice(p)}
                </button>
              )}
              <button class="iconbtn salvagebtn" title={`Salvage: +${g.scrapFor(p)} Scrap`} aria-label={`Salvage ${p.name} for ${g.scrapFor(p)} Scrap`}
                onClick={() => { if (p.rarity !== 'unique' || confirm(`Salvage the unique ${p.name}? It can't be found again easily.`)) g.discard(p.id); }}>
                <SalvageIcon />
              </button>
            </div>
            {open === p.id && (
              <div class="equip-menu">
                <div class="em-head">Equip on</div>
                {!g.canEdit() && <div class="em-note">During a fight, the party's gear changes take effect after it.</div>}
                {roster.map((hid) => {
                  const h = g.s.heroes[hid];
                  const slot = slotFor(h, p);
                  const why = canEquip(h, p, slot);
                  const cur = h.gear[slot];
                  return (
                    <button class={`em-row ${why ? 'unmet' : ''}`} disabled={!!why} title={why ?? undefined}
                      onClick={() => { const r = g.equip(hid, p.id, slot); if (r) setMsg(r); else { setOpen(null); setMsg(null); } }}>
                      <span class="em-name">{g.heroName(hid)}{!g.s.party.includes(hid) && <small> · bench</small>}</span>
                      <span class="em-info">{why ? why.replace(/Requires (\d+) (STR|AGI|INT)/, (_m, n, a) => `Requires ${n} ${({ STR: 'Strength', AGI: 'Agility', INT: 'Intellect' } as Record<string, string>)[a]}`) : (cur ? `Replaces ${cur.name}` : 'Empty slot') + (g.gearPending(hid) ? ' · after this fight' : '')}</span>
                    </button>
                  );
                })}
                {msg && <div class="em-note warn">{msg}</div>}
              </div>
            )}
          </div>
        );
      })}
      <div class="muted small pack-note">Click an item to equip it on someone.</div>
    </>
  );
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
      {a.uniques.length > 0 && <> Uniques found: <b>{a.uniques.join(', ')}</b>.</>}
      {g.s.stop && <> The party is waiting {waitingAt(g)}.</>}{' '}
      <button onClick={() => { r.away = null; r.emit(); }}>OK</button>
    </div>
  );
}
