import { describe, expect, it } from "vitest";
import { characterMaxHp } from "../src/core/battle/units";
import type { Command, GameEvent } from "../src/core/commands";
import { apply, replay } from "../src/core/engine";
import { cellView } from "../src/core/maze/fog";
import { type Dir, OPPOSITE, type RoomId, stepFrom } from "../src/core/maze/grid";
import type { MazeState } from "../src/core/maze/types";
import { battleXp, levelForXp } from "../src/core/progress/xp";
import { rollInt, streamState } from "../src/core/rng";
import { gateOdds } from "../src/core/run/event";
import { newRun, runRules } from "../src/core/run/rules";
import { runSummary } from "../src/core/run/summary";
import { type CharacterId, TUNING } from "../src/core/tuning";
import type { Member, RunState } from "../src/core/types";

/** Directions along the shortest open path between two rooms. */
function path(maze: MazeState, from: RoomId, to: RoomId): Dir[] {
  const prev = new Map<RoomId, [RoomId, Dir]>();
  const queue: RoomId[] = [from];
  const seen = new Set<RoomId>([from]);
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i] as RoomId;
    if (here === to) break;
    for (const dir of maze.rooms[here]?.doors ?? []) {
      const next = stepFrom(here, dir);
      if (!seen.has(next)) {
        seen.add(next);
        prev.set(next, [here, dir]);
        queue.push(next);
      }
    }
  }
  const dirs: Dir[] = [];
  for (let at = to; at !== from; ) {
    const step = prev.get(at);
    if (!step) throw new Error("no path");
    dirs.unshift(step[1]);
    at = step[0];
  }
  return dirs;
}

/** Clears battles and the event on the way so the walk isn't stopped. */
function walk(state: RunState, to: RoomId): RunState {
  let s = state;
  for (const dir of path(s.maze, s.position, to)) {
    const r = apply(runRules, s, { type: "Move", dir });
    if (!r.ok) throw new Error(r.error.message);
    s = r.state;
    if (s.phase.kind !== "maze") {
      const room = s.maze.rooms[s.position];
      if (room) room.cleared = true;
      s = { ...s, phase: { kind: "maze" } };
    }
  }
  return s;
}

const roomsOfType = (run: RunState, type: string) =>
  (Object.keys(run.maze.rooms) as RoomId[]).filter((id) => run.maze.rooms[id]?.type === type);

describe("run in the maze", () => {
  it("starts at the entrance, in the maze, with one Move per door", () => {
    const run = newRun("MOVE0001");
    expect(run.position).toBe(run.maze.entrance);
    expect(run.phase).toEqual({ kind: "maze" });
    const doors = run.maze.rooms[run.maze.entrance]?.doors ?? [];
    const moves = runRules.legalCommands(run).filter((c) => c.type === "Move");
    expect(moves).toEqual(doors.map((dir) => ({ type: "Move", dir })));
    expect(newRun("MOVE0001")).toEqual(run);
  });

  it("refuses moving through rock or a shut gate", () => {
    const run = newRun("MOVE0001");
    const doors = run.maze.rooms[run.maze.entrance]?.doors ?? [];
    const wall = (["N", "E", "S", "W"] as const).find((d) => !doors.includes(d));
    expect(wall).toBeDefined();
    expect(apply(runRules, run, { type: "Move", dir: wall as Dir }).ok).toBe(false);

    const atGate = walk(run, run.maze.gate.room);
    expect(apply(runRules, atGate, { type: "Move", dir: atGate.maze.gate.dir }).ok).toBe(false);
  });

  it("moves, counts moves, and marks rooms visited; the first room is never a battle", () => {
    for (let i = 0; i < 50; i++) {
      const run = newRun(`FRST${String(i).padStart(4, "0")}`);
      const first = runRules.legalCommands(run)[0] as Command;
      const r = apply(runRules, run, first);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.state.moves).toBe(1);
      expect(r.state.maze.rooms[r.state.position]?.visited).toBe(true);
      expect(r.events[0]).toMatchObject({ type: "Moved", from: run.maze.entrance });
      expect(r.events.some((e) => e.type === "BattleStarted")).toBe(false);
    }
  });

  it("starts a battle on entering an uncleared battle room, remembering the side entered from", () => {
    const run = newRun("BATL0001");
    const target = roomsOfType(run, "battle")[0] as RoomId;
    const dirs = path(run.maze, run.position, target);
    const before = walk(run, stepFrom(target, OPPOSITE[dirs[dirs.length - 1] as Dir]));
    const last = dirs[dirs.length - 1] as Dir;
    const r = apply(runRules, before, { type: "Move", dir: last });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.phase).toMatchObject({
      kind: "battle",
      room: target,
      enteredFrom: OPPOSITE[last],
    });
    expect(r.events).toContainEqual({
      type: "BattleStarted",
      room: target,
      enteredFrom: OPPOSITE[last],
    });
    // Deployment: swaps and Begin, wrapped as run commands.
    const legal = runRules.legalCommands(r.state);
    expect(legal).toContainEqual({ type: "Battle", command: { type: "Begin" } });
    expect(legal.every((c) => c.type === "Battle")).toBe(true);
  });

  it("doesn't restart a cleared battle", () => {
    const run = newRun("BATL0001");
    const target = roomsOfType(run, "battle")[0] as RoomId;
    const there = walk(run, target);
    expect(there.maze.rooms[target]?.cleared).toBe(true);
    const back = there.maze.rooms[target]?.doors[0] as Dir;
    const away = apply(runRules, there, { type: "Move", dir: back });
    if (!away.ok) throw new Error();
    const r = apply(runRules, away.state, { type: "Move", dir: OPPOSITE[back] });
    expect(r.ok && r.state.phase.kind).toBe("maze");
  });

  it("rests once per rest room, and only there", () => {
    const run = newRun("REST0001");
    const target = roomsOfType(run, "rest")[0] as RoomId;
    const there = walk(run, target);
    expect(runRules.legalCommands(there)).toContainEqual({ type: "Rest" });
    const r = apply(runRules, there, { type: "Rest" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.events).toEqual([{ type: "Rested", room: target }]);
    expect(r.state.party).toEqual(there.party);
    expect(r.state.maze.rooms[target]?.rested).toBe(true);
    expect(r.state.moves).toBe(there.moves);
    expect(apply(runRules, r.state, { type: "Rest" }).ok).toBe(false);
    expect(apply(runRules, run, { type: "Rest" }).ok).toBe(false);
  });

  it("wins on entering the exit, and then accepts nothing", () => {
    const run = newRun("EXIT0001");
    const won = walk(run, run.maze.exit);
    expect(won.status).toBe("won");
    expect(runRules.legalCommands(won)).toEqual([]);
  });

  it("replays a walk to the same state", () => {
    const run = newRun("REPL0001");
    const target = roomsOfType(run, "rest")[0] as RoomId;
    const commands: Command[] = path(run.maze, run.position, target).map((dir) => ({
      type: "Move",
      dir,
    }));
    const a = replay(runRules, run, commands);
    const b = replay(runRules, newRun("REPL0001"), commands);
    expect(a.state).toEqual(b.state);
  });
});

/** Plays the current battle with seeded random legal commands (attacks favored) until it ends. */
function fight(state: RunState, seed: string): RunState {
  const rng = streamState(seed, "events");
  let s = state;
  for (let i = 0; s.status === "active" && s.phase.kind === "battle"; i++) {
    if (i > 3000) throw new Error("battle never ended");
    const legal = runRules.legalCommands(s);
    const strong = legal.filter(
      (c) => c.type === "Battle" && (c.command.type === "Attack" || c.command.type === "Ability"),
    );
    const pool = strong.length > 0 && rollInt(rng, 1, 100) <= 80 ? strong : legal;
    const r = apply(runRules, s, pool[rollInt(rng, 0, pool.length - 1)] as Command);
    if (!r.ok) throw new Error(r.error.message);
    s = r.state;
  }
  return s;
}

describe("battles in the run", () => {
  function enterBattle(seed: string): RunState {
    const run = newRun(seed);
    // A battle room whose shortest path doesn't cross the exit (entering it wins the run).
    const target = roomsOfType(run, "battle").find((room) => {
      let at = run.position;
      for (const dir of path(run.maze, run.position, room)) {
        at = stepFrom(at, dir);
        if (at === run.maze.exit) return false;
      }
      return true;
    }) as RoomId;
    const dirs = path(run.maze, run.position, target);
    const before = walk(run, stepFrom(target, OPPOSITE[dirs[dirs.length - 1] as Dir]));
    const r = apply(runRules, before, { type: "Move", dir: dirs[dirs.length - 1] as Dir });
    if (!r.ok || r.state.phase.kind !== "battle") throw new Error("no battle");
    return r.state;
  }

  it("a battle comes from the room: its band, its doors, the trio deployed on the side entered", () => {
    const s = enterBattle("BATL0002");
    if (s.phase.kind !== "battle") throw new Error();
    const b = s.phase.battle;
    expect(b.band).toBe(s.maze.rooms[s.phase.room]?.band);
    expect(b.partySide).toBe(s.phase.enteredFrom);
    expect(b.units.filter((u) => u.side === "party").map((u) => u.id)).toEqual(TUNING.m1Party);
    expect(b.units.filter((u) => u.side === "enemy")).toHaveLength(
      TUNING.enemies.countByBand[b.band] ?? 0,
    );
    // The same room on the same seed gives the same battle.
    expect(enterBattle("BATL0002")).toEqual(s);
  });

  it("ends in a cleared room and a party that carries its wounds, or a lost run", () => {
    const seen = { won: 0, lost: 0 };
    for (let i = 0; i < 20; i++) {
      const start = enterBattle(`BATL${String(i).padStart(4, "0")}`);
      const end = fight(start, `fight-${i}`);
      if (end.status === "lost") {
        seen.lost += 1;
        expect(end.party.members.every((m) => !m.alive && m.hp === 0)).toBe(true);
        expect(runRules.legalCommands(end)).toEqual([]);
        continue;
      }
      seen.won += 1;
      // A win shows the results (a saved phase): the band's XP to the whole party.
      const band = start.phase.kind === "battle" ? start.phase.battle.band : 0;
      const xp = battleXp(band);
      expect(end.phase).toEqual({
        kind: "results",
        room: end.position,
        xp,
        fromLevel: 1,
        toLevel: levelForXp(xp),
      });
      expect(end.party.xp).toBe(xp);
      expect(end.party.level).toBe(levelForXp(xp));
      expect(end.maze.rooms[end.position]?.cleared).toBe(true);
      expect(end.party.members.some((m) => m.alive)).toBe(true);
      for (const m of end.party.members) {
        expect(m.hp).toBeLessThanOrEqual(characterMaxHp(m.id, end.party.level));
        expect(m.alive ? m.hp > 0 : m.hp === 0).toBe(true);
      }
      // Closing them is the only thing to do, and it goes back to the maze.
      expect(runRules.legalCommands(end)).toEqual([{ type: "CloseResults" }]);
      const closed = apply(runRules, end, { type: "CloseResults" });
      if (!closed.ok) throw new Error(closed.error.message);
      expect(closed.state.phase).toEqual({ kind: "maze" });
      expect(closed.events).toEqual([{ type: "ResultsClosed", room: end.position }]);
    }
    expect(seen.won).toBeGreaterThan(0);
    expect(seen.won + seen.lost).toBe(20);
  });

  it("a won battle's events report the XP and the level-up", () => {
    for (let i = 0; i < 20; i++) {
      const start = enterBattle(`BATL${String(i).padStart(4, "0")}`);
      let s = start;
      const rng = streamState(`fight-${i}`, "events");
      let last: GameEvent[] = [];
      for (let n = 0; s.status === "active" && s.phase.kind === "battle"; n++) {
        if (n > 3000) throw new Error("battle never ended");
        const legal = runRules.legalCommands(s);
        const strong = legal.filter(
          (c) =>
            c.type === "Battle" && (c.command.type === "Attack" || c.command.type === "Ability"),
        );
        const pool = strong.length > 0 && rollInt(rng, 1, 100) <= 80 ? strong : legal;
        const r = apply(runRules, s, pool[rollInt(rng, 0, pool.length - 1)] as Command);
        if (!r.ok) throw new Error(r.error.message);
        s = r.state;
        last = r.events;
      }
      if (s.status !== "active") continue;
      const tail = last.filter((e) => e.type !== "Battle");
      expect(tail).toEqual([
        { type: "BattleEnded", room: s.position, won: true },
        { type: "XpGained", amount: s.party.xp, total: s.party.xp },
        { type: "LeveledUp", from: 1, to: s.party.level, subclass: false },
      ]);
      return;
    }
    throw new Error("no seed won a battle");
  });

  it("a rest heals living members by half their max HP, never past it", () => {
    const run = newRun("REST0001");
    const there = walk(run, roomsOfType(run, "rest")[0] as RoomId);
    const [a, b, c] = there.party.members as [Member, Member, Member];
    a.hp = 1;
    b.hp = characterMaxHp(b.id, 1) - 1;
    c.alive = false;
    c.hp = 0;
    const r = apply(runRules, there, { type: "Rest" });
    if (!r.ok) throw new Error();
    const [a2, b2, c2] = r.state.party.members as [Member, Member, Member];
    expect(a2.hp).toBe(1 + Math.floor(characterMaxHp(a.id, 1) / 2));
    expect(b2.hp).toBe(characterMaxHp(b.id, 1));
    expect(c2).toEqual(c);
  });
});

describe("fog", () => {
  it("shows the entrance, outlines rooms behind its doors, and hides the rest", () => {
    const run = newRun("FOG00001");
    const { maze } = run;
    expect(cellView(maze, maze.entrance)).toMatchObject({ kind: "visited", type: "entrance" });
    const peeked = new Set(
      (maze.rooms[maze.entrance]?.doors ?? []).map((d) => stepFrom(maze.entrance, d)),
    );
    for (const id of Object.keys(maze.rooms) as RoomId[]) {
      if (id === maze.entrance) continue;
      expect(cellView(maze, id).kind).toBe(peeked.has(id) ? "outline" : "unknown");
    }
    expect(cellView(maze, "9,9")).toEqual({ kind: "unknown" });
  });

  it("never shows a room's type before it's entered", () => {
    const run = newRun("FOG00001");
    for (const id of Object.keys(run.maze.rooms) as RoomId[]) {
      const view = cellView(run.maze, id);
      if (view.kind !== "visited") expect(view).not.toHaveProperty("type");
    }
  });

  it("shows the shut gate from both sides and peeks through it", () => {
    const run = newRun("FOG00002");
    const { gate } = run.maze;
    const other = stepFrom(gate.room, gate.dir);
    const atGate = walk(run, gate.room);
    expect(cellView(atGate.maze, gate.room)).toMatchObject({ kind: "visited", gate: gate.dir });
    if (!atGate.maze.rooms[other]?.visited)
      expect(cellView(atGate.maze, other).kind).toBe("outline");
    const atOther = walk(run, other);
    expect(cellView(atOther.maze, other)).toMatchObject({
      kind: "visited",
      gate: OPPOSITE[gate.dir],
    });
  });
});

/** A run standing in the event room with the event open, entered by its last step. */
function atGate(seed: string): { state: RunState; entered: Dir } {
  const run = newRun(seed);
  const target = run.maze.gate.room;
  const dirs = path(run.maze, run.position, target);
  const entered = dirs[dirs.length - 1] as Dir;
  const before = walk(run, stepFrom(target, OPPOSITE[entered]));
  const r = apply(runRules, before, { type: "Move", dir: entered });
  if (!r.ok) throw new Error(r.error.message);
  return { state: r.state, entered };
}

function ok(state: RunState, cmd: Command): { state: RunState; events: GameEvent[] } {
  const r = apply(runRules, state, cmd);
  if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
  return r;
}

/** Tries the gate on many seeds until `want` comes up (each seed's roll is fixed). */
function attemptUntil(want: boolean, member: CharacterId = "ironclad") {
  for (let i = 0; i < 200; i++) {
    const { state } = atGate(`GATE${String(i).padStart(4, "0")}`);
    const r = ok(state, { type: "AttemptCheck", member });
    if (r.state.phase.kind === "outcome" && r.state.phase.success === want)
      return { before: state, ...r };
  }
  throw new Error(`no seed gave success=${want}`);
}

describe("the rusted gate (step 7)", () => {
  it("starts in the event room and offers each living member, plus walking away", () => {
    const { state } = atGate("EVNT0001");
    expect(state.phase).toEqual({ kind: "event", room: state.maze.gate.room });
    expect(runRules.legalCommands(state)).toEqual([
      ...TUNING.m1Party.map((member) => ({ type: "AttemptCheck", member })),
      { type: "WalkAway" },
    ]);
    const marrow = state.party.members[2] as Member;
    marrow.alive = false;
    marrow.hp = 0;
    expect(runRules.legalCommands(state)).not.toContainEqual({
      type: "AttemptCheck",
      member: "marrow",
    });
    expect(apply(runRules, state, { type: "AttemptCheck", member: "marrow" }).ok).toBe(false);
  });

  it("odds are Brutality, Medium, at the party's level", () => {
    // Ironclad Brutality 12 at level 1: 40 + 36 − 15 = 61% (GDD §6's worked example).
    expect(gateOdds("ironclad", 1)).toBe(61);
    for (const id of TUNING.m1Party) {
      expect(gateOdds(id, 5)).toBeGreaterThanOrEqual(gateOdds(id, 1));
    }
  });

  it("walking away rolls nothing and the event can be opened again", () => {
    const { state, entered } = atGate("EVNT0001");
    const room = state.maze.gate.room;
    const away = ok(state, { type: "WalkAway" });
    expect(away.events).toEqual([{ type: "EventWalkedAway", room }]);
    expect(away.state.phase).toEqual({ kind: "maze" });
    expect(away.state.rng).toEqual(state.rng);
    expect(away.state.maze.rooms[room]?.cleared).toBe(false);
    expect(runRules.legalCommands(away.state)).toContainEqual({ type: "OpenEvent" });
    const reopened = ok(away.state, { type: "OpenEvent" });
    expect(reopened.state.phase).toEqual({ kind: "event", room });
    // Leaving and coming back opens it too.
    const out = ok(away.state, { type: "Move", dir: OPPOSITE[entered] });
    expect(runRules.legalCommands(out.state)).not.toContainEqual({ type: "OpenEvent" });
    const back = ok(out.state, { type: "Move", dir: entered });
    expect(back.state.phase).toEqual({ kind: "event", room });
  });

  it("the roll is fixed by the saved stream: every attempter gets the same roll", () => {
    const { state } = atGate("EVNT0001");
    const rolls = TUNING.m1Party.map((member) => {
      const r = ok(state, { type: "AttemptCheck", member });
      return r.state.phase.kind === "outcome" ? r.state.phase.roll : -1;
    });
    expect(new Set(rolls).size).toBe(1);
  });

  it("success opens the gate both ways, gives the party XP, and shows a saved outcome", () => {
    const { before, state, events } = attemptUntil(true);
    const { gate } = state.maze;
    const room = gate.room;
    const other = stepFrom(room, gate.dir);
    expect(gate.open).toBe(true);
    expect(state.maze.rooms[room]?.doors).toContain(gate.dir);
    expect(state.maze.rooms[other]?.doors).toContain(OPPOSITE[gate.dir]);
    for (const id of [room, other]) {
      const doors = state.maze.rooms[id]?.doors ?? [];
      expect(doors).toEqual(["N", "E", "S", "W"].filter((d) => doors.includes(d as Dir)));
    }
    expect(state.maze.rooms[room]?.cleared).toBe(true);
    expect(state.party.xp).toBe(before.party.xp + TUNING.gate.xp);
    const odds = gateOdds("ironclad", 1);
    expect(state.phase).toMatchObject({
      kind: "outcome",
      room,
      member: "ironclad",
      stat: "bru",
      odds,
      success: true,
      hpLost: 0,
      died: false,
      xp: TUNING.gate.xp,
      fromLevel: 1,
      toLevel: 1,
    });
    if (state.phase.kind !== "outcome") return;
    expect(state.phase.roll).toBeLessThanOrEqual(odds);
    expect(events.map((e) => e.type)).toEqual(["CheckRolled", "GateOpened", "XpGained"]);
    expect(state.party.members).toEqual(before.party.members);

    expect(runRules.legalCommands(state)).toEqual([{ type: "CloseOutcome" }]);
    const closed = ok(state, { type: "CloseOutcome" });
    expect(closed.events).toEqual([{ type: "OutcomeClosed", room }]);
    expect(closed.state.phase).toEqual({ kind: "maze" });
    expect(runRules.legalCommands(closed.state)).toContainEqual({ type: "Move", dir: gate.dir });
    expect(runRules.legalCommands(closed.state)).not.toContainEqual({ type: "OpenEvent" });
    // The shortcut can be walked through.
    const through = ok(closed.state, { type: "Move", dir: gate.dir });
    expect(through.state.position).toBe(other);
  });

  it("failure costs the attempter HP, keeps the gate shut, and is the one try", () => {
    const { before, state, events } = attemptUntil(false);
    const room = state.maze.gate.room;
    const hp = (before.party.members[0] as Member).hp;
    expect((state.party.members[0] as Member).hp).toBe(hp - TUNING.gate.failHp);
    expect(state.maze.gate.open).toBe(false);
    expect(state.party.xp).toBe(before.party.xp);
    expect(state.phase).toMatchObject({
      kind: "outcome",
      success: false,
      hpLost: TUNING.gate.failHp,
      died: false,
      xp: 0,
    });
    if (state.phase.kind !== "outcome") return;
    expect(state.phase.roll).toBeGreaterThan(state.phase.odds);
    expect(events.map((e) => e.type)).toEqual(["CheckRolled", "MemberHurt"]);
    const closed = ok(state, { type: "CloseOutcome" });
    expect(closed.state.maze.rooms[room]?.cleared).toBe(true);
    expect(runRules.legalCommands(closed.state)).not.toContainEqual({ type: "OpenEvent" });
  });

  it("a failure can kill; if it kills the last one standing, closing the card loses the run", () => {
    for (let i = 0; i < 200; i++) {
      const { state } = atGate(`GATE${String(i).padStart(4, "0")}`);
      const [iron, feral, marrow] = state.party.members as [Member, Member, Member];
      iron.hp = 3;
      const r = ok(state, { type: "AttemptCheck", member: "ironclad" });
      if (r.state.phase.kind !== "outcome" || r.state.phase.success) continue;
      expect(r.state.phase).toMatchObject({ hpLost: 3, died: true });
      expect(r.events.map((e) => e.type)).toEqual(["CheckRolled", "MemberHurt", "MemberDied"]);
      expect(r.state.party.members[0]).toMatchObject({ hp: 0, alive: false });
      expect(ok(r.state, { type: "CloseOutcome" }).state.status).toBe("active");

      for (const m of [feral, marrow]) {
        m.alive = false;
        m.hp = 0;
      }
      const last = ok(state, { type: "AttemptCheck", member: "ironclad" });
      expect(last.state.status).toBe("active");
      const closed = ok(last.state, { type: "CloseOutcome" });
      expect(closed.events).toEqual([
        { type: "OutcomeClosed", room: state.maze.gate.room },
        { type: "RunLost" },
      ]);
      expect(closed.state.status).toBe("lost");
      expect(runRules.legalCommands(closed.state)).toEqual([]);
      return;
    }
    throw new Error("no failing seed");
  });

  it("a success that levels up reports the levels", () => {
    const { before } = attemptUntil(true);
    const s = structuredClone(before);
    s.party.xp = 49; // 49 + 25 passes the 50 that level 2 costs.
    const r = ok(s, { type: "AttemptCheck", member: "ironclad" });
    expect(r.state.phase).toMatchObject({ success: true, fromLevel: 1, toLevel: 2 });
    expect(r.events.map((e) => e.type)).toEqual([
      "CheckRolled",
      "GateOpened",
      "XpGained",
      "LeveledUp",
    ]);
  });
});

describe("party order (step 8)", () => {
  const ids = (s: RunState) => s.party.members.map((m) => m.id);

  it("a new run takes the order picked at the start; a bad order is refused", () => {
    expect(ids(newRun("ORDER000"))).toEqual(TUNING.m1Party);
    expect(ids(newRun("ORDER000", ["marrow", "ironclad", "feral"]))).toEqual([
      "marrow",
      "ironclad",
      "feral",
    ]);
    expect(() => newRun("ORDER000", ["marrow", "marrow", "feral"])).toThrow();
    expect(() => newRun("ORDER000", ["marrow", "feral"])).toThrow();
  });

  it("the order is only for the run's start: the maze, its streams and the party are the same", () => {
    const a = newRun("ORDER001");
    const b = newRun("ORDER001", ["feral", "marrow", "ironclad"]);
    expect(b.maze).toEqual(a.maze);
    expect(b.rng).toEqual(a.rng);
    expect([...b.party.members].sort((x, y) => x.id.localeCompare(y.id))).toEqual(
      [...a.party.members].sort((x, y) => x.id.localeCompare(y.id)),
    );
  });

  it("in the maze, every other ordering is legal; it reorders members, fallen and all", () => {
    const s = structuredClone(newRun("ORDER002"));
    const orders = runRules
      .legalCommands(s)
      .flatMap((c) => (c.type === "SetPartyOrder" ? [c.order] : []));
    expect(orders).toHaveLength(5);
    expect(orders).not.toContainEqual(ids(s));
    const marrow = s.party.members.find((m) => m.id === "marrow") as Member;
    marrow.alive = false;
    marrow.hp = 0;
    const r = ok(s, { type: "SetPartyOrder", order: ["marrow", "feral", "ironclad"] });
    expect(ids(r.state)).toEqual(["marrow", "feral", "ironclad"]);
    expect(r.state.party.members[0]).toEqual(marrow);
    expect(r.events).toEqual([{ type: "PartyOrderSet", order: ["marrow", "feral", "ironclad"] }]);
    expect(r.state.moves).toBe(s.moves);
  });

  it("can't be changed outside the maze phase", () => {
    const { state } = atGate("ORDER003");
    expect(runRules.legalCommands(state).some((c) => c.type === "SetPartyOrder")).toBe(false);
    const r = apply(runRules, state, {
      type: "SetPartyOrder",
      order: ["marrow", "feral", "ironclad"],
    });
    expect(r.ok).toBe(false);
  });

  it("deploys the party in its order", () => {
    // Walk into the same battle once per order: the deploy hexes go to the members in order.
    const order: CharacterId[] = ["marrow", "feral", "ironclad"];
    const start = newRun("ORDER004");
    const room = roomsOfType(start, "battle")[0] as RoomId;
    const enter = (s0: RunState) => {
      const dirs = path(s0.maze, s0.position, room);
      const last = dirs.pop() as Dir;
      let s = s0;
      for (const dir of dirs) s = walk(s, stepFrom(s.position, dir));
      return ok(s, { type: "Move", dir: last }).state;
    };
    const b1 = enter(start);
    const b2 = enter(newRun("ORDER004", order));
    if (b1.phase.kind !== "battle" || b2.phase.kind !== "battle") throw new Error("no battle");
    const hexOf = (s: RunState, id: CharacterId) =>
      s.phase.kind === "battle" ? s.phase.battle.units.find((u) => u.id === id)?.pos : undefined;
    expect(hexOf(b1, "ironclad")).toBeDefined();
    // The first in order gets the first deploy hex either way.
    expect(hexOf(b2, "marrow")).toBe(hexOf(b1, "ironclad"));
    expect(hexOf(b2, "ironclad")).toBe(hexOf(b1, "marrow"));
  });
});

describe("run summary (step 8)", () => {
  it("counts rooms, battles, moves, level, and who survived and who fell, in party order", () => {
    const s = structuredClone(newRun("SUMMARY0", ["feral", "ironclad", "marrow"]));
    const sum0 = runSummary(s);
    expect(sum0).toMatchObject({
      status: "active",
      seed: "SUMMARY0",
      moves: 0,
      level: 1,
      roomsVisited: 1,
      battlesWon: 0,
      survived: ["feral", "ironclad", "marrow"],
      fell: [],
    });
    expect(sum0.roomsTotal).toBe(Object.keys(s.maze.rooms).length);
    expect(sum0.battlesTotal).toBe(roomsOfType(s, "battle").length);
    const won = roomsOfType(s, "battle")[0] as RoomId;
    (s.maze.rooms[won] as { cleared: boolean }).cleared = true;
    (s.party.members[1] as Member).alive = false;
    s.status = "lost";
    expect(runSummary(s)).toMatchObject({
      status: "lost",
      battlesWon: 1,
      survived: ["feral", "marrow"],
      fell: ["ironclad"],
    });
  });
});
