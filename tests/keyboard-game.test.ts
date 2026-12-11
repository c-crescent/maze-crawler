/** The keyboard and mouse flow through the real Game controller (no DOM needed beyond two stubs). */

import { beforeAll, describe, expect, it } from "vitest";
import { Game } from "../src/app/game";
import type { HexId } from "../src/core/battle/hex";
import type { BattleState } from "../src/core/battle/types";
import { jumpToBattle } from "../src/debug/ops";
import { moveCursor } from "../src/ui/battle/keys";

beforeAll(() => {
  const store = new Map<string, string>();
  const g = globalThis as unknown as Record<string, unknown>;
  g.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  g.window = {
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
  };
});

function fight(): Game {
  const ctl = new Game();
  ctl.newRun("keyboard-test");
  // A fixed battle: a random one sometimes has a pillar or the edge where these tests move.
  jumpToBattle(ctl, { band: 1, shape: "chamber", enemies: ["brute"], seed: "keyboard-test" });
  // Past deployment, into round 1.
  ctl.pressKey("endTurn");
  return ctl;
}

const battleOf = (ctl: Game) => ctl.view.get().battle as BattleState;

describe("Game keyboard flow", () => {
  it("begins the battle with Enter, puts the cursor on the active unit, and lets C take control", () => {
    const ctl = fight();
    const b = battleOf(ctl);
    expect(b.phase).toBe("fight");
    const active = b.units.find((u) => u.id === b.active);
    expect(ctl.view.get().kb.cursor).toBe(active?.pos);
    ctl.pressKey("control");
    expect(ctl.view.get().kb.mode).toBe("control");
    ctl.pressKey("back");
    expect(ctl.view.get().kb.mode).toBe("browse");
  });

  it("previews a move with the arrows and confirms it with Z, once", () => {
    const ctl = fight();
    ctl.pressKey("control");
    const before = battleOf(ctl);
    const me = before.units.find((u) => u.id === before.active);
    for (const key of ["up", "up"] as const) ctl.pressKey(key);
    const target = ctl.view.get().kb.cursor;
    expect(ctl.view.get().selection.option).toBe("move");
    ctl.pressKey("select");
    const after = battleOf(ctl);
    const moved = after.units.find((u) => u.id === before.active);
    expect(moved?.pos).not.toBe(me?.pos);
    expect(moved?.pos).toBe(target);
    // Control continues from the new hex; R takes the move back.
    expect(ctl.view.get().kb.mode).toBe("control");
    ctl.pressKey("undo");
    expect(battleOf(ctl).units.find((u) => u.id === before.active)?.pos).toBe(me?.pos);
  });

  it("a click on an empty reachable hex moves at once; Enter ends the turn", () => {
    const ctl = fight();
    const b0 = battleOf(ctl);
    const me = b0.units.find((u) => u.id === b0.active);
    ctl.tapBattleHex(me?.pos as HexId);
    expect(ctl.view.get().kb.mode).toBe("control");
    const dest = moveCursor(b0, me?.pos as HexId, "up");
    ctl.tapBattleHex(dest);
    expect(battleOf(ctl).units.find((u) => u.id === b0.active)?.pos).toBe(dest);
    ctl.pressKey("endTurn");
    expect(battleOf(ctl).active !== b0.active || battleOf(ctl).round !== b0.round).toBe(true);
  });
});
