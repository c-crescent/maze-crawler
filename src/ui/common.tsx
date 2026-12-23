import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

export const n = (x: number) => Math.round(x).toLocaleString('en');

export function Bar({ value, max, kind, label, held = 0 }: { value: number; max: number; kind: string; label: string; held?: number }) {
  const w = (x: number) => `${max > 0 ? Math.max(0, Math.min(100, (x / max) * 100)) : 0}%`;
  return (
    <div class={`bar ${kind}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={Math.round(max)}>
      <i style={{ width: w(value) }} />
      {held > 0 && <b style={{ width: w(held) }} />}
    </div>
  );
}

/** A button that asks once more before doing something you can't undo. */
export function SureButton({ children, sure, onClick, class: c }: { children: ComponentChildren; sure: string; onClick: () => void; class?: string }) {
  const [asked, setAsked] = useState(false);
  return <button class={`${c ?? ''} ${asked ? 'warn' : ''}`} onBlur={() => setAsked(false)} onClick={() => { if (asked) { setAsked(false); onClick(); } else setAsked(true); }}>{asked ? sure : children}</button>;
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} class="sheet" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current!.close(); }}>
      <div>{children}<button class="wide" onClick={() => ref.current!.close()}>Close</button></div>
    </dialog>
  );
}
export function Head({ title, onBack, children }: { title: string; onBack: () => void; children?: ComponentChildren }) {
  return <header class="head"><button onClick={onBack}>Back</button><h1>{title}</h1><span>{children}</span></header>;
}
