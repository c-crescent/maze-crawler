/** Battle rules: turns, counters, the trio's kits, statuses, the enemy AI, and whole battles. */

import { describe, expect, it } from "vitest";
import { legalCommands } from "../src/core/battle/actions";
import { computeIntent, runEnemyTurn } from "../src/core/battle/ai";
import type { BattleCommand, BattleEvent } from "../src/core/battle/commands";
import { forecastAttack } from "../src/core/battle/forecast";
import { fromOffset, type HexId, hexId } from "../src/core/battle/hex";
import type { BattleMap, Terrain } from "../src/core/battle/map";
import { attackNumbers } from "../src/core/battle/math";
import { battleRules } from "../src/core/battle/rules";
import { createBattle } from "../src/core/battle/setup";
import { buildOrder, endTurn, startTurn } from "../src/core/battle/turns";
import type { BattleState, Unit } from "../src/core/battle/types";
import { characterUnit, enemyUnit, spellPower } from "../src/core/battle/units";
import { apply, commandKey } from "../src/core/engine";
import type { Dir } from "../src/core/maze/grid";
import { rollInt, streamState } from "../src/core/rng";
import { TUNING } from "../src/core/tuning";

const at = (col: number, row: number): HexId => hexId(fromOffset(col, row));

function blankMap(cols = 7, rows = 7, set: [number, number, Terrain][] = []): BattleMap {
  const map: BattleMap = { shape: "chamber", cols, rows, tiles: {} };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) map.tiles[at(col, row)] = "floor";
  }
  for (const [col, row, t] of set) map.tiles[at(col, row)] = t;
  return map;
}

function place(u: Unit, col: number, row: number): Unit {
  u.pos = at(col, row);
  return u;
}

/** A fight in round 1 with `active` (default: the first unit) taking its turn with full AP. */
function arena(units: Unit[], opts: { map?: BattleMap; active?: Unit } = {}): BattleState {
  const state: BattleState = {
    room: "0,0",
    band: 1,
    level: 1,
    map: opts.map ?? blankMap(),
    partySide: "S",
    enemySide: "N",
    units,
    phase: "fight",
    round: 1,
    order: [],
    slot: 0,
    active: null,
    summonsActed: [],
    intents: {},
    snare: null,
    rng: streamState("battle-test", "battle:0,0"),
    nextId: 1,
    history: [],
  };
  state.order = buildOrder(state);
  const active = opts.active ?? units[0];
  if (active) {
    state.slot = state.order.findIndex((s) => s.kind === "unit" && s.unit === active.id);
    state.active = active.id;
    active.ap = TUNING.ap.perTurn;
  }
  for (const u of units) if (u.side === "enemy") state.intents[u.id] = computeIntent(state, u);
  return state;
}

/** Applies a command through the engine (so it must be legal) and returns the new state and events. */
function run(
  state: BattleState,
  cmd: BattleCommand,
): { state: BattleState; events: BattleEvent[] } {
  const r = apply(battleRules, state, cmd);
  if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
  return { state: r.state, events: r.events };
}

const unit = (state: BattleState, id: string) => state.units.find((u) => u.id === id) as Unit;
const ofType = <T extends BattleEvent["type"]>(events: BattleEvent[], type: T) =>
  events.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);

/** A sure-hit setup: the attacker can't miss (blinded foes aside). */
function sureHit(u: Unit): Unit {
  u.stats = { ...u.stats, agi: 60 };
  return u;
}

describe("turn order", () => {
  it("goes by Agility, party first on ties, then spawn order", () => {
    const feral = place(characterUnit("feral", 1), 0, 0);
    const iron = place(characterUnit("ironclad", 1), 1, 0);
    const skirm = place(enemyUnit("skirmisher", 1, "primal", "e1"), 5, 5);
    skirm.stats = { ...skirm.stats, agi: iron.stats.agi };
    const state = arena([feral, iron, skirm]);
    expect(buildOrder(state).map((s) => (s.kind === "unit" ? s.unit : "summons"))).toEqual([
      "feral",
      "ironclad",
      "e1",
    ]);
  });

  it("gives a Dreadlord's minions a slot right after it", () => {
    const marrow = place(characterUnit("marrow", 5), 0, 0);
    const state = arena([marrow, place(enemyUnit("brute", 1, "primal", "e1"), 6, 6)]);
    expect(buildOrder(state)).toContainEqual({ kind: "summons", owner: "marrow" });
  });
});

describe("attacks and counters", () => {
  it("an adjacent target counters once per round", () => {
    const iron = sureHit(place(characterUnit("ironclad", 1), 3, 3));
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    brute.maxHp = brute.hp = 200;
    let state = arena([iron, brute]);
    state.units[0] = { ...iron, ap: 6 };
    const first = run(state, { type: "Attack", target: "e1" });
    expect(ofType(first.events, "Attacked").map((e) => e.counter)).toEqual([false, true]);
    state = first.state;
    // A second hit the same round draws no counter.
    const second = run(state, { type: "Attack", target: "e1" });
    expect(ofType(second.events, "Attacked").map((e) => e.counter)).toEqual([false]);
  });

  it("a ranged attacker at range 3 isn't countered by a melee target", () => {
    const feral = sureHit(place(characterUnit("feral", 1), 3, 0));
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 3);
    const { events } = run(arena([feral, brute]), { type: "Attack", target: "e1" });
    expect(ofType(events, "Attacked")).toHaveLength(1);
  });

  it("a hit can do 0 damage: no minimum of 1 (designer's call B3)", () => {
    const feral = sureHit(place(characterUnit("feral", 1), 3, 0));
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 3);
    brute.armor = { weight: "heavy", band: 4 };
    brute.stats = { ...brute.stats, arc: 99 };
    const state = arena([feral, brute]);
    const n = attackNumbers(state, feral, brute);
    expect([n.damage, n.critDamage]).toEqual([0, 0]);
    const { events } = run(state, { type: "Attack", target: "e1" });
    const hits = ofType(events, "Damaged");
    expect(hits.length).toBeGreaterThan(0);
    for (const d of hits) expect([d.amount, d.hp]).toEqual([0, brute.maxHp]);
  });

  it("the forecast shows the counter the attack would draw", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    const state = arena([iron, brute]);
    const f = forecastAttack(state, iron, brute);
    expect(f.attack).toEqual(attackNumbers(state, iron, brute));
    expect(f.counter).toEqual(attackNumbers(state, brute, iron));
    // From range 2 the brute's gauntlet-range 1 can't reach back... and the Ironclad can't attack either.
    expect(forecastAttack(state, iron, brute, at(3, 1)).counter).toBeNull();
  });
});

describe("the Ironclad", () => {
  it("gains 1 Pressure per attack he makes (none for unspent AP), and vents at the cap", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    brute.maxHp = brute.hp = 500;
    let state = arena([iron, brute]);
    iron.ap = 3;
    const events: BattleEvent[] = [];
    endTurn(iron, events);
    expect(iron.pressure).toBe(0);
    iron.pressure = TUNING.ironclad.pressureCap - 1;
    iron.ap = 3;
    const r = run(state, { type: "Attack", target: "e1" });
    state = r.state;
    expect(ofType(r.events, "Vented")).toHaveLength(1);
    expect((state.units.find((u) => u.id === "ironclad") as Unit).pressure).toBe(0);
  });

  it("Piston Strike knocks back by half the Pressure; a collision hurts both units", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 1);
    iron.pressure = 4;
    const front = place(enemyUnit("caster", 1, "primal", "e1"), 3, 2);
    front.maxHp = front.hp = 200;
    const back = place(enemyUnit("caster", 1, "primal", "e2"), 3, 4);
    const { state, events } = run(arena([iron, front, back]), {
      type: "Ability",
      ability: "piston",
      target: front.pos,
    });
    // Two tiles of push; the second is blocked by e2.
    expect(unit(state, "e1").pos).toBe(at(3, 3));
    expect(unit(state, "ironclad").pressure).toBe(0);
    const collision = ofType(events, "Damaged").filter((e) => e.source === "collision");
    expect(collision.map((e) => e.unit)).toEqual(["e1", "e2"]);
    for (const e of collision)
      expect(e.amount).toBe(spellPower(1) - TUNING.combat.fixedDamageOffset);
  });

  it("Bulwark guards adjacent allies until the Ironclad's next turn", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const feral = place(characterUnit("feral", 1), 3, 4);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 0, 0);
    let state = arena([iron, feral, brute]);
    state = run(state, { type: "Ability", ability: "bulwark", target: iron.pos }).state;
    expect(unit(state, "feral").statuses.guarded?.until).toBe("ironclad");
  });
});

describe("the Feral", () => {
  it("a Snare roots and hurts the enemy that walks onto it", () => {
    const setup = () => {
      const feral = place(characterUnit("feral", 1), 0, 0);
      const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 0);
      const state = arena([feral, brute]);
      state.intents.e1 = { kind: "attack", target: "feral" };
      brute.ap = 3;
      return { state, brute };
    };
    // Where the brute walks without a Snare: set one on its first step.
    const dry = setup();
    const walked: BattleEvent[] = [];
    runEnemyTurn(dry.state, dry.brute, walked);
    const path = ofType(walked, "Moved")[0]?.path ?? [];
    expect(path.length).toBeGreaterThan(1);

    const { state, brute } = setup();
    state.snare = path[0] as HexId;
    const hp = brute.hp;
    const events: BattleEvent[] = [];
    runEnemyTurn(state, brute, events);
    expect(ofType(events, "SnareTriggered")).toHaveLength(1);
    expect(brute.pos).toBe(path[0]);
    expect(brute.statuses.rooted?.turns).toBe(TUNING.feral.snare.rootTurns);
    expect(brute.hp).toBe(hp - (spellPower(1) - TUNING.combat.fixedDamageOffset));
    expect(state.snare).toBeNull();
    expect(ofType(events, "Attacked")).toHaveLength(0);
  });

  it("Pinning Shot roots on a hit", () => {
    const feral = sureHit(place(characterUnit("feral", 1), 3, 0));
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 3);
    brute.maxHp = brute.hp = 200;
    const { state } = run(arena([feral, brute]), {
      type: "Ability",
      ability: "pinningShot",
      target: brute.pos,
    });
    expect(unit(state, "e1").statuses.rooted).toBeDefined();
  });

  it("the Ironclad carries a Warhammer and swaps to it for 1 AP, and back", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 5);
    let state = arena([iron, brute]);
    expect(unit(state, "ironclad").spare).toBe("warhammer");
    expect(legalCommands(state).some((c) => c.type === "SwapWeapon")).toBe(true);
    const ap = unit(state, "ironclad").ap;
    const swapped = run(state, { type: "SwapWeapon" });
    state = swapped.state;
    expect(swapped.events).toContainEqual({ type: "WeaponSwapped", unit: "ironclad" });
    expect(unit(state, "ironclad").weapon?.type).toBe("warhammer");
    expect(unit(state, "ironclad").spare).toBe("gauntlets");
    expect(unit(state, "ironclad").ap).toBe(ap - TUNING.ap.swapWeapon);
    state = run(state, { type: "SwapWeapon" }).state;
    expect(unit(state, "ironclad").weapon?.type).toBe("gauntlets");
  });

  it("in a form has only the form's kit; leaving the bear caps HP", () => {
    const feral = place(characterUnit("feral", 5), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    let state = arena([feral, brute]);
    state = run(state, { type: "Shift", form: "bear" }).state;
    const legal = legalCommands(state);
    const abilities = legal.flatMap((c) => (c.type === "Ability" ? [c.ability] : []));
    expect(new Set(abilities)).toEqual(new Set(["roar"]));
    expect(legal.some((c) => c.type === "SwapWeapon" || c.type === "Shift")).toBe(false);
    const bear = unit(state, "feral");
    bear.hp = bear.maxHp + 8;
    bear.turn.shifted = false;
    state = run(state, { type: "Shift", form: null }).state;
    expect(unit(state, "feral").hp).toBe(unit(state, "feral").maxHp);
  });
});

describe("the Marrow", () => {
  it("draining an ally costs it HP, clears its debuffs, and fills Blood", () => {
    const marrow = place(characterUnit("marrow", 1), 3, 3);
    const iron = place(characterUnit("ironclad", 1), 3, 5);
    iron.statuses.weakened = { turns: 2 };
    const state = run(arena([marrow, iron, place(enemyUnit("brute", 1, "primal", "e1"), 0, 0)]), {
      type: "Ability",
      ability: "drain",
      target: iron.pos,
    }).state;
    expect(unit(state, "ironclad").hp).toBe(iron.maxHp - TUNING.marrow.drain.allyHpCost);
    expect(unit(state, "ironclad").statuses.weakened).toBeUndefined();
    expect(unit(state, "marrow").blood).toBe(TUNING.marrow.drain.blood);
  });

  it("a Dreadlord raises a minion, paying missing Blood in HP", () => {
    const marrow = place(characterUnit("marrow", 5), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 0, 0);
    const { state, events } = run(arena([marrow, brute]), {
      type: "Raise",
      minion: "skeleton",
      at: at(3, 4),
    });
    expect(ofType(events, "Raised")).toHaveLength(1);
    expect(unit(state, "marrow").hp).toBe(marrow.maxHp - TUNING.marrow.minions.skeleton.blood);
    expect(state.units.filter((u) => u.summoner === "marrow")).toHaveLength(1);
  });
});

describe("statuses and turns", () => {
  it("a Stunned unit loses its turn and the stun ends", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    iron.statuses.stunned = { turns: 1 };
    const state = arena([iron]);
    const events: BattleEvent[] = [];
    expect(startTurn(state, iron, events)).toBe(false);
    expect(iron.statuses.stunned).toBeUndefined();
    expect(iron.pressure).toBe(0);
  });

  it("Burning and Poisoned hit at the start of the turn", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    iron.statuses.burning = { turns: 2, amount: 3 };
    iron.statuses.poisoned = { turns: 4, stacks: 2 };
    const events: BattleEvent[] = [];
    startTurn(arena([iron]), iron, events);
    expect(iron.hp).toBe(iron.maxHp - 3 - 2);
  });

  it("undo takes back a unit's turn step by step, to its start and no further", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 6);
    let state = arena([iron, brute]);
    const start = unit(state, "ironclad");
    state = run(state, { type: "Move", to: at(3, 4) }).state;
    state = run(state, { type: "Move", to: at(3, 5) }).state;
    state = run(state, { type: "Guard" }).state;
    expect(unit(state, "ironclad").ap).toBe(0);
    // Back through Guard, then each move.
    state = run(state, { type: "Undo" }).state;
    expect(unit(state, "ironclad").turn.guarded).toBe(false);
    expect(unit(state, "ironclad").pos).toBe(at(3, 5));
    state = run(state, { type: "Undo" }).state;
    expect(unit(state, "ironclad").pos).toBe(at(3, 4));
    state = run(state, { type: "Undo" }).state;
    expect(unit(state, "ironclad").pos).toBe(start.pos);
    expect(unit(state, "ironclad").ap).toBe(start.ap);
    // Nothing earlier than the start of the turn.
    expect(legalCommands(state).some((c) => c.type === "Undo")).toBe(false);
    expect(state.history).toEqual([]);
  });

  it("undoing an attack restores the dice: the same attack gives the same result", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    const state0 = arena([iron, brute]);
    const attacked = run(state0, { type: "Attack", target: "e1" }).state;
    const undone = run(attacked, { type: "Undo" }).state;
    expect(unit(undone, "e1").hp).toBe(unit(state0, "e1").hp);
    expect(undone.rng).toEqual(state0.rng);
    const again = run(undone, { type: "Attack", target: "e1" }).state;
    expect(unit(again, "e1").hp).toBe(unit(attacked, "e1").hp);
  });

  it("ending the turn closes the history", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const marrow = place(characterUnit("marrow", 1), 3, 4);
    let state = arena([iron, marrow, place(enemyUnit("brute", 1, "primal", "e1"), 0, 0)]);
    state = run(state, { type: "Move", to: at(3, 2) }).state;
    state = run(state, { type: "EndTurn" }).state;
    expect(state.history).toEqual([]);
    expect(legalCommands(state).some((c) => c.type === "Undo")).toBe(false);
  });

  it("undoing a move puts the unit back and refunds the AP", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    let state = arena([iron, place(enemyUnit("brute", 1, "primal", "e1"), 0, 0)]);
    state = run(state, { type: "Move", to: at(3, 5) }).state;
    expect(unit(state, "ironclad").ap).toBe(2);
    state = run(state, { type: "Undo" }).state;
    expect(unit(state, "ironclad").pos).toBe(at(3, 3));
    expect(unit(state, "ironclad").ap).toBe(3);
  });
});

describe("enemy AI", () => {
  it("targets the party unit it would hurt most within one move plus range", () => {
    const iron = place(characterUnit("ironclad", 1), 3, 3);
    const marrow = place(characterUnit("marrow", 1), 3, 5);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 3, 4);
    const state = arena([iron, marrow, brute]);
    const best =
      attackNumbers(state, brute, iron).damage >= attackNumbers(state, brute, marrow).damage
        ? iron
        : marrow;
    expect(computeIntent(state, brute)).toEqual({ kind: "attack", target: best.id });
  });

  it("advances when nobody is in reach", () => {
    const iron = place(characterUnit("ironclad", 1), 0, 0);
    const brute = place(enemyUnit("brute", 1, "primal", "e1"), 6, 6);
    const state = arena([iron, brute], { map: blankMap(7, 12) });
    expect(computeIntent(state, brute)).toEqual({ kind: "advance" });
  });
});

/** Plays one seeded battle with random legal commands (attacks favored) through the engine. */
function playOut(seed: string, doors: Dir[], enteredFrom: Dir, level: number, band: 1 | 2) {
  const rng = streamState(seed, "battle:2,2");
  const party = TUNING.m1Party.map((id) => {
    const u = characterUnit(id, level);
    return { id, hp: u.maxHp, weapon: TUNING.characters[id].weapon, spare: u.spare };
  });
  let { state } = createBattle({ room: "2,2", band, level, doors, enteredFrom, party, rng });
  const pickRng = streamState(seed, "events");
  let steps = 0;
  while (state.phase === "deploy" || state.phase === "fight") {
    const legal = legalCommands(state);
    expect(legal.length).toBeGreaterThan(0);
    const keys = new Set(legal.map(commandKey));
    expect(keys.size).toBe(legal.length);
    const strong = legal.filter(
      (c) => c.type === "Attack" || c.type === "Ability" || c.type === "Raise",
    );
    const pool = strong.length > 0 && rollInt(pickRng, 1, 100) <= 70 ? strong : legal;
    const cmd = pool[rollInt(pickRng, 0, pool.length - 1)] as BattleCommand;
    const r = apply(battleRules, state, cmd);
    if (!r.ok) throw new Error(`${seed} step ${steps} ${commandKey(cmd)}: ${r.error.message}`);
    state = r.state;
    steps += 1;
    if (steps > 3000) throw new Error(`${seed}: battle never ended`);
  }
  return state;
}

describe("whole battles", () => {
  const cases: [Dir[], Dir][] = [
    [["S"], "S"],
    [["N", "S"], "S"],
    [["E", "S"], "E"],
    [["N", "E", "S", "W"], "W"],
  ];
  it("random legal play always ends in a win or a loss, never an error", () => {
    const outcomes = { won: 0, lost: 0 };
    for (let i = 0; i < 60; i++) {
      const [doors, from] = cases[i % cases.length] as [Dir[], Dir];
      const level = i % 2 === 0 ? 1 : 5;
      const state = playOut(`fuzz-${i}`, doors, from, level, level === 1 ? 1 : 2);
      outcomes[state.phase as "won" | "lost"] += 1;
      for (const u of state.units) {
        expect(u.hp).toBeGreaterThanOrEqual(0);
        if (!u.alive) expect(u.hp).toBe(0);
      }
    }
    expect(outcomes.won + outcomes.lost).toBe(60);
    // 60 whole battles: about 2 s alone, but the full suite runs files in parallel.
  }, 20_000);

  it("the same seed and commands give the same battle", () => {
    expect(playOut("replay", ["N", "S"], "S", 1, 1)).toEqual(
      playOut("replay", ["N", "S"], "S", 1, 1),
    );
  });
});
