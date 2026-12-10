import { describe, expect, it } from "vitest";
import { characterMaxHp, characterStats, characterUnit } from "../src/core/battle/units";
import { cloneState } from "../src/core/engine";
import {
  battleXp,
  levelForXp,
  levelGains,
  reachesSubclass,
  xpForLevel,
  xpProgress,
  xpToNext,
} from "../src/core/progress/xp";
import { gainXp } from "../src/core/run/party";
import { newParty, newRun } from "../src/core/run/rules";
import { STATS, TUNING } from "../src/core/tuning";
import type { Member } from "../src/core/types";

describe("the XP curve (GDD §4)", () => {
  it("costs 50 + 10 × (n − 1) per level, matching the GDD table", () => {
    expect([1, 2, 3, 4].map(xpToNext)).toEqual([50, 60, 70, 80]);
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(5)).toBe(260);
    expect(xpForLevel(10)).toBe(810);
  });

  it("turns a total into a level, capped at 9 in M1", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(49)).toBe(1);
    expect(levelForXp(50)).toBe(2);
    expect(levelForXp(259)).toBe(4);
    expect(levelForXp(260)).toBe(5);
    expect(levelForXp(xpForLevel(TUNING.levelCap))).toBe(TUNING.levelCap);
    expect(levelForXp(100_000)).toBe(TUNING.levelCap);
    for (let l = 1; l <= TUNING.levelCap; l++) expect(levelForXp(xpForLevel(l))).toBe(l);
  });

  it("battles give 60 / 80 / 100 / 120 by band", () => {
    expect([1, 2, 3, 4].map(battleXp)).toEqual([60, 80, 100, 120]);
    expect(() => battleXp(5)).toThrow();
  });

  it("reports progress within the level, and none at the cap", () => {
    expect(xpProgress(75)).toEqual({ level: 2, into: 25, need: 60 });
    expect(xpProgress(5000)).toEqual({ level: TUNING.levelCap, into: 0, need: 0 });
  });

  it("the subclass checkpoint is passed once, at level 5", () => {
    expect(reachesSubclass(4, 5)).toBe(true);
    expect(reachesSubclass(3, 6)).toBe(true);
    expect(reachesSubclass(5, 6)).toBe(false);
    expect(reachesSubclass(2, 4)).toBe(false);
  });
});

describe("level-up gains", () => {
  it("are the stat differences, and max HP follows Vigor", () => {
    for (const id of TUNING.m1Party) {
      for (let from = 1; from < TUNING.levelCap; from++) {
        const g = levelGains(id, from, from + 1);
        const a = characterStats(id, from);
        for (const st of STATS)
          expect(a[st] + (g.stats[st] ?? 0)).toBe(characterStats(id, from + 1)[st]);
        expect(g.maxHp).toBe(TUNING.hpPerVigor * (g.stats.vig ?? 0));
      }
    }
  });

  it("several levels at once add up", () => {
    const g = levelGains("ironclad", 2, 4);
    const a = levelGains("ironclad", 2, 3);
    const b = levelGains("ironclad", 3, 4);
    for (const st of STATS) expect(g.stats[st] ?? 0).toBe((a.stats[st] ?? 0) + (b.stats[st] ?? 0));
    expect(g.maxHp).toBe(a.maxHp + b.maxHp);
  });

  it("Fixed growth gives about 2 stat points a level (growths total 200%, remainders carry)", () => {
    for (const id of TUNING.m1Party) {
      const total = (level: number) =>
        STATS.reduce((n, st) => n + characterStats(id, level)[st], 0);
      // 8 levels × 200% = 16 points, less what each of the 5 stats still carries (under 1 each).
      const gained = total(9) - total(1);
      expect(gained).toBeGreaterThan(16 - STATS.length);
      expect(gained).toBeLessThanOrEqual(16);
    }
  });
});

describe("gaining XP in the run", () => {
  it("raises the living's current HP by the max HP gained; the dead stay at 0", () => {
    const run = cloneState(newRun("XPXP0001"));
    const [a, b, c] = run.party.members as [Member, Member, Member];
    a.hp = 3;
    b.hp = characterMaxHp(b.id, 1);
    c.alive = false;
    c.hp = 0;
    const events = gainXp(run, xpForLevel(4));
    expect(run.party.level).toBe(4);
    expect(run.party.xp).toBe(xpForLevel(4));
    expect(a.hp).toBe(3 + characterMaxHp(a.id, 4) - characterMaxHp(a.id, 1));
    expect(b.hp).toBe(characterMaxHp(b.id, 4));
    expect(c.hp).toBe(0);
    expect(events).toEqual([
      { type: "XpGained", amount: xpForLevel(4), total: xpForLevel(4) },
      { type: "LeveledUp", from: 1, to: 4, subclass: false },
    ]);
  });

  it("without a level-up only XP is reported", () => {
    const run = cloneState(newRun("XPXP0002"));
    expect(gainXp(run, 10)).toEqual([{ type: "XpGained", amount: 10, total: 10 }]);
    expect(run.party.level).toBe(1);
  });

  it("past the cap the XP is kept but the level stays", () => {
    const run = cloneState(newRun("XPXP0003"));
    run.party = newParty(TUNING.levelCap);
    const before = run.party.members.map((m) => m.hp);
    expect(gainXp(run, 500)).toEqual([
      { type: "XpGained", amount: 500, total: xpForLevel(TUNING.levelCap) + 500 },
    ]);
    expect(run.party.level).toBe(TUNING.levelCap);
    expect(run.party.members.map((m) => m.hp)).toEqual(before);
  });

  it("level 5 flags the subclass, and battle units from then on have it", () => {
    const run = cloneState(newRun("XPXP0004"));
    run.party = newParty(4);
    const events = gainXp(run, xpToNext(4));
    expect(events.at(-1)).toEqual({ type: "LeveledUp", from: 4, to: 5, subclass: true });
    for (const m of run.party.members)
      expect(characterUnit(m.id, run.party.level).subclass).toBe(true);
    expect(characterUnit("ironclad", 4).subclass).toBe(false);
  });

  it("a new party starts with the XP its level needs", () => {
    expect(newParty().xp).toBe(0);
    expect(newParty(5).xp).toBe(260);
  });
});
