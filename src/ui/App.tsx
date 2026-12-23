import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import type { BuildId } from '../data/builds';
import type { WeaponType } from '../data/numbers';
import { characterAt } from '../rules/bot';
import type { Fight } from '../rules/fight';
import { enterFloor, finishFight, goTo, leaveMaze, newGame, parseSave, resumeFight, SAVE_KEY, type GameState } from '../rules/game';
import { PassivesScreen, ShopScreen, SkillsScreen } from './Build';
import { FightScreen } from './FightScreen';
import { BagList, GearScreen, StatSheet } from './Items';
import { loadKeys, saveKeys, type Keys } from './keys';
import { FloorScreen, HubScreen, LootScreen, type Page } from './Maze';
import { MemoriesScreen, SettingsScreen, TitleScreen } from './Settings';
import { TestFights } from './TestFights';

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

function load(): { g: GameState | null; broken: boolean } {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return { g: null, broken: false };
    const g = parseSave(text);
    if (!g) localStorage.setItem(`${SAVE_KEY}-unreadable`, text);
    return { g, broken: !g };
  } catch {
    return { g: null, broken: false };
  }
}

export function App() {
  const first = useMemo(load, []);
  const [g, setGame] = useState<GameState | null>(first.g);
  const [fight, setFight] = useState<Fight | null>(() => {
    try { return first.g ? resumeFight(first.g) : null; } catch { if (first.g?.delve) first.g.delve.fight = null; return null; }
  });
  const [page, setPage] = useState<Page | 'test' | null>(null);
  const [keys, setKeyState] = useState<Keys>(loadKeys);
  const [unsaved, setUnsaved] = useState(false);
  const [, redraw] = useState(0);

  const save = (s: GameState) => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(s));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  };
  const commit = () => { if (g) save(g); redraw((x) => x + 1); };
  const start = (s: GameState | null) => {
    setGame(s);
    setFight(null);
    setPage(null);
    if (s) save(s);
    scrollTo(0, 0);
  };
  const open = (p: Page | null) => { setPage(p); scrollTo(0, 0); };
  const setKeys = (k: Keys) => { setKeyState(k); saveKeys(k); };

  if (page === 'test') return <div class="column"><TestFights onBack={() => setPage('settings')} /></div>;
  if (!g) return <div class="column"><TitleScreen broken={first.broken} onStart={(w: WeaponType) => start(newGame(newSeed(), w))} /></div>;

  let screen: ComponentChildren;
  let sides = true;
  if (fight) {
    sides = false;
    screen = (
      <FightScreen key={fight.seed} fight={fight} keys={keys}
        onAct={() => { g.delve!.fight!.actions = [...fight.actions]; save(g); }}
        onEnd={() => { finishFight(g, fight); setFight(null); commit(); scrollTo(0, 0); }} />
    );
  } else if (g.result) screen = <LootScreen g={g} commit={commit} onDone={() => { g.result = null; open(null); commit(); }} />;
  else {
    const props = { g, commit, onBack: () => open(null) };
    if (page) sides = false;
    screen = page === 'gear' ? <GearScreen {...props} /> : page === 'skills' ? <SkillsScreen {...props} /> : page === 'passives' ? <PassivesScreen {...props} />
      : page === 'shop' && !g.delve ? <ShopScreen {...props} /> : page === 'memories' ? <MemoriesScreen g={g} onBack={() => open(null)} />
      : page === 'settings' ? <SettingsScreen {...props} keys={keys} setKeys={setKeys} onNew={() => start(null)} onTest={() => { setPage('test'); scrollTo(0, 0); }} onJump={(floor: number, build: BuildId) => { const s = characterAt(floor, build, newSeed()); enterFloor(s, floor); start(s); }} />
      : g.delve ? <FloorScreen g={g} commit={commit} open={open} keys={keys} onGo={(id) => { const f = goTo(g, id); setFight(f); commit(); scrollTo(0, 0); }} onLeave={() => { leaveMaze(g); commit(); scrollTo(0, 0); }} />
      : <HubScreen g={g} commit={commit} open={open} />;
  }
  return (
    <div class={`shell ${sides ? 'sides' : ''}`}>
      {sides && <aside class="page"><h2>Your numbers</h2><StatSheet g={g} /></aside>}
      <div class="column">
        {unsaved && <p class="problems page" role="alert">This browser isn’t letting the game save. Closing the page will lose your progress.</p>}
        {screen}
      </div>
      {sides && <aside class="page"><BagList g={g} commit={commit} /></aside>}
    </div>
  );
}
