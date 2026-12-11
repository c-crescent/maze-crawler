/**
 * The battle's commands: what is legal now, and what each one does. Kits are
 * the M1 trio's (docs/characters.md): the Ironclad (Heavy Blows, Pressure,
 * Piston Strike, Haul, Bulwark; Juggernaut), the Feral (Pinning Shot, Snare,
 * the Claws; Skinchanger forms), and the Marrow (Bloodletting, Hex of Rot,
 * Blood Ward, Grave Grasp; Dreadlord minions). Abilities are spells (they never
 * miss) except Pinning Shot, which fires the bow.
 */

import { type FormId, type MinionKind, TUNING } from "../tuning";
import { lockIntent } from "./ai";
import {
  attack,
  gainPressure,
  heal,
  knockback,
  loseHp,
  pull,
  setPressure,
  takeDamage,
  walk,
} from "./combat";
import type { BattleCommand, BattleEvent } from "./commands";
import { HEX_DIRS, type HexId, hexId, neighbors, parseHex, step, straightDir } from "./hex";
import { lineOfSight } from "./los";
import { spellNumbers } from "./math";
import { moveDestinations, movePath } from "./moves";
import {
  allies,
  atRange,
  distance,
  foes,
  getUnit,
  isEmpty,
  minionsOf,
  occupant,
  withinRange,
} from "./state";
import { applyStatus, debuffsOf, removeStatus } from "./statuses";
import { checkEnd, finishTurn, proceed, startTurn, summonSlot, waitingMinions } from "./turns";
import type { AbilityId, BattleState, StatusId, Unit } from "./types";
import { attackWeapon, effMaxHp, effStats, minionUnit, spellPower } from "./units";

type AbilityCommand = Extract<BattleCommand, { type: "Ability" }>;
type AbilityTarget = Omit<AbilityCommand, "type" | "ability">;

interface AbilityDef {
  ap: number;
  cooldown: number;
  /** Who can use it, in what form (forms have only their own ability). */
  usable(u: Unit): boolean;
  targets(state: BattleState, u: Unit): AbilityTarget[];
  run(state: BattleState, u: Unit, cmd: AbilityCommand, events: BattleEvent[]): void;
}

const I = TUNING.ironclad;
const F = TUNING.feral;
const M = TUNING.marrow;

const self = (u: Unit): AbilityTarget[] => [{ target: u.pos }];
const at = (units: Unit[]): AbilityTarget[] => units.map((x) => ({ target: x.pos }));
const unitAt = (state: BattleState, hex: HexId): Unit => {
  const u = occupant(state, hex);
  if (!u) throw new Error(`no unit at ${hex}`);
  return u;
};
const adjacentFoes = (state: BattleState, u: Unit) =>
  foes(state, u).filter((f) => distance(f.pos, u.pos) === 1);
const adjacentAllies = (state: BattleState, u: Unit) =>
  allies(state, u).filter((a) => distance(a.pos, u.pos) === 1);
const foesWithin = (state: BattleState, u: Unit, range: number) =>
  foes(state, u).filter((f) => withinRange(state, u.pos, f.pos, range));
const alliesWithin = (state: BattleState, u: Unit, range: number) =>
  allies(state, u).filter((a) => withinRange(state, u.pos, a.pos, range));

/** A share of (spell power + Dominion − magical defense), minimum 1: Drain and Grave Grasp. */
function partMagical(state: BattleState, u: Unit, target: Unit, percent: number): number {
  const power = spellPower(u.level) + effStats(u).dom;
  return spellNumbers(state, u, target, { power, kind: "magical", percent }).damage;
}

function gainBlood(u: Unit, amount: number, events: BattleEvent[]): void {
  u.blood = Math.min(M.bloodCap, u.blood + amount);
  events.push({ type: "BloodChanged", unit: u.id, blood: u.blood });
}

const ABILITIES: Record<AbilityId, AbilityDef> = {
  // The Ironclad.
  piston: {
    ap: I.piston.ap,
    cooldown: 0,
    usable: (u) => u.kind === "ironclad",
    targets: (state, u) => at(adjacentFoes(state, u)),
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      const pressure = u.pressure;
      setPressure(u, 0, events);
      const power = spellPower(u.level) + effStats(u).bru + I.piston.perPressure * pressure;
      takeDamage(
        state,
        target,
        spellNumbers(state, u, target, { power, kind: "physical" }).damage,
        events,
        {
          source: "spell",
          by: u,
        },
      );
      const dir = straightDir(parseHex(u.pos), parseHex(target.pos));
      const tiles = Math.floor(pressure / I.piston.knockbackDivisor);
      if (target.alive && dir && tiles > 0) knockback(state, u, target, dir, tiles, events);
    },
  },
  haul: {
    ap: I.haul.ap,
    cooldown: I.haul.cooldown,
    usable: (u) => u.kind === "ironclad",
    targets: (state, u) =>
      at(
        foesWithin(state, u, I.haul.range).filter(
          (f) => distance(u.pos, f.pos) >= 2 && straightDir(parseHex(u.pos), parseHex(f.pos)),
        ),
      ),
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      const dir = straightDir(parseHex(target.pos), parseHex(u.pos));
      if (dir) pull(state, target, dir, I.haul.pull, events);
    },
  },
  bulwark: {
    ap: I.bulwark.ap,
    cooldown: I.bulwark.cooldown,
    usable: (u) => u.kind === "ironclad",
    targets: (state, u) => (adjacentAllies(state, u).length > 0 ? self(u) : []),
    run(state, u, _cmd, events) {
      for (const a of adjacentAllies(state, u)) applyStatus(a, "guarded", events, { until: u.id });
    },
  },

  // The Feral, as himself.
  pinningShot: {
    ap: F.pinningShot.ap,
    cooldown: F.pinningShot.cooldown,
    usable: (u) => u.kind === "feral" && !u.form && u.weapon?.type === "bow",
    targets: (state, u) =>
      at(foes(state, u).filter((f) => atRange(state, u.pos, f.pos, attackWeapon(u).range))),
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      attack(state, u, target, events, false, (hit) => applyStatus(hit, "rooted", events));
    },
  },
  snare: {
    ap: F.snare.ap,
    cooldown: F.snare.cooldown,
    usable: (u) => u.kind === "feral" && !u.form,
    targets: (state, u) =>
      (Object.keys(state.map.tiles) as HexId[])
        .filter(
          (hex) =>
            hex !== state.snare &&
            isEmpty(state, hex) &&
            withinRange(state, u.pos, hex, F.snare.range),
        )
        .map((hex) => ({ target: hex })),
    run(state, _u, cmd, events) {
      state.snare = cmd.target;
      events.push({ type: "SnareSet", at: cmd.target });
    },
  },

  // The Feral's forms (Skinchanger).
  roar: {
    ap: F.roar.ap,
    cooldown: F.roar.cooldown,
    usable: (u) => u.form === "bear",
    targets: (state, u) => (adjacentFoes(state, u).length > 0 ? self(u) : []),
    run(state, u, _cmd, events) {
      for (const f of adjacentFoes(state, u)) applyStatus(f, "weakened", events);
    },
  },
  pounce: {
    ap: F.pounce.ap,
    cooldown: F.pounce.cooldown,
    usable: (u) => u.form === "wolf",
    targets(state, u) {
      const out: AbilityTarget[] = [];
      const landings = (Object.keys(state.map.tiles) as HexId[]).filter(
        (hex) =>
          isEmpty(state, hex) &&
          distance(u.pos, hex) <= F.pounce.range &&
          lineOfSight(state.map, u.pos, hex),
      );
      for (const to of landings) {
        for (const f of foes(state, u))
          if (distance(to, f.pos) === 1) out.push({ target: f.pos, to });
      }
      return out;
    },
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      if (!cmd.to) throw new Error("pounce: no landing hex");
      u.pos = cmd.to;
      events.push({ type: "Leapt", unit: u.id, to: cmd.to });
      const power = spellPower(u.level) + effStats(u).agi;
      takeDamage(
        state,
        target,
        spellNumbers(state, u, target, { power, kind: "physical" }).damage,
        events,
        {
          source: "spell",
          by: u,
        },
      );
    },
  },
  bloom: {
    ap: F.bloom.ap,
    cooldown: F.bloom.cooldown,
    usable: (u) => u.form === "stag",
    targets: (state, u) =>
      at(alliesWithin(state, u, F.bloom.range).filter((a) => a.hp < effMaxHp(a))),
    run(state, _u, cmd, events) {
      heal(unitAt(state, cmd.target), F.bloom.heal, events);
    },
  },
  purify: {
    ap: F.purify.ap,
    cooldown: F.purify.cooldown,
    usable: (u) => u.form === "stag",
    targets: (state, u) =>
      alliesWithin(state, u, F.purify.range).flatMap((a) =>
        debuffsOf(a).map((status) => ({ target: a.pos, status })),
      ),
    run(state, _u, cmd, events) {
      if (cmd.status) removeStatus(unitAt(state, cmd.target), cmd.status, events);
    },
  },

  // The Marrow.
  drain: {
    ap: M.drain.ap,
    cooldown: M.drain.cooldown,
    usable: (u) => u.kind === "marrow",
    targets: (state, u) =>
      at([
        ...foesWithin(state, u, M.drain.range),
        ...alliesWithin(state, u, M.drain.range).filter((a) => a.id !== u.id),
      ]),
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      if (target.side === u.side) {
        loseHp(target, M.drain.allyHpCost, events);
        for (const id of debuffsOf(target)) removeStatus(target, id, events);
      } else {
        takeDamage(state, target, partMagical(state, u, target, M.drain.percent), events, {
          source: "spell",
          by: u,
        });
      }
      gainBlood(u, M.drain.blood, events);
    },
  },
  hexOfRot: {
    ap: M.hexOfRot.ap,
    cooldown: M.hexOfRot.cooldown,
    usable: (u) => u.kind === "marrow",
    targets: (state, u) => at(foesWithin(state, u, M.hexOfRot.range)),
    run(state, _u, cmd, events) {
      applyStatus(unitAt(state, cmd.target), "exposed", events);
    },
  },
  bloodWard: {
    ap: M.bloodWard.ap,
    cooldown: M.bloodWard.cooldown,
    usable: (u) => u.kind === "marrow" && u.blood >= M.bloodWard.blood,
    targets: (state, u) => at(alliesWithin(state, u, M.bloodWard.range)),
    run(state, u, cmd, events) {
      u.blood -= M.bloodWard.blood;
      events.push({ type: "BloodChanged", unit: u.id, blood: u.blood });
      const amount =
        TUNING.statuses.warded.shield +
        Math.floor(effStats(u).arc / TUNING.statuses.potencyArcanaDivisor);
      applyStatus(unitAt(state, cmd.target), "warded", events, { amount });
    },
  },
  graveGrasp: {
    ap: M.graveGrasp.ap,
    cooldown: M.graveGrasp.cooldown,
    usable: (u) => u.kind === "marrow",
    targets: (state, u) => at(foesWithin(state, u, M.graveGrasp.range)),
    run(state, u, cmd, events) {
      const target = unitAt(state, cmd.target);
      applyStatus(target, "rooted", events);
      takeDamage(state, target, partMagical(state, u, target, M.graveGrasp.percent), events, {
        source: "spell",
        by: u,
      });
    },
  },
};

export const ABILITY_IDS = Object.keys(ABILITIES) as AbilityId[];

/**
 * The abilities a unit has right now, usable or not (for the action panel):
 * forms have only their own; the Feral's kit needs him out of form.
 */
export function kitOf(u: Unit): AbilityId[] {
  if (u.form === "bear") return ["roar"];
  if (u.form === "wolf") return ["pounce"];
  if (u.form === "stag") return ["bloom", "purify"];
  switch (u.kind) {
    case "ironclad":
      return ["piston", "haul", "bulwark"];
    case "feral":
      return ["pinningShot", "snare"];
    case "marrow":
      return ["drain", "hexOfRot", "bloodWard", "graveGrasp"];
    default:
      return [];
  }
}

/** Abilities that act on the user's own hex with no choice of target (a button, not a tap). */
export const SELF_ABILITIES: readonly AbilityId[] = ["bulwark", "roar"];

export function abilityCost(id: AbilityId): number {
  return ABILITIES[id].ap;
}

export function attackCost(u: Unit): number {
  return u.kind === "ironclad" ? I.heavyBlowAp : TUNING.ap.attack;
}

function ready(state: BattleState, u: Unit, id: AbilityId): boolean {
  return (u.cooldowns[id] ?? 0) <= state.round;
}

function minionCost(kind: MinionKind): number {
  return M.minions[kind].blood;
}

/** Every legal command now (TECH.md: the single source of truth for the UI, the AI, and the fuzz test). */
export function legalCommands(state: BattleState): BattleCommand[] {
  if (state.phase === "deploy") {
    const party = state.units.filter((u) => u.side === "party" && u.alive);
    const out: BattleCommand[] = [];
    for (let i = 0; i < party.length; i++) {
      for (let j = i + 1; j < party.length; j++) {
        out.push({ type: "Swap", a: (party[i] as Unit).id, b: (party[j] as Unit).id });
      }
    }
    out.push({ type: "Begin" });
    return out;
  }
  if (state.phase !== "fight") return [];
  if (state.active === null) {
    if (!summonSlot(state)) return [];
    return [
      ...waitingMinions(state).map((m): BattleCommand => ({ type: "Activate", unit: m.id })),
      { type: "EndTurn" },
    ];
  }
  const u = getUnit(state, state.active);
  const out: BattleCommand[] = [];
  if (u.ap >= TUNING.ap.move) {
    for (const to of moveDestinations(state, u)) out.push({ type: "Move", to });
  }
  if (state.history.length > 0) out.push({ type: "Undo" });
  if (u.ap >= attackCost(u)) {
    const range = attackWeapon(u).range;
    for (const f of foes(state, u)) {
      if (atRange(state, u.pos, f.pos, range)) out.push({ type: "Attack", target: f.id });
    }
  }
  if (u.ap >= TUNING.ap.guard && !u.turn.guarded) out.push({ type: "Guard" });
  if (u.kind === "feral" && u.spare && !u.form && u.ap >= TUNING.ap.swapWeapon)
    out.push({ type: "SwapWeapon" });
  if (u.kind === "feral" && u.subclass && !u.turn.shifted && u.ap >= F.shiftAp) {
    for (const form of ["bear", "wolf", "stag", null] as (FormId | null)[]) {
      if (form !== u.form) out.push({ type: "Shift", form });
    }
  }
  for (const id of ABILITY_IDS) {
    const def = ABILITIES[id];
    if (u.ap < def.ap || !def.usable(u) || !ready(state, u, id)) continue;
    for (const t of def.targets(state, u)) out.push({ type: "Ability", ability: id, ...t });
  }
  if (
    u.kind === "marrow" &&
    u.subclass &&
    u.ap >= M.raiseAp &&
    minionsOf(state, u.id).length < M.maxMinions
  ) {
    for (const n of neighbors(parseHex(u.pos))) {
      const hex = hexId(n);
      if (!isEmpty(state, hex)) continue;
      for (const minion of ["zombie", "skeleton"] as MinionKind[])
        out.push({ type: "Raise", minion, at: hex });
    }
  }
  out.push({ type: "EndTurn" });
  return out;
}

/** Carries out a legal command. */
export function resolveCommand(state: BattleState, cmd: BattleCommand): BattleEvent[] {
  const events: BattleEvent[] = [];
  switch (cmd.type) {
    case "Swap": {
      const a = getUnit(state, cmd.a);
      const b = getUnit(state, cmd.b);
      [a.pos, b.pos] = [b.pos, a.pos];
      events.push({ type: "Swapped", a: a.id, b: b.id });
      // Nothing is locked until the fight begins: re-aim the intents at the new arrangement.
      for (const e of state.units) if (e.side === "enemy" && e.alive) lockIntent(state, e, events);
      return events;
    }
    case "Begin":
      state.phase = "fight";
      proceed(state, events);
      return events;
    case "Activate": {
      const m = getUnit(state, cmd.unit);
      state.active = m.id;
      if (!startTurn(state, m, events)) {
        state.summonsActed.push(m.id);
        state.active = null;
        if (!checkEnd(state, events) && waitingMinions(state).length === 0) proceed(state, events);
      }
      return events;
    }
    case "EndTurn":
      finishTurn(state, events);
      return events;
    default:
      break;
  }

  const u = getUnit(state, state.active ?? "");
  if (cmd.type === "Undo") {
    const last = state.history[state.history.length - 1];
    if (last === undefined) throw new Error("Undo: nothing to undo");
    const earlier = state.history.slice(0, -1);
    Object.assign(state, JSON.parse(last) as Omit<BattleState, "history">);
    state.history = earlier;
    events.push({ type: "Undone", unit: u.id });
    return events;
  }
  // The party's steps can be taken back; the enemy's can't.
  if (u.side === "party") {
    const { history: _kept, ...rest } = state;
    state.history.push(JSON.stringify(rest));
  }
  switch (cmd.type) {
    case "Move": {
      u.ap -= TUNING.ap.move;
      walk(state, u, movePath(state, u, cmd.to), events);
      break;
    }
    case "Attack":
      u.ap -= attackCost(u);
      attack(state, u, getUnit(state, cmd.target), events);
      if (u.kind === "ironclad") gainPressure(state, u, I.pressurePerAttack, events);
      break;
    case "Guard":
      u.ap -= TUNING.ap.guard;
      u.turn.guarded = true;
      applyStatus(u, "guarded", events, { until: u.id });
      events.push({ type: "Guarded", unit: u.id });
      break;
    case "SwapWeapon": {
      if (!u.weapon || !u.spare) throw new Error("SwapWeapon: nothing to swap");
      u.ap -= TUNING.ap.swapWeapon;
      [u.weapon.type, u.spare] = [u.spare, u.weapon.type];
      events.push({ type: "WeaponSwapped", unit: u.id });
      break;
    }
    case "Shift":
      u.ap -= F.shiftAp;
      u.turn.shifted = true;
      u.form = cmd.form;
      // Leaving the bear keeps current HP, capped at the new max (no free healing).
      u.hp = Math.min(u.hp, effMaxHp(u));
      events.push({ type: "Shifted", unit: u.id, form: cmd.form });
      break;
    case "Ability": {
      const def = ABILITIES[cmd.ability];
      u.ap -= def.ap;
      if (def.cooldown > 0) u.cooldowns[cmd.ability] = state.round + def.cooldown;
      events.push({ type: "AbilityUsed", unit: u.id, ability: cmd.ability, target: cmd.target });
      def.run(state, u, cmd, events);
      break;
    }
    case "Raise": {
      u.ap -= M.raiseAp;
      const cost = minionCost(cmd.minion);
      const fromBlood = Math.min(u.blood, cost);
      u.blood -= fromBlood;
      events.push({ type: "BloodChanged", unit: u.id, blood: u.blood });
      // Short on Blood: the rest is paid in HP, never below 1.
      if (cost > fromBlood) loseHp(u, cost - fromBlood, events);
      const id = `m${state.nextId++}`;
      const m = minionUnit(cmd.minion, u.level, u.id, id);
      m.pos = cmd.at;
      state.units.push(m);
      events.push({ type: "Raised", unit: id, minion: cmd.minion, at: cmd.at });
      break;
    }
  }
  afterAction(state, events);
  return events;
}

/** After an action: the battle may be over, or the acting unit may have died (a counter, say). */
function afterAction(state: BattleState, events: BattleEvent[]): void {
  if (checkEnd(state, events)) return;
  const active = state.active ? getUnit(state, state.active) : null;
  if (!active || active.alive) return;
  if (summonSlot(state)) {
    state.summonsActed.push(active.id);
    state.active = null;
    if (waitingMinions(state).length === 0) proceed(state, events);
    return;
  }
  proceed(state, events);
}

export type { StatusId };
/** Directions, re-exported for the screen's knockback previews. */
export { HEX_DIRS, step };
