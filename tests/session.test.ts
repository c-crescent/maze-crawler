import { describe, expect, it } from "vitest";
import { replay } from "../src/core/engine";
import { parseSave, serializeSave } from "../src/core/save";
import { loadSession, startSession } from "../src/core/session";
import { memoryStore, newToy, type ToyCommand, toyRules } from "./toy-rules";

const config = (store: ReturnType<typeof memoryStore>, version = 3) => ({
  rules: toyRules,
  store,
  version,
});

describe("session and saves", () => {
  it("saves when the run starts and after every successful command", () => {
    const store = memoryStore();
    const session = startSession(config(store), "SAV00001", newToy("SAV00001"));
    expect(store.writes).toBe(1);
    session.dispatch({ type: "Roll", sides: 6 });
    session.dispatch({ type: "Roll", sides: 20 });
    expect(store.writes).toBe(3);
    expect(session.commands).toHaveLength(2);
  });

  it("doesn't save or log a refused command", () => {
    const store = memoryStore();
    const session = startSession(config(store), "SAV00001", newToy("SAV00001", 0));
    const result = session.dispatch({ type: "Roll", sides: 6 });
    expect(result.ok).toBe(false);
    expect(store.writes).toBe(1);
    expect(session.commands).toHaveLength(0);
  });

  it("reloads to the exact same state, so a reload can't reroll", () => {
    const store = memoryStore();
    const session = startSession(config(store), "SAV00001", newToy("SAV00001"));
    session.dispatch({ type: "Roll", sides: 20 });

    const loaded = loadSession(config(store));
    expect(loaded.kind).toBe("loaded");
    if (loaded.kind !== "loaded") return;
    expect(loaded.session.state).toEqual(session.state);
    expect(loaded.session.seed).toBe("SAV00001");

    const next: ToyCommand = { type: "Roll", sides: 20 };
    const original = session.dispatch(next);
    const reloaded = loaded.session.dispatch(next);
    expect(reloaded.ok && original.ok).toBe(true);
    expect(loaded.session.state).toEqual(session.state);
  });

  it("keeps a command log that replays to the saved state", () => {
    const store = memoryStore();
    const session = startSession(config(store), "LOG00001", newToy("LOG00001"));
    session.dispatch({ type: "Roll", sides: 6 });
    session.dispatch({ type: "Roll", sides: 20 });
    session.dispatch({ type: "Stop" });

    const parsed = parseSave<ReturnType<typeof newToy>, ToyCommand>(session.exportLog(), 3);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = replay(toyRules, newToy(parsed.save.seed), parsed.save.commands);
    expect(result.ok).toBe(true);
    expect(result.state).toEqual(parsed.save.state);
  });

  it("reports no save when there is none", () => {
    expect(loadSession(config(memoryStore())).kind).toBe("none");
  });

  it("discards and clears a save from another version", () => {
    const store = memoryStore();
    startSession(config(store, 2), "OLD00001", newToy("OLD00001"));
    const loaded = loadSession(config(store, 3));
    expect(loaded).toEqual({ kind: "discarded", reason: "version" });
    expect(store.text).toBeNull();
  });

  it("discards and clears an unreadable save", () => {
    for (const bad of [
      "{not json",
      "null",
      "[]",
      '{"version":3}',
      serializeSave({ version: 3, seed: 5, state: {}, commands: [] } as never),
    ]) {
      const store = memoryStore(bad);
      expect(loadSession(config(store))).toEqual({ kind: "discarded", reason: "corrupt" });
      expect(store.text).toBeNull();
    }
  });
});
