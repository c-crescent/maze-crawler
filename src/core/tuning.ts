/**
 * Every placeholder number lives here (TECH.md "Tuning"), so balance changes
 * touch one file. Numbers marked PLACEHOLDER are drafts from the docs; the
 * balance tests (tests/balance.test.ts) read them and check the GDD targets.
 */

/** The five stats (GDD §4), always in this order. */
export const STATS = ["bru", "agi", "dom", "vig", "arc"] as const;
export type Stat = (typeof STATS)[number];
export type Stats = Record<Stat, number>;

/** Occult forces (GDD §5): Machina > Primal > Umbra > Machina; Devotion is neutral. */
export type Force = "machina" | "primal" | "umbra" | "devotion";

export type ArmorWeight = "light" | "medium" | "heavy";

export type WeaponType =
  | "gauntlets"
  | "warhammer"
  | "greatsword"
  | "claws"
  | "daggers"
  | "swordShield"
  | "hooks"
  | "spear"
  | "staff"
  | "dualPistols"
  | "wand"
  | "focus"
  | "tome"
  | "bow"
  | "rifle";

export interface WeaponSpec {
  /** Exact range: attacks and counters only at this distance (GDD §8). */
  range: number;
  crit: number;
  /** Added to hit % (GDD §5). */
  hit: number;
  /** Magical types add Dominion and hit with Arcana; the rest are physical. */
  magical: boolean;
  /** The stat added to power (Brutality, Agility for Rifle/Pistols/Daggers, Dominion if magical). */
  stat: Stat;
}

/** The 12 characters (docs/characters.md). M1 plays the trio; all 12 feed the balance tests. */
export type CharacterId =
  | "ironclad"
  | "pyreman"
  | "rustmancer"
  | "ravager"
  | "feral"
  | "augur"
  | "obsidian"
  | "stalker"
  | "marrow"
  | "justiciar"
  | "penitent"
  | "zealot";

export interface CharacterSheet {
  force: Force;
  pillar: Stat;
  lean: Stat;
  /** Level-1 stats. PLACEHOLDER. */
  stats: Stats;
  /** Growth % per level (Fixed mode). PLACEHOLDER. */
  growth: Stats;
  baseHp: number;
  move: number;
  armor: ArmorWeight;
  /** The starting weapon: the first type on the sheet. */
  weapon: WeaponType;
}

export type EnemyKind = "brute" | "skirmisher" | "caster";
export type MinionKind = "zombie" | "skeleton";
export type FormId = "bear" | "wolf" | "stag";

const s = (bru: number, agi: number, dom: number, vig: number, arc: number): Stats => ({
  bru,
  agi,
  dom,
  vig,
  arc,
});

const weapon = (range: number, crit: number, hit: number, stat: Stat): WeaponSpec => ({
  range,
  crit,
  hit,
  magical: stat === "dom",
  stat,
});

export const TUNING = {
  maze: {
    /** M1's square room grid (GDD §6: 11×11 in the full game). */
    gridSize: 5,
    /** Rooms in the grid; the other cells are rock. PLACEHOLDER ("about 17"). */
    roomCount: 17,
    /** Extra loop doors as a % of the room count, rounded down (GDD §6: ~15%). */
    extraDoorPercent: 15,
    /** The entrance has at most this many doors (designer, 2026-12-10). */
    entranceMaxDoors: 2,
    /** Rooms this many steps or fewer from the entrance are band 1; farther is band 2. */
    band1MaxDistance: 3,
    /** M1 room mix besides the entrance, exit, and the one event (TECH.md). */
    restRooms: 2,
    emptyRoomsMin: 1,
    emptyRoomsMax: 2,
    /** Layout tries per seed before giving up (the maze test checks it never runs out). */
    generationAttempts: 200,
  },
  rest: {
    /** Each character heals this % of max HP, once per rest room. PLACEHOLDER. */
    healPercent: 50,
  },
  /** The rusted gate, M1's one event (TECH.md; GDD §6 skill checks). */
  gate: {
    stat: "bru",
    tier: "medium",
    /** XP to the whole party when the gate opens. */
    xp: 25,
    /** HP the attempter loses on a failure; it can kill (designer, 2026-12-10). PLACEHOLDER. */
    failHp: 5,
  },

  /** GDD §4. */
  hpPerVigor: 2,
  /** Expected party level by band (GDD §9). */
  bandPartyLevel: { 1: 2, 2: 5, 3: 10, 4: 15 } as Record<number, number>,
  /** M1 caps the party here (TECH.md). */
  levelCap: 9,
  /** GDD §4 XP. PLACEHOLDER. */
  xp: {
    /** A won battle, by band; the whole party gets it in full. */
    battle: { 1: 60, 2: 80, 3: 100, 4: 120 } as Record<number, number>,
    /** Going from level n to n + 1 costs base + step × (n − 1): 50, 60, 70… */
    levelBase: 50,
    levelStep: 10,
  },

  /** GDD §5 combat math. Percentages are whole numbers (120 = ×1.2). PLACEHOLDER. */
  combat: {
    hitBase: 75,
    hitPerPoint: 3,
    hitMin: 5,
    hitMax: 100,
    critAgilityDivisor: 2,
    critPercent: 200,
    triangle: { hit: 15, advantagePercent: 120, disadvantagePercent: 80 },
    divinePercent: 150,
    unflinchingPercent: 80,
    /** Light cover (rubble) and heavy cover (no M1 tile): attack hit and spell damage. */
    cover: { light: { hit: 15, spellDamage: 2 }, heavy: { hit: 30, spellDamage: 4 } },
    /** Spell power = base + level ÷ divisor. */
    spellPowerBase: 5,
    spellPowerLevelDivisor: 3,
    /** Fixed-damage spells (Snare, collisions) deal spell power − this, as pure damage. */
    fixedDamageOffset: 2,
  },

  /** GDD §5 action economy. */
  ap: { perTurn: 3, move: 1, attack: 1, guard: 1, swapWeapon: 1 },
  guard: { defense: 3 },

  /** GDD §8 armor. Physical defense = base + perBand × band + step. */
  armor: {
    base: 2,
    perBand: 2,
    step: { light: 0, medium: 2, heavy: 4 } as Record<ArmorWeight, number>,
    /** Enemies get this much extra hit % against the wearer. */
    hitPenalty: { light: 0, medium: 5, heavy: 10 } as Record<ArmorWeight, number>,
    /** Vigor + Brutality needed to wear it. */
    requirement: { light: 0, medium: 10, heavy: 17 } as Record<ArmorWeight, number>,
  },

  /**
   * M1 stand-ins for loot (TECH.md): weapon power = 5 + level ÷ 3; armor band =
   * 1 + level ÷ 4 (Light = 4 + 2 × (level ÷ 4)).
   */
  playerGear: { weaponPowerBase: 5, weaponPowerLevelDivisor: 3, armorBandLevelDivisor: 4 },

  /** GDD §8 types and ranges; crit and hit are the M1 stand-ins (TECH.md). PLACEHOLDER. */
  weapons: {
    gauntlets: weapon(1, 5, 5, "bru"),
    warhammer: weapon(1, 10, 0, "bru"),
    /** The Brute's (enemy only, not one of the 14 character types): the Warhammer's numbers. */
    greatsword: weapon(1, 10, 0, "bru"),
    claws: weapon(1, 10, 0, "bru"),
    daggers: weapon(1, 0, 0, "agi"),
    swordShield: weapon(1, 0, 0, "bru"),
    hooks: weapon(1, 0, 0, "bru"),
    spear: weapon(1, 0, 0, "bru"),
    staff: weapon(1, 0, 0, "bru"),
    dualPistols: weapon(2, 0, 0, "agi"),
    wand: weapon(2, 0, 0, "dom"),
    focus: weapon(2, 0, 5, "dom"),
    tome: weapon(2, 0, 0, "dom"),
    bow: weapon(3, 5, 0, "bru"),
    rifle: weapon(3, 0, 0, "agi"),
  } as Record<WeaponType, WeaponSpec>,

  /** Stat blocks (docs/characters.md). Stats and growths: Brutality, Agility, Dominion, Vigor, Arcana. PLACEHOLDER. */
  // biome-ignore format: one character per line reads as a table
  characters: {
    ironclad: { force: "machina", pillar: "bru", lean: "vig", stats: s(12, 5, 4, 9, 5), growth: s(65, 30, 20, 60, 25), baseHp: 22, move: 3, armor: "heavy", weapon: "gauntlets" },
    pyreman: { force: "machina", pillar: "agi", lean: "dom", stats: s(5, 12, 9, 5, 4), growth: s(25, 65, 60, 25, 25), baseHp: 16, move: 4, armor: "medium", weapon: "rifle" },
    rustmancer: { force: "machina", pillar: "arc", lean: "dom", stats: s(5, 4, 9, 5, 12), growth: s(20, 25, 60, 30, 65), baseHp: 14, move: 4, armor: "light", weapon: "wand" },
    ravager: { force: "primal", pillar: "bru", lean: "agi", stats: s(12, 9, 5, 5, 4), growth: s(65, 60, 20, 35, 20), baseHp: 22, move: 4, armor: "heavy", weapon: "claws" },
    feral: { force: "primal", pillar: "agi", lean: "bru", stats: s(9, 12, 5, 5, 4), growth: s(60, 65, 25, 25, 25), baseHp: 16, move: 5, armor: "medium", weapon: "bow" },
    augur: { force: "primal", pillar: "arc", lean: "dom", stats: s(4, 6, 9, 4, 12), growth: s(15, 35, 60, 25, 65), baseHp: 14, move: 4, armor: "light", weapon: "focus" },
    obsidian: { force: "umbra", pillar: "bru", lean: "dom", stats: s(12, 5, 9, 5, 4), growth: s(65, 20, 60, 35, 20), baseHp: 22, move: 3, armor: "heavy", weapon: "swordShield" },
    stalker: { force: "umbra", pillar: "agi", lean: "bru", stats: s(9, 12, 5, 4, 5), growth: s(60, 65, 25, 20, 30), baseHp: 16, move: 5, armor: "medium", weapon: "bow" },
    marrow: { force: "umbra", pillar: "arc", lean: "dom", stats: s(4, 5, 9, 5, 12), growth: s(15, 30, 60, 30, 65), baseHp: 14, move: 4, armor: "light", weapon: "focus" },
    justiciar: { force: "devotion", pillar: "bru", lean: "vig", stats: s(12, 4, 5, 9, 5), growth: s(65, 20, 30, 60, 25), baseHp: 22, move: 2, armor: "heavy", weapon: "swordShield" },
    penitent: { force: "devotion", pillar: "agi", lean: "arc", stats: s(5, 12, 4, 5, 9), growth: s(25, 65, 20, 30, 60), baseHp: 16, move: 5, armor: "medium", weapon: "daggers" },
    zealot: { force: "devotion", pillar: "arc", lean: "bru", stats: s(9, 5, 5, 4, 12), growth: s(60, 25, 25, 25, 65), baseHp: 14, move: 4, armor: "light", weapon: "staff" },
  } satisfies Record<CharacterId, CharacterSheet> as Record<CharacterId, CharacterSheet>,
  /** The playable M1 party, in the default party order. */
  m1Party: ["ironclad", "feral", "marrow"] as CharacterId[],
  /** Spare weapons the M1 trio start with in the party bag (TECH.md): swapping costs 1 AP. */
  m1Spares: { feral: "claws", ironclad: "warhammer" } as Partial<Record<CharacterId, WeaponType>>,
  /** §4 framework the sheets must meet. */
  sheetRules: { statTotal: 35, growthTotal: 200, pillar: 12, lean: 9 },

  /** GDD §9 enemy baselines and TECH.md M1 loadouts. PLACEHOLDER. */
  enemies: {
    /** Enemies per battle by band (TECH.md). */
    countByBand: { 1: 3, 2: 3 } as Record<number, number>,
    archetypes: {
      brute: {
        pillar: "bru",
        lean: "vig",
        armor: "heavy",
        weapon: "greatsword",
        move: 3,
        hpBase: 8,
        /** Heavy armor, thin spirit: magic is the right answer to a Brute (docs/GDD.md §9). */
        statAdjust: { arc: -2 },
      },
      skirmisher: {
        pillar: "agi",
        lean: "bru",
        armor: "medium",
        weapon: "bow",
        move: 4,
        hpBase: 12,
      },
      caster: {
        pillar: "arc",
        lean: "dom",
        armor: "light",
        weapon: "focus",
        move: 4,
        hpBase: 12,
        /** Added to the band's weapon power: Casters hit armored characters hardest (docs/GDD.md §9). */
        powerBonus: 1,
      },
    } as Record<
      EnemyKind,
      {
        pillar: Stat;
        lean: Stat;
        armor: ArmorWeight;
        weapon: WeaponType;
        move: number;
        hpBase: number;
        statAdjust?: Partial<Stats>;
        powerBonus?: number;
      }
    >,
    /** Stats in band b: pillar 10 + 3(b − 1), lean 7 + 2(b − 1), others 4 + (b − 1). */
    pillar: { base: 10, perBand: 3 },
    lean: { base: 7, perBand: 2 },
    other: { base: 4, perBand: 1 },
    /** HP = hpBase + 2(b − 1) + 2 × Vigor. */
    hpPerBand: 2,
    weaponPowerByBand: { 1: 5, 2: 6, 3: 8, 4: 10 } as Record<number, number>,
    /** Brutes hit lighter, so the back line survives three Brute hits until band 4. */
    bruteWeaponPowerByBand: { 1: 4, 2: 4, 3: 4, 4: 6 } as Record<number, number>,
    forces: ["primal", "umbra", "machina"] as Force[],
  },

  /** GDD §5 statuses. Durations are rounds, ticking at the end of the unit's own turn. PLACEHOLDER. */
  statuses: {
    burning: { damage: 3, turns: 2 },
    poisoned: { damagePerStack: 1, turns: 4, maxStacks: 10 },
    slowed: { move: 2, turns: 2 },
    rooted: { turns: 1 },
    stunned: { turns: 1 },
    exposed: { defense: 3, turns: 2 },
    weakened: { power: 3, turns: 2 },
    blinded: { hit: 30, turns: 1 },
    warded: { shield: 8, turns: 3 },
    regenerating: { heal: 3, turns: 3 },
    hastened: { move: 2, turns: 2 },
    /** Spell potency: Arcana ÷ this adds to shields and damage-over-time ticks. */
    potencyArcanaDivisor: 4,
  },

  /** The trio's kits (docs/characters.md). Cooldowns are rounds: used in round n, ready in n + cooldown. PLACEHOLDER. */
  ironclad: {
    heavyBlowAp: 1,
    heavyBlowBonus: 2,
    pressureCap: 6,
    /** Pressure the Ironclad gains for each attack he makes (hits taken give 1; unspent AP gives none). */
    pressurePerAttack: 1,
    piston: { ap: 2, perPressure: 2, knockbackDivisor: 2 },
    haul: { ap: 1, range: 3, pull: 2, cooldown: 2 },
    bulwark: { ap: 1, cooldown: 3 },
    /** Juggernaut (level 5): +1 attack power per 3 Pressure, +2 at most; the Vent pushes 1 tile. */
    momentumPer: 3,
    momentumMax: 2,
    ventPush: 1,
  },
  feral: {
    pinningShot: { ap: 1, cooldown: 2 },
    snare: { ap: 1, range: 3, cooldown: 3, rootTurns: 2 },
    shiftAp: 1,
    forms: {
      bear: { mods: { bru: 2, vig: 4, agi: -2 }, move: 3, stat: "bru", hide: "heavy" },
      wolf: { mods: { agi: 2 }, move: 6, stat: "agi", hide: "medium" },
      stag: { mods: { arc: 4 }, move: 5, stat: "bru", hide: "light" },
    } as Record<FormId, { mods: Partial<Stats>; move: number; stat: Stat; hide: ArmorWeight }>,
    roar: { ap: 1, cooldown: 2 },
    pounce: { ap: 1, cooldown: 2, range: 3 },
    bloom: { ap: 1, cooldown: 2, range: 3, heal: 5 },
    purify: { ap: 1, cooldown: 2, range: 3 },
  },
  marrow: {
    bloodCap: 18,
    drain: { ap: 1, cooldown: 1, range: 3, blood: 6, percent: 50, allyHpCost: 5 },
    hexOfRot: { ap: 1, range: 3, cooldown: 2 },
    bloodWard: { ap: 1, range: 3, cooldown: 3, blood: 6 },
    graveGrasp: { ap: 1, range: 3, cooldown: 3, percent: 50 },
    /** Dreadlord (level 5). */
    raiseAp: 2,
    maxMinions: 3,
    proximity: { radius: 2, damage: 2, defense: 2, healOnHit: 1 },
    minions: {
      zombie: { blood: 12, move: 3, stat: "bru" },
      skeleton: { blood: 6, move: 4, stat: "agi" },
    } as Record<MinionKind, { blood: number; move: number; stat: Stat }>,
  },
  /** The level the subclass is granted at (TECH.md: automatic in M1). */
  subclassLevel: 5,
  /** Not in M1; kept so its balance check carries over from the Python script. */
  stalker: { ambushCrit: 60 },

  /** Battle maps (TECH.md; the bend is 8×8 with arms 4 wide, designer 2026-12-10). PLACEHOLDER. */
  maps: {
    chamber: { cols: 7, rows: 7 },
    corridor: { width: 4, length: 10 },
    bend: { size: 8, arm: 4 },
    hall: { cols: 9, rows: 9 },
    /** About this % of hexes are pillars or rubble, rounded down. */
    obstaclePercent: 10,
    /** Of those, this % are pillars (rounded down); the rest rubble. */
    pillarPercent: 50,
    /** Rows (or columns) kept clear at each deployment side. */
    deployDepth: 2,
    generationAttempts: 50,
  },

  /** GDD §6 skill checks: odds = base + perPoint × stat − tier penalty, clamped. PLACEHOLDER. */
  skillChecks: {
    base: 40,
    perPoint: 3,
    min: 5,
    max: 100,
    tiers: { easy: 0, medium: 15, hard: 30, deadly: 45 },
  },
} as const;
