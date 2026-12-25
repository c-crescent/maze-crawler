import { useState } from 'preact/hooks';
import { SOUL_CORE } from '../data/currencies';
import { MAX_SKILL_LEVEL, skillXpAt } from '../data/economy';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, skillNeeds, SUPPORTS, workingLevel, type SkillId, type SupportId } from '../data/skills';
import { extraLevels } from '../rules/character';
import { statsFor, type GameState } from '../rules/game';
import { isScroll, type Scroll } from '../rules/items';
import { worthOf, partWith } from '../rules/merchant';
import { activeSupports, buy, buyProblem, coreProblem, findScroll, homeOf, isSupport, levelFor, levelNeeded, moveProblem, moveScroll, nameOf, priceOf, scrollLevel, SCROLL_IDS, supportFitsPlace, tierOf, useSoulCore, type Spot } from '../rules/scrolls';
import { discard, type Place } from '../rules/game';
import { Bar, Coin, Fit, Head, n, SureButton } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { DETAIL } from './NumbersScreen';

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
export const iconOf = (id: SkillId | SupportId) => (isSupport(id) ? `support:${SUPPORTS[id].icon}` : skillInfo(id).icon);
export const scrollIcon = (s: Scroll) => iconOf(s.scroll);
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

/** "in place 2", for telling where a scroll went. */
export const spotName = (to: Spot) => (to.at === 'skill' ? `in place ${to.place + 1}` : to.at === 'support' ? `on the skill in place ${to.place + 1}` : to.at === 'spare' ? 'in a spare place, and gains XP there' : `in the ${to.at}`);

/** Why a scroll in use does nothing right now, or null. */
export function idle(g: GameState, s: Scroll, spot: Spot): string | null {
  if (spot.at === 'skill') return skillWarning(g, s.scroll as SkillId);
  if (spot.at !== 'support') return null;
  if (!g.skills[spot.place]!.skill) return 'Inactive: this place has no skill.';
  if (activeSupports(g, spot.place).includes(s)) return null;
  return supportFitsPlace(g, spot.place, s.scroll as SupportId) ? 'Inactive: no open slot.' : 'Inactive: it doesn’t fit this skill.';
}

/** A scroll, with everything you can do with it. `aim`: the place you picked before it, if it fits. */
export function ScrollPreview({ g, s, at, aim, look, note, act }: { g: GameState; s: Scroll; at: Place | 'skill' | 'support' | 'spare'; aim?: Spot | null; look?: boolean; note: unknown; act: (f: () => string | null | void, text: string) => void }) {
  const hot = useHot();
  const name = nameOf(s.scroll);
  const support = isSupport(s.scroll);
  const spot = findScroll(g, s.id)!.spot;
  const used = at === 'skill' || at === 'support';
  const home = homeOf(g);
  const uses = g.skills.map((p, place) => ({ place, p, to: { at: support ? 'support' : 'skill', place } as Spot }))
    .filter(({ p, to, place }) => !('place' in spot && spot.place === place) && (!support || (p.skill && supportFitsPlace(g, place, s.scroll as SupportId))) && !/Another place/.test(moveProblem(g, s.id, to) ?? ''));
  const spare = moveProblem(g, s.id, { at: 'spare' });
  const early = tierOf(s.scroll) > g.level;
  const go = (to: Spot) => act(() => moveScroll(g, s.id, to), `${name} is ${spotName(to)}.`);
  const off = idle(g, s, spot);
  const warn = support ? null : skillWarning(g, s.scroll as SkillId);
  const core = at === 'skill' && !!g.purse.currencies.soulCore && !s.corrupted && scrollLevel(s) >= MAX_SKILL_LEVEL;
  const aimed = aim?.at === 'skill' ? g.skills[aim.place]!.skill : aim?.at === 'support' ? g.skills[aim.place]!.supports.find((x) => x.scroll === s.scroll) ?? g.skills[aim.place]!.supports.find((x) => x.id === aim.instead) : null;
  const move1 = (to: 'bag' | 'stash', text: string) => { const why = moveProblem(g, s.id, { at: to }); return <button {...hot('move')} disabled={!!why} title={why ?? undefined} onClick={() => go({ at: to })}><Fit now={why ? 1 : 0} all={[text, 'Bag full']} /><Kbd id="move" /></button>; };
  return (
    <section class="preview scroll" aria-label={name} key={s.id}>
      <header><Icon name={scrollIcon(s)} size={56} /><div><h2 class={s.over ? 'gold' : 'name-scroll'}>{name}</h2><p>{scrollLine(s)}</p></div></header>
      <div class="preview-body">
        <div class="facts">{scrollLevel(s) < MAX_SKILL_LEVEL && <Progress s={s} />}<Marks s={s} /><p>{describe(s.scroll, worksAt(g, s))}</p>{support && <p class="small">Fits {SUPPORTS[s.scroll as SupportId].supports.join(', ')} skills</p>}<p><Needs g={g} id={s.scroll} level={scrollLevel(s)} /></p><p><Works g={g} s={s} /></p>
          {(off ?? warn) && <p class="problems">{off ?? warn}{warn && ' You can still fight with your other skills.'}</p>}
          {(used || at === 'spare') && <p class="small">{used ? 'In use' : 'In a spare place'}, and gaining XP.</p>}</div>
        <div class="versus">
          {aim && aimed && <p>Instead of {nameOf(aimed.scroll)}, level {scrollLevel(aimed)}</p>}
          {!early && !look && !aim && (uses.length > 0 || (support && !used)) && <div class="swaps"><p>{used ? 'Move it' : support ? 'Support a skill with it' : 'Use it'}</p>
            <div>{uses.map(({ place, p, to }) => {
              const why = moveProblem(g, s.id, to);
              const old = support ? p.supports.find((x) => x.scroll === s.scroll) : p.skill;
              return <button key={place} class="small-button" disabled={!!why} title={why ?? undefined} onClick={() => go(to)}>
                {support ? nameOf(p.skill!.scroll) : `Place ${place + 1}`}<span class="small block">{why ?? (old ? `${at === 'skill' ? 'Swap with' : 'Instead of'} ${support ? 'your copy' : nameOf(old.scroll)}, level ${scrollLevel(old)}` : support ? 'Free slot' : 'Empty')}</span></button>;
            })}</div>
            {support && !uses.length && <p class="small">None of your skills can use it.</p>}</div>}
        </div>
      </div>
      {note as never}
      {!look && <footer>
        {aim && <button class="primary" {...hot('equip')} onClick={() => go(aim)}>{aim.at === 'skill' ? `Use in place ${aim.place + 1}` : aim.at === 'support' ? 'Use in this slot' : 'Keep as a spare'}<Kbd id="equip" /></button>}
        {used || at === 'spare' ? (() => { const why = moveProblem(g, s.id, { at: home }); return <button class={aim ? '' : 'primary'} {...(aim ? {} : hot('equip'))} disabled={!!why} title={why ?? undefined} onClick={() => go({ at: home })}><Fit now={why ? 1 : 0} all={['Take it out', 'Bag full']} />{!aim && <Kbd id="equip" />}</button>; })() : null}
        {at !== 'spare' && aim?.at !== 'spare' && <button class={used || aim ? '' : 'primary'} {...(used ? hot('move') : aim ? {} : hot('equip'))} disabled={!!spare} title={spare ?? undefined} onClick={() => go({ at: 'spare' })}><Fit now={early ? 2 : spare ? 1 : 0} all={['Keep as a spare', 'Spares are full', `Needs level ${tierOf(s.scroll)}`]} />{(used || !aim) && <Kbd id={used ? 'move' : 'equip'} />}</button>}
        {at === 'loot' && move1('bag', 'Take')}
        {at === 'bag' && !g.delve && move1('stash', 'Put in the stash')}
        {at === 'stash' && move1('bag', 'Put in the bag')}
        {core && (coreProblem(g, s) ? <p class="small">Soul Core: {coreProblem(g, s)!.toLowerCase()}.</p>
          : <SureButton class="part" sure="Corrupt it for good?" onClick={() => act(() => useSoulCore(g, s.id), `${name} is corrupted.`)}>Use a Soul Core, {g.purse.currencies.soulCore} left</SureButton>)}
        {(at === 'bag' || at === 'stash' || at === 'loot') && (g.delve ? at !== 'stash' && <SureButton class="part" sure="Throw it away?" onClick={() => act(() => discard(g, at, s.id), `${name} is gone.`)}>Discard</SureButton>
          : <SureButton class="part" hotkey="sell" sure="Sell it for good?" onClick={() => act(() => partWith(g, at, s.id, 'sell'), `${name} is sold for ${worthOf(s)} Gold.`)}>Sell: {n(worthOf(s))} Gold</SureButton>)}
      </footer>}
    </section>
  );
}

/** Words the search finds a scroll by: "support", or the attributes a skill asks for. */
export const scrollWords = (s: Scroll) => (isSupport(s.scroll) ? 'Support' : `Skill ${ids(ATTRIBUTES).filter((a) => asksFor(s.scroll as SkillId, a)).map((a) => ATTRIBUTES[a]).join(' ')}`);

/** The merchant's second tab: every scroll, at level 1. */
export function SkillWares({ g, commit }: { g: GameState; commit: () => void }) {
  const [asks, setAsks] = useState<Attribute | null>(null);
  const [said, setSaid] = useState('');
  const all: (SkillId | SupportId)[] = SCROLL_IDS;
  const kind = (id: SkillId) => (id in MAIN_SKILLS ? 'Made to be a main skill' : id in SECONDARY_SKILLS ? 'Made to go beside one' : '');
  const owned = new Map<string, number>();
  for (const s of [...g.skills.flatMap((p) => [...(p.skill ? [p.skill] : []), ...p.supports]), ...g.spare, ...g.bag.filter(isScroll), ...g.stash.filter(isScroll)]) owned.set(s.scroll, (owned.get(s.scroll) ?? 0) + 1);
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
                <Coin icon={iconOf(id)} class={have ? 'on' : ''} />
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
