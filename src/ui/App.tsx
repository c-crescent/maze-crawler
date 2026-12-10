/**
 * The DOM layer over the board (designer, 2026-12-10: strips top and bottom):
 * a strip across the top, a panel at the bottom (on the right in landscape),
 * and the board showing through the middle. The panels' sizes are reported as
 * insets so the board camera fits the clear area.
 */

import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import type { Game, View } from "../app/game";
import { BuildTag } from "./BuildTag";
import { BattlePanel } from "./battle/BattlePanel";
import { Timeline } from "./battle/Timeline";
import { GateEvent, GateOutcome } from "./GateEvent";
import { MazeHeader, MazePanel } from "./MazePanel";
import { Results } from "./Results";
import { useView } from "./useView";

function useInsets(ctl: Game) {
  const top = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const root = top.current?.parentElement?.getBoundingClientRect();
      const t = top.current?.getBoundingClientRect();
      const p = panel.current?.getBoundingClientRect();
      if (!root || !t || !p) return;
      // The panel is on the right in landscape, at the bottom in portrait.
      const onRight = p.left > root.left + 1;
      ctl.setInsets({
        top: Math.round(t.bottom - root.top),
        right: onRight ? Math.round(root.right - p.left) : 0,
        bottom: onRight ? 0 : Math.round(root.bottom - p.top),
        left: 0,
      });
    };
    const ro = new ResizeObserver(measure);
    if (top.current) ro.observe(top.current);
    if (panel.current) ro.observe(panel.current);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ctl]);
  return { top, panel };
}

function Overlay({ title, children }: { title: string; children?: ComponentChildren }) {
  return (
    <div class="overlay">
      <div class="card">
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function EndScreens({ ctl, view }: { ctl: Game; view: View }) {
  const { battle, run } = view;
  if (view.playing) return null;
  const newRun = (
    <button type="button" class="primary" onClick={() => ctl.newRun()}>
      New run
    </button>
  );
  if (run.phase.kind === "results") return <Results ctl={ctl} view={view} />;
  if (run.phase.kind === "event") return <GateEvent ctl={ctl} view={view} />;
  if (run.phase.kind === "outcome") return <GateOutcome ctl={ctl} view={view} />;
  if (battle?.phase === "lost" || run.status === "lost") {
    return (
      <Overlay title="Defeat">
        <p>The party has fallen. The run is over.</p>
        {newRun}
      </Overlay>
    );
  }
  if (run.status === "won") {
    return (
      <Overlay title="You found the exit">
        <p>
          The run is won in {run.moves} moves, at level {run.party.level}.
        </p>
        {newRun}
      </Overlay>
    );
  }
  return null;
}

export function App({ ctl }: { ctl: Game }) {
  const view = useView(ctl);
  const { top, panel } = useInsets(ctl);
  const { battle } = view;
  return (
    <div class="screen">
      <div class="strip" ref={top}>
        {battle ? <Timeline battle={battle} /> : <MazeHeader view={view} />}
        <BuildTag />
      </div>
      <div class="panel" ref={panel}>
        {battle ? <BattlePanel ctl={ctl} view={view} /> : <MazePanel ctl={ctl} view={view} />}
      </div>
      <EndScreens ctl={ctl} view={view} />
      {view.notice ? (
        <button type="button" class="notice" onClick={() => ctl.dismissNotice()}>
          {view.notice} <small>(tap to close)</small>
        </button>
      ) : null}
    </div>
  );
}
