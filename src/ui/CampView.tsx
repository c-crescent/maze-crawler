import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { PARTY_MAX, type Game } from '../sim/game';
import { TUNING } from '../sim/tuning';
import { GODS } from '../content/characters';
import { CampIcon, GodIcon, GoldIcon, ScrapIcon, ShardIcon } from './Icons';
import { LevelUp } from './MazeView';

/** Followers per shrine in unlock order (camp.md → Unlock order). The first three shrines start with one. */
const SHRINES: { god: string; start: boolean; followers: { name: string; attr: string }[] }[] = [
  { god: 'primal', start: true, followers: [{ name: 'Ravager', attr: 'Str' }, { name: 'Wildwalker', attr: 'Agi' }, { name: 'Augur', attr: 'Int' }] },
  { god: 'machina', start: true, followers: [{ name: 'Pistoleer', attr: 'Agi' }, { name: 'Rustmancer', attr: 'Int' }, { name: 'Ironclad', attr: 'Str' }] },
  { god: 'devotion', start: true, followers: [{ name: 'Zealot', attr: 'Int' }, { name: 'Justiciar', attr: 'Str' }, { name: 'Penitent', attr: 'Agi' }] },
  { god: 'umbra', start: false, followers: [{ name: 'Obsidian', attr: 'Str' }, { name: 'Stalker', attr: 'Agi' }, { name: 'Marrow', attr: 'Int' }] },
];

const E = TUNING.economy;

type Tab = 'tent' | 'shrines' | 'forge' | 'quartermaster' | 'waygate';

/** The middle of the screen while the party is at camp: a tab per facility, Descend above the tabs. */
export function CampView({ g }: { g: Game }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('tent');
  const depth = g.s.depthRecord + (g.s.runs ? 1 : 0);
  const umbraReady = g.s.umbraShrine === 0 && g.s.shards >= E.umbraShrineCost;

  // Forge, Quartermaster and Waygate aren't built in 0.1 (all arrive in 0.2).
  const tabs: { k: Tab; name: string; built: boolean; note: string; alert?: boolean }[] = [
    { k: 'tent', name: 'Tent', built: true, note: `${Math.min(g.s.unlocked.length, PARTY_MAX)}/${PARTY_MAX} going` },
    { k: 'shrines', name: 'Shrines', built: true, note: umbraReady ? 'Can be raised' : `${g.s.unlocked.length} followers`, alert: umbraReady },
    { k: 'forge', name: 'Forge', built: false, note: 'Not built' },
    { k: 'quartermaster', name: 'Quartermaster', built: false, note: 'Not built' },
    { k: 'waygate', name: 'Waygate', built: false, note: 'Not built' },
  ];

  return (
    <div class="camp">
      {g.s.stop?.kind === 'levelup' && <div class="stop"><LevelUp g={g} /></div>}

      <header class="region">
        <div class="kick">The maze entrance</div>
        <h2>The Camp</h2>
        <div class="rule"><CampIcon k="camp" /></div>
        <div class="sub">Tents and fires at the mouth of the maze.</div>
      </header>

      <div class="ledger">
        <div><b>{depth}</b><span>Deepest</span></div>
        <div><b>{g.s.runs}</b><span>Run{g.s.runs === 1 ? '' : 's'}</span></div>
        <div><b>{g.s.falls}</b><span>Fall{g.s.falls === 1 ? '' : 's'}</span></div>
      </div>

      <div class="descend-bar">
        <button class="descend" disabled={!!g.canStartRun() || g.s.stop?.kind === 'levelup'} title={g.canStartRun() ?? undefined} onClick={() => g.startRun()}>
          Descend into the maze
        </button>
      </div>

      <nav class="camp-tabs" role="tablist">
        {tabs.map((t) => (
          <button role="tab" aria-selected={tab === t.k} class={`ctab ${tab === t.k ? 'on' : ''} ${t.built ? '' : 'unbuilt'} ${t.alert ? 'alert' : ''}`}
            onClick={() => { setTab(t.k); setMsg(null); }}>
            <span class="ctab-icon"><CampIcon k={t.k} /></span>
            <span class="ctab-name">{t.name}</span>
            <span class="ctab-note">{t.note}</span>
          </button>
        ))}
      </nav>

      <div class="camp-panel" role="tabpanel">
        {tab === 'tent' && <TentTab g={g} />}
        {tab === 'shrines' && <ShrinesTab g={g} onMsg={setMsg} />}
        {tab === 'forge' && (
          <BuildPanel k="forge" name="Forge" sub="Rerolls and tempers gear with Scrap"
            does={['Tempering: raise an item to the current tier.', 'Rerolling: change one affix. Level 1 rerolls Uncommon items, level 2 Rare, level 3 Epic.', 'Each level takes 10% off what\'s left of Forge costs.', 'It doesn\'t craft new items: gear comes from drops.']}
            cost={<><GoldIcon />{E.forgeGold}<ScrapIcon />{E.forgeScrap}</>} />
        )}
        {tab === 'quartermaster' && (
          <BuildPanel k="quartermaster" name="Quartermaster" sub="Supplies for the road"
            does={['Each level: +5 pack slots.', 'Each level: +2% healing after fights.', 'Each level: +10% Gold from every source.']}
            cost={<><GoldIcon />{E.quartermasterGold}</>} />
        )}
        {tab === 'waygate' && (
          <BuildPanel k="waygate" name="Waygate" sub="Shortcuts into the deep"
            does={['Level n opens a shortcut to the start of tier n + 1 (depth 10 × n), once your depth record has reached it.', 'Starting 2 or more tiers below your deepest shortcut is free; closer costs 2 × the tier in Shards.']}
            needs={{ text: 'Needs a depth record of 10', met: depth >= 10 }}
            cost={<><GoldIcon />{E.waygateGold}</>} />
        )}
        {msg && <div class="notice small">{msg}</div>}
      </div>

    </div>
  );
}

/** The Tent: who goes and in what order. */
function TentTab({ g }: { g: Game }) {
  return (
    <>
      <PanelHead k="tent" name="Tent" sub="Choose who goes into the maze" />
      <div class="muted small">The top {PARTY_MAX} go into the maze, in this order. Move someone up to bring them along; rows are switched in the Party pane.</div>
      <ol class="roster">
        {g.roster().map((id, i, all) => {
          const on = i < PARTY_MAX;
          return (
            <>
              {i === PARTY_MAX && <li class="bench-sep">Bench</li>}
              <li class={on ? 'on' : ''}>
                <span class="slot">{on ? i + 1 : '·'}</span>
                <span class="rname">{g.heroName(id)}</span>
                <span class={`rowtag ${g.s.heroes[id].row}`}>{g.s.heroes[id].row}</span>
                <span class="arrows">
                  <button class="quiet" aria-label={`Move ${g.heroName(id)} up`} disabled={i === 0} onClick={() => g.moveInRoster(id, -1)}>▲</button>
                  <button class="quiet" aria-label={`Move ${g.heroName(id)} down`} disabled={i === all.length - 1} onClick={() => g.moveInRoster(id, 1)}>▼</button>
                </span>
              </li>
            </>
          );
        })}
      </ol>
    </>
  );
}

/** The Shrines: one card per god. Only the Umbra shrine's first level can be raised in 0.1. */
function ShrinesTab({ g, onMsg }: { g: Game; onMsg: (m: string | null) => void }) {
  return (
    <>
      <PanelHead k="shrines" name="Shrines" sub="Each level calls the god's next follower. Paid in Relic Shards." />
      <div class="fac-grid shrines">
        {SHRINES.map((sh) => {
          const umbra = sh.god === 'umbra';
          const level = umbra ? g.s.umbraShrine : 0;
          const unlocked = level + (sh.start ? 1 : 0);
          const max = sh.followers.length - (sh.start ? 1 : 0);
          const cost = umbra && level === 0 ? E.umbraShrineCost : E.shrineCost;
          const ready = umbra && level === 0;
          return (
            <div class={`fac shrine god-${sh.god} ${ready ? '' : 'locked'}`}>
              <div class="fac-top">
                <div class="fac-icon"><GodIcon god={sh.god} /></div>
                <div class="fac-id">
                  <div class="fac-name">{GODS[sh.god].theme}</div>
                  <div class="fac-sub">{GODS[sh.god].name}</div>
                </div>
                <div class="fac-lv">Lv {level}<small>/{max}</small></div>
              </div>
              <ul class="followers fac-body">
                {sh.followers.map((f, i) => (
                  <li class={i < unlocked ? 'have' : i === unlocked ? 'next' : 'later'}>
                    <span class="attr-tag">{f.attr}</span><span>{i <= unlocked ? f.name : 'Unknown'}</span>
                  </li>
                ))}
              </ul>
              <div class="fac-foot">
                <span class="fac-cost"><ShardIcon />{cost}</span>
                {ready
                  ? <button disabled={g.s.shards < cost} onClick={() => onMsg(g.raiseUmbraShrine())}>Raise</button>
                  : <span class="stamp">Coming in 0.2</span>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function PanelHead({ k, name, sub }: { k: string; name: string; sub: string }) {
  return (
    <div class="panel-head">
      <span class="ph-icon"><CampIcon k={k} /></span>
      <div><div class="ph-name">{name}</div><div class="ph-sub">{sub}</div></div>
    </div>
  );
}

/** A facility that isn't built yet: what it would do, and the offer to build it. */
function BuildPanel(p: { k: string; name: string; sub: string; does: string[]; cost: ComponentChildren; needs?: { text: string; met: boolean } }) {
  return (
    <div class="build-panel">
      <div class="bp-art"><CampIcon k={p.k} /></div>
      <div class="kick">Not built</div>
      <div class="bp-name">{p.name}</div>
      <div class="bp-sub">{p.sub}</div>
      <ul class="bp-does">{p.does.map((d) => <li>{d}</li>)}</ul>
      <div class="bp-offer">
        <span class="tl">Build · level 1</span>
        <span class="fac-cost">{p.cost}</span>
        {p.needs && <span class={`bp-needs ${p.needs.met ? 'met' : ''}`}>{p.needs.text}</span>}
        <button disabled title="Unavailable until 0.2">Build {p.name}</button>
        <span class="bp-why">Unavailable: coming in 0.2</span>
      </div>
    </div>
  );
}
