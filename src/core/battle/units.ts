/**
 * Units: building them from the sheets (GDD §4, §9; TECH.md M1 stand-ins) and
 * reading their current numbers (form changes, statuses).
 */

import {
  type ArmorWeight,
  type CharacterId,
  type EnemyKind,
  type Force,
  type MinionKind,
  STATS,
  type Stat,
  type Stats,
  TUNING,
  type WeaponType,
} from "../tuning";
import type { HexId } from "./hex";
import type { Unit, UnitId } from "./types";

/** Spell power = 5 + level ÷ 3 (GDD §5). Forms and minions attack with it too. */
export function spellPower(level: number): number {
  const c = TUNING.combat;
  return c.spellPowerBase + Math.floor(level / c.spellPowerLevelDivisor);
}

/** M1 stand-in for loot: weapon power = 5 + level ÷ 3. */
export function playerWeaponPower(level: number): number {
  const g = TUNING.playerGear;
  return g.weaponPowerBase + Math.floor(level / g.weaponPowerLevelDivisor);
}

/** M1 stand-in for loot: armor of band 1 + level ÷ 4 (Light = 4 + 2 × (level ÷ 4)). */
export function playerArmorBand(level: number): number {
  return 1 + Math.floor(level / TUNING.playerGear.armorBandLevelDivisor);
}

/** Physical defense of an armor weight at a band (GDD §8). */
export function armorDefense(weight: ArmorWeight, band: number): number {
  const a = TUNING.armor;
  return a.base + a.perBand * band + a.step[weight];
}

export function maxHpFor(baseHp: number, vigor: number): number {
  return baseHp + TUNING.hpPerVigor * vigor;
}

/** Fixed growth mode (GDD §4): each stat gains +1 each time its running total passes 100%. */
export function characterStats(id: CharacterId, level: number): Stats {
  const sheet = TUNING.characters[id];
  const out = { ...sheet.stats };
  for (const st of STATS) out[st] += Math.floor((sheet.growth[st] * (level - 1)) / 100);
  return out;
}

export function characterMaxHp(id: CharacterId, level: number): number {
  return maxHpFor(TUNING.characters[id].baseHp, characterStats(id, level).vig);
}

function baseUnit(
  fields: Pick<Unit, "id" | "side" | "kind" | "force" | "level" | "stats" | "maxHp" | "move">,
): Unit {
  return {
    ...fields,
    undead: false,
    hp: fields.maxHp,
    weapon: null,
    spare: null,
    armor: null,
    pos: "0,0",
    alive: true,
    statuses: {},
    cooldowns: {},
    counteredRound: 0,
    ap: 0,
    turn: { guarded: false, shifted: false, undo: null },
    subclass: false,
    pressure: 0,
    blood: 0,
    form: null,
    summoner: null,
  };
}

export interface CharacterOptions {
  /** Current HP (carried over between rooms); defaults to max. */
  hp?: number;
  weapon?: WeaponType;
  spare?: WeaponType | null;
  pos?: HexId;
}

export function characterUnit(id: CharacterId, level: number, opts: CharacterOptions = {}): Unit {
  const sheet = TUNING.characters[id];
  const stats = characterStats(id, level);
  const u = baseUnit({
    id,
    side: "party",
    kind: id,
    force: sheet.force,
    level,
    stats,
    maxHp: maxHpFor(sheet.baseHp, stats.vig),
    move: sheet.move,
  });
  u.hp = Math.min(opts.hp ?? u.maxHp, u.maxHp);
  u.weapon = { type: opts.weapon ?? sheet.weapon, power: playerWeaponPower(level) };
  u.spare = opts.spare === undefined ? (id === "feral" ? "claws" : null) : opts.spare;
  u.armor = { weight: sheet.armor, band: playerArmorBand(level) };
  u.undead = id === "marrow";
  u.subclass = level >= TUNING.subclassLevel;
  if (opts.pos) u.pos = opts.pos;
  return u;
}

/** Band stats (GDD §9): pillar 10 + 3(b − 1), lean 7 + 2(b − 1), others 4 + (b − 1). */
export function enemyStats(kind: EnemyKind, band: number): Stats {
  const e = TUNING.enemies;
  const arch = e.archetypes[kind];
  const out = {} as Stats;
  for (const st of STATS) {
    const f = st === arch.pillar ? e.pillar : st === arch.lean ? e.lean : e.other;
    out[st] = f.base + f.perBand * (band - 1) + (arch.statAdjust?.[st] ?? 0);
  }
  return out;
}

export function enemyUnit(kind: EnemyKind, band: number, force: Force, id: UnitId): Unit {
  const e = TUNING.enemies;
  const arch = e.archetypes[kind];
  const stats = enemyStats(kind, band);
  const u = baseUnit({
    id,
    side: "enemy",
    kind,
    force,
    level: TUNING.bandPartyLevel[band] ?? 1,
    stats,
    maxHp: arch.hpBase + e.hpPerBand * (band - 1) + TUNING.hpPerVigor * stats.vig,
    move: arch.move,
  });
  const power = (kind === "brute" ? e.bruteWeaponPowerByBand : e.weaponPowerByBand)[band] ?? 0;
  u.weapon = { type: arch.weapon, power: power + (arch.powerBonus ?? 0) };
  u.armor = { weight: arch.armor, band };
  return u;
}

/** Dreadlord minions (characters.md #9). L is the Marrow's level. */
export function minionStats(kind: MinionKind, level: number): { stats: Stats; maxHp: number } {
  const half = Math.floor(level / 2);
  const quarter = Math.floor(level / 4);
  if (kind === "zombie") {
    return {
      stats: { bru: 4 + half, agi: 2 + quarter, dom: 0, vig: 3 + half, arc: 2 + quarter },
      maxHp: 10 + level,
    };
  }
  return {
    stats: { bru: 3, agi: 5 + half, dom: 0, vig: 2 + quarter, arc: 2 + quarter },
    maxHp: 6 + level,
  };
}

export function minionUnit(kind: MinionKind, level: number, summoner: UnitId, id: UnitId): Unit {
  const { stats, maxHp } = minionStats(kind, level);
  const u = baseUnit({
    id,
    side: "party",
    kind,
    force: "umbra",
    level,
    stats,
    maxHp,
    move: TUNING.marrow.minions[kind].move,
  });
  u.undead = true;
  u.summoner = summoner;
  return u;
}

export function isMinion(u: Unit): boolean {
  return u.summoner !== null;
}

/** Stats with form changes. */
export function effStats(u: Unit): Stats {
  if (!u.form) return u.stats;
  const mods = TUNING.feral.forms[u.form].mods;
  const out = { ...u.stats };
  for (const st of STATS) out[st] += mods[st] ?? 0;
  return out;
}

/** Max HP: the bear's extra Vigor raises it (and only it). */
export function effMaxHp(u: Unit): number {
  if (!u.form) return u.maxHp;
  return u.maxHp + TUNING.hpPerVigor * (TUNING.feral.forms[u.form].mods.vig ?? 0);
}

/** Move with the form and Hastened / Slowed (minimum 1). */
export function effMove(u: Unit): number {
  const t = TUNING.statuses;
  let move = u.form ? TUNING.feral.forms[u.form].move : u.move;
  if (u.statuses.hastened) move += t.hastened.move;
  if (u.statuses.slowed) move -= t.slowed.move;
  return Math.max(1, move);
}

/** What gives physical defense: worn armor, or a form's hide at the same band. */
export function defenseArmor(u: Unit): { weight: ArmorWeight; band: number } | null {
  if (u.form) return { weight: TUNING.feral.forms[u.form].hide, band: u.armor?.band ?? 1 };
  return u.armor;
}

/** Enemies' extra hit % against this unit: worn armor only (hides carry no penalty). */
export function armorHitPenalty(u: Unit): number {
  if (u.form || !u.armor) return 0;
  return TUNING.armor.hitPenalty[u.armor.weight];
}

export interface AttackWeapon {
  range: number;
  crit: number;
  hit: number;
  magical: boolean;
  stat: Stat;
  power: number;
}

/** The weapon a unit attacks and counters with now: forms and minions use natural weapons. */
export function attackWeapon(u: Unit): AttackWeapon {
  if (u.form) {
    const f = TUNING.feral.forms[u.form];
    return { range: 1, crit: 0, hit: 0, magical: false, stat: f.stat, power: spellPower(u.level) };
  }
  if (u.summoner !== null && (u.kind === "zombie" || u.kind === "skeleton")) {
    const stat = TUNING.marrow.minions[u.kind].stat;
    return { range: 1, crit: 0, hit: 0, magical: false, stat, power: spellPower(u.level) };
  }
  if (!u.weapon) throw new Error(`attackWeapon: ${u.id} has no weapon`);
  const spec = TUNING.weapons[u.weapon.type];
  return { ...spec, power: u.weapon.power };
}
