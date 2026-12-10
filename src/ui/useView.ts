import { useEffect, useState } from "preact/hooks";
import type { Game, View } from "../app/game";

/** Re-renders whenever the controller's view changes. */
export function useView(ctl: Game): View {
  const [view, setView] = useState(ctl.view.get());
  useEffect(() => {
    setView(ctl.view.get());
    const off = ctl.view.subscribe(setView);
    return () => {
      off();
    };
  }, [ctl]);
  return view;
}
