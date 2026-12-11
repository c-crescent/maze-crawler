import { useEffect, useState } from "preact/hooks";
import type { View } from "../app/game";
import { type Layout, resolveLayout } from "../app/settings";

/** True while the screen is wider than it is tall. */
export function useLandscape(): boolean {
  const query = "(orientation: landscape)";
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const f = () => setOn(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return on;
}

/** The action layout in use: the player's setting, with Auto following the screen. */
export function useLayout(view: View): Layout {
  return resolveLayout(view.settings.layout, useLandscape());
}
