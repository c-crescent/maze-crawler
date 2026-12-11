/**
 * The DOM layer over the board (designer, 2026-12-10: strips top and bottom):
 * a strip across the top, a panel at the bottom (on the right in landscape),
 * and the board showing through the middle. The panels' sizes are reported as
 * insets so the board camera fits the clear area.
 */

import { useLayoutEffect, useRef } from "preact/hooks";
import type { Game, View } from "../app/game";
import { newParty } from "../core/run/rules";
import { BuildTag } from "./BuildTag";
import { ActionBar } from "./battle/ActionBar";
import { BattlePanel } from "./battle/BattlePanel";
import { Forecast } from "./battle/Forecast";
import { HelpOverlay } from "./battle/HelpOverlay";
import { Timeline } from "./battle/Timeline";
import { GateEvent, GateOutcome } from "./GateEvent";
import { MazeHeader, MazePanel } from "./MazePanel";
import { PartyOrder } from "./PartyOrder";
import { Results } from "./Results";
import { RunEnd } from "./RunEnd";
import { SettingsButton, SettingsPanel } from "./SettingsPanel";
import { Title } from "./Title";
import { useHotkeys } from "./useHotkeys";
import { useLayout } from "./useLandscape";
import { useView } from "./useView";

function useInsets(ctl: Game) {
  const top = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const root = top.current?.parentElement?.getBoundingClientRect();
      const t = top.current?.getBoundingClientRect();
      const p = panel.current?.getBoundingClientRect();
      const d = dock.current?.getBoundingClientRect();
      if (!root || !t || !p || !d) return;
      // The panel is on the right in landscape, at the bottom in portrait.
      const onRight = p.left > root.left + 1;
      // The action buttons' space (empty in the maze) is kept clear too: a column
      // beside the panel in landscape, a row above it in portrait.
      ctl.setInsets({
        top: Math.round(t.bottom - root.top),
        right: onRight ? Math.round(root.right - d.left) : 0,
        bottom: onRight ? 0 : Math.round(root.bottom - d.top),
        left: 0,
      });
    };
    const ro = new ResizeObserver(measure);
    if (top.current) ro.observe(top.current);
    if (panel.current) ro.observe(panel.current);
    if (dock.current) ro.observe(dock.current);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ctl]);
  return { top, panel, dock };
}

function EndScreens({ ctl, view }: { ctl: Game; view: View }) {
  const { battle, run } = view;
  if (view.playing) return null;
  if (run.phase.kind === "results") return <Results ctl={ctl} view={view} />;
  if (run.phase.kind === "event") return <GateEvent ctl={ctl} view={view} />;
  if (run.phase.kind === "outcome") return <GateOutcome ctl={ctl} view={view} />;
  if (battle?.phase === "lost" || run.status !== "active") return <RunEnd ctl={ctl} view={view} />;
  if (view.ordering) {
    return (
      <PartyOrder
        title="Party order"
        members={run.party.members}
        level={run.party.level}
        doneLabel="Done"
        onDone={(order) => ctl.setPartyOrder(order)}
        onCancel={() => ctl.setOrdering(false)}
      />
    );
  }
  return null;
}

/** Before a new run: the party order, from the default order (TECH.md). */
function NewRunOrder({ ctl }: { ctl: Game }) {
  const party = newParty();
  return (
    <PartyOrder
      title="New run: party order"
      members={party.members}
      level={party.level}
      doneLabel="Start the run"
      onDone={(order) => ctl.beginRun(order)}
      onCancel={() => ctl.toTitle()}
    />
  );
}

export function App({ ctl }: { ctl: Game }) {
  const view = useView(ctl);
  const { top, panel, dock } = useInsets(ctl);
  const { battle } = view;
  const layout = useLayout(view);
  useHotkeys(
    ctl,
    !!battle &&
      view.screen === "run" &&
      layout === "list" &&
      view.run.phase.kind === "battle" &&
      !view.settingsOpen,
  );
  return (
    <div class="screen">
      <div class="strip" ref={top}>
        {battle ? (
          <Timeline battle={battle} onInspect={(id) => ctl.inspectUnit(id)} />
        ) : (
          <MazeHeader view={view} />
        )}
        <BuildTag />
        <SettingsButton ctl={ctl} />
      </div>
      {battle ? <Forecast view={view} /> : null}
      <div class={battle ? `dock battle${layout === "list" ? " list" : ""}` : "dock"} ref={dock}>
        {battle ? <ActionBar ctl={ctl} view={view} /> : null}
      </div>
      <div class={battle ? "panel battle" : "panel"} ref={panel}>
        {battle ? <BattlePanel ctl={ctl} view={view} /> : <MazePanel ctl={ctl} view={view} />}
      </div>
      {view.screen === "run" ? <EndScreens ctl={ctl} view={view} /> : null}
      {view.screen === "title" ? <Title ctl={ctl} view={view} /> : null}
      {view.screen === "order" ? (
        <>
          <Title ctl={ctl} view={view} />
          <NewRunOrder ctl={ctl} />
        </>
      ) : null}
      {layout === "list" && view.screen === "run" ? <HelpOverlay ctl={ctl} view={view} /> : null}
      <SettingsPanel ctl={ctl} view={view} />
      {view.notice ? (
        <button type="button" class="notice" onClick={() => ctl.dismissNotice()}>
          {view.notice} <small>(tap to close)</small>
        </button>
      ) : null}
    </div>
  );
}
