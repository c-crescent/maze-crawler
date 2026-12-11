/**
 * A new battle (TECH.md "Battle maps", "Enemies"): the map comes from the
 * room's shape, the party deploys on the side it came in by, the enemies on
 * the far side (a bend's other door). Everything random draws from the room's
 * own stream, `battle:<room>`, so a battle replays the same from its seed.
 */

import type { Dir, RoomId } from "../maze/grid";
import { roomShape } from "../maze/grid";
import { pick, type RngState } from "../rng";
import { type CharacterId, type EnemyKind, TUNING, type WeaponType } from "../tuning";
import { lockIntent } from "./ai";
import type { BattleEvent } from "./commands";
import { deployHexes, enemySide, generateMap, type MapSpec } from "./map";
import type { BattleState, Unit } from "./types";
import { characterUnit, enemyUnit } from "./units";

/** A party member as the run carries it between battles. */
export interface MemberState {
  id: CharacterId;
  hp: number;
  weapon: WeaponType;
  spare: WeaponType | null;
}

export interface BattleSetup {
  room: RoomId;
  band: number;
  level: number;
  doors: readonly Dir[];
  enteredFrom: Dir;
  /** Living members, in party order. */
  party: readonly MemberState[];
  /** The room's stream; the battle keeps drawing from it. */
  rng: RngState;
  /** Debug menu: these enemies instead of random ones (forces stay random). */
  enemies?: readonly EnemyKind[];
}

const ENEMY_KINDS: EnemyKind[] = ["brute", "skirmisher", "caster"];

export function createBattle(setup: BattleSetup): { state: BattleState; events: BattleEvent[] } {
  const spec: MapSpec = {
    shape: roomShape(setup.doors),
    doors: setup.doors,
    enteredFrom: setup.enteredFrom,
  };
  const rng = setup.rng;
  const map = generateMap(rng, spec);
  const foeSide = enemySide(spec);

  const units: Unit[] = [];
  const partyHexes = deployHexes(map, setup.enteredFrom, setup.party.length);
  setup.party.forEach((m, i) => {
    units.push(
      characterUnit(m.id, setup.level, {
        hp: m.hp,
        weapon: m.weapon,
        spare: m.spare,
        pos: partyHexes[i] as Unit["pos"],
      }),
    );
  });

  const count = setup.enemies?.length ?? TUNING.enemies.countByBand[setup.band] ?? 3;
  const enemyHexes = deployHexes(map, foeSide, count);
  for (let i = 0; i < count; i++) {
    const kind = setup.enemies?.[i] ?? pick(rng, ENEMY_KINDS);
    const force = pick(rng, TUNING.enemies.forces);
    const e = enemyUnit(kind, setup.band, force, `e${i + 1}`);
    e.pos = enemyHexes[i] as Unit["pos"];
    units.push(e);
  }

  const state: BattleState = {
    room: setup.room,
    band: setup.band,
    level: setup.level,
    map,
    partySide: setup.enteredFrom,
    enemySide: foeSide,
    units,
    phase: "deploy",
    round: 0,
    order: [],
    slot: -1,
    active: null,
    summonsActed: [],
    intents: {},
    snare: null,
    rng,
    nextId: 1,
    history: [],
  };
  const events: BattleEvent[] = [];
  for (const e of units) if (e.side === "enemy") lockIntent(state, e, events);
  return { state, events };
}
