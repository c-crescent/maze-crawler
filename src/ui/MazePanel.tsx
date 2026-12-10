/** The maze screen's panel: the party, the room, and walking on (designer, 2026-12-10: a simple M1 maze screen). */

import type { Game, View } from "../app/game";
import { characterMaxHp } from "../core/battle/units";
import { cellView } from "../core/maze/fog";
import { type Dir, stepFrom } from "../core/maze/grid";
import { TUNING } from "../core/tuning";
import { XpBar } from "./XpBar";

const DIR_NAMES: Record<Dir, string> = { N: "north", E: "east", S: "south", W: "west" };
const ROOM_NAMES = {
  entrance: "the entrance",
  exit: "the exit",
  battle: "a battle room",
  event: "the event room",
  rest: "a rest room",
  empty: "an empty room",
} as const;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function MazeHeader({ view }: { view: View }) {
  const room = view.run.maze.rooms[view.run.position];
  return (
    <div class="timeline-note maze-header">
      <span>
        Maze · band {room?.band ?? 1} · {view.run.moves} moves
      </span>
      <span class="level">
        Lv {view.run.party.level} <XpBar xp={view.run.party.xp} />
      </span>
    </div>
  );
}

export function MazePanel({ ctl, view }: { ctl: Game; view: View }) {
  const { run } = view;
  const room = run.maze.rooms[run.position];
  const legal = ctl.legalCommands();
  const canRest = legal.some((c) => c.type === "Rest");

  let target: string | null = null;
  if (view.mazeTarget) {
    const cell = cellView(run.maze, stepFrom(run.position, view.mazeTarget));
    const what = cell.kind === "visited" ? ROOM_NAMES[cell.type] : "an unexplored room";
    target = `Walk ${DIR_NAMES[view.mazeTarget]} to ${what}?`;
  }

  return (
    <div class="panel-body">
      <div class="party">
        {run.party.members.map((m) => {
          const max = characterMaxHp(m.id, run.party.level);
          return (
            <div key={m.id} class={`member ${m.alive ? "" : "dead"}`}>
              <b>{cap(m.id)}</b>
              <span>{m.alive ? `${m.hp}/${max} HP` : "dead"}</span>
              <span class="bar">
                <span style={{ width: `${m.alive ? Math.round((100 * m.hp) / max) : 0}%` }} />
              </span>
            </div>
          );
        })}
      </div>
      {run.phase.kind === "event" ? (
        <div class="preview">
          <p>The event room. Events arrive in build step 7; for now the party can only move on.</p>
          <button
            type="button"
            class="primary"
            onClick={() => ctl.dispatch({ type: "LeaveEvent" })}
          >
            Leave
          </button>
        </div>
      ) : (
        <div class="preview">
          <p class="hint">
            {room ? `You're in ${ROOM_NAMES[room.type]}.` : ""}{" "}
            {target ?? "Tap a lit room to walk there."}
          </p>
          <div class="confirm-row">
            {view.mazeTarget ? (
              <>
                <button
                  type="button"
                  class="primary"
                  onClick={() =>
                    view.mazeTarget && ctl.dispatch({ type: "Move", dir: view.mazeTarget })
                  }
                >
                  Go
                </button>
                <button type="button" onClick={() => ctl.clearMazeTarget()}>
                  Cancel
                </button>
              </>
            ) : null}
            {canRest ? (
              <button type="button" onClick={() => ctl.dispatch({ type: "Rest" })}>
                Rest (heal {TUNING.rest.healPercent}%, once)
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
