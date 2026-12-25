import { useState } from 'preact/hooks';
import { supportSlots } from '../data/builds';
import { SOUL_CORE } from '../data/currencies';
import { MAX_SKILL_LEVEL, skillXpAt, SPARE_PLACES } from '../data/economy';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, skillNeeds, SUPPORTS, workingLevel, type SkillId, type SupportId } from '../data/skills';
import { extraLevels } from '../rules/character';
import { statsFor, type GameState } from '../rules/game';
import { isScroll, type Scroll } from '../rules/items';
import { worthOf, partWith } from '../rules/merchant';
import { buy, buyProblem, coreProblem, homeOf, isSupport, levelFor, levelNeeded, moveProblem, moveScroll, nameOf, priceOf, putAway, scrollLevel, SCROLL_IDS, supportFitsPlace, tierOf, useSoulCore, type Spot } from '../rules/scrolls';
import { discard, move, type Place } from '../rules/game';
import { Bar, Coin, Fit, Head, n, SureButton } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { DETAIL } from './NumbersScreen';

type Props = { g: GameState; commit: () => void; onBack: () => void };
const ids = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];

/** Why a skill can't be used with what you wear, or null. */
export function skillWarning(g: GameState, skill: SkillId): string | null {
  const info = skillInfo(skill);
  const s = statsFor(g);
  if (info.needsShield && !s.hasShield) return 'Needs a shield.';
  if (info.weapons && !s.weapons.every((w) => info.weapons!.includes(w.type))) return `Needs a ${info.weapons.join(', ')}.`;
  return null;
}

const ATTRIBUTES = { strength: 'Strength', dexterity: 'Dexterity', intelligence: 'Intelligence' } as const;
type Attribute = keyof typeof ATTRIBUTES;
const asksFor = (id: SkillId, a: Attribute) => a in (skillInfo(id).asks ?? { strength: 1 });
/** Which skills to show, by the attribute they ask for. */
function AttributeFilter({ value, onPick }: { value: Attribute | null; onPick: (a: Attribute | null) => void }) {
  return <div class="choice asks" role="group" aria-label="Skills that need"><div>{([null, ...ids(ATTRIBUTES)] as (Attribute | null)[]).map((a) => <button key={a ?? 'all'} class="small-button" aria-pressed={value === a} onClick={() => onPick(a)}>{a ? ATTRIBUTES[a] : 'All skills'}</button>)}</div></div>;
}

// ---------- One scroll ----------
/** The level it works at now: your level and attributes hold it back, gear can raise a skill. */
function worksAt(g: GameState, s: Scroll): number {
  const level = levelFor(s, g.level);
  if (isSupport(s.scroll)) return level;
  const stats = statsFor(g);
  return workingLevel(s.scroll, level, stats) + extraLevels(stats, s.scroll);
}
export const scrollIcon = (s: Scroll) => (isSupport(s.scroll) ? 'support' : skillInfo(s.scroll).icon);
/** What it asks for at its level, red when you're short, with the level it works at now (AD2 a, SB5 a). */
function Needs({ g, id, level }: { g: GameState; id: SkillId | SupportId; level: number }) {
  const s = statsFor(g);
  const asks: { text: string; short: boolean }[] = [];
  const own = Math.max(levelNeeded(level), tierOf(id));
  if (own > 1) asks.push({ text: `level ${own}`, short: g.level < own });
  if (!isSupport(id)) for (const [a, x] of Object.entries(skillNeeds(id, level)) as [Attribute, number][]) asks.push({ text: `${x} ${ATTRIBUTES[a]}`, short: s[a] < x });
  if (!asks.length) return <span class="needs">Needs nothing yet</span>;
  return <span class="needs">Needs {asks.map((a, i) => <>{i > 0 && (i === asks.length - 1 ? ' and ' : ', ')}<span class={a.short ? 'problems' : ''}>{a.text}</span></>)}</span>;
}
/** Only said when it isn't simply its own level. */
function Works({ g, s }: { g: GameState; s: Scroll }) {
  const [own, now] = [scrollLevel(s), worksAt(g, s)];
  return now === own ? null : <span class={`needs ${now < own ? 'problems' : 'up'}`}>{now < own ? `You’re short, so it works at level ${now}` : `Your gear raises it to level ${now}`}</span>;
}
function Progress({ s }: { s: Scroll }) {
  const l = scrollLevel(s);
  if (l >= MAX_SKILL_LEVEL) return <b class={s.over ? 'gold' : ''}>Level {l}</b>;
  const from = skillXpAt(l);
  return <span class="progress"><b>Level {l}</b><Bar value={s.xp - from} max={skillXpAt(l + 1) - from} kind="xp" label={`XP to level ${l + 1}`} /></span>;
}
/** Corruption, and what a Soul Core put in it. */
function Marks({ s }: { s: Scroll }) {
  if (!s.corrupted) return null;
  return <p class="marks"><span class="tag corrupted">Corrupted</span>{s.core && <span>Soul Core: {SUPPORTS[s.core].name}, level {SOUL_CORE.level}. {SUPPORTS[s.core].text(SOUL_CORE.level)}</span>}</p>;
}
const describe = (id: SkillId | SupportId, level: number) => (isSupport(id) ? `${SUPPORTS[id].text(level)}. Mana cost ×${SUPPORTS[id].mana}.` : `${skillInfo(id).text} ${DETAIL[id](level)}.`);
/** One line for lists: level, and what's special about it. */
export const scrollLine = (s: Scroll) => `${isSupport(s.scroll) ? 'Support' : 'Skill'} scroll, level ${scrollLevel(s)}${s.corrupted ? ', corrupted' : ''}`;
export const scrollFacts = (s: Scroll): string[] => [describe(s.scroll, scrollLevel(s)), ...(s.core ? [`Soul Core: ${SUPPORTS[s.core].name}`] : [])];

/** A scroll in the bag, the stash or the loot, with everything you can do with it. */
export function ScrollPreview({ g, s, at, look, note, act }: { g: GameState; s: Scroll; at: Place; look?: boolean; note: unknown; act: (f: () => string | null | void, text: string) => void }) {
  const hot = useHot();
  const name = nameOf(s.scroll);
  const support = isSupport(s.scroll);
  const spots = g.skills.map((p, place) => ({ place, p, to: { at: support ? 'support' : 'skill', place } as Spot }));
  const uses = spots.filter(({ p, to, place }) => (support ? p.skill && supportFitsPlace(g, place, s.scroll as SupportId) : true) && !/Another place/.test(moveProblem(g, s.id, to) ?? ''));
  const spare = moveProblem(g, s.id, { at: 'spare' });
  const early = tierOf(s.scroll) > g.level;
  return (
    <section class="preview scroll" aria-label={name} key={s.id}>
      <header><Icon name={scrollIcon(s)} size={56} /><div><h2 class={s.over ? 'gold' : 'name-scroll'}>{name}</h2><p>{scrollLine(s)}</p></div></header>
      <div class="preview-body">
        <div class="facts"><Progress s={s} /><Marks s={s} /><p>{describe(s.scroll, worksAt(g, s))}</p>{support && <p class="small">Fits {SUPPORTS[s.scroll as SupportId].supports.join(', ')} skills</p>}<p><Needs g={g} id={s.scroll} level={scrollLevel(s)} /></p><p><Works g={g} s={s} /></p></div>
        <div class="versus">
          {!early && !look && <div class="swaps"><p>{support ? 'Support a skill with it' : 'Use it'}</p>
            {uses.map(({ place, p, to }) => {
              const why = moveProblem(g, s.id, to);
              const old = support ? p.supports.find((x) => x.scroll === s.scroll) : p.skill;
              return <button key={place} class="small-button" disabled={!!why} title={why ?? undefined} onClick={() => act(() => moveScroll(g, s.id, to), `${name} is in use.`)}>
                {support ? nameOf(p.skill!.scroll) : `Place ${place + 1}`}<span class="small block">{why ?? (old ? `Instead of ${support ? 'your' : nameOf(old.scroll)}${support ? ' copy' : ''}, level ${scrollLevel(old)}` : support ? 'Free slot' : 'Empty')}</span></button>;
            })}
            {support && !uses.length && <p class="small">None of your skills can use it.</p>}</div>}
        </div>
      </div>
      {note as never}
      {!look && <footer>
        <button class="primary" {...hot('equip')} disabled={!!spare} title={spare ?? undefined} onClick={() => act(() => moveScroll(g, s.id, { at: 'spare' }), `${name} is in a spare place, and gains XP there.`)}><Fit now={early ? 2 : spare ? 1 : 0} all={['Keep as a spare', 'Spares are full', `Needs level ${tierOf(s.scroll)}`]} /><Kbd id="equip" /></button>
        {at === 'loot' && <button {...hot('move')} disabled={!!moveProblem(g, s.id, { at: 'bag' })} onClick={() => act(() => move(g, 'loot', 'bag', s.id), `${name} is in the bag.`)}><Fit now={moveProblem(g, s.id, { at: 'bag' }) ? 1 : 0} all={['Take', 'Bag full']} /><Kbd id="move" /></button>}
        {at === 'bag' && !g.delve && <button {...hot('move')} onClick={() => act(() => move(g, 'bag', 'stash', s.id), `${name} is in the stash.`)}>Put in the stash<Kbd id="move" /></button>}
        {at === 'stash' && <button {...hot('move')} disabled={!!moveProblem(g, s.id, { at: 'bag' })} onClick={() => act(() => move(g, 'stash', 'bag', s.id), `${name} is in the bag.`)}><Fit now={moveProblem(g, s.id, { at: 'bag' }) ? 1 : 0} all={['Put in the bag', 'Bag full']} /><Kbd id="move" /></button>}
        {g.delve ? at !== 'stash' && <SureButton class="part" sure="Throw it away?" onClick={() => act(() => discard(g, at, s.id), `${name} is gone.`)}>Discard</SureButton>
          : <SureButton class="part" hotkey="sell" sure="Sell it for good?" onClick={() => act(() => partWith(g, at, s.id, 'sell'), `${name} is sold for ${worthOf(s)} Gold.`)}>Sell: {n(worthOf(s))} Gold</SureButton>}
      </footer>}
    </section>
  );
}

// ---------- The Skills screen ----------
type Free = { s: Scroll; where: string };
/** Scrolls you could reach for now and aren't using. */
const free = (g: GameState): Free[] => [
  ...g.spare.map((s) => ({ s, where: 'Spare' })), ...g.bag.filter(isScroll).map((s) => ({ s, where: 'Bag' })), ...(g.delve ? [] : g.stash.filter(isScroll).map((s) => ({ s, where: 'Stash' }))),
];
const look = (s: Scroll) => `${s.scroll} ${scrollLevel(s)} ${s.corrupted ?? ''} ${s.core ?? ''}`;
/** Best first, and copies that are alike only once. */
const distinct = (list: Free[]) => [...list].sort((a, b) => scrollLevel(b.s) - scrollLevel(a.s)).filter((x, i, all) => all.findIndex((y) => look(y.s) === look(x.s)) === i);

/** What a skill does and needs. Every skill you could pick keeps room for its text, so the buttons under it stay put. */
function SkillText({ g, s }: { g: GameState; s: Scroll }) {
  const id = s.scroll as SkillId;
  const warn = skillWarning(g, id);
  return (
    <span class="skill"><Coin icon={skillInfo(id).icon} size={84} class="on" /><div><div class="line"><h3>{nameOf(id)}</h3><Progress s={s} /></div><Marks s={s} /><p>{describe(id, worksAt(g, s))}</p><p><Needs g={g} id={id} level={scrollLevel(s)} /></p><p><Works g={g} s={s} /></p>
      {warn && <p class="problems">{warn} You can still fight with your other skills.</p>}</div></span>
  );
}

function PlaceEditor({ g, place, commit, asks }: { g: GameState; place: number; commit: () => void; asks: Attribute | null }) {
  const [said, setSaid] = useState('');
  const p = g.skills[place]!;
  const now = p.skill;
  const act = (error: string | null) => { setSaid(error ? `${error}.` : ''); if (!error) commit(); };
  const others = g.skills.flatMap((x, i) => (i !== place && x.skill ? [{ s: x.skill, where: `Place ${i + 1}` }] : []));
  const open = distinct(free(g).filter(({ s }) => !isSupport(s.scroll) && tierOf(s.scroll) <= g.level && !others.some((o) => o.s.scroll === s.scroll)));
  const options = [...(now ? [{ s: now, where: '' }] : []), ...others, ...open].sort((a, b) => SCROLL_IDS.indexOf(a.s.scroll) - SCROLL_IDS.indexOf(b.s.scroll));
  const shown = options.filter(({ s }) => !asks || asksFor(s.scroll as SkillId, asks) || s === now);
  const slots = supportSlots(g.level, place);
  const usable = !now ? [] : distinct(free(g).filter(({ s }) => isSupport(s.scroll) && tierOf(s.scroll) <= g.level && supportFitsPlace(g, place, s.scroll as SupportId)));
  const core = now && coreProblem(g, now);
  const support = (s: Scroll, on: boolean, where = '') => {
    const why = on ? null : moveProblem(g, s.id, { at: 'support', place });
    const copy = !on && p.supports.some((x) => x.scroll === s.scroll);
    const quiet = on && (!supportFitsPlace(g, place, s.scroll as SupportId) ? 'Inactive: it doesn’t fit this skill. ' : p.supports.indexOf(s) >= slots ? 'Inactive: no open slot. ' : '');
    return (
      <button key={s.id} aria-pressed={on} disabled={!!why} title={why ?? undefined} onClick={() => act(on ? putAway(g, s.id) : moveScroll(g, s.id, { at: 'support', place }))}>
        <Icon name={on ? 'check' : 'support'} size={26} /><span><span class="line"><b>{SUPPORTS[s.scroll as SupportId].name}</b><span class="elsewhere">{on ? '' : copy ? `${where}, instead of this one` : where}</span></span><span>{quiet}<span class={s.over ? 'gold' : ''}>Level {scrollLevel(s)}</span>{s.corrupted ? ', corrupted' : ''}: {SUPPORTS[s.scroll as SupportId].text(worksAt(g, s))}</span><Works g={g} s={s} /></span>
      </button>
    );
  };
  return (
    <section class="slot">
      <h2>{['First', 'Second', 'Third'][place]} place</h2>
      <div class="card">
        {options.length ? <Fit class="texts" now={now ? options.findIndex((o) => o.s === now) : options.length} all={[...options.map(({ s }) => <SkillText key={s.id} g={g} s={s} />), 'Empty. Pick a skill below.']} />
          : <p>Empty. The merchant at the entrance sells skills.</p>}
        {options.length > 0 && (
          <div class="picks" role="group" aria-label={`Skill in place ${place + 1}`}>
            {shown.map(({ s, where }) => <button key={s.id} aria-pressed={now === s} onClick={() => { if (now !== s) act(moveScroll(g, s.id, { at: 'skill', place })); }}><Coin icon={scrollIcon(s)} class={now === s ? 'on' : ''} />{nameOf(s.scroll)}<span class={`small ${s.over ? 'gold' : ''}`}>{s.corrupted ? '◆ ' : ''}{scrollLevel(s)}{where && `, ${where.toLowerCase()}`}</span></button>)}
            <button aria-pressed={!now} onClick={() => { if (now) act(putAway(g, now.id)); }}><Coin icon="none" class={now ? '' : 'on'} />Empty</button>
          </div>
        )}
        {now && !!g.purse.currencies.soulCore && !now.corrupted && scrollLevel(now) >= MAX_SKILL_LEVEL && (core ? <p class="small">Soul Core: {core.toLowerCase()}.</p>
          : <SureButton class="core" sure="Corrupt it for good?" onClick={() => act(useSoulCore(g, now.id))}>Use a Soul Core, {g.purse.currencies.soulCore} left</SureButton>)}
        {said && <p class="problems" role="status">{said}</p>}
        {(p.supports.length > 0 || usable.length > 0) && (
          <div class="supports">
            <div class="line"><h3>Supports</h3><span>{Math.min(p.supports.length, slots)} of {slots}</span></div>
            {p.supports.map((s) => support(s, true))}
            {usable.map(({ s, where }) => support(s, false, where))}
          </div>
        )}
      </div>
    </section>
  );
}

function SpareRow({ g, s, children }: { g: GameState; s: Scroll; children: unknown }) {
  return <div class="node"><Coin icon={scrollIcon(s)} /><span class="grow"><b class={s.over ? 'gold' : ''}>{nameOf(s.scroll)}</b><span class="kind">{scrollLine(s)}</span><Needs g={g} id={s.scroll} level={scrollLevel(s)} /></span><Progress s={s} />{children as never}</div>;
}
/** The five places that travel with you, and everything they could hold. */
function Spares({ g, commit }: { g: GameState; commit: () => void }) {
  const [more, setMore] = useState(false);
  const [said, setSaid] = useState('');
  const home = homeOf(g);
  const act = (error: string | null) => { setSaid(error ? `${error}.` : ''); if (!error) commit(); };
  const rest = free(g).filter((x) => x.where !== 'Spare').sort((a, b) => scrollLevel(b.s) - scrollLevel(a.s));
  return (
    <section class="spares">
      <div class="line"><h2>Spare places</h2><span>{g.spare.length} of {SPARE_PLACES}</span></div>
      <p class="small">Scrolls here travel with you, gain XP and are safe if you die. In the bag or the stash they gain nothing.</p>
      <div class="card">
        {g.spare.map((s) => <SpareRow key={s.id} g={g} s={s}><button class="small-button" onClick={() => act(moveScroll(g, s.id, { at: home }))}>To the {home}</button></SpareRow>)}
        {!g.spare.length && <p>All empty.</p>}
      </div>
      {said && <p class="problems" role="status">{said}</p>}
      {rest.length > 0 && <button class="link" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide' : 'Show'} the {rest.length} in your {g.delve ? 'bag' : 'bag and stash'}</button>}
      {more && <div class="card">{rest.map(({ s, where }) => { const why = moveProblem(g, s.id, { at: 'spare' }); return <SpareRow key={s.id} g={g} s={s}><button class="small-button" disabled={!!why} title={why ?? undefined} onClick={() => act(moveScroll(g, s.id, { at: 'spare' }))}>From the {where.toLowerCase()}</button></SpareRow>; })}</div>}
    </section>
  );
}

export function SkillsScreen({ g, commit, onBack }: Props) {
  const [asks, setAsks] = useState<Attribute | null>(null);
  const none = !free(g).length && g.skills.every((p) => !p.skill);
  return (
    <main class="page skills">
      <Head title="Skills" opener="skills" onBack={onBack} />
      {none ? <p>You own no skills yet. The merchant at the entrance sells them.</p> : <AttributeFilter value={asks} onPick={setAsks} />}
      <div class="slots">{[0, 1, 2].map((place) => <PlaceEditor key={place} g={g} place={place} commit={commit} asks={asks} />)}</div>
      <Spares g={g} commit={commit} />
      <div class="choice" role="group" aria-label="Melee enemies start">
        <h2>Melee enemies start</h2>
        <div>{([[0, 'Close'], [2, 'Far (2 steps)']] as const).map(([v, t]) => <button key={v} aria-pressed={g.start === v} onClick={() => { g.start = v; commit(); }}>{t}</button>)}</div>
      </div>
      <p class="small">Any skill fits any place. The first holds up to 5 supports, the others up to 3.</p>
    </main>
  );
}

/** The merchant's second tab: every scroll, at level 1. */
export function SkillWares({ g, commit }: Omit<Props, 'onBack'>) {
  const [asks, setAsks] = useState<Attribute | null>(null);
  const [said, setSaid] = useState('');
  const all: (SkillId | SupportId)[] = SCROLL_IDS;
  const kind = (id: SkillId) => (id in MAIN_SKILLS ? 'Made to be a main skill' : id in SECONDARY_SKILLS ? 'Made to go beside one' : '');
  const owned = new Map<string, number>();
  for (const s of [...g.skills.flatMap((p) => [...(p.skill ? [p.skill] : []), ...p.supports]), ...free(g).map((x) => x.s)]) owned.set(s.scroll, (owned.get(s.scroll) ?? 0) + 1);
  const pay = (id: SkillId | SupportId) => {
    const spot = buy(g, id);
    if (!spot) return;
    setSaid(`${nameOf(id)} is ${spot.at === 'skill' ? `in place ${spot.place + 1}` : spot.at === 'support' ? `on ${nameOf(g.skills[spot.place]!.skill!.scroll)}` : spot.at === 'spare' ? 'in a spare place' : 'in the stash'}.`);
    commit();
  };
  return (
    <div class="shop">
      <AttributeFilter value={asks} onPick={setAsks} />
      <p class="up said-line" role="status">{said || 'Every scroll is sold at level 1. You can own as many copies as you like.'}</p>
      {[1, 5, 10, 20, 35].map((tier) => (
        <section key={tier}>
          <h2>{tier === 1 ? 'From the start' : `From level ${tier}`}</h2>
          <div class="card wares">{all.filter((id) => tierOf(id) === tier && (!asks || (!isSupport(id) && asksFor(id, asks)))).map((id) => {
            const why = buyProblem(g, id);
            const have = owned.get(id) ?? 0;
            return (
              <div key={id} class={`node ${have ? 'on' : ''}`}>
                <Coin icon={isSupport(id) ? 'support' : skillInfo(id).icon} class={have ? 'on' : ''} />
                <span class="grow"><b>{isSupport(id) ? SUPPORTS[id].name : skillInfo(id).name}</b><span class="kind">{isSupport(id) ? `Support, fits ${SUPPORTS[id].supports.join(', ')}` : kind(id)}{have > 0 && `. You own ${have}`}</span><span>{describe(id, 1)}</span>{!isSupport(id) && <Needs g={g} id={id} level={1} />}</span>
                {why && why !== 'Not enough Gold' ? <span class="why">{why}</span> : <button class={why ? '' : 'primary'} disabled={!!why} title={why ?? undefined} aria-label={`Buy ${nameOf(id)} for ${priceOf(id)} Gold`} onClick={() => pay(id)}>{priceOf(id)} Gold</button>}
              </div>
            );
          })}</div>
        </section>
      ))}
    </div>
  );
}

/** Overreach asks which level 20 scroll you put at stake before the fight (docs/gdd/0.4/past-level-20.md). */
export function ReachScreen({ g, options, onStake, onBack }: { g: GameState; options: Scroll[]; onStake: (id: string) => void; onBack: () => void }) {
  const hot = useHot();
  const [id, setId] = useState<string | null>(null);
  const s = options.find((x) => x.id === id);
  return (
    <main class="page narrow reach">
      <Head title="Overreach" onBack={onBack} />
      <p class="lead">“It could be better. It could be worse. It won’t be bored.”</p>
      <p>Pick a level 20 scroll that’s with you. Win the fight, and it’s even odds: it becomes level 21, or it loses 1 to 3 levels. Either way it’s corrupted, and can never be put at stake again. If you flee or die, nothing happens to it.</p>
      <section class="card" aria-label="Your level 20 scrolls">
        {options.map((x) => <button key={x.id} class="node pick" aria-pressed={x.id === id} onClick={() => setId(x.id)}><Coin icon={scrollIcon(x)} class={x.id === id ? 'on' : ''} /><span class="grow"><b>{nameOf(x.scroll)}</b><span class="kind">Level {scrollLevel(x)}, {g.spare.includes(x) ? 'spare' : 'in use'}</span><span>{describe(x.scroll, 20)}</span><span class="gold">At 21: {isSupport(x.scroll) ? SUPPORTS[x.scroll].text(21) : DETAIL[x.scroll](21)}</span></span></button>)}
        {!options.length && <p>None of your scrolls here is level 20 and uncorrupted.</p>}
      </section>
      <button class="primary big" {...hot('go')} disabled={!s} onClick={() => s && onStake(s.id)}>{s ? `Stake ${nameOf(s.scroll)} and fight` : 'Pick a scroll'}<Kbd id="go" /></button>
    </main>
  );
}
