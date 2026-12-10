import { describe, expect, it } from "vitest";
import { apply, commandKey, isLegal, replay } from "../src/core/engine";
import { newRun, runRules } from "../src/core/run/rules";
import { newToy, type ToyCommand, toyRules } from "./toy-rules";

const roll6: ToyCommand = { type: "Roll", sides: 6 };

describe("engine", () => {
  it("applies a legal command and returns events, leaving the old state untouched", () => {
    const before = newToy("ENG00001");
    const frozen = JSON.stringify(before);
    const result = apply(toyRules, before, roll6);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.events).toHaveLength(1);
    expect(result.state.rollsLeft).toBe(4);
    expect(result.state.rng).not.toEqual(before.rng);
    expect(JSON.stringify(before)).toBe(frozen);
  });

  it("refuses commands legalCommands doesn't list, without changing anything", () => {
    const out = newToy("ENG00001", 0);
    const result = apply(toyRules, out, roll6);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("illegal");
    expect(result.state).toBe(out);

    const bogus = apply(toyRules, newToy("ENG00001"), {
      type: "Roll",
      sides: 7,
    } as unknown as ToyCommand);
    expect(bogus.ok).toBe(false);
  });

  it("refuses everything once the game has ended", () => {
    const stopped = apply(toyRules, newToy("ENG00001"), { type: "Stop" });
    expect(stopped.ok).toBe(true);
    if (!stopped.ok) return;
    expect(toyRules.legalCommands(stopped.state)).toEqual([]);
    expect(apply(toyRules, stopped.state, roll6).ok).toBe(false);
  });

  it("turns a rules bug into an internal error, never a throw or a half-changed state", () => {
    const before = newToy("ENG00001");
    const frozen = JSON.stringify(before);
    const result = apply(toyRules, before, { type: "Explode" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toEqual({ code: "internal", message: "boom" });
    expect(JSON.stringify(result.state)).toBe(frozen);
  });

  it("matches commands by content, not property order", () => {
    expect(commandKey({ type: "Roll", sides: 6 })).toBe(commandKey({ sides: 6, type: "Roll" }));
    expect(isLegal(toyRules, newToy("ENG00001"), { sides: 20, type: "Roll" } as ToyCommand)).toBe(
      true,
    );
  });

  it("replays the same seed and commands to the same state", () => {
    const commands: ToyCommand[] = [roll6, { type: "Roll", sides: 20 }, roll6, { type: "Stop" }];
    const a = replay(toyRules, newToy("REP00001"), commands);
    const b = replay(toyRules, newToy("REP00001"), commands);
    const other = replay(toyRules, newToy("REP00002"), commands);
    expect(a.ok && b.ok && other.ok).toBe(true);
    expect(a.state).toEqual(b.state);
    expect(a.state).not.toEqual(other.state);
  });

  it("reports where a replay goes wrong", () => {
    const result = replay(toyRules, newToy("REP00001", 1), [roll6, roll6]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.index).toBe(1);
    expect(result.state.rollsLeft).toBe(0);
  });

  it("starts a real run with its own maze and events streams, as JSON-safe data", () => {
    const run = newRun("RUN00001");
    expect(run.status).toBe("active");
    expect(run.rng.maze).not.toEqual(run.rng.events);
    expect(newRun("RUN00001")).toEqual(run);
    expect(JSON.parse(JSON.stringify(run))).toEqual(run);
    expect(runRules.legalCommands(run).length).toBeGreaterThan(0);
  });
});
