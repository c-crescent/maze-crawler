/** The unit card's contents, the reach it highlights, and the floating action bar. */

import { describe, expect, it } from "vitest";
import { fromOffset, type HexId, hexId } from "../src/core/battle/hex";
import type { BattleMap } from "../src/core/battle/map";
import { distance } from "../src/core/battle/state";
import type { BattleState, Unit } from "../src/core/battle/types";
import { characterUnit, enemyUnit } from "../src/core/battle/units";
import { streamState } from "../src/core/rng";
import { barKind, menuOf } from "../src/ui/battle/actionBar";
import { unitCard, unitReach } from "../src/ui/battle/inspect";
import { NO_SELECTION } from "../src/ui/battle/selection";

const at = (col: number, row: number): HexId => hexId(fromOffset(col, row));

function arena(units: [Unit, number, number][]): BattleState {
  const map: BattleMap = { shape: "chamber", cols: 7, rows: 7, tiles: {} };
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 7; col++) map.tiles[at(col, row)] = "floor";
  for (const [u, col, row] of units) u.pos = at(col, row);
  return {
    room: "0,0",
    band: 1,
    level: 1,
    map,
    partySide: "S",
    enemySide: "N",
    units: units.map(([u]) => u),
    phase: "fight",
    round: 1,
    order: [],
    slot: 0,
    active: units[0]?.[0].id ?? null,
    summonsActed: [],
    intents: {},
    snare: null,
    rng: streamState("inspect-test", "battle:0,0"),
    nextId: 1,
    history: [],
  };
}

function setup() {
  const iron = characterUnit("ironclad", 1);
  const brute = enemyUnit("brute", 1, "machina", "e1");
  const state = arena([
    [iron, 3, 6],
    [brute, 3, 0],
  ]);
  state.intents.e1 = { kind: "attack", target: iron.id };
  return { state, iron, brute };
}

describe("unit card", () => {
  it("shows an enemy's numbers and intent, and no AP when it isn't acting", () => {
    const { state, brute } = setup();
    const card = unitCard(state, brute);
    expect(card.side).toBe("Enemy");
    expect(card.stats.map((s) => s.value)).toEqual(Object.values(brute.stats));
    expect(card.ap).toBeNull();
    expect(card.attack).toContain("Greatsword");
    expect(card.notes).toContain("Intends to attack Ironclad ×1");
  });

  it("counts the attacks an enemy's AP buys after the moves it needs", () => {
    const { state, iron, brute } = setup();
    const notes = () => unitCard(state, brute).notes;
    expect(notes()).toContain("Intends to attack Ironclad ×1");
    brute.pos = at(3, 3);
    expect(notes()).toContain("Intends to attack Ironclad ×2");
    brute.pos = at(3, 5);
    expect(notes()).toContain("Intends to attack Ironclad ×3");
  });

  it("shows AP for the acting unit, and statuses with their effects", () => {
    const { state, iron } = setup();
    iron.ap = 3;
    iron.statuses.exposed = { turns: 2 };
    const card = unitCard(state, iron);
    expect(card.ap).toEqual({ left: 3, total: 3 });
    iron.ap = 1;
    expect(unitCard(state, iron).ap).toEqual({ left: 1, total: 3 });
    expect(card.statuses).toEqual([{ name: "Exposed", effect: "Defense −3 · 2 rounds" }]);
  });
});

describe("unit reach", () => {
  it("attacks after a move", () => {
    const { state, iron, brute } = setup();
    const far = (u: Unit) => Math.max(...unitReach(state, u).attack.map((h) => distance(u.pos, h)));
    expect(far(brute)).toBe(brute.move + 1);
    expect(far(iron)).toBe(iron.move + 1);
  });

  it("a Rooted unit threatens only from where it stands; a Stunned one nothing", () => {
    const { state, brute } = setup();
    brute.statuses.rooted = { turns: 1 };
    const rooted = unitReach(state, brute);
    expect(rooted.move).toEqual([]);
    expect(rooted.attack.every((h) => distance(brute.pos, h) === 1)).toBe(true);
    brute.statuses.stunned = { turns: 1 };
    expect(unitReach(state, brute)).toEqual({ move: [], attack: [] });
  });
});

describe("action bar", () => {
  const idle = { selection: NO_SELECTION, inspect: null, menu: null };

  it("sorts the kit into Attack and Spells", () => {
    expect(["attack", "ability:pinningShot", "guard", "swapWeapon"].map(menuOf)).toEqual([
      "attack",
      "attack",
      "attack",
      "attack",
    ]);
    expect(["ability:piston", "raise:zombie", "shift:bear"].map(menuOf)).toEqual([
      "spells",
      "spells",
      "spells",
    ]);
    expect(["move", "undo", "endTurn"].map(menuOf)).toEqual([null, null, null]);
  });

  it("hides for another unit, comes back for the acting one, and asks to confirm", () => {
    const { state, iron, brute } = setup();
    iron.ap = 3;
    expect(barKind(state, idle)).toBe("main");
    expect(barKind(state, { ...idle, inspect: brute.id })).toBe("hidden");
    expect(barKind(state, { ...idle, inspect: iron.id })).toBe("main");
    const picked = { option: "guard", taps: [], choice: 0 };
    expect(barKind(state, { ...idle, selection: picked })).toBe("confirm");
    // End turn is tapped twice on its own button instead.
    const ending = { option: "endTurn", taps: [], choice: 0 };
    expect(barKind(state, { ...idle, selection: ending })).toBe("main");
    const targeting = { option: "attack", taps: [], choice: 0 };
    expect(barKind(state, { selection: targeting, inspect: brute.id, menu: "attack" })).toBe(
      "menu",
    );
  });
});
