import { useState } from 'preact/hooks';
import { makeBuild, type Setup } from '../data/builds';
import { Fight, type Replay } from '../rules/fight';
import { newSeed } from './App';
import { FightScreen } from './FightScreen';
import { DEFAULT_KEYS } from './keys';
import { NumbersScreen } from './NumbersScreen';
import { ResultsScreen } from './ResultsScreen';
import { SetupScreen } from './SetupScreen';

/** Test tool: single fights with stand-in gear, apart from your save. */
export function TestFights({ onBack }: { onBack: () => void }) {
  const [screen, setScreen] = useState<'setup' | 'fight' | 'results' | 'numbers'>('setup');
  const [setup, setSetup] = useState<Setup>(() => makeBuild('rage', 1, 'normal', 'normal', { buildTest: false, life: 1, damage: 1 }));
  const [custom, setCustom] = useState(false);
  const [fight, setFight] = useState<Fight | null>(null);
  const start = (s: Setup, seed = newSeed()) => {
    setFight(new Fight(structuredClone(s), seed));
    setScreen('fight');
    scrollTo(0, 0);
  };
  const watch = (r: Replay) => {
    const f = Fight.replay(r);
    setSetup(r.setup);
    setCustom(true);
    setFight(f);
    setScreen(f.outcome ? 'results' : 'fight');
  };
  if (screen === 'numbers') return <NumbersScreen onBack={() => setScreen('setup')} />;
  if (screen === 'fight' && fight) return <FightScreen key={fight.seed} fight={fight} keys={DEFAULT_KEYS} onEnd={() => { setScreen('results'); scrollTo(0, 0); }} onQuit={() => setScreen('setup')} />;
  if (screen === 'results' && fight) return <ResultsScreen fight={fight} onSetup={() => setScreen('setup')} onAgain={() => start(fight.setup)} onSame={() => start(fight.setup, fight.seed)} />;
  return <><div class="page narrow short"><button onClick={onBack}>Back to the game</button></div><SetupScreen setup={setup} custom={custom} onChange={(s, c) => { setSetup(s); setCustom(c); }} onStart={() => start(setup)} onNumbers={() => setScreen('numbers')} onReplay={watch} /></>;
}
