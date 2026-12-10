/**
 * The fuzz test (TECH.md "More tests"): bots play 200 seeded runs with random
 * legal commands. It fails on a crash (a rules error), a stuck state (no legal
 * command and no end), an ended run that still takes commands, or a save that
 * doesn't load back to the same state. Each run is also replayed from its seed
 * and command list to the same end.
 *
 * The bot picks a kind of command first (Move, Rest, SetPartyOrder, or each
 * battle command type), then one of that kind, so the many moves and reorders
 * don't drown out attacks and the runs get somewhere. Every other run starts
 * the party at level 9, so the bots win battles and reach the exit, the gate,
 * and the results screens too.
 */

import { describe, expect, it } from "vitest";
import type { Command } from "../src/core/commands";
import { apply, replay } from "../src/core/engine";
import { pick, streamState } from "../src/core/rng";
import { newParty, newRun, runRules } from "../src/core/run/rules";
import { loadSession, type SessionConfig, startSession } from "../src/core/session";
import { TUNING } from "../src/core/tuning";
import type { RunState } from "../src/core/types";
import { SAVE_VERSION } from "../src/core/version";
import { memoryStore } from "./toy-rules";

const RUNS = 200;
const BATCH = 25;
/** A run that goes this long stops without failing (none do today; the longest is about 1,300). */
const MAX_COMMANDS = 8000;

const kindOf = (c: Command) => (c.type === "Battle" ? `Battle:${c.command.type}` : c.type);

interface RunReport {
  status: RunState["status"] | "cut off";
  commands: number;
  events: Set<string>;
}

function fuzzRun(index: number): RunReport {
  const seed = `FUZZ${String(index).padStart(4, "0")}`;
  const bot = streamState(`BOT-${seed}`, "events");
  let initial = newRun(seed);
  if (index % 2 === 1) initial = { ...initial, party: newParty(TUNING.levelCap) };

  const store = memoryStore();
  const config: SessionConfig<RunState, Command, unknown> = {
    rules: runRules,
    store,
    version: SAVE_VERSION,
  };
  const session = startSession(config, seed, initial);
  const events = new Set<string>();

  while (session.state.status === "active") {
    if (session.commands.length >= MAX_COMMANDS) {
      return { status: "cut off", commands: session.commands.length, events };
    }
    const legal = session.legalCommands();
    if (legal.length === 0) {
      throw new Error(`${seed}: stuck after ${session.commands.length} commands`);
    }
    const kinds = [...new Set(legal.map(kindOf))];
    const kind = pick(bot, kinds);
    const command = pick(
      bot,
      legal.filter((c) => kindOf(c) === kind),
    );
    const r = session.dispatch(command);
    if (!r.ok) {
      throw new Error(`${seed}: command ${session.commands.length} failed: ${r.error.message}`);
    }
    for (const e of r.events as { type: string; won?: boolean }[]) {
      events.add(e.type === "BattleEnded" ? `BattleEnded:${e.won ? "won" : "lost"}` : e.type);
    }

    // The save loads back to the same state.
    const loaded = loadSession(config);
    if (loaded.kind !== "loaded") throw new Error(`${seed}: the save didn't load (${loaded.kind})`);
    // Compared as text: JSON keeps key order, and a deep compare per command is slow.
    if (JSON.stringify(loaded.session.state) !== JSON.stringify(session.state)) {
      expect(loaded.session.state).toEqual(session.state);
    }
  }

  // An ended run takes nothing.
  expect(session.legalCommands()).toEqual([]);
  expect(apply(runRules, session.state, { type: "Rest" }).ok).toBe(false);

  // The seed and the command list replay to the same end.
  const again = replay(runRules, initial, session.commands);
  expect(again.ok).toBe(true);
  expect(again.state).toEqual(session.state);

  return { status: session.state.status, commands: session.commands.length, events };
}

describe("fuzz: bots play 200 seeded runs", () => {
  const reports: RunReport[] = [];

  for (let start = 0; start < RUNS; start += BATCH) {
    it(`runs ${start}–${start + BATCH - 1} don't crash, stick, or lose their saves`, () => {
      for (let i = start; i < start + BATCH; i++) reports.push(fuzzRun(i));
    }, 120_000);
  }

  it("between them, the runs reach every part of a run", () => {
    expect(reports).toHaveLength(RUNS);
    const seen = new Set(reports.flatMap((r) => [...r.events]));
    for (const e of [
      "RunWon",
      "RunLost",
      "BattleEnded:won",
      "BattleEnded:lost",
      "ResultsClosed",
      "LeveledUp",
      "Rested",
      "EventWalkedAway",
      "GateOpened",
      "MemberHurt",
      "OutcomeClosed",
      "PartyOrderSet",
    ]) {
      expect(seen, e).toContain(e);
    }
    expect(reports.filter((r) => r.status === "cut off")).toEqual([]);
  });
});
