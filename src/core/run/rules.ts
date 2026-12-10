import type { BattleCommand } from "../battle/commands";
import { battleRules } from "../battle/rules";
import { createBattle } from "../battle/setup";
import { characterMaxHp, characterUnit } from "../battle/units";
import type { Command, GameEvent } from "../commands";
import type { Rules } from "../engine";
import { generateMaze } from "../maze/generate";
import { type Dir, OPPOSITE, type RoomId, stepFrom } from "../maze/grid";
import { battleXp, levelForXp, reachesSubclass, xpForLevel } from "../progress/xp";
import { streamState } from "../rng";
import { TUNING } from "../tuning";
import type { Party, RunState } from "../types";

/** The M1 trio at full HP with their sheet weapons (the Feral carries his Claws). */
export function newParty(level = 1): Party {
  return {
    level,
    xp: xpForLevel(level),
    members: TUNING.m1Party.map((id) => {
      const u = characterUnit(id, level);
      return { id, hp: u.maxHp, alive: true, weapon: TUNING.characters[id].weapon, spare: u.spare };
    }),
  };
}

export function newRun(seed: string): RunState {
  const mazeRng = streamState(seed, "maze");
  const maze = generateMaze(mazeRng);
  return {
    seed,
    status: "active",
    phase: { kind: "maze" },
    maze,
    position: maze.entrance,
    moves: 0,
    party: newParty(),
    rng: { maze: mazeRng, events: streamState(seed, "events") },
  };
}

export const runRules: Rules<RunState, Command, GameEvent> = {
  legalCommands(state) {
    if (state.status !== "active") return [];
    if (state.phase.kind === "battle") {
      return battleRules
        .legalCommands(state.phase.battle)
        .map((command) => ({ type: "Battle", command }));
    }
    if (state.phase.kind === "event") return [{ type: "LeaveEvent" }];
    if (state.phase.kind === "results") return [{ type: "CloseResults" }];
    if (state.phase.kind !== "maze") return [];
    const room = state.maze.rooms[state.position];
    if (!room) return [];
    const out: Command[] = room.doors.map((dir) => ({ type: "Move", dir }));
    if (room.type === "rest" && !room.rested) out.push({ type: "Rest" });
    return out;
  },

  resolve(draft, command) {
    switch (command.type) {
      case "Move":
        return move(draft, command.dir);
      case "Rest":
        return rest(draft);
      case "Battle":
        return battle(draft, command.command);
      case "LeaveEvent":
        return leaveEvent(draft);
      case "CloseResults":
        return closeResults(draft);
    }
  },
};

function move(draft: RunState, dir: Dir): GameEvent[] {
  const from = draft.position;
  const to = stepFrom(from, dir);
  const room = draft.maze.rooms[to];
  if (!room) throw new Error(`move: no room at ${to}`);
  const firstVisit = !room.visited;
  room.visited = true;
  draft.position = to;
  draft.moves += 1;
  const events: GameEvent[] = [
    { type: "Moved", from, to, dir },
    { type: "RoomEntered", room: to, roomType: room.type, firstVisit },
  ];
  if (room.type === "exit") {
    draft.status = "won";
    events.push({ type: "RunWon" });
  } else if (room.type === "battle" && !room.cleared) {
    events.push(...startBattle(draft, to, OPPOSITE[dir]));
  } else if (room.type === "event" && !room.cleared) {
    draft.phase = { kind: "event", room: to };
    events.push({ type: "EventStarted", room: to });
  }
  return events;
}

function rest(draft: RunState): GameEvent[] {
  const room = draft.maze.rooms[draft.position];
  if (!room) throw new Error("rest: no room");
  room.rested = true;
  for (const m of draft.party.members) {
    if (!m.alive) continue;
    const max = characterMaxHp(m.id, draft.party.level);
    m.hp = Math.min(max, m.hp + Math.floor((max * TUNING.rest.healPercent) / 100));
  }
  return [{ type: "Rested", room: draft.position }];
}

function leaveEvent(draft: RunState): GameEvent[] {
  if (draft.phase.kind !== "event") throw new Error("leaveEvent: not in an event");
  const room = draft.phase.room;
  const r = draft.maze.rooms[room];
  if (r) r.cleared = true;
  draft.phase = { kind: "maze" };
  return [{ type: "EventLeft", room }];
}

function closeResults(draft: RunState): GameEvent[] {
  if (draft.phase.kind !== "results") throw new Error("closeResults: no results showing");
  const room = draft.phase.room;
  draft.phase = { kind: "maze" };
  return [{ type: "ResultsClosed", room }];
}

/** Gives the whole party XP; a level-up raises current HP by the max HP gained (TECH.md). */
export function gainXp(draft: RunState, amount: number): GameEvent[] {
  const party = draft.party;
  const from = party.level;
  party.xp += amount;
  const to = levelForXp(party.xp);
  const events: GameEvent[] = [{ type: "XpGained", amount, total: party.xp }];
  if (to === from) return events;
  for (const m of party.members) {
    if (m.alive) m.hp += characterMaxHp(m.id, to) - characterMaxHp(m.id, from);
  }
  party.level = to;
  events.push({ type: "LeveledUp", from, to, subclass: reachesSubclass(from, to) });
  return events;
}

function startBattle(draft: RunState, room: RoomId, enteredFrom: Dir): GameEvent[] {
  const maze = draft.maze.rooms[room];
  if (!maze) throw new Error(`battle: no room at ${room}`);
  const { state, events } = createBattle({
    room,
    band: maze.band,
    level: draft.party.level,
    doors: maze.doors,
    enteredFrom,
    party: draft.party.members.filter((m) => m.alive),
    rng: streamState(draft.seed, `battle:${room}`),
  });
  draft.phase = { kind: "battle", room, enteredFrom, battle: state };
  return [
    { type: "BattleStarted", room, enteredFrom },
    ...events.map((event): GameEvent => ({ type: "Battle", event })),
  ];
}

function battle(draft: RunState, command: BattleCommand): GameEvent[] {
  const phase = draft.phase;
  if (phase.kind !== "battle") throw new Error("battle: not in a battle");
  const b = phase.battle;
  const events: GameEvent[] = battleRules
    .resolve(b, command)
    .map((event): GameEvent => ({ type: "Battle", event }));
  if (b.phase !== "won" && b.phase !== "lost") return events;

  // Write the battle back to the party: HP (a form's extra HP doesn't outlast the battle), deaths, weapons.
  for (const m of draft.party.members) {
    const u = b.units.find((x) => x.id === m.id);
    if (!u) continue;
    m.alive = u.alive;
    m.hp = u.alive ? Math.min(u.hp, u.maxHp) : 0;
    if (u.weapon) m.weapon = u.weapon.type;
    m.spare = u.spare;
  }
  const won = b.phase === "won";
  events.push({ type: "BattleEnded", room: phase.room, won });
  if (won) {
    const room = draft.maze.rooms[phase.room];
    if (!room) throw new Error(`battle: no room at ${phase.room}`);
    room.cleared = true;
    const fromLevel = draft.party.level;
    const xp = battleXp(b.band);
    events.push(...gainXp(draft, xp));
    draft.phase = { kind: "results", room: phase.room, xp, fromLevel, toLevel: draft.party.level };
  } else {
    draft.status = "lost";
    events.push({ type: "RunLost" });
  }
  return events;
}
