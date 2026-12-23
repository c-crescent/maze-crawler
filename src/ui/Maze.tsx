import { useState } from 'preact/hooks';
import { BAG_SIZE, MAX_FLOOR, xpToNext } from '../data/economy';
import { CHARACTER, FLASK } from '../data/numbers';
import { choices, currentLife, drinkLife, drinkProblem, enterFloor, hereId, isRare, bagFull, move, nameOf, regionOf, startingFloors, statsFor, stepBack, type FloorNode, type GameState } from '../rules/game';
import { Arch, Meter, n, Panel, SureButton, Willow } from './common';
import { pointsLeft, skillWarning } from './Build';
import { Icon } from './icons';
import { Bag, LootRow, Preview, StatSheet, useGear } from './Items';
import { Kbd, useHot } from './hotkeys';
import { CHOICE_KEYS, type KeyId } from './keys';

export type Page = 'gear' | 'skills' | 'passives' | 'shop' | 'settings' | 'memories';
type Props = { g: GameState; commit: () => void; open: (p: Page) => void };

function Station({ icon, name, text, badge, hotkey, onClick }: { icon: string; name: string; text?: string; badge?: number; hotkey: KeyId; onClick: () => void }) {
  const hot = useHot();
  return <button class="station" {...hot(hotkey)} onClick={onClick}><Icon name={icon} size={30} /><span><b>{name}</b>{text && <span class="station-text">{text}</span>}</span>{!!badge && <b class="badge" aria-label={`${badge} points to spend`}>{badge}</b>}<Kbd id={hotkey} /></button>;
}
function LevelLine({ g }: { g: GameState }) {
  const top = g.level >= CHARACTER.maxLevel;
  return <Meter class="level" name={`Level ${g.level}${g.ravager ? ' Vanguard, Ravager' : ' Vanguard'}`} text={top ? 'Highest level' : `${n(g.xp)} / ${n(xpToNext(g.level))} XP`} value={top ? 1 : g.xp} max={top ? 1 : xpToNext(g.level)} kind="xp" label="XP" />;
}
const pointsToSpend = (g: GameState) => { const left = pointsLeft(g); return left.main + left.ravager; };

export function HubScreen({ g, commit, open }: Props) {
  const hot = useHot();
  const floors = startingFloors(g);
  const [floor, setFloor] = useState(floors[floors.length - 1]!);
  const chosen = Math.min(floor, floors.length);
  const points = pointsToSpend(g);
  const skills = [g.main, ...g.secondary].flatMap((s) => (s ? [nameOf(s.skill)] : [])).join(', ');
  return (
    <main class="page hub">
      <header class="head"><h1>The entrance</h1><LevelLine g={g} /><b class="pill">{n(g.gold)} Gold</b></header>
      <div class="fold">
        <Panel class="stations">
          <Station icon="shop" name="Skill shop" hotkey="shop" text="“Everything here has been tested.”" onClick={() => open('shop')} />
          <Station icon="body" name="Gear and stash" hotkey="gear" text={`Bag ${g.bag.length} of ${BAG_SIZE}, stash ${g.stash.length}`} onClick={() => open('gear')} />
          <Station icon="smite" name="Skills" hotkey="skills" text={skills || 'None yet'} onClick={() => open('skills')} />
          <Station icon="tree" name="Passives" hotkey="passives" text={points ? `${points} point${points === 1 ? '' : 's'} to spend` : 'All points spent'} badge={points} onClick={() => open('passives')} />
        </Panel>
        <Panel class="gate">
          <section class="card">
            <Arch />
            <div>
              <h2>The gate</h2>
              <p>{g.finished ? '“You reached the bottom of what’s dug. They’re still digging.”' : g.deepest === 0 ? '“First time? They all say that. Down is that way.”' : '“Back again. The maze missed you. It said so, in its way.”'}</p>
              <p><b>{regionOf(g, chosen).name}</b></p>
              {g.deepest > 0 && <p class="small">You beat this floor’s boss before; beat it again to go deeper.</p>}
            </div>
            <div class="enter">
              {!g.main && <p class="problems">You have no main skill yet. The shop sells one for less than you’re carrying.</p>}
              {g.main && skillWarning(g, g.main.skill) && <p class="problems">{nameOf(g.main.skill)}: {skillWarning(g, g.main.skill)}</p>}
              {floors.length > 1 && <label class="slider">Start at floor <output>{chosen}</output><input type="range" min={1} max={floors.length} value={chosen} onInput={(e) => setFloor(+e.currentTarget.value)} /></label>}
              <button class="primary big" {...hot('go')} onClick={() => { enterFloor(g, chosen); commit(); }}>Enter floor {chosen}<Kbd id="go" /></button>
            </div>
          </section>
        </Panel>
        <Panel class="more">
          <section class="card shrine">
            <Icon name="bear" size={46} />
            <p>{g.ravager ? 'The shrine of Artio is warm. You are a Ravager: your second passive tree is open.' : 'A shrine to Artio, cold for now. Return here at level 20 for the Ravager’s blessing.'}</p>
          </section>
          <Station icon="scroll" name="Memories" hotkey="memories" text={`${g.memories.length} of ${MAX_FLOOR} returned`} onClick={() => open('memories')} />
          <Station icon="cog" name="Settings" hotkey="settings" onClick={() => open('settings')} />
        </Panel>
      </div>
      <section class="card strip"><h2>Your numbers</h2><StatSheet g={g} /></section>
    </main>
  );
}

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
  const uses = g.flasks.filter((f) => f.flask === 'life').reduce((a, f) => a + Math.floor(f.charges / FLASK.perUse), 0);
  const back = () => { stepBack(g); commit(); };
  const points = pointsToSpend(g);
  return (
    <main class="page floor">
      <header class="head"><div><h1>Floor {d.floor}</h1><p>{region.name}</p></div><b class="pill">{n(d.gold)} Gold carried</b></header>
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
