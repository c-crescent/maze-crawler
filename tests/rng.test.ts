import { describe, expect, it } from "vitest";
import { nextU32, pick, rollInt, rollPercent, shuffle, streamState } from "../src/core/rng";

describe("rng", () => {
  it("is stable: these values must never change, or every saved seed changes", () => {
    const s = streamState("ABCD1234", "maze");
    expect([nextU32(s), nextU32(s), nextU32(s)]).toMatchInlineSnapshot(`
      [
        595799942,
        2917073916,
        1522771653,
      ]
    `);
  });

  it("gives the same sequence for the same seed and stream", () => {
    const a = streamState("SEED0001", "events");
    const b = streamState("SEED0001", "events");
    const seqA = Array.from({ length: 50 }, () => nextU32(a));
    const seqB = Array.from({ length: 50 }, () => nextU32(b));
    expect(seqA).toEqual(seqB);
  });

  it("gives independent streams for different names and seeds", () => {
    const first = (seed: string, name: Parameters<typeof streamState>[1]) =>
      nextU32(streamState(seed, name));
    const values = [
      first("SEED0001", "maze"),
      first("SEED0001", "events"),
      first("SEED0001", "battle:2,3"),
      first("SEED0001", "battle:3,2"),
      first("SEED0002", "maze"),
    ];
    expect(new Set(values).size).toBe(values.length);
  });

  it("keeps state JSON-safe and resumes identically after a round trip", () => {
    const s = streamState("SEED0001", "maze");
    nextU32(s);
    const copy = JSON.parse(JSON.stringify(s));
    expect(nextU32(copy)).toBe(nextU32(s));
    for (const v of Object.values(s)) {
      expect(Number.isInteger(v) && v >= 0 && v < 2 ** 32).toBe(true);
    }
  });

  it("rolls whole numbers in range, hitting every value roughly evenly", () => {
    const s = streamState("DIST0001", "events");
    const counts = new Array(6).fill(0);
    for (let i = 0; i < 60000; i++) {
      const v = rollInt(s, 1, 6);
      expect(v >= 1 && v <= 6).toBe(true);
      counts[v - 1]++;
    }
    for (const c of counts) expect(Math.abs(c - 10000)).toBeLessThan(400);
  });

  it("handles single-value and full-width ranges, and rejects bad ones", () => {
    const s = streamState("EDGE0001", "events");
    expect(rollInt(s, 7, 7)).toBe(7);
    const big = rollInt(s, 0, 2 ** 32 - 1);
    expect(big >= 0 && big < 2 ** 32).toBe(true);
    expect(() => rollInt(s, 5, 4)).toThrow();
    expect(() => rollInt(s, 0, 1.5)).toThrow();
  });

  it("rollPercent: 0 never, 100 always, and always draws exactly one roll", () => {
    const a = streamState("PCT00001", "events");
    const b = streamState("PCT00001", "events");
    for (let i = 0; i < 1000; i++) {
      expect(rollPercent(a, 0)).toBe(false);
      expect(rollPercent(b, 100)).toBe(true);
    }
    expect(a).toEqual(b);
  });

  it("pick and shuffle are deterministic and shuffle keeps every item", () => {
    const items = ["a", "b", "c", "d", "e", "f"];
    const s1 = streamState("SHUF0001", "maze");
    const s2 = streamState("SHUF0001", "maze");
    const out = shuffle(s1, items);
    expect(shuffle(s2, items)).toEqual(out);
    expect([...out].sort()).toEqual(items);
    expect(items).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(items).toContain(pick(s1, items));
    expect(() => pick(s1, [])).toThrow();
  });
});
