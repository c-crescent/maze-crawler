import { useState } from 'preact/hooks';
import { PARTY_MAX, type Building, type Game } from '../sim/game';
import { TUNING } from '../sim/tuning';
import { domainGods, GODS } from '../content/characters';
import { GOD_IDS, nextFollower, shrineMax, shrineOf } from '../content/shrines';
import { AFFIXES, affixText, RARITY_NAME, sortedAffixes, type Item } from '../sim/items';
import { CampIcon, GodIcon, GoldIcon, ItemIcon, ScrapIcon, ShardIcon } from './Icons';
import { ItemLines, ItemName } from './Cards';
import { LevelUp } from './MazeView';
import { defeatLabel, LastDefeat } from './DefeatCard';
import { FEEDBACK_URL, VERSION } from '../version';

const E = TUNING.economy;

type Tab = 'tent' | 'shrines' | Building;

const FAC: Record<Building, { name: string; sub: string; does: string[] }> = {
  forge: {
    name: 'Forge', sub: 'Rerolls and tempers gear with Scrap',
    does: ['Tempering: raise an item to the current tier.', 'Rerolling: change one affix. Level 1 rerolls Uncommon items, level 2 Rare, level 3 Epic.', "Each level takes 10% off what's left of Forge costs.", "It doesn't craft new items: gear comes from drops."],
  },
  quartermaster: {
    name: 'Quartermaster', sub: 'Supplies for the road',
    does: ['Each level: +5 pack slots.', 'Each level: +2% healing after fights.', 'Each level: +10% Gold from every source.'],
  },
  waygate: {
    name: 'Waygate', sub: 'Shortcuts into the deep',
    does: ['Level n opens a shortcut to the start of tier n + 1 (depth 10 × n + 1), once your depth record has reached it.', 'Starting 2 or more tiers below your deepest shortcut is free; closer costs 2 × the tier in Shards.'],
  },
};

/** The middle of the screen while the party is at camp: a tab per facility, Descend above the tabs. */
export function CampView({ g }: { g: Game }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('tent');
  const [defeat, setDefeat] = useState(false);
  const depth = g.s.depthRecord + (g.s.runs ? 1 : 0);
  const shrineReady = GOD_IDS.some((god) => !g.shrineError(god));
  const B = g.s.buildings;
  const facNote = (k: Building) => (B[k] ? `Level ${B[k]}` : g.buildError(k) ? 'Not built' : 'Can be built');

  const tabs: { k: Tab; name: string; built: boolean; note: string; alert?: boolean }[] = [
    { k: 'tent', name: 'Tent', built: true, note: `${Math.min(g.s.unlocked.length, PARTY_MAX)}/${PARTY_MAX} going` },
    { k: 'shrines', name: 'Shrines', built: true, note: shrineReady ? 'Can be raised' : `${g.s.unlocked.length} followers`, alert: shrineReady },
    ...(['forge', 'quartermaster', 'waygate'] as Building[]).map((k) => ({ k, name: FAC[k].name, built: B[k] > 0, note: facNote(k), alert: !g.buildError(k) })),
  ];

  const firstRun = g.s.falls === 0;
  const startTier = firstRun ? 1 : g.s.startTier;
  const startCost = g.shortcutCost(startTier);
  const startWhy = firstRun ? null : g.shortcutError(startTier);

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
      {g.s.lastDefeat && <button class="last-defeat" onClick={() => setDefeat(true)}><span>Last defeat: {defeatLabel(g.s.lastDefeat)}</span><b>Open</b></button>}
      {defeat && g.s.lastDefeat && <LastDefeat d={g.s.lastDefeat} onClose={() => setDefeat(false)} />}

      <div class="descend-bar">
        <button class="descend" disabled={!!g.canStartRun() || !!startWhy || g.s.stop?.kind === 'levelup'} title={g.canStartRun() ?? startWhy ?? undefined} onClick={() => g.startRun()}>
          Descend into the maze
        </button>
        {B.waygate > 0 && !firstRun && (
          <div class="descend-note">
            Starting at depth {(startTier - 1) * 10 + 1}, tier {startTier}
            {startCost ? <> · <ShardIcon />{startCost}</> : ' · free'}
            {' · '}<button class="link" onClick={() => setTab('waygate')}>Change</button>
          </div>
        )}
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
        {tab !== 'tent' && tab !== 'shrines' && (B[tab] === 0
          ? <BuildPanel g={g} k={tab} onMsg={setMsg} />
          : <>
            <FacilityHead g={g} k={tab} onMsg={setMsg} />
            {tab === 'forge' && <ForgeBench g={g} onMsg={setMsg} />}
            {tab === 'waygate' && <Shortcuts g={g} />}
          </>)}
        {msg && <div class="notice small">{msg}</div>}
      </div>

    </div>
  );
}

/** A short report a tester can paste into feedback: version, party, depth and falls (Q5 d). */
export function feedbackReport(g: Game): string {
  const party = g.roster().slice(0, PARTY_MAX).map((id) => `${g.heroName(id)} (${g.s.heroes[id].row})`).join(', ');
  const run = g.s.run ? ` · in a run at depth ${g.s.run.depth}, ${g.s.run.region.theme}` : '';
  return [
    `Maze Crawler ${VERSION}`,
    `Level ${g.s.level} · deepest depth ${g.s.depthRecord} · runs ${g.s.runs} · falls ${g.s.falls}${run}`,
    `Party: ${party}`,
    `Characters: ${g.s.unlocked.length}/12`,
  ].join('\n');
}

/** The tester note, a link to GitHub Issues, and a button that copies the report (Q5 d, Q6 a). */
export function Feedback({ g }: { g: Game }) {
  const [copied, setCopied] = useState<string | null>(null);
  const report = feedbackReport(g);
  const copy = async () => {
    try { await navigator.clipboard.writeText(report); setCopied('Copied. Paste it into your feedback.'); }
    catch { setCopied("Couldn't copy here. Select the report below and copy it yourself."); }
  };
  const url = `${FEEDBACK_URL}?body=${encodeURIComponent(`${report}\n\nWhat happened:\n`)}`;
  return (
    <div class="feedback">
      <h3>This is a test build</h3>
      <p class="small">All 12 characters and all 6 regions are in. New in this version: the balance pass, so every character adds about the same to a party and the maze gets harder region by region. Many texts are placeholders until 0.9.</p>
      <p class="small">Tell us what felt too strong, too weak or confusing. Copy the report first, so we know your party and how far you got.</p>
      <div class="feedback-actions">
        <button onClick={copy}>Copy report</button>
        <a class="button" href={url} target="_blank" rel="noopener noreferrer">Send feedback</a>
      </div>
      {copied && <div class="muted small">{copied}</div>}
      <pre class="feedback-report">{report}</pre>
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

/** The Shrines: one card per domain, shared by its 3 gods. A level whose follower isn't in the game yet waits for that version. */
function ShrinesTab({ g, onMsg }: { g: Game; onMsg: (m: string | null) => void }) {
  return (
    <>
      <PanelHead k="shrines" name="Shrines" sub="Each level calls on the domain's next god, who sends a follower. Paid in Relic Shards; recruit hints make it cheaper." />
      <div class="fac-grid shrines">
        {GOD_IDS.map((god) => {
          const sh = shrineOf(god);
          const level = g.s.shrines[god];
          const unlocked = level + (sh.start ? 1 : 0);
          const max = shrineMax(god);
          const next = nextFollower(god, level);
          const why = g.shrineError(god);
          const later = !!next && why?.includes('arrives');
          const hints = g.s.hints[god];
          const cut = g.hintsApplied(god);
          return (
            <div class={`fac shrine god-${god} ${why ? 'locked' : ''}`}>
              <div class="fac-top">
                <div class="fac-icon"><GodIcon god={god} /></div>
                <div class="fac-id">
                  <div class="fac-name">{GODS[god].theme}</div>
                </div>
                <div class="fac-lv">Lv {level}<small>/{max}</small></div>
              </div>
              <div class="fac-sub" title="The gods who share this domain">{domainGods(god).join(' · ')}</div>
              <ul class="followers fac-body">
                {sh.followers.map((f, i) => (
                  <li class={i < unlocked ? 'have' : i === unlocked ? 'next' : 'later'}>
                    <span class="attr-tag">{f.attr}</span><span>{i <= unlocked ? f.name : 'Unknown'}</span>
                  </li>
                ))}
              </ul>
              {hints > 0 && next && (
                <div class="hints" title={`Each hint takes 20% off the next level, at most 60%. Extra hints carry over.`}>
                  {Array.from({ length: Math.min(hints, 6) }, (_, i) => <span class={`hint-pip ${i < cut ? 'on' : ''}`} />)}
                  <span>{hints} hint{hints > 1 ? 's' : ''} · −{cut * 20}%</span>
                </div>
              )}
              <div class="fac-foot">
                {!next ? <span class="stamp">Complete</span> : (
                  <>
                    <span class="fac-cost"><ShardIcon />{g.shrineCost(god)}</span>
                    {later
                      ? <span class="stamp" title={why ?? undefined}>{next.name} · {next.arrives}</span>
                      : <button disabled={!!why} title={why ?? undefined} onClick={() => onMsg(g.raiseShrine(god))}>Raise</button>}
                  </>
                )}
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
function BuildPanel({ g, k, onMsg }: { g: Game; k: Building; onMsg: (m: string | null) => void }) {
  const f = FAC[k];
  const c = g.buildCost(k);
  const why = g.buildError(k);
  return (
    <div class="build-panel">
      <div class="bp-art"><CampIcon k={k} /></div>
      <div class="kick">Not built</div>
      <div class="bp-name">{f.name}</div>
      <div class="bp-sub">{f.sub}</div>
      <ul class="bp-does">{f.does.map((d) => <li>{d}</li>)}</ul>
      <div class={`bp-offer ${why ? '' : 'ready'}`}>
        <span class="tl">Build · level 1</span>
        <Cost c={c} />
        {c.record !== undefined && <span class={`bp-needs ${g.s.depthRecord >= c.record ? 'met' : ''}`}>Needs a depth record of {c.record + 1}</span>}
        <button class={why ? '' : 'primary'} disabled={!!why} onClick={() => onMsg(g.build(k))}>Build {f.name}</button>
        {why && <span class="bp-why">{why}</span>}
      </div>
    </div>
  );
}

function Cost({ c }: { c: { gold: number; scrap: number } }) {
  return <span class="fac-cost"><GoldIcon />{c.gold}{c.scrap > 0 && <><ScrapIcon />{c.scrap}</>}</span>;
}

/** A built facility: its level, what it gives now, and the next level's offer. */
function FacilityHead({ g, k, onMsg }: { g: Game; k: Building; onMsg: (m: string | null) => void }) {
  const f = FAC[k];
  const lv = g.s.buildings[k];
  const c = g.buildCost(k);
  const why = g.buildError(k);
  const now: string[] = k === 'forge'
    ? [`Tempers any item to tier ${g.currentTier()}, the deepest tier reached.`,
      lv >= 3 ? 'Rerolls affixes on Uncommon, Rare and Epic items.' : `Rerolls affixes on ${['', 'Uncommon', 'Uncommon and Rare'][lv]} items. Level ${lv + 1} adds ${['', 'Rare', 'Epic'][lv]}.`,
      `Forge costs −${Math.round((1 - Math.pow(1 - TUNING.forge.levelCut, lv)) * 100)}%.`]
    : k === 'quartermaster'
      ? [`Pack: ${E.packSize + lv * E.qmPackSlots} slots.`, `Healing after fights: +${Math.round(lv * E.qmHeal * 100)}%.`, `Gold from every source: +${Math.round(lv * E.qmGold * 100)}%.`]
      : [`Shortcuts open up to tier ${lv + 1} (depth ${lv * 10 + 1}).`, 'Pick where the next run starts below.'];
  const next: string = k === 'forge'
    ? (lv < 3 ? `Level ${lv + 1}: rerolls ${['', 'Rare', 'Epic'][lv]} items, and 10% off what's left.` : `Level ${lv + 1}: 10% off what's left of Forge costs.`)
    : k === 'quartermaster' ? `Level ${lv + 1}: +5 pack slots, +2% healing, +10% Gold.`
      : `Level ${lv + 1}: a shortcut to tier ${lv + 2} (depth ${(lv + 1) * 10 + 1}).`;
  return (
    <div class="facility">
      <div class="panel-head">
        <span class="ph-icon"><CampIcon k={k} /></span>
        <div class="ph-text"><div class="ph-name">{f.name}</div><div class="ph-sub">{f.sub}</div></div>
        <div class="ph-level">Level <b>{lv}</b></div>
      </div>
      <div class="fac-now">
        <div class="tl">Now</div>
        <ul>{now.map((t) => <li>{t}</li>)}</ul>
      </div>
      <div class={`up-offer ${why ? '' : 'ready'}`}>
        <div class="up-text"><span class="tl">Upgrade</span><span>{next}</span></div>
        <Cost c={c} />
        <button class={why ? '' : 'primary'} disabled={!!why} title={why ?? undefined} onClick={() => onMsg(g.build(k))}>Upgrade</button>
        {why && <span class="bp-why">{why}</span>}
      </div>
    </div>
  );
}

/** The Forge's bench: every item, worn first (by character), then the pack. Temper, and reroll an affix. */
function ForgeBench({ g, onMsg }: { g: Game; onMsg: (m: string | null) => void }) {
  const worn: { who: string; it: Item }[] = [];
  for (const id of [...g.s.party, ...g.s.unlocked.filter((x) => !g.s.party.includes(x))]) {
    for (const it of Object.values(g.s.heroes[id].gear)) if (it) worn.push({ who: g.heroName(id), it });
  }
  const pack = g.s.pack.map((it) => ({ who: 'Pack', it }));
  const tier = g.currentTier();
  const row = ({ who, it }: { who: string; it: Item }) => {
    const tc = g.temperCost(it);
    const tWhy = g.temperError(it);
    const rWhy = g.rerollError(it);
    const canReroll = it.affixes.length > 0 && it.rarity !== 'unique';
    return (
      <div class={`bench-row rar-edge-${it.rarity}`}>
        <div class={`gear-icon rar-${it.rarity}`}><ItemIcon base={it.base} /></div>
        <div class="bench-info">
          <div class="gear-slotname">{who} · {RARITY_NAME[it.rarity]} · tier {it.tier}</div>
          <div class="gear-name"><ItemName it={it} tag={false} /></div>
          <ItemLines it={it} />
          {canReroll && (
            <div class="rerolls">
              <span class="tl">Reroll</span>
              {sortedAffixes(it).map(({ a, i }) => (
                <button class="reroll" disabled={!!rWhy} title={rWhy ?? `Reroll ${affixText(a, it.tier)} into a new ${AFFIXES[a.k].special ? 'special ' : ''}${AFFIXES[a.k].side} for ${g.rerollCost(it)} Scrap`} onClick={() => onMsg(g.reroll(it.id, i))}>
                  ↻ {affixText(a, it.tier)}
                </button>
              ))}
              {rWhy ? <span class="bp-why">{rWhy}</span> : <span class="fac-cost small"><ScrapIcon />{g.rerollCost(it)}</span>}
            </div>
          )}
        </div>
        <div class="bench-actions">
          {it.tier < tier ? (
            <button disabled={!!tWhy} title={tWhy ?? (g.temperWarning(it) ? `Temper to tier ${tier}. ${g.temperWarning(it)}.` : `Temper to tier ${tier}`)} onClick={() => onMsg(g.temper(it.id))}>
              Temper<span class="btn-cost"><ScrapIcon />{tc.scrap}{tc.shards > 0 && <><ShardIcon />{tc.shards}</>}</span>
            </button>
          ) : <span class="stamp">Tier {tier}</span>}
        </div>
      </div>
    );
  };
  return (
    <div class="bench">
      <h4>Worn</h4>
      {worn.map(row)}
      <h4>Pack</h4>
      {pack.length ? pack.map(row) : <div class="muted small">The pack is empty.</div>}
    </div>
  );
}

/** The Waygate's shortcuts: choose the tier the next run starts at. */
function Shortcuts({ g }: { g: Game }) {
  const deepest = g.deepestShortcut();
  const tiers = Array.from({ length: deepest }, (_, i) => i + 1);
  return (
    <div class="shortcuts">
      <h4>Next run starts at</h4>
      {g.s.falls === 0 && <div class="muted small">The first run always starts at the top.</div>}
      <div class="sc-list" role="radiogroup">
        {tiers.map((t) => {
          const cost = g.shortcutCost(t);
          const why = g.shortcutError(t);
          const on = g.s.startTier === t;
          return (
            <button role="radio" aria-checked={on} class={`sc ${on ? 'on' : ''}`} disabled={g.s.falls === 0} title={why ?? undefined} onClick={() => g.setStartTier(t)}>
              <span class="sc-tier">Tier {t}</span>
              <span class="sc-depth">Depth {(t - 1) * 10 + 1}</span>
              <span class={`sc-cost ${why ? 'short' : ''}`}>{cost ? <><ShardIcon />{cost}</> : 'Free'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
