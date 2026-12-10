/**
 * The rusted gate, M1's one event (TECH.md; GDD §6). A Brutality check, Medium:
 * success opens the gate as a shortcut and gives the party XP; failure costs
 * the attempter HP and can kill (designer, 2026-12-10). One try; walking away
 * rolls nothing and leaves the event open to come back to.
 */

import { characterStats } from "../battle/units";
import { rollCheck, skillOdds } from "../checks/odds";
import type { GameEvent } from "../commands";
import { DIRS, type Dir, OPPOSITE, stepFrom } from "../maze/grid";
import type { Room } from "../maze/types";
import { type CharacterId, TUNING } from "../tuning";
import type { RunState } from "../types";
import { gainXp } from "./party";

/** A member's % to open the gate at the party's level. */
export function gateOdds(id: CharacterId, level: number): number {
  const g = TUNING.gate;
  return skillOdds(characterStats(id, level)[g.stat], g.tier);
}

export function attemptCheck(draft: RunState, id: CharacterId): GameEvent[] {
  const phase = draft.phase;
  if (phase.kind !== "event") throw new Error("attemptCheck: not in an event");
  const member = draft.party.members.find((m) => m.id === id);
  if (!member?.alive) throw new Error(`attemptCheck: ${id} can't try`);
  const g = TUNING.gate;
  const room = draft.maze.rooms[phase.room];
  if (!room) throw new Error(`attemptCheck: no room at ${phase.room}`);
  room.cleared = true;

  const check = rollCheck(draft.rng.events, gateOdds(id, draft.party.level));
  const events: GameEvent[] = [
    { type: "CheckRolled", room: phase.room, member: id, stat: g.stat, ...check },
  ];
  const fromLevel = draft.party.level;
  let hpLost = 0;
  let xp = 0;
  if (check.success) {
    events.push(openGate(draft));
    xp = g.xp;
    events.push(...gainXp(draft, xp));
  } else {
    hpLost = Math.min(member.hp, g.failHp);
    member.hp -= hpLost;
    events.push({ type: "MemberHurt", member: id, amount: hpLost, hp: member.hp });
    if (member.hp <= 0) {
      member.alive = false;
      events.push({ type: "MemberDied", member: id });
    }
  }
  draft.phase = {
    kind: "outcome",
    room: phase.room,
    member: id,
    stat: g.stat,
    odds: check.odds,
    roll: check.roll,
    success: check.success,
    hpLost,
    died: !member.alive,
    xp,
    fromLevel,
    toLevel: draft.party.level,
  };
  return events;
}

function addDoor(room: Room, dir: Dir): void {
  if (!room.doors.includes(dir)) room.doors.push(dir);
  room.doors.sort((a, b) => DIRS.indexOf(a) - DIRS.indexOf(b));
}

function openGate(draft: RunState): GameEvent {
  const gate = draft.maze.gate;
  const a = draft.maze.rooms[gate.room];
  const b = draft.maze.rooms[stepFrom(gate.room, gate.dir)];
  if (!a || !b) throw new Error("openGate: the gate's rooms are missing");
  gate.open = true;
  addDoor(a, gate.dir);
  addDoor(b, OPPOSITE[gate.dir]);
  return { type: "GateOpened", room: gate.room, dir: gate.dir };
}

export function walkAway(draft: RunState): GameEvent[] {
  if (draft.phase.kind !== "event") throw new Error("walkAway: not in an event");
  const room = draft.phase.room;
  draft.phase = { kind: "maze" };
  return [{ type: "EventWalkedAway", room }];
}

export function openEvent(draft: RunState): GameEvent[] {
  draft.phase = { kind: "event", room: draft.position };
  return [{ type: "EventStarted", room: draft.position }];
}

/** Back to the maze; if the check killed the last living character, the run is lost. */
export function closeOutcome(draft: RunState): GameEvent[] {
  if (draft.phase.kind !== "outcome") throw new Error("closeOutcome: no outcome showing");
  const room = draft.phase.room;
  draft.phase = { kind: "maze" };
  const events: GameEvent[] = [{ type: "OutcomeClosed", room }];
  if (!draft.party.members.some((m) => m.alive)) {
    draft.status = "lost";
    events.push({ type: "RunLost" });
  }
  return events;
}
