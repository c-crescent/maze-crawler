import { useState } from 'preact/hooks';
import { BENCH, BENCH_GROUPS, type ActionId, type BenchId, type Cost } from '../data/crafting';
import { CURRENCIES, CURRENCY_IDS } from '../data/currencies';
import type { GameState } from '../rules/game';
import {
  affixInfo, choiceProblem, chosenPool, chosenTier, craft, craftCost, craftProblem, findOwned, foresee, isCurrency, payProblem, possibleAffixes, rangeText, rollsOf, rollText, sideCap, sideCount,
  type AnyAffix, type AnyRoll, type Side,
} from '../rules/crafting';
import { GEAR_SLOTS, isFlask, isScroll, type Loot } from '../rules/items';
import { UNIQUES } from '../data/uniques';
import { Fit, Head, n, SureButton } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { baseLines, ItemButton, kindLine, kindOf, KINDS, lootIcon, lootName, lootTone, nameTone } from './Items';
import './bench.css';

const SIDES: [Side, string][] = [['prefix', 'Prefixes'], ['suffix', 'Suffixes']];
const ADDS: ActionId[] = ['kindle', 'fill', 'promote', 'forge', 'gamble', 'extend', 'reroll', 'grandExtend'];
/** Nothing random in these, so there's nothing to foresee. */
const CERTAIN: ActionId[] = ['holdPrefixes', 'holdSuffixes', 'clear', 'wipe'];
const nameOf = (a: ActionId) => (isCurrency(a) ? CURRENCIES[a].name : BENCH[a].name);
const costText = (c: Cost) => [...(c.gold ? [`${n(c.gold)} Gold`] : []), ...(c.scraps ? [`${n(c.scraps)} Scraps`] : []), ...(c.material ? [`${c.material} boss material`] : [])];

/** Everything you own, worn first. */
function owned(g: GameState): { x: Loot; where?: string }[] {
  return [
    ...GEAR_SLOTS.flatMap((s) => (g.worn[s] ? [{ x: g.worn[s] as Loot, where: 'Worn' }] : [])), ...g.flasks.map((x) => ({ x: x as Loot, where: 'Belt' })),
    ...g.bag.flatMap((x) => (isScroll(x) ? [] : [{ x, where: 'Bag' }])), ...g.stash.flatMap((x) => (isScroll(x) ? [] : [{ x }])),
  ];
}
const same = (a: AnyRoll, b: AnyRoll) => a.id === b.id && a.tier === b.tier && a.values.join() === b.values.join() && a.sealed === b.sealed;
/** Lines of `after` that `before` didn't have. */
const fresh = (before: Loot, after: Loot) => rollsOf(after).filter((a) => !rollsOf(before).some((b) => same(a, b)));

function Tags({ a }: { a: AnyRoll }) {
  return <>{a.crafted && <span class="tag">chosen</span>}{a.sealed && <span class="tag sealed">sealed</span>}</>;
}
/** Prefixes and suffixes apart, with how many places are taken. */
function Affixes({ x, lit }: { x: Loot; lit: readonly AnyRoll[] }) {
  const cap = Math.max(1, sideCap(x.rarity));
  return (
    <>{SIDES.map(([side, title]) => (
      <section key={side} class="side"><h3>{title}, {sideCount(x, side)} of {x.rarity === 'common' ? 0 : Math.max(cap, sideCount(x, side))}</h3>
        <ul>
          {rollsOf(x).filter((a) => affixInfo(x, a.id).kind === side).map((a) => <li key={a.id} class={lit.some((b) => same(a, b)) ? 'lit' : ''}>{rollText(x, a)}<Tags a={a} /></li>)}
          {(x.holds ?? []).filter((h) => h !== side).map((h) => <li key="hold">Holds the {h === 'prefix' ? 'prefixes' : 'suffixes'}<span class="tag">chosen</span></li>)}
        </ul></section>
    ))}</>
  );
}
/** Every affix the item could get, with its tiers. */
function EveryAffix({ x }: { x: Loot }) {
  const all = possibleAffixes(x);
  return (
    <>{SIDES.map(([side, title]) => (
      <section key={side} class="side every"><h3>{title}</h3>
        <ul>{all.filter((id) => affixInfo(x, id).kind === side).map((id) => (
          <li key={id}><b>{affixInfo(x, id).name}</b>
            {affixInfo(x, id).tiers.map((t, i) => <span key={i} class={t.at > x.level ? 'closed' : ''}>Level {t.at}: {rangeText(x, id, i)}</span>)}</li>
        ))}</ul></section>
    ))}<p class="small">Faded tiers need a higher item level.</p></>
  );
}

export function BenchScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const hot = useHot();
  const [kind, setKind] = useState('all');
  const [id, setId] = useState<string | null>(g.worn.weapon?.id ?? null);
  const [action, setAction] = useState<ActionId | null>(null);
  const [choice, setChoice] = useState<AnyAffix | undefined>();
  const [every, setEvery] = useState(false);
  const [lit, setLit] = useState<{ rolls: AnyRoll[]; innate: boolean }>({ rolls: [], innate: false });
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null);
  const forget = () => { setLit({ rolls: [], innate: false }); setSaid(null); };
  const x = id ? findOwned(g, id)?.item : undefined;
  const items = owned(g).filter((i) => kind === 'all' || kindOf(i.x) === kind);
  /** Why the chosen action can't be done to an item, money aside. */
  const problem = (y: Loot): string | null => (!action ? null : craftProblem(y, action) ?? (action !== 'add' || !choice ? null : chosenPool(y).includes(choice) ? choiceProblem(y, choice) : 'It can’t have this affix'));
  const why = !x ? 'Pick an item' : !action ? 'Pick what to do' : problem(x) ?? (action === 'add' && !choice ? 'Pick an affix' : payProblem(g, x, action));
  const seen = x && action && !CERTAIN.includes(action) ? foresee(x, action, choice) : null;
  const act = () => {
    if (!x || !action) return;
    const error = craft(g, x.id, action, choice);
    if (error) { setSaid({ text: `${error}.`, bad: true }); return; }
    const now = findOwned(g, x.id)!.item;
    const lost = rollsOf(x).filter((a) => !rollsOf(now).some((b) => b.id === a.id));
    setLit({ rolls: fresh(x, now), innate: !isFlask(x) && !isFlask(now) && x.innate !== now.innate });
    setSaid({ text: action === 'copy' ? 'The copy is in your stash.' : action === 'halve' ? 'The other half is in your stash.' : action === 'foresee' ? 'Pick an action to see what it would do.' : lost.length ? `Gone: ${lost.map((a) => rollText(x, a)).join('; ')}.` : 'Done.' });
    commit();
  };
  const label = !action ? 'Pick what to do' : action === 'add' ? 'Add it' : nameOf(action);
  const price = x && action && !isCurrency(action) ? costText(craftCost(x, action)).join(' and ') : '';
  const toggle = <button class="link" onClick={() => setEvery(!every)}>{every ? 'Back to the item' : action && ADDS.includes(action) ? 'What it can add: every affix and tier' : 'See every affix and tier'}</button>;
  const row = (a: ActionId, text: string) => {
    const left = isCurrency(a) ? g.purse.currencies[a] ?? 0 : 0;
    const bad = x ? craftProblem(x, a) : null;
    const costs = isCurrency(a) ? [`${left} left`] : x ? costText(craftCost(x, a)) : [];
    return (
      <button key={a} class={`act ${bad || (isCurrency(a) && !left) ? 'dim' : ''}`} aria-pressed={action === a} onClick={() => { setAction(a); setEvery(false); forget(); }}>
        <span><b>{nameOf(a)}</b><Fit now={bad ? 1 : 0} all={[text, bad && `${bad}.`]} /></span>
        <span class={`cost ${x && payProblem(g, x, a) ? 'problems' : ''}`}>{costs.map((c) => <span key={c}>{c}</span>)}</span>
      </button>
    );
  };
  return (
    <main class="page bench">
      <Head title="Crafting bench" opener="bench" onBack={onBack}>
        <div class="pills"><b class="pill">{n(g.gold)} Gold</b><b class="pill">{n(g.purse.scraps)} Scraps</b><b class="pill">{g.purse.material} boss material</b></div>
      </Head>
      <div class="bench-cols">
        <section class="tray owned">
          <header class="line"><h2>Your items</h2><span class="small">Worn, bag and stash</span></header>
          <div class="kinds" role="group" aria-label="Show">{KINDS.map(([k, name, icon]) => <button key={k} aria-label={name} title={name} aria-pressed={kind === k} onClick={() => setKind(k)}><Icon name={icon} size={20} /></button>)}</div>
          <div class="scroll"><div class="grid">{items.map((i) => (
            <ItemButton key={i.x.id} x={i.x} slot={i.where} dim={!!problem(i.x)} aria-pressed={i.x.id === id} onClick={() => { setId(i.x.id); forget(); }} />
          ))}</div>{!items.length && <p class="small">You own none of these.</p>}</div>
        </section>
        <div class="preview-col">
          {x ? (
            <section class={`preview ${lootTone(x)}`} aria-label={lootName(x)}>
              <header><Icon name={lootIcon(x)} size={56} /><div><h2 class={nameTone(x)}>{lootName(x)}</h2><p>{kindLine(x)}</p></div></header>
              <div class="preview-body" key={every ? 'every' : 'item'}>
                {every && toggle}
                {every ? <EveryAffix x={x} /> : (
                  <>
                    <ul class="base">{x.unique && <li class="effect">{UNIQUES[x.unique].effect}</li>}{baseLines(x).map((t, i, all) => <li key={i} class={lit.innate && i === all.length - 1 ? 'lit' : ''}>{t}</li>)}</ul>
                    <Affixes x={x} lit={lit.rolls} />
                    {seen && action && (
                      <div class="seen"><h3>Foreseen: {nameOf(action)}</h3>
                        {[seen.item, ...(seen.extra ? [seen.extra] : [])].map((y, i) => (
                          <div key={i}><b class={nameTone(y)}>{lootName(y)}</b><ul>{action === 'retouch' && <li>{baseLines(y).pop()}</li>}{rollsOf(y).map((a) => <li key={a.id}>{rollText(y, a)}<Tags a={a} /></li>)}{!rollsOf(y).length && <li>No affixes</li>}</ul></div>
                        ))}</div>
                    )}
                  </>
                )}
                {!every && toggle}
              </div>
              <div class="notes">
                {said && <p class={`said ${said.bad ? 'problems' : ''}`} role="status">{said.text}</p>}
                {why && action && <p class="problems why">{why}.</p>}
              </div>
              <footer>
                {action && isCurrency(action) && !why
                  ? <SureButton key={`${action}${x.id}`} class="primary big" hotkey="go" sure={`Use 1 ${nameOf(action)}? No way back.`} onClick={act}>Use {nameOf(action)}</SureButton>
                  : <button class="primary big" {...hot('go')} disabled={!!why} onClick={act}>{label}{price && ` for ${price}`}<Kbd id="go" /></button>}
              </footer>
            </section>
          ) : <section class="preview empty"><p>Pick an item to work on.</p></section>}
        </div>
        <section class="tray acts">
          <h2>What to do</h2>
          {BENCH_GROUPS.map(([title, ids]) => (
            <div key={title} class="group"><h3>{title}</h3>{ids.map((a: BenchId) => (
              <>{row(a, BENCH[a].text)}
                {a === 'add' && action === 'add' && x && !craftProblem(x, 'add') && (
                  <div class="pool" role="group" aria-label="Affixes to choose from">{SIDES.map(([side, name]) => {
                    const ids = chosenPool(x).filter((i) => affixInfo(x, i).kind === side);
                    return ids.length > 0 && <div key={side}><h4>{name}</h4>{ids.map((i) => {
                      const no = choiceProblem(x, i);
                      return <button key={i} class="small-button" aria-pressed={choice === i} disabled={!!no} title={no ?? undefined} onClick={() => { setChoice(i); forget(); }}>{rangeText(x, i, chosenTier(x, i))}</button>;
                    })}</div>;
                  })}</div>
                )}</>
            ))}</div>
          ))}
          <div class="group"><h3>Rare currencies</h3>{CURRENCY_IDS.filter((a) => a !== 'soulCore').map((a) => row(a, CURRENCIES[a].text))}</div>
        </section>
      </div>
    </main>
  );
}
