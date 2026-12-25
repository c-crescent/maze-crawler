import { useState } from 'preact/hooks';
import { BAG_SIZE, MAX_FLOOR, resale } from '../data/economy';
import { INVADERS } from '../data/enemies';
import { BOXES, EVENTS, RITUAL_ITEMS, SHRINE_FIGHTS, SHRINES, type FloorEvent } from '../data/events';
import { choices, currentLife, drinkLife, drinkProblem, enterFloor, hereId, isRare, bagFull, move, regionOf, statsFor, stepBack, walkPast, type FloorNode, type GameState } from '../rules/game';
import { CURRENCIES, CURRENCY_IDS } from '../data/currencies';
import { purseEmpty, type Purse } from '../rules/purse';
import { HEART_BEATEN } from '../data/enemies';
import { nameOf, overreachable, scrollLevel } from '../rules/scrolls';
import { ReachScreen } from './Skills';
import { canGamble, dropsBlueprint, settleRitual } from '../rules/events';
import { GEAR_SLOTS, usesLeft, type GearSlot } from '../rules/items';
import { Fit, Head, Meter, n, Panel, PurseLine, purseText, SureButton, Willow } from './common';
import { LevelLine, pointsToSpend, type Props } from './Hub';
import { Icon } from './icons';
import { Bag, LootRow, Preview, useGear } from './Items';
import { Kbd, useHot } from './hotkeys';
import { CHOICE_KEYS } from './keys';
import './events.css';

const NODE: Record<FloorNode['type'], { icon: string; name: string; text: string }> = {
  fight: { icon: 'fang', name: 'Fight', text: 'A few packs. You can flee.' },
  elite: { icon: 'horns', name: 'Elite', text: 'Harder, with better loot. No fleeing.' },
  boss: { icon: 'crown', name: 'Floor boss', text: 'No fleeing. Winning heals you fully.' },
};

/** What an event's door promises. */
function offerText(e: FloorEvent, floor: number, deepest: number): string {
  if (e.kind === 'lockbox') return e.box === 'scraps' ? `${n(2 * resale('rare', floor))} Scraps, instead of the usual loot.` : `${BOXES[e.box].name}: 2 at elite odds, instead of the usual loot.`;
  if (e.kind === 'ritual') return `Take 1 of ${RITUAL_ITEMS} items with a boss’s odds, instead of the usual loot.`;
  if (e.kind === 'shrine') return `${SHRINES[e.shrine].text} for your next ${SHRINE_FIGHTS} fights on this floor.`;
  if (e.kind === 'invasion') return `${INVADERS[e.group].name} and their retinue. ${dropsBlueprint(floor, deepest) ? 'A blueprint, on top of the usual loot.' : 'Too shallow for blueprints: the usual loot.'}`;
  if (e.kind === 'overreach') return 'Stake a level 20 scroll: it becomes level 21, or loses 1 to 3 levels. Corrupted either way.';
  return 'Stake something you wear: it’s copied, or destroyed.';
}
/** What a door shows: its icon, name and one line. */
function doorOf(x: FloorNode, floor: number, deepest: number, passing: boolean): { icon: string; name: string; text: string } {
  if (x.event) {
    const { icon, name } = EVENTS[x.event.kind];
    return x.cleared ? { icon: 'check', name, text: 'Nothing is left here. Walk through.' } : { icon, name, text: passing ? 'Walk past it. No fight, no reward.' : offerText(x.event, floor, deepest) };
  }
  if (x.cleared) return { icon: 'check', name: isRare(x) ? 'Rare fight' : NODE[x.type].name, text: 'Cleared. Walk through.' };
  return isRare(x) ? { ...NODE.fight, name: 'Rare fight', text: 'A tougher group and a pack. You can flee.' } : NODE[x.type];
}

/** The Gambler asks what you put at stake before the fight starts. */
function StakeScreen({ g, commit, onStake, onBack }: { g: GameState; commit: () => void; onStake: (slot: GearSlot) => void; onBack: () => void }) {
  const hot = useHot();
  const slots = GEAR_SLOTS.filter((s) => canGamble(g.worn[s]));
  // Nothing is picked for you, since a stray key mustn’t stake your weapon; and a double click only picks, it doesn’t take the item off.
  const worn = useGear(g, commit, null);
  const gear = { ...worn, quick: () => {} };
  const slot = slots.find((s) => g.worn[s]!.id === gear.pin);
  return (
    <main class="page stake">
      <Head title="The Gambler" onBack={onBack} />
      <p class="terms">Pick something you wear. Win the fight, and it’s even odds: a copy of it drops, or it’s destroyed. A copy can’t be crafted or gambled. If you flee, your item is safe.</p>
      <section class="items" aria-label="What you wear">
        {slots.map((s) => <LootRow key={s} gear={gear} x={g.worn[s]!} />)}
        {!slots.length && <p>You wear nothing the Gambler wants.</p>}
      </section>
      <Preview gear={gear} look />
      <button class="primary big" {...hot('go')} disabled={!slot} onClick={() => slot && onStake(slot)}>{slot ? `Stake ${g.worn[slot]!.name} and fight` : 'Pick something you wear'}<Kbd id="go" /></button>
    </main>
  );
}

export function FloorScreen({ g, commit, open, onGo, onLeave }: Props & { onGo: (id: number, stake?: string) => void; onLeave: () => void }) {
  const hot = useHot();
  const [passing, setPassing] = useState(false);
  const [staking, setStaking] = useState<number | null>(null);
  const d = g.delve!;
  const region = regionOf(g, d.floor)!;
  const s = statsFor(g);
  const life = currentLife(g);
  const here = hereId(d);
  const next = d.bossBeaten ? [] : choices(d);
  const why = drinkProblem(g);
  const uses = g.flasks.filter((f) => f.flask === 'life').reduce((a, f) => a + usesLeft(f), 0);
  const back = () => { stepBack(g); commit(); };
  const points = pointsToSpend(g);
  const events = next.filter((x) => x.event && !x.cleared);
  const pass = (x: FloorNode) => { walkPast(g, x.id); setPassing(false); commit(); };
  const enter = (x: FloorNode) => {
    const event = x.cleared ? undefined : x.event;
    if (event && passing) return pass(x);
    if (event?.kind === 'gambler' || event?.kind === 'overreach') { setStaking(x.id); scrollTo(0, 0); } else onGo(x.id);
  };
  if (staking !== null && d.nodes[staking]!.event?.kind === 'overreach') return <ReachScreen g={g} options={overreachable(g)} onBack={() => setStaking(null)} onStake={(id) => onGo(staking, id)} />;
  if (staking !== null) return <StakeScreen g={g} commit={commit} onBack={() => setStaking(null)} onStake={(slot) => onGo(staking, slot)} />;
  return (
    <main class="page floor">
      <header class="head"><div><h1>Floor {d.floor}</h1><p>{region.name}</p></div><b class="pill">{n(d.gold)} Gold carried</b></header>
      <PurseLine purse={d.purse} carried />
      {d.shrine && <p class="purse">Shrine: {SHRINES[d.shrine.id].text}, {d.shrine.left} fight{d.shrine.left === 1 ? '' : 's'} left</p>}
      <section class="body-line" aria-label="You">
        <div>
          <Meter name="Life" text={`${n(life)} / ${n(s.maxLife)}`} value={life} max={s.maxLife} kind="life tall" label="Your life" />
          <LevelLine g={g} />
        </div>
        <button class="flask life" disabled={!!why} title={why ?? 'Drink a life flask'} {...hot('life')} aria-label={`Drink a life flask, ${uses} left`} onClick={() => { if (drinkLife(g)) commit(); }}><Icon name="flask" size={26} /><span>{uses}</span><Kbd id="life" /></button>
      </section>

      {d.bossBeaten ? (
        <section class="card beaten">
          <h2>The boss is beaten</h2>
          <p>{d.floor >= MAX_FLOOR ? 'There is nothing below this. You can come back as often as you like.' : 'You’re healed, and your flasks are full.'}</p>
          {d.floor < MAX_FLOOR && <button class="primary big" {...hot('go')} onClick={() => { enterFloor(g, d.floor + 1); commit(); }}>Go down to floor {d.floor + 1}<Kbd id="go" /></button>}
        </section>
      ) : (
        <section class="where" aria-label="Where to go">
          <h2>{passing ? 'Walk past which?' : here === null ? 'Pick a way in' : 'Where next?'}</h2>
          {here === null && <p class="region">{region.text}</p>}
          {events.length > 0 && <p class="region">Events. Each is a rare fight with something extra. Win one, and the others are gone.</p>}
          {events.some((x) => x.event!.kind === 'invasion') && <p class="region"><i>Something fell from a better place. It would like to go back, through you.</i></p>}
          <div class={`fold doors of-${next.length}`}>
            {next.map((x, i) => ({ x, i, door: doorOf(x, d.floor, g.deepest, passing) })).map(({ x, i, door }) => (
              <Panel key={x.id}>
                <button class={`door to-${x.type} ${x.event ? 'to-event' : ''} ${x.cleared ? 'cleared' : passing && x.event ? 'passing' : ''}`} {...hot(CHOICE_KEYS[i])} onClick={() => enter(x)}>
                  <Willow /><Icon name={door.icon} size={60} /><b>{door.name}</b><span>{door.text}</span><Kbd id={CHOICE_KEYS[i]} />
                </button>
              </Panel>
            ))}
          </div>
          {events.length > 0 && <button class="walk" {...hot('walk')} aria-pressed={passing} onClick={() => (events.length === 1 ? pass(events[0]!) : setPassing(!passing))}><Fit now={passing ? 1 : 0} all={['Walk past', 'Stay and look']} /><Kbd id="walk" /></button>}
        </section>
      )}
      <div class="leave">
        {here !== null && !d.bossBeaten && <button class="step-back" {...hot('back')} onClick={back}><Icon name="flee" size={24} /><b>Step back</b><span>To the last crossing. Free.</span><Kbd id="back" /></button>}
        <SureButton class="link" hotkey="leave" sure="End this delve and keep everything?" onClick={onLeave}>Return to the entrance</SureButton>
        {!d.bossBeaten && <p class="small">Returning is free, but this floor starts over with a new map.</p>}
      </div>
      <nav class="menu">
        <button {...hot('gear')} onClick={() => open('gear')}><Icon name="body" size={26} />Gear ({g.bag.length})<Kbd id="gear" /></button>
        <button {...hot('skills')} onClick={() => open('skills')}><Icon name="smite" size={26} />Skills<Kbd id="skills" /></button>
        <button {...hot('passives')} onClick={() => open('passives')}><Icon name="tree" size={26} />Passives{points > 0 && <b class="badge" aria-label={`${points} points to spend`}>{points}</b>}<Kbd id="passives" /></button>
      </nav>
    </main>
  );
}

/** Scraps, boss material and rare currencies from the fight. They need no picking up. */
function Found({ purse }: { purse: Purse }) {
  return (
    <>
      {purse.scraps > 0 && <p class="card found"><b>{n(purse.scraps)} Scraps</b>For crafting at the bench.</p>}
      {purse.material > 0 && <p class="card found"><b>{purse.material} boss material</b>For holding affixes at the bench, and for taking back every passive at once.</p>}
      {purse.blueprints > 0 && <p class="card found"><b>{purse.blueprints} blueprint{purse.blueprints === 1 ? '' : 's'}</b>The merchant turns enough of them into a Unique.</p>}
      {CURRENCY_IDS.filter((id) => purse.currencies[id]).map((id) => <p key={id} class="card found"><b>{CURRENCIES[id].name}</b>{CURRENCIES[id].text}</p>)}
    </>
  );
}

/** What an event did, in words. */
function EventNote({ r }: { r: NonNullable<GameState['result']> }) {
  if (r.gamble) return <p class="card found"><b>{r.gamble.item.name}</b>{r.gamble.copied ? 'The Gambler sighs and hands you a copy.' : 'The Gambler wins. It’s gone.'}</p>;
  if (r.overreach) {
    const { scroll, worked, lost } = r.overreach;
    return <p class="card found"><b class={worked ? 'gold' : ''}>{nameOf(scroll.scroll)}, level {scrollLevel(scroll)}</b>{worked ? '“It has learned something it shouldn’t have.”' : '“It has forgotten something. It won’t say what.”'} {worked ? 'It’s corrupted now.' : `It lost ${lost} level${lost === 1 ? '' : 's'}, and is corrupted now.`}</p>;
  }
  if (r.event?.kind === 'shrine') return <p class="card found"><b>{SHRINES[r.event.shrine].text}</b>For your next {SHRINE_FIGHTS} fights on this floor.</p>;
  return null;
}

export function LootScreen({ g, commit: save, onDone }: { g: GameState; commit: () => void; onDone: () => void }) {
  const commit = () => { settleRitual(g); save(); };
  const hot = useHot();
  const r = g.result!;
  const gear = useGear(g, commit, matchMedia('(min-width: 1000px)').matches ? r.loot[0]?.id ?? null : null);
  const takeAll = () => { for (const x of [...r.loot]) if (move(g, 'loot', 'bag', x.id)) break; commit(); };
  if (r.outcome !== 'won') {
    return (
      <main class="page narrow ended">
        <Willow />
        <h1>{r.outcome === 'lost' ? 'You died' : 'You fled'}</h1>
        <p class="lead">{r.outcome === 'lost' ? 'The maze won’t keep the dead. It puts you out at the entrance, dressed as you were.' : 'You’re back at the entrance with everything you carried.'}</p>
        {r.outcome === 'lost' && <dl class="card">
          <div class="row"><dt>Items lost from your bag</dt><dd>{r.lostItems}</dd></div>
          <div class="row"><dt>Gold lost</dt><dd>{n(r.lostGold ?? 0)}</dd></div>
          {r.lostPurse && !purseEmpty(r.lostPurse) && <div class="row"><dt>Also lost</dt><dd>{purseText(r.lostPurse)}</dd></div>}
          <div class="row"><dt>XP lost</dt><dd>{n(r.lostXp ?? 0)}</dd></div>
        </dl>}
        {r.shrines && <p class="card">“The shrines have started looking at you. Don’t take it personally.”</p>}
        <button class="primary big" {...hot('go')} onClick={onDone}>To the entrance<Kbd id="go" /></button>
      </main>
    );
  }
  return (
    <main class="page loot">
      <section class="won">
        <h1>{r.node === 'boss' ? 'The boss is beaten' : 'You won'}</h1>
        {r.heart && <p class="lead">“{HEART_BEATEN}”</p>}
        <p>In {r.turns} turn{r.turns === 1 ? '' : 's'}</p>
        <p class="gains"><b class="pill">{n(r.xp)} XP</b><b class="pill">{n(r.gold)} Gold</b></p>
        <EventNote r={r} />
        <Found purse={r.purse} />
        <LevelLine g={g} />
        {r.levels > 0 && <p class="card up">Level {g.level}! {r.levels === 1 ? 'A new passive point' : `${r.levels} new passive points`} to spend.</p>}
        {r.skillUps.length > 0 && <p class="small">Improved: {r.skillUps.map((s) => `${nameOf(s.id)} ${s.level}`).join(', ')}</p>}
        {r.memory && <section class="card memory"><h2><Icon name="scroll" />A memory comes back</h2><p><i>{r.memory}</i></p></section>}
        <h2>{r.offers ? 'Take one of these' : 'Loot'}</h2>
        {!r.loot.length && !r.purse.scraps && <p>Nothing left here.</p>}
        <div class="items">{r.loot.map((x) => <LootRow key={x.id} gear={gear} x={x} />)}</div>
      </section>
      <Preview gear={gear} />
      <div class="loot-bag tray"><Bag gear={gear} /></div>
      <div class="onward">
        {r.loot.length > 0 && !r.offers && <button {...hot('all')} disabled={bagFull(g)} onClick={takeAll}>{bagFull(g) ? 'Your bag is full' : `Take everything (bag ${g.bag.length} of ${BAG_SIZE})`}<Kbd id="all" /></button>}
        <button class="primary big" {...hot('go')} onClick={onDone}>{r.offers ? 'Take none and go on' : r.loot.length ? 'Leave the rest and go on' : 'Go on'}<Kbd id="go" /></button>
      </div>
    </main>
  );
}
