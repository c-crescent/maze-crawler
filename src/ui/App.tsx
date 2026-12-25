import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { BuildId } from '../data/builds';
import { ASPECT_INFO } from '../data/passives';
import type { WeaponType } from '../data/numbers';
import { characterAt } from '../rules/bot';
import type { Fight } from '../rules/fight';
import { enterFloor, finishFight, finishTrial, goTo, leaveMaze, newGame, regionOf, resumeFight, resumeTrial, startTrial, type GameState } from '../rules/game';
import { restock } from '../rules/merchant';
import { BenchScreen } from './Bench';
import { PassivesScreen } from './Build';
import { CharactersScreen } from './Characters';
import { EndingScreen } from './Ending';
import { SkillsScreen } from './Skills';
import { dropBackup, isStale, keepBackup, loadSave, onStale, writeSave } from './storage';
import { FightScreen } from './FightScreen';
import { GearScreen } from './Items';
import { KeysContext, useHotkeys } from './hotkeys';
import { loadKeys, saveKeys, type Keys } from './keys';
import { HubScreen, type Page } from './Hub';
import { FloorScreen, LootScreen } from './Maze';
import { MerchantScreen } from './Merchant';
import { ShrinesScreen, TrialEnd } from './Shrines';
import { MemoriesScreen, SettingsScreen, TitleScreen } from './Settings';
import { TestFights } from './TestFights';

import './deep.css';

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function App() {
  const first = useMemo(loadSave, []);
  const [g, setGame] = useState<GameState | null>(first.g);
  const [fight, setFight] = useState<Fight | null>(() => {
    try { return first.g ? resumeTrial(first.g) ?? resumeFight(first.g) : null; } catch { if (first.g?.delve) first.g.delve.fight = null; if (first.g) first.g.trial = null; return null; }
  });
  const [page, setPage] = useState<Page | 'test' | null>(null);
  const [keys, setKeyState] = useState<Keys>(loadKeys);
  const [unsaved, setUnsaved] = useState(false);
  const [stale, setStale] = useState(false);
  useEffect(() => onStale(() => setStale(true)), []);
  const [, redraw] = useState(0);
  useHotkeys(keys);

  const save = (s: GameState) => {
    // Another tab has the game now: saving here would undo what happens there.
    if (isStale()) setStale(true);
    else setUnsaved(!writeSave(s));
  };
  const commit = () => { if (g) save(g); redraw((x) => x + 1); };
  const start = (s: GameState | null) => {
    setGame(s);
    setFight(s ? resumeTrial(s) ?? resumeFight(s) : null);
    setPage(null);
    if (s) save(s);
    scrollTo(0, 0);
  };
  /** The replaced save stays as a backup, which can come back once (SV4 a). */
  const bringIn = (s: GameState) => { if (g) keepBackup(g); else dropBackup(); start(s); };
  const open = (p: Page | null) => {
    if (p === 'shop' && g && restock(g)) save(g);
    setPage(p);
    scrollTo(0, 0);
  };
  const setKeys = (k: Keys) => { setKeyState(k); saveKeys(k); };

  const withKeys = (x: ComponentChildren) => <KeysContext.Provider value={keys}>{x}</KeysContext.Provider>;
  if (stale) return <main class="page narrow ended"><h1>The game is open in another tab</h1><p class="lead">Only one of them can keep your save. Everything up to now is safe. To play here instead, reload this page.</p><button class="primary big" onClick={() => location.reload()}>Reload and play here</button></main>;
  if (page === 'test') return withKeys(<TestFights onBack={() => setPage('settings')} />);
  if (!g) return withKeys(<TitleScreen broken={first.broken} old={first.old} onImport={bringIn} onStart={(w: WeaponType, name: string) => start(newGame(newSeed(), w, name))} />);

  let screen: ComponentChildren;
  if (fight) {
    const { trial } = g;
    screen = (
      <FightScreen key={fight.seed} fight={fight} title={trial ? `${ASPECT_INFO[trial.god].god}’s trial` : undefined} place={trial ? 'The shrine' : regionOf(g, g.delve!.floor)!.name} phasesSeen={g.heartSeen} shrineLeft={g.delve?.shrine?.left}
        onAct={() => { (trial ?? g.delve!.fight!).actions = [...fight.actions]; save(g); }}
        onEnd={() => { if (trial) finishTrial(g, fight); else finishFight(g, fight); setFight(null); commit(); scrollTo(0, 0); }} />
    );
  } else if (g.result) {
    const onDone = () => { g.result = null; open(null); commit(); };
    screen = g.result.trial ? <TrialEnd g={g} onDone={onDone} /> : <LootScreen g={g} commit={commit} onDone={onDone} />;
  }
  else if (g.ending) screen = <EndingScreen g={g} onDone={() => { g.ending = false; leaveMaze(g); open(null); commit(); }} />;
  else {
    const props = { g, commit, onBack: () => open(null) };
    screen = page === 'gear' ? <GearScreen {...props} /> : page === 'skills' ? <SkillsScreen {...props} /> : page === 'passives' ? <PassivesScreen {...props} />
      : page === 'shop' && !g.delve ? <MerchantScreen {...props} /> : page === 'bench' && !g.delve ? <BenchScreen {...props} /> : page === 'shrines' && !g.delve ? <ShrinesScreen g={g} onBack={() => open(null)} onTrial={(god) => { setFight(startTrial(g, god)); commit(); scrollTo(0, 0); }} />
      : page === 'characters' && !g.delve ? <CharactersScreen {...props} onPlay={() => { open(null); commit(); }} />
      : page === 'memories' ? <MemoriesScreen g={g} onBack={() => open(null)} />
      : page === 'settings' ? <SettingsScreen {...props} keys={keys} setKeys={setKeys} onImport={bringIn} onRestore={start} onNew={() => start(null)} onTest={() => { setPage('test'); scrollTo(0, 0); }} onJump={(floor: number, build: BuildId) => { const s = characterAt(floor, build, newSeed()); enterFloor(s, floor); start(s); }} />
      : g.delve ? <FloorScreen g={g} commit={commit} open={open} onGo={(id, stake) => { const f = goTo(g, id, stake); setFight(f); commit(); scrollTo(0, 0); }} onLeave={() => { leaveMaze(g); commit(); scrollTo(0, 0); }} />
      : <HubScreen g={g} commit={commit} open={open} />;
  }
  return withKeys(
    <>
      {unsaved && <p class="problems unsaved" role="alert">This browser isn’t letting the game save. Closing the page will lose your progress.</p>}
      {screen}
    </>,
  );
}
