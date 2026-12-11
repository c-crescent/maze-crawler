import { useEffect } from "preact/hooks";
import type { Game } from "../app/game";
import { keyFor } from "./battle/keymap";

/** True while typing in a field, where the game's keys should stay out of the way. */
function typing(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
}

/** Sends the keymap's keys to the game while `active` (the list layout in a battle). */
export function useHotkeys(ctl: Game, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (typing(e)) return;
      const key = keyFor(e);
      if (key === null) return;
      // Held keys repeat only for the arrows.
      const arrow = key === "up" || key === "down" || key === "left" || key === "right";
      if (e.repeat && !arrow) return;
      e.preventDefault();
      ctl.pressKey(key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ctl, active]);
}
