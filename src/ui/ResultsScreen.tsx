import { useState } from 'preact/hooks';
import type { Fight } from '../rules/fight';
import { Fit } from './common';

const n = (x: number) => Math.round(x).toLocaleString('en');
export const encode = (f: Fight) => btoa(unescape(encodeURIComponent(JSON.stringify(f.toReplay()))));

export function ResultsScreen({ fight: f, onSetup, onAgain, onSame }: { fight: Fight; onSetup: () => void; onAgain: () => void; onSame: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const t = f.tally;
  const total = Object.values(t.dealt).reduce((a, b) => a + b, 0);
  const goal = f.setup.fight === 'boss' ? '15–25' : f.setup.fight === 'normal' ? '4–8' : null;
  const names = { hits: 'Hits', bleed: 'Bleeding', burn: 'Burning', debuff: 'Exsanguinate', totem: 'Totems' };
  const copy = async () => {
    const code = encode(f);
    try {
      await navigator.clipboard.writeText(code);
      setCopied('');
    } catch {
      setCopied(code);
    }
  };
  const Row = ({ label, value }: { label: string; value: string }) => <div class="row"><dt>{label}</dt><dd>{value}</dd></div>;
  return (
    <main class="page narrow">
      <h1>{f.outcome === 'won' ? 'You won' : f.outcome === 'fled' ? 'You fled' : 'You died'}</h1>
      <p class="lead">Floor {f.setup.floor}, {f.setup.fight} fight, level {f.setup.level}, {f.setup.gear} gear</p>
      <dl>
        <h2>Length</h2>
        <Row label="Your turns" value={goal ? `${t.turns} (goal ${goal})` : String(t.turns)} />
        <Row label="Time on the timeline" value={n(t.time)} />
        <Row label="Time lost to stuns" value={`${n(t.timeStunned)} (${t.stuns} stun${t.stuns === 1 ? '' : 's'})`} />
        <h2>Damage dealt</h2>
        <Row label="Total" value={n(total)} />
        {(Object.keys(names) as (keyof typeof names)[]).filter((k) => t.dealt[k] > 0).map((k) => <Row key={k} label={names[k]} value={`${n(t.dealt[k])} (${Math.round((t.dealt[k] / total) * 100)}%)`} />)}
        <Row label="Biggest hit" value={n(t.biggestHit)} />
        <Row label="Hits, crits, misses" value={`${t.hits}, ${t.crits}, ${t.misses}`} />
        <h2>Damage taken</h2>
        <Row label="Life lost" value={`${n(t.taken)} (${Math.round((t.taken / f.stats.maxLife) * 100)}% of your life)`} />
        <Row label="Lowest life" value={`${Math.round(t.lowestLife * 100)}%`} />
        <Row label="Absorbed" value={n(t.absorbed)} />
        <Row label="Blocked, evaded" value={`${t.blocked}, ${t.evaded}`} />
        <h2>Healing and mana</h2>
        <Row label="Healed" value={n(t.healed)} />
        <Row label="Life flasks used" value={String(t.lifeFlasks)} />
        <Row label="Mana flasks used" value={String(t.manaFlasks)} />
        <Row label="Mana spent" value={n(t.manaSpent)} />
        <Row label="Free attacks used" value={String(t.normalAttacks)} />
      </dl>
      <div class="buttons">
        <button class="primary" onClick={onAgain}>Fight again</button>
        <button onClick={onSame}>Same fight, same dice</button>
        <button onClick={onSetup}>Change setup</button>
        <button onClick={copy}><Fit now={copied === '' ? 1 : 0} all={['Copy replay code', 'Copied']} /></button>
      </div>
      {copied && <textarea readOnly rows={4} aria-label="Replay code" onFocus={(e) => e.currentTarget.select()}>{copied}</textarea>}
    </main>
  );
}
