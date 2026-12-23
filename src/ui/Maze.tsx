import { useEffect, useState } from 'preact/hooks';
import { MAX_FLOOR, xpToNext } from '../data/economy';
import { CHARACTER, FLASK } from '../data/numbers';
import { choices, currentLife, drinkLife, drinkProblem, enterFloor, hereId, move, nameOf, regionOf, startingFloors, statsFor, stepBack, bagFull, type FloorNode, type GameState } from '../rules/game';
import { Bar, n, SureButton } from './common';
import { pointsLeft, skillWarning } from './Build';
import { Icon } from './icons';
import { ItemSheet, LootRow } from './Items';
import type { KeyId, Keys } from './keys';

export type Page = 'gear' | 'skills' | 'passives' | 'shop' | 'settings' | 'memories';
type Props = { g: GameState; commit: () => void; open: (p: Page) => void };

function Menu({ g, open, shop }: { g: GameState; open: (p: Page) => void; shop?: boolean }) {
  const left = pointsLeft(g);
  const points = left.main + left.ravager;
  return (
    <nav class="menu">
      {shop && <button onClick={() => open('shop')}><Icon name="shop" />Skill shop</button>}
      <button onClick={() => open('gear')}><Icon name="body" />{shop ? 'Gear and stash' : `Gear (${g.bag.length} in bag)`}</button>
      <button onClick={() => open('skills')}><Icon name="smite" />Skills</button>
      <button onClick={() => open('passives')}><Icon name="tree" />Passives{points > 0 && <b class="badge" aria-label={`${points} points to spend`}>{points}</b>}</button>
    </nav>
  );
}
function LevelLine({ g }: { g: GameState }) {
  const top = g.level >= CHARACTER.maxLevel;
  return (
    <div>
      <div class="line"><span>Level {g.level}{g.ravager ? ' Vanguard, Ravager' : ' Vanguard'}</span><span>{top ? 'Highest level' : `${n(g.xp)} / ${n(xpToNext(g.level))} XP`}</span></div>
      <Bar value={top ? 1 : g.xp} max={top ? 1 : xpToNext(g.level)} kind="xp" label="XP" />
    </div>
  );
}

export function HubScreen({ g, commit, open }: Props) {
  const floors = startingFloors(g);
  const [floor, setFloor] = useState(floors[floors.length - 1]!);
  const chosen = Math.min(floor, floors.length);
  return (
    <main class="page">
      <header class="head"><h1>The entrance</h1><b class="gold">{n(g.gold)} Gold</b></header>
      <LevelLine g={g} />
      <section class="card">
        <h2><Icon name="gate" />The gate</h2>
        <p class="small">{g.finished ? '“You reached the bottom of what’s dug. They’re still digging.”' : g.deepest === 0 ? '“First time? They all say that. Down is that way.”' : '“Back again. The maze missed you. It said so, in its way.”'}</p>
        {floors.length > 1 && <label class="slider">Start at floor <output>{chosen}</output><input type="range" min={1} max={floors.length} value={chosen} onInput={(e) => setFloor(+e.currentTarget.value)} /></label>}
        <p class="small">{regionOf(g, chosen).name}. {g.deepest > 0 && 'You beat this floor’s boss before; beat it again to go deeper.'}</p>
        {!g.main && <p class="problems">You have no main skill yet. The shop sells one for less than you’re carrying.</p>}
        {g.main && skillWarning(g, g.main.skill) && <p class="problems">{nameOf(g.main.skill)}: {skillWarning(g, g.main.skill)}</p>}
        <button class="primary start" onClick={() => { enterFloor(g, chosen); commit(); }}>Enter floor {chosen}</button>
      </section>
      <Menu g={g} open={open} shop />
      <section class="card shrine">
        <Icon name="bear" size={40} />
        <p class="small">{g.ravager ? 'The shrine of Artio is warm. You are a Ravager: your second passive tree is open.' : 'A shrine to Artio, cold for now. Return here at level 20 for the Ravager’s blessing.'}</p>
      </section>
      <nav class="menu">
        <button onClick={() => open('memories')}><Icon name="scroll" />Memories ({g.memories.length})</button>
        <button onClick={() => open('settings')}><Icon name="cog" />Settings</button>
      </nav>
    </main>
  );
}

const NODE: Record<FloorNode['type'], { icon: string; name: string; text: string }> = {
  fight: { icon: 'fang', name: 'Fight', text: 'A few packs. You can flee.' },
  elite: { icon: 'horns', name: 'Elite', text: 'Harder, with better loot. No fleeing.' },
  boss: { icon: 'crown', name: 'Floor boss', text: 'No fleeing. Winning heals you fully.' },
};

export function FloorScreen({ g, commit, open, keys, onGo, onLeave }: Props & { keys: Keys; onGo: (id: number) => void; onLeave: () => void }) {
  const d = g.delve!;
  const region = regionOf(g, d.floor);
  const s = statsFor(g);
  const life = currentLife(g);
  const here = hereId(d);
  const next = d.bossBeaten ? [] : choices(d);
  const why = drinkProblem(g);
  const uses = g.flasks.filter((f) => f.flask === 'life').reduce((a, f) => a + Math.floor(f.charges / FLASK.perUse), 0);
  const back = () => { stepBack(g); commit(); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || (e.target as HTMLElement).matches('input, select, textarea')) return;
      const i = (['path1', 'path2', 'path3', 'path4'] as KeyId[]).findIndex((k) => keys[k] === e.key);
      if (i >= 0 && next[i]) onGo(next[i].id);
      else if (e.key === keys.back && here !== null && !d.bossBeaten) back();
      else if (e.key === keys.life && drinkLife(g)) commit();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });
  return (
    <main class="page">
      <header class="head"><h1>Floor {d.floor}</h1><span class="gold">{n(d.gold)} Gold carried</span></header>
      <p class="lead">{region.name}. {here === null && region.text}</p>
      <LevelLine g={g} />
      <div class="line"><span>Life</span><span>{n(life)} / {n(s.maxLife)}</span></div>
      <Bar value={life} max={s.maxLife} kind="life tall" label="Your life" />
      <button class="wide" disabled={!!why} onClick={() => { if (drinkLife(g)) commit(); }}><Icon name="flask" size={18} /> Drink a life flask ({uses} left){why === 'Already full' ? ': life is full' : ''}</button>

      {d.bossBeaten ? (
        <section class="card">
          <h2>The boss is beaten</h2>
          <p>{d.floor >= MAX_FLOOR ? 'This is as deep as the maze goes for now. You can go back and replay any floor for loot and levels.' : 'You’re healed, and your flasks are full.'}</p>
          {d.floor < MAX_FLOOR && <button class="primary start" onClick={() => { enterFloor(g, d.floor + 1); commit(); }}>Go down to floor {d.floor + 1}</button>}
        </section>
      ) : (
        <section aria-label="Where to go">
          <h2>{here === null ? 'The stairs end here. Pick a way in.' : 'Where next?'}</h2>
          <div class="paths">
            {next.map((x, i) => (
              <button key={x.id} class={`path to-${x.type} ${x.cleared ? 'cleared' : ''}`} onClick={() => onGo(x.id)}>
                <Icon name={x.cleared ? 'check' : NODE[x.type].icon} size={34} /><b>{NODE[x.type].name}</b><span class="small">{x.cleared ? 'Cleared. Walk through.' : NODE[x.type].text}</span><kbd>{keys[(['path1', 'path2', 'path3', 'path4'] as const)[i]!]}</kbd>
              </button>
            ))}
            {here !== null && <button class="path" onClick={back}><Icon name="flee" size={34} /><b>Step back</b><span class="small">To the last crossing. Free.</span><kbd>{keys.back}</kbd></button>}
          </div>
        </section>
      )}
      <Menu g={g} open={open} />
      <SureButton class="wide" sure="End this delve and keep everything?" onClick={onLeave}>Return to the entrance</SureButton>
      {!d.bossBeaten && <p class="small">Returning is free, but this floor starts over with a new map.</p>}
    </main>
  );
}

export function LootScreen({ g, commit, onDone }: { g: GameState; commit: () => void; onDone: () => void }) {
  const r = g.result!;
  const [open, setOpen] = useState<string | null>(null);
  const takeAll = () => { for (const x of [...r.loot]) if (move(g, 'loot', 'bag', x.id)) break; commit(); };
  if (r.outcome !== 'won') {
    return (
      <main class="page">
        <h1>{r.outcome === 'lost' ? 'You died' : 'You fled'}</h1>
        <p class="lead">{r.outcome === 'lost' ? 'The maze won’t keep the dead. It puts you out at the entrance, dressed as you were.' : 'You’re back at the entrance with everything you carried.'}</p>
        {r.outcome === 'lost' && <dl>
          <div class="row"><dt>Items lost from your bag</dt><dd>{r.lostItems}</dd></div>
          <div class="row"><dt>Gold lost</dt><dd>{n(r.lostGold ?? 0)}</dd></div>
          <div class="row"><dt>XP lost</dt><dd>{n(r.lostXp ?? 0)}</dd></div>
        </dl>}
        {r.aspect && <p class="card">The shrine is warm. Artio’s blessing makes you a <b>Ravager</b>: a second passive tree is open.</p>}
        <button class="primary start" onClick={onDone}>To the entrance</button>
      </main>
    );
  }
  return (
    <main class="page">
      <h1>{r.node === 'boss' ? 'The boss is beaten' : 'You won'}</h1>
      <p class="lead">{n(r.xp)} XP and {n(r.gold)} Gold, in {r.turns} turns</p>
      {r.levels > 0 && <p class="card up">Level {g.level}! {r.levels === 1 ? 'A new passive point' : `${r.levels} new passive points`} to spend.</p>}
      {r.skillUps.length > 0 && <p class="small">Improved: {r.skillUps.map((s) => `${nameOf(s.id)} ${s.level}`).join(', ')}</p>}
      {r.memory && <section class="card"><h2><Icon name="scroll" />A memory comes back</h2><p><i>{r.memory}</i></p></section>}
      <h2>Loot</h2>
      {!r.loot.length && <p class="small">Nothing this time.</p>}
      <div class="items">{r.loot.map((x) => <LootRow key={x.id} x={x} onClick={() => setOpen(x.id)} />)}</div>
      {r.loot.length > 0 && <button class="wide" disabled={bagFull(g)} onClick={takeAll}>{bagFull(g) ? 'Your bag is full' : `Take everything (bag ${g.bag.length} of 20)`}</button>}
      <button class="primary start" onClick={onDone}>{r.loot.length ? 'Leave the rest and go on' : 'Go on'}</button>
      {open && <ItemSheet g={g} place="loot" id={open} commit={commit} onClose={() => setOpen(null)} />}
    </main>
  );
}
