import { useEffect, useRef } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Defeat } from '../sim/defeat';
import { themeOf } from '../content/regions';

const MORE = 4; // others still standing that are named

/** "32 s", "1 min 24 s"; the spaces don't break across lines. */
const time = (sec: number): string => {
  const s = Math.round(sec), m = Math.floor(s / 60);
  return (m ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`).replace(/ /g, '\u00a0');
};

/** How close it was. */
function title(d: Defeat): string {
  const top = d.foes[0];
  const close = top ? `${top.name} had ${top.pct}% HP left.` : 'Both sides fell.';
  return d.late ? `Time ran out. ${close}` : close;
}

/** The defeat card (ui.md → Defeat summary): the maze's stop, and camp's "Last defeat". */
export function DefeatCard({ d, children }: { d: Defeat; children: ComponentChildren }) {
  const others = d.foes.slice(1), more = others.length - MORE;
  const r = d.run;
  return (
    <div class="stop danger defeat">
      <div class="kick">Defeat</div>
      <h4>{title(d)}</h4>
      <p>
        {themeOf(d.theme).name}, depth {d.depth + 1}. The fight lasted {time(d.seconds)}.
        {others.length > 0 && <><br />Also standing: {others.slice(0, MORE).map((f) => `${f.name} ${f.pct}%`).join(', ')}{more > 0 ? ` and ${more} more` : ''}.</>}
      </p>
      <div class="df-two">
        {d.fell.length > 0 && (
          <section>
            <h5>Who fell</h5>
            {d.fell.map((f) => (
              <div class="df-row" key={f.name}>
                <span>{f.name}</span>{f.t !== undefined && <i>{time(f.t)}</i>}
                <small>{f.t === undefined ? 'Fallen before this fight' : `${f.by ?? 'The maze'}: ${f.how}`}</small>
                {f.start !== undefined && <small class="df-hurt">Started at {f.start}% HP</small>}
              </div>
            ))}
          </section>
        )}
        {d.hurt.length > 0 && (
          <section>
            <h5>What hurt you</h5>
            {d.hurt.map((h) => (
              <div class="df-row" key={h.name + h.how}>
                <span>{h.name}{h.n > 1 ? ` ×${h.n}` : ''} <small>{h.how}</small></span><i>{h.pct}%</i>
                <div class="bar df-bar" aria-hidden="true"><div style={{ width: `${h.pct}%` }} /></div>
              </div>
            ))}
          </section>
        )}
      </div>
      {r && (
        <div class="df-run">
          This run: <b>{r.fights}</b> fight{r.fights === 1 ? '' : 's'} won, level <b>{r.to > r.level ? `${r.level} → ${r.to}` : r.to}</b>, <b>+{r.gold.toLocaleString('en')}</b> Gold, <b>{r.items}</b> item{r.items === 1 ? '' : 's'}. You keep all of it.
        </div>
      )}
      {d.firstShards !== undefined && <div class="df-first">First fall: +{d.firstShards} Relic Shards, and 2× speed is unlocked.</div>}
      <div class="choices">{children}</div>
    </div>
  );
}

/** Camp: the last defeat's card again, in a popup. */
export function LastDefeat({ d, onClose }: { d: Defeat; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true }); // the card opens at its title
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); from?.focus?.(); };
  }, []);
  return (
    <div class="details-back" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div class="details df-popup" role="dialog" aria-modal="true" aria-label="Last defeat">
        <DefeatCard d={d}><button ref={close} onClick={onClose}>Close</button></DefeatCard>
      </div>
    </div>
  );
}

/** "The First Dead, depth 90" for the camp's line. */
export const defeatLabel = (d: Defeat): string => `${d.foes[0]?.name ?? themeOf(d.theme).name}, depth ${d.depth + 1}`;
