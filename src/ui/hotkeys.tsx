import { createContext } from 'preact';
import { useContext, useEffect } from 'preact/hooks';
import { DEFAULT_KEYS, keyLabel, plainKey, type KeyId, type Keys } from './keys';

export const KeysContext = createContext<Keys>(DEFAULT_KEYS);

/** Gives a button its hotkey: `<button {...hot('gear')}>`. Pressing the key clicks the button, so a disabled or hidden one does nothing. */
export function useHot() {
  const keys = useContext(KeysContext);
  return (...ids: (KeyId | undefined)[]) => {
    const own = ids.filter((id) => id !== undefined);
    return own.length ? { 'data-key': own.join(' '), 'aria-keyshortcuts': own.map((id) => (keys[id] === ' ' ? 'Space' : keys[id])).join(' ') } : {};
  };
}
/** The key's name on its button. Desktop only (style.css). */
export function Kbd({ id }: { id: KeyId | undefined }) {
  const keys = useContext(KeysContext);
  return id ? <kbd aria-hidden="true">{keyLabel(keys[id])}</kbd> : null;
}

/** Tapping one key faster than this (ms) counts as one run of taps. */
const RUN = 450;

/** One listener for every screen. */
export function useHotkeys(keys: Keys) {
  useEffect(() => {
    // Enter and Space press the button you reached with Tab. After a mouse click they're free for hotkeys.
    let tabbing = false;
    // A run of taps stays on the screen it began on, so mashing a skill as a fight ends doesn't press something in the loot.
    let run = { key: '', at: 0, screen: null as Element | null };
    const onPointer = () => { tabbing = false; };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabbing = true;
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const on = e.target instanceof HTMLElement ? e.target : document.body;
      if (on.matches('select, textarea, input:not([type="range"])')) return;
      if (on.matches('input') && /^(Arrow|Home|End|Page)/.test(e.key)) return;
      if (tabbing && (e.key === 'Enter' || e.key === ' ') && on.matches('button, summary')) return;
      const key = plainKey(e.key);
      const screen = document.querySelector('main');
      const sameRun = run.key === key && e.timeStamp - run.at < RUN;
      run = { key, at: e.timeStamp, screen: sameRun ? run.screen : screen };
      if (run.screen !== screen) { e.preventDefault(); return; }
      // A button that's asking "are you sure?" comes first: the main key says yes, the close key says no.
      const asked = document.querySelector<HTMLButtonElement>('button[data-asked]');
      const hit = asked && key === keys.go ? asked : asked && key === keys.close ? document.body
        : [...document.querySelectorAll<HTMLButtonElement>('button[data-key]')].find((b) => !b.disabled && b.getClientRects().length > 0 && b.dataset.key!.split(' ').some((id) => keys[id as KeyId] === key));
      if (!hit) return;
      e.preventDefault();
      // A button with two keys can ask which one it was.
      hit.dataset.by = hit.dataset.key?.split(' ').find((id) => keys[id as KeyId] === key) ?? '';
      hit.click();
      delete hit.dataset.by;
    };
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onPointer);
    return () => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onPointer); };
  }, [keys]);
}
