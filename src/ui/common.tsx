import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CURRENCIES, CURRENCY_IDS } from '../data/currencies';
import { purseEmpty, type Purse } from '../rules/purse';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import type { KeyId } from './keys';

export const n = (x: number) => Math.round(x).toLocaleString('en');

export function Bar({ value, max, kind, label, held = 0, marks }: { /** Lines across it, as shares. */ marks?: number[]; value: number; max: number; kind: string; label: string; held?: number }) {
  const w = (x: number) => `${max > 0 ? Math.max(0, Math.min(100, (x / max) * 100)) : 0}%`;
  return (
    <div class={`bar ${kind}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={Math.round(max)}>
      <i style={{ width: w(value) }} />
      {marks?.map((x) => <u key={x} style={{ left: w(x * max) }} />)}
      {held > 0 && <b style={{ width: w(held) }} />}
    </div>
  );
}
/** A bar in a mother-of-pearl rim, with its name and numbers above it. */
export function Meter({ name, text, class: c, ...bar }: { name: string; text: string; class?: string; value: number; max: number; kind: string; label: string; held?: number }) {
  return <div class={`meter ${c ?? ''}`}><div class="line"><span>{name}</span><span>{text}</span></div><Bar {...bar} /></div>;
}

/** One text of several, in the room the biggest one needs, so nothing moves when it changes. */
export function Fit({ now, all, class: c }: { now: number; all: ComponentChildren[]; class?: string }) {
  return <span class={`fit ${c ?? ''}`}>{all.map((x, i) => <span key={i} class={i === now ? '' : 'spare'} aria-hidden={i === now ? undefined : 'true'}>{x}</span>)}</span>;
}

/** A button that asks once more before doing something you can't undo. Doing anything else takes the question back. */
export function SureButton({ children, sure, onClick, class: c, label, hotkey }: { children: ComponentChildren; sure: string; onClick: () => void; class?: string; label?: string; hotkey?: KeyId }) {
  const [asked, setAsked] = useState(false);
  const self = useRef<HTMLButtonElement>(null);
  const hot = useHot();
  useEffect(() => {
    if (!asked) return;
    const onClick = (e: Event) => { if (!self.current?.contains(e.target as Node)) setAsked(false); };
    addEventListener('click', onClick, true);
    return () => removeEventListener('click', onClick, true);
  }, [asked]);
  return <button ref={self} {...hot(hotkey)} data-asked={asked ? '' : undefined} class={`sure ${c ?? ''} ${asked ? 'warn' : ''}`} aria-label={asked ? undefined : label} title={asked ? undefined : label} onBlur={() => setAsked(false)} onClick={() => { if (asked) { setAsked(false); onClick(); } else setAsked(true); }}><Fit now={asked ? 1 : 0} all={[children, sure]} /><Kbd id={hotkey} /></button>;
}

/** "12 Scraps, 1 boss material, 2 Seal". Empty when there's nothing. */
export const purseText = (p: Purse) => [
  ...(p.scraps ? [`${n(p.scraps)} Scraps`] : []), ...(p.material ? [`${p.material} boss material`] : []), ...(p.blueprints ? [`${p.blueprints} blueprint${p.blueprints === 1 ? '' : 's'}`] : []), ...CURRENCY_IDS.flatMap((id) => (p.currencies[id] ? [`${p.currencies[id]} ${CURRENCIES[id].name}`] : [])),
].join(', ');
export const PurseLine = ({ purse, carried }: { purse: Purse; carried?: boolean }) => (purseEmpty(purse) ? null : <p class="purse">{purseText(purse)}{carried ? ' carried' : ''}</p>);

/** A menu's title and back button. The key that opened the menu closes it too. */
export function Head({ title, onBack, opener, children }: { title: string; onBack: () => void; opener?: KeyId; children?: ComponentChildren }) {
  const hot = useHot();
  return <header class="head"><button class="back" aria-label="Back" {...hot('close', opener)} onClick={onBack}><Icon name="flee" size={22} /><Kbd id="close" /></button><h1>{title}</h1>{children}</header>;
}

/** An icon in a round lacquer frame. */
export function Coin({ icon, size = 52, class: c }: { icon: string; size?: number; class?: string }) {
  return <span class={`coin ${c ?? ''}`} style={{ width: `${size}px`, height: `${size}px` }}><Icon name={icon} size={size * 0.5} /></span>;
}

/** Willow branches inlaid in shell. Decoration only. */
const BRANCHES = [0, 1, 2].map((k) => {
  const [x0, x1, y1] = [2 + 12 * k, 30 + 30 * k, 12 + 22 * k];
  const [qx, qy] = [x0 + 8, y1 + 22];
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const t = (i + 1) / 7.5;
    return {
      x: (1 - t) ** 2 * x0 + 2 * t * (1 - t) * qx + t * t * x1, y: (1 - t) ** 2 * 102 + 2 * t * (1 - t) * qy + t * t * y1,
      turn: ((i * 47 + k * 31) % 80) - 60 + (i % 2 ? 0 : 90), tone: (i + k) % 3,
    };
  });
  return { d: `M${x0} 102 Q${qx} ${qy} ${x1} ${y1}`, leaves };
});
const TONES = ['var(--mint)', 'var(--pink)', 'var(--ink)'];
export function Willow() {
  return (
    <svg class="willow" viewBox="0 0 100 100" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
      {BRANCHES.map((b) => <g key={b.d}><path d={b.d} fill="none" stroke="var(--mint)" stroke-width="0.6" />
        {b.leaves.map((l, i) => <path key={i} d="M0 0 Q2.6 -2.2 5.2 0 Q2.6 2.2 0 0 Z" fill={TONES[l.tone]} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.turn})`} />)}</g>)}
    </svg>
  );
}

/** The gate: a shell arch over red stairs going down. */
export function Arch() {
  return (
    <svg class="arch" viewBox="0 0 132 176" aria-hidden="true">
      <defs><linearGradient id="shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#BFE6DC" /><stop offset=".5" stop-color="#EBC3DA" /><stop offset="1" stop-color="#BFD9F0" /></linearGradient></defs>
      <path d="M4 176 L4 70 Q66 -53 128 70 L128 176 Z" fill="#8E1522" stroke="url(#shell)" stroke-width="4" />
      <path d="M12 176 L12 74 Q66 -35 120 74 L120 176 Z" fill="#0C0506" />
      <path d="M24 176 L48 109 L84 109 L108 176 Z" fill="#3B1519" />
      {[0.15, 0.4, 0.6, 0.78, 0.9, 1].map((q) => <path key={q} d={`M${24 + 24 * q} ${176 - 67 * q} L${108 - 24 * q} ${176 - 67 * q}`} stroke="#B0202E" stroke-width="3" />)}
    </svg>
  );
}

/** One panel of the folding screen; every other one leans the other way. */
export function Panel({ children, class: c, label }: { children: ComponentChildren; class?: string; label?: string }) {
  return <div class={`panel ${c ?? ''}`} aria-label={label} role={label ? 'group' : undefined}><div>{children}</div></div>;
}
