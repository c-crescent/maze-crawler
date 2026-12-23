import { BAG_SIZE, MAX_FLOOR } from '../data/economy';
import { choices, currentLife, drinkLife, drinkProblem, enterFloor, hereId, isRare, bagFull, move, nameOf, regionOf, statsFor, stepBack, type FloorNode, type GameState } from '../rules/game';
import { CURRENCIES, CURRENCY_IDS } from '../data/currencies';
import { purseEmpty, type Purse } from '../rules/purse';
import { usesLeft } from '../rules/items';
import { Meter, n, Panel, PurseLine, purseText, SureButton, Willow } from './common';
import { LevelLine, pointsToSpend, type Props } from './Hub';
import { Icon } from './icons';
import { Bag, LootRow, Preview, useGear } from './Items';
import { Kbd, useHot } from './hotkeys';
import { CHOICE_KEYS } from './keys';

const NODE: Record<FloorNode['type'], { icon: string; name: string; text: string }> = {
  fight: { icon: 'fang', name: 'Fight', text: 'A few packs. You can flee.' },
  elite: { icon: 'horns', name: 'Elite', text: 'Harder, with better loot. No fleeing.' },
  boss: { icon: 'crown', name: 'Floor boss', text: 'No fleeing. Winning heals you fully.' },
};

export function FloorScreen({ g, commit, open, onGo, onLeave }: Props & { onGo: (id: number) => void; onLeave: () => void }) {
  const hot = useHot();
  const d = g.delve!;
  const region = regionOf(g, d.floor);
  const s = statsFor(g);
  const life = currentLife(g);
  const here = hereId(d);
  const next = d.bossBeaten ? [] : choices(d);
  const why = drinkProblem(g);
  const uses = g.flasks.filter((f) => f.flask === 'life').reduce((a, f) => a + usesLeft(f), 0);
  const back = () => { stepBack(g); commit(); };
  const points = pointsToSpend(g);
  return (
    <main class="page floor">
      <header class="head"><div><h1>Floor {d.floor}</h1><p>{region.name}</p></div><b class="pill">{n(d.gold)} Gold carried</b></header>
      <PurseLine purse={d.purse} carried />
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
          <p>{d.floor >= MAX_FLOOR ? 'This is as deep as the maze goes for now. You can go back and replay any floor for loot and levels.' : 'You’re healed, and your flasks are full.'}</p>
          {d.floor < MAX_FLOOR && <button class="primary big" {...hot('go')} onClick={() => { enterFloor(g, d.floor + 1); commit(); }}>Go down to floor {d.floor + 1}<Kbd id="go" /></button>}
        </section>
      ) : (
        <section class="where" aria-label="Where to go">
          <h2>{here === null ? 'Pick a way in' : 'Where next?'}</h2>
          {here === null && <p class="region">{region.text}</p>}
          <div class={`fold doors of-${next.length}`}>
            {next.map((x, i) => (
              <Panel key={x.id}>
                <button class={`door to-${x.type} ${x.cleared ? 'cleared' : ''}`} {...hot(CHOICE_KEYS[i])} onClick={() => onGo(x.id)}>
                  <Willow /><Icon name={x.cleared ? 'check' : NODE[x.type].icon} size={60} /><b>{isRare(x) ? 'Rare fight' : NODE[x.type].name}</b><span>{x.cleared ? 'Cleared. Walk through.' : isRare(x) ? 'A tougher group and a pack. You can flee.' : NODE[x.type].text}</span><Kbd id={CHOICE_KEYS[i]} />
                </button>
              </Panel>
            ))}
          </div>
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

/** Boss material and rare currencies from the fight. They need no picking up. */
function Found({ purse }: { purse: Purse }) {
  return (
    <>
      {purse.material > 0 && <p class="card found"><b>{purse.material} boss material</b>For holding affixes at the bench, and for taking back every passive at once.</p>}
      {CURRENCY_IDS.filter((id) => purse.currencies[id]).map((id) => <p key={id} class="card found"><b>{CURRENCIES[id].name}</b>{CURRENCIES[id].text}</p>)}
    </>
  );
}

export function LootScreen({ g, commit, onDone }: { g: GameState; commit: () => void; onDone: () => void }) {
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
        {r.aspect && <p class="card">The shrine is warm. Artio’s blessing makes you a <b>Ravager</b>: a second passive tree is open.</p>}
        <button class="primary big" {...hot('go')} onClick={onDone}>To the entrance<Kbd id="go" /></button>
      </main>
    );
  }
  return (
    <main class="page loot">
      <section class="won">
        <h1>{r.node === 'boss' ? 'The boss is beaten' : 'You won'}</h1>
        <p>In {r.turns} turn{r.turns === 1 ? '' : 's'}</p>
        <p class="gains"><b class="pill">{n(r.xp)} XP</b><b class="pill">{n(r.gold)} Gold</b></p>
        <Found purse={r.purse} />
        <LevelLine g={g} />
        {r.levels > 0 && <p class="card up">Level {g.level}! {r.levels === 1 ? 'A new passive point' : `${r.levels} new passive points`} to spend.</p>}
        {r.skillUps.length > 0 && <p class="small">Improved: {r.skillUps.map((s) => `${nameOf(s.id)} ${s.level}`).join(', ')}</p>}
        {r.memory && <section class="card memory"><h2><Icon name="scroll" />A memory comes back</h2><p><i>{r.memory}</i></p></section>}
        <h2>Loot</h2>
        {!r.loot.length && <p>Nothing left here.</p>}
        <div class="items">{r.loot.map((x) => <LootRow key={x.id} gear={gear} x={x} />)}</div>
      </section>
      <Preview gear={gear} />
      <div class="loot-bag tray"><Bag gear={gear} /></div>
      <div class="onward">
        {r.loot.length > 0 && <button {...hot('all')} disabled={bagFull(g)} onClick={takeAll}>{bagFull(g) ? 'Your bag is full' : `Take everything (bag ${g.bag.length} of ${BAG_SIZE})`}<Kbd id="all" /></button>}
        <button class="primary big" {...hot('go')} onClick={onDone}>{r.loot.length ? 'Leave the rest and go on' : 'Go on'}<Kbd id="go" /></button>
      </div>
    </main>
  );
}
