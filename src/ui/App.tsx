import { useState } from 'preact/hooks';
import { makeBuild, type Setup } from '../data/builds';
import { Fight, type Replay } from '../rules/fight';
import { FightScreen } from './FightScreen';
import { NumbersScreen } from './NumbersScreen';
import { ResultsScreen } from './ResultsScreen';
import { SetupScreen } from './SetupScreen';

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

type Screen = 'setup' | 'fight' | 'results' | 'numbers';

export function App() {
  const [screen, setScreen] = useState<Screen>('setup');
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
  if (screen === 'fight' && fight) return <FightScreen key={fight.seed} fight={fight} onEnd={() => { setScreen('results'); scrollTo(0, 0); }} onQuit={() => setScreen('setup')} />;
  if (screen === 'results' && fight) {
    return <ResultsScreen fight={fight} onSetup={() => setScreen('setup')} onAgain={() => start(fight.setup)} onSame={() => start(fight.setup, fight.seed)} />;
  }
  return <SetupScreen setup={setup} custom={custom} onChange={(s, c) => { setSetup(s); setCustom(c); }} onStart={() => start(setup)} onNumbers={() => setScreen('numbers')} onReplay={watch} />;
}
