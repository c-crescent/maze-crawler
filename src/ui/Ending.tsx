import { useEffect, useState } from 'preact/hooks';
import { ENDING, ENDING_GOD } from '../data/ending';
import type { GameState } from '../rules/game';
import { Fit, Willow } from './common';
import { Kbd, useHot } from './hotkeys';

export const endingFor = (g: GameState) => ENDING.map((x) => x ?? ENDING_GOD[g.god ?? 'none']);
const PAUSE = 3200;

/** Shown once, a line at a time, after the first win over the heart (TX6 a). */
export function EndingScreen({ g, onDone }: { g: GameState; onDone: () => void }) {
  const hot = useHot();
  const lines = endingFor(g);
  const [shown, setShown] = useState(1);
  const all = shown >= lines.length;
  useEffect(() => {
    if (all) return;
    const t = setTimeout(() => setShown(shown + 1), PAUSE);
    return () => clearTimeout(t);
  }, [shown]);
  return (
    <main class="page narrow ended ending-text">
      <Willow />
      <div aria-live="polite">{lines.map((x, i) => <p key={i} class={i < shown ? '' : 'spare'} aria-hidden={i < shown ? undefined : 'true'}>{x}</p>)}</div>
      <button class={all ? 'primary big' : 'big'} {...hot('go')} onClick={() => (all ? onDone() : setShown(shown + 1))}><Fit now={all ? 1 : 0} all={['Go on', 'To the entrance']} /><Kbd id="go" /></button>
    </main>
  );
}
