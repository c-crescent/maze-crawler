/** The keyboard flow: cursor, control, list modes, and the rows each hex offers. */

import { describe, expect, it } from "vitest";
import { fromOffset, type HexId, hexId } from "../src/core/battle/hex";
import type { BattleMap } from "../src/core/battle/map";
import type { BattleState, Unit } from "../src/core/battle/types";
import { characterUnit, enemyUnit } from "../src/core/battle/units";
import { streamState } from "../src/core/rng";
import { DEFAULT_KEYMAP, KEY_HELP, keyFor } from "../src/ui/battle/keymap";
import {
  aimStep,
  clickHex,
  type Kb,
  type KeyName,
  moveCursor,
  NO_KB,
  pressKey,
  previewSelection,
  resetKb,
  rowsAt,
  settleKb,
} from "../src/ui/battle/keys";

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
    rng: streamState("keys-test", "battle:0,0"),
    nextId: 1,
    history: [],
  };
}

function setup() {
  const iron = characterUnit("ironclad", 1);
  const brute = enemyUnit("brute", 1, "machina", "e1");
  // The brute stands next to Ironclad, so a basic attack reaches.
  const state = arena([
    [iron, 3, 3],
    [brute, 3, 2],
  ]);
  iron.ap = 3;
  state.intents.e1 = { kind: "attack", target: iron.id };
  return { state, iron, brute };
}

/** Presses keys in turn from a kb, ignoring any command they'd send. */
function press(state: BattleState, kb: Kb, ...keys: KeyName[]): Kb {
  return keys.reduce((k, key) => pressKey(state, k, key).kb, kb);
}

describe("keymap", () => {
  const e = (code: string, mods: object = {}) => ({
    code,
    shiftKey: false,
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    ...mods,
  });
  it("maps single keys and ignores combinations", () => {
    expect(keyFor(e("KeyZ"))).toBe("select");
    expect(keyFor(e("KeyX"))).toBe("back");
    expect(keyFor(e("Enter"))).toBe("endTurn");
    expect(keyFor(e("KeyR"))).toBe("undo");
    expect(keyFor(e("Digit0"))).toEqual({ digit: 0 });
    expect(keyFor(e("Numpad7"))).toEqual({ digit: 7 });
    expect(keyFor(e("KeyZ", { ctrlKey: true }))).toBeNull();
    expect(keyFor(e("KeyH", { shiftKey: true }))).toBeNull();
    expect(keyFor(e("KeyE"))).toBeNull();
  });
});

describe("cursor", () => {
  it("moves by arrows and stops at the map's edge", () => {
    const { state } = setup();
    expect(moveCursor(state, at(3, 3), "up")).toBe(at(3, 2));
    expect(moveCursor(state, at(3, 3), "right")).toBe(at(4, 3));
    expect(moveCursor(state, at(0, 0), "up")).toBe(at(0, 0));
    expect(moveCursor(state, at(0, 3), "left")).toBe(at(0, 3));
  });

  it("starts on the active unit", () => {
    const { state, iron } = setup();
    expect(resetKb(state)).toEqual({ cursor: iron.pos, mode: "browse", row: 0, aim: null });
  });
});

describe("control", () => {
  it("starts with C, or Select on the active unit's own hex", () => {
    const { state, iron } = setup();
    const kb = resetKb(state);
    expect(pressKey(state, kb, "control").kb.mode).toBe("control");
    expect(pressKey(state, kb, "select").kb).toMatchObject({ mode: "control", cursor: iron.pos });
    // Select on another hex while browsing does nothing.
    const away = press(state, kb, "right");
    expect(pressKey(state, away, "select").kb.mode).toBe("browse");
    // C jumps back to the unit.
    expect(pressKey(state, away, "control").kb.cursor).toBe(iron.pos);
  });

  it("previews a Move on an empty hex and Select confirms it", () => {
    const { state } = setup();
    const kb = press(state, resetKb(state), "control", "down");
    expect(previewSelection(state, kb)).toMatchObject({ option: "move", taps: [kb.cursor] });
    const r = pressKey(state, kb, "select");
    expect(r.command).toEqual({ type: "Move", to: kb.cursor });
  });

  it("a digit confirms a row at once, and 1 is the Move on an empty hex", () => {
    const { state } = setup();
    const kb = press(state, resetKb(state), "control", "down");
    expect(pressKey(state, kb, { digit: 1 }).command?.type).toBe("Move");
    expect(pressKey(state, kb, { digit: 2 }).command).toBeUndefined();
  });

  it("shows the skills on an enemy, blocked ones in place", () => {
    const { state, brute } = setup();
    const rows = rowsAt(state, brute.pos);
    expect(rows[0]?.option.id).toBe("attack");
    expect(rows[0]?.blocked).toBeNull();
    expect(rows.every((r) => r.option.id !== "move")).toBe(true);
    const kb = press(state, resetKb(state), "control", "up");
    expect(pressKey(state, kb, { digit: 1 }).command).toEqual({
      type: "Attack",
      target: brute.id,
    });
  });

  it("Select on a unit opens the list; Up/Down scroll; Select confirms; Back goes up", () => {
    const { state, brute } = setup();
    const control = press(state, resetKb(state), "control", "up");
    const list = pressKey(state, control, "select").kb;
    expect(list.mode).toBe("list");
    expect(press(state, list, "down").row).toBe(1);
    expect(press(state, list, "up").row).toBe(0);
    const go = pressKey(state, list, "select");
    expect(go.command).toEqual({ type: "Attack", target: brute.id });
    expect(go.kb.mode).toBe("control");
    expect(press(state, list, "back").mode).toBe("control");
    expect(press(state, list, "back", "back").mode).toBe("browse");
  });

  it("does nothing for a blocked row", () => {
    const { state } = setup();
    const control = press(state, resetKb(state), "control", "up");
    const rows = rowsAt(state, control.cursor as HexId);
    const blocked = rows.findIndex((r) => r.blocked !== null);
    expect(blocked).toBeGreaterThan(0);
    const digit = (blocked + 1) % 10;
    expect(pressKey(state, control, { digit }).command).toBeUndefined();
    // Nothing is previewed on a blocked row.
    expect(previewSelection(state, { ...control, row: blocked })).toMatchObject({ option: null });
  });

  it("digits do nothing while browsing", () => {
    const { state } = setup();
    expect(pressKey(state, resetKb(state), { digit: 1 }).command).toBeUndefined();
  });
});

describe("enter, undo, help", () => {
  it("Enter ends the turn from browse and control, but not in list mode", () => {
    const { state, brute } = setup();
    const browse = resetKb(state);
    expect(pressKey(state, browse, "endTurn").command).toEqual({ type: "EndTurn" });
    const control = press(state, browse, "control");
    expect(pressKey(state, control, "endTurn").command).toEqual({ type: "EndTurn" });
    const list = press(state, browse, "control", "up", "select");
    expect(list.mode).toBe("list");
    expect(list.cursor).toBe(brute.pos);
    expect(pressKey(state, list, "endTurn").command).toBeUndefined();
  });

  it("R undoes only when there is a move to take back", () => {
    const { state } = setup();
    expect(pressKey(state, resetKb(state), "undo").command).toBeUndefined();
  });

  it("H toggles help", () => {
    const { state } = setup();
    expect(pressKey(state, NO_KB, "help").help).toBe(true);
  });
});

describe("settleKb", () => {
  it("starts over on a new turn, and keeps control within the same turn", () => {
    const { state, iron, brute } = setup();
    const control = press(state, resetKb(state), "control");
    expect(settleKb(state, state, control).mode).toBe("control");
    const next = { ...state, active: brute.id };
    expect(settleKb(state, next, control)).toEqual({
      cursor: brute.pos,
      mode: "browse",
      row: 0,
      aim: null,
    });
    expect(settleKb(null, state, NO_KB).cursor).toBe(iron.pos);
  });
});

describe("steps", () => {
  function wolf() {
    const feral = characterUnit("feral", 1);
    feral.form = "wolf";
    feral.ap = 3;
    const brute = enemyUnit("brute", 1, "machina", "e1");
    const state = arena([
      [feral, 3, 5],
      [brute, 3, 2],
    ]);
    state.intents.e1 = { kind: "attack", target: feral.id };
    return { state, feral, brute };
  }

  it("Pounce asks for the landing hex, with the arrows, then Select", () => {
    const { state, brute } = wolf();
    const row = rowsAt(state, brute.pos).findIndex((r) => r.option.id === "ability:pounce");
    expect(row).toBeGreaterThanOrEqual(0);
    const control = press(state, resetKb(state), "control", "up", "up", "up");
    expect(control.cursor).toBe(brute.pos);
    const r = pressKey(state, control, { digit: row + 1 });
    expect(r.command).toBeUndefined();
    expect(r.kb.mode).toBe("aim");
    const aim = r.kb.aim;
    expect(aim?.target).toBe(brute.pos);
    const step = aimStep(state, aim as NonNullable<typeof aim>);
    expect(step?.kind).toBe("hex");
    const hexes = step?.kind === "hex" ? step.hexes : [];
    expect(hexes.length).toBeGreaterThan(1);
    // The cursor starts on the first landing hex; Select picks it.
    expect(r.kb.cursor).toBe(hexes[0]);
    const go = pressKey(state, r.kb, "select");
    expect(go.command).toMatchObject({ type: "Ability", ability: "pounce", to: hexes[0] });
    expect(go.kb.mode).toBe("control");
    // A hex that isn't a landing hex does nothing.
    const away = { ...r.kb, cursor: at(0, 0) };
    expect(pressKey(state, away, "select").command).toBeUndefined();
    expect(pressKey(state, away, "select").kb.mode).toBe("aim");
    // Enter keeps quiet while aiming; Back leaves, to the target.
    expect(pressKey(state, r.kb, "endTurn").command).toBeUndefined();
    expect(pressKey(state, r.kb, "back").kb).toMatchObject({ mode: "control", cursor: brute.pos });
  });

  it("Pounce can also start from an empty landing hex, then pick the enemy", () => {
    const { state, brute } = wolf();
    // An empty hex next to the brute, within Pounce's range of the wolf (3,5).
    const land = at(3, 3);
    const rows = rowsAt(state, land);
    const row = rows.findIndex((r) => r.option.id === "ability:pounce");
    expect(rows[0]?.option.id).toBe("move");
    expect(row).toBeGreaterThan(0);
    expect(rows[row]?.lead).toBe(true);
    const control = { ...press(state, resetKb(state), "control"), cursor: land };
    const r = pressKey(state, control, { digit: row + 1 });
    // The brute is the only enemy beside the landing hex: no need to ask, it goes.
    expect(r.command).toMatchObject({ ability: "pounce", to: land, target: brute.pos });
  });

  it("on an empty hex that doesn't suit it, Pounce shows greyed in its place", () => {
    const { state } = wolf();
    // Far from every enemy: no landing here.
    const far = at(0, 6);
    const rows = rowsAt(state, far);
    const pounce = rows.find((r) => r.option.id === "ability:pounce");
    expect(pounce?.blocked).not.toBeNull();
    // Its number stays the same as on a landing hex.
    expect(rows.indexOf(pounce as never)).toBe(
      rowsAt(state, at(3, 3)).findIndex((r) => r.option.id === "ability:pounce"),
    );
    const control = { ...press(state, resetKb(state), "control"), cursor: far };
    expect(
      pressKey(state, control, { digit: rows.indexOf(pounce as never) + 1 }).command,
    ).toBeUndefined();
  });

  it("Purify asks which debuff, with Up and Down", () => {
    const stag = characterUnit("feral", 1);
    stag.form = "stag";
    stag.ap = 3;
    const iron = characterUnit("ironclad", 1);
    iron.statuses.weakened = { turns: 2 } as never;
    iron.statuses.slowed = { turns: 2 } as never;
    const state = arena([
      [stag, 3, 3],
      [iron, 3, 2],
    ]);
    const row = rowsAt(state, iron.pos).findIndex((r) => r.option.id === "ability:purify");
    const control = press(state, resetKb(state), "control", "up");
    const r = pressKey(state, control, { digit: row + 1 });
    expect(r.kb.mode).toBe("aim");
    const step = aimStep(state, r.kb.aim as NonNullable<typeof r.kb.aim>);
    expect(step?.kind).toBe("choice");
    const first = pressKey(state, r.kb, "select").command;
    const down = press(state, r.kb, "down");
    expect(down.aim?.choice).toBe(1);
    const second = pressKey(state, down, "select").command;
    // A digit picks a numbered choice at once.
    expect(pressKey(state, r.kb, { digit: 2 }).command).toEqual(second);
    expect(first).toMatchObject({ ability: "purify" });
    expect(second).toMatchObject({ ability: "purify" });
    expect((first as { status: string }).status).not.toBe((second as { status: string }).status);
  });
});

describe("clicks", () => {
  it("a click on the active unit starts control; elsewhere it only moves the cursor", () => {
    const { state, iron, brute } = setup();
    const kb = resetKb(state);
    expect(clickHex(state, kb, brute.pos).kb).toMatchObject({ mode: "browse", cursor: brute.pos });
    expect(clickHex(state, kb, iron.pos).kb).toMatchObject({ mode: "control", cursor: iron.pos });
  });

  it("in control, a click on an empty hex moves at once", () => {
    const { state } = setup();
    const control = press(state, resetKb(state), "control");
    const r = clickHex(state, control, at(3, 4));
    expect(r.command).toEqual({ type: "Move", to: at(3, 4) });
  });

  it("a click on a unit previews, and a second click opens its list", () => {
    const { state, brute } = setup();
    const control = press(state, resetKb(state), "control");
    const first = clickHex(state, control, brute.pos);
    expect(first.command).toBeUndefined();
    expect(first.kb).toMatchObject({ mode: "control", cursor: brute.pos });
    expect(clickHex(state, first.kb, brute.pos).kb.mode).toBe("list");
  });

  it("a click off the map does nothing, and a click in aim picks a landing hex", () => {
    const { state } = setup();
    expect(clickHex(state, resetKb(state), "99,99").kb).toEqual(resetKb(state));
    const feral = characterUnit("feral", 1);
    feral.form = "wolf";
    feral.ap = 3;
    const brute = enemyUnit("brute", 1, "machina", "e1");
    const arenaState = arena([
      [feral, 3, 5],
      [brute, 3, 2],
    ]);
    const control = press(arenaState, resetKb(arenaState), "control", "up", "up", "up");
    const row = rowsAt(arenaState, brute.pos).findIndex((r) => r.option.id === "ability:pounce");
    const aiming = pressKey(arenaState, control, { digit: row + 1 }).kb;
    const step = aimStep(arenaState, aiming.aim as NonNullable<typeof aiming.aim>);
    const hex = step?.kind === "hex" ? (step.hexes[1] as HexId) : at(0, 0);
    expect(clickHex(arenaState, aiming, hex).command).toMatchObject({ to: hex });
    expect(clickHex(arenaState, aiming, at(0, 0)).kb.mode).toBe("aim");
  });
});

describe("help", () => {
  it("lists a key for every action the keymap has", () => {
    const text = KEY_HELP.map((k) => k.keys).join(" ");
    for (const code of Object.keys(DEFAULT_KEYMAP)) {
      const name = code.replace(/^(Key|Digit|Numpad)/, "").replace("Arrow", "");
      if (/^\d$/.test(name) || ["Up", "Down", "Left", "Right", "Enter", "Escape"].includes(name))
        continue;
      expect(text, code).toContain(name);
    }
    expect(text).toContain("Arrows");
    expect(text).toContain("Enter");
    expect(text).toContain("Esc");
    expect(text).toContain("1–9, 0");
  });
});
