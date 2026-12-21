// Every system value in one place (GDD: Tuning 1–6, open questions 12–15, placeholders DT–EK; tuned in the 0.7 balance pass).
// The game reads these when it needs them, so the balance runner can override any value
// with `--set path=value` and play again without editing code.
//
// Skill and gimmick numbers stay next to their skill text in src/content (characters.ts,
// classes.ts), so a skill's description and its numbers can't drift apart.

export const TUNING = {
  time: {
    /** Real seconds of catch-up at most (README: Time model). */
    catchUpCap: 600,
    /** Seconds of walking between rooms (DV d). */
    travelMin: 3,
    travelMax: 4,
  },

  scaling: {
    /** Depth factor = 1 + this × (tier − 1). */
    /** FA b: enemies (and the depth factor) gain +100% of base per tier, so tier n = base × n. */
    tierStep: 1,
    /** Regions per tier. */
    regionsPerTier: 10,
    /** K2 a (0.7): enemy HP and damage grow by this share of the tier's numbers per region (region 1 = +0). Was 0, then 0.1; S1 a set 0.13. */
    regionGrowth: 0.13,
    /** 0: the growth starts over in each tier. 1: it carries on from tier to tier, so enemies never get weaker after a Warden. */
    growthCarries: 0,
  },

  /** Summons (0.7, M1): the Marrow's undead and the Rustmancer's constructs. Many at once, each one weak. */
  summons: {
    /** Most at once, for each summoner. Was 3 + 1 per 40 Int (Marrow) and 2 (Rustmancer). */
    cap: 5,
    /** × every summon's HP and starting ward. 1 = the 0.6 numbers. Was 0.25 before T1. */
    hp: 0.175,
    /** × the damage of every summon's attacks (and the Mender Drone's healing). */
    dmg: 0.5,
    /** N1 (0.7): what summon skills cost. `every`: seconds for 1 more (0 = never). `max`: the most held. */
    souls: { start: 3, max: 6, perKill: 1, every: 0 },
    /** `refund`: the share of its cost a construct gives back when it falls apart (Salvage). */
    parts: { start: 3, max: 6, every: 24, refund: 0.25 },
  },

  combat: {
    /** Armor and magic resistance: value / (value + K × depth factor). */
    armorK: 100,
    /** Base accuracy for everyone, × the depth factor. */
    baseAccuracy: 100,
    /** Q1 a (0.7): hit chance past 100% becomes crit damage, this many % for each 1% over. */
    overHitCritDmg: 3,
    /** Q2 a (0.7): the share of its evade chance the party has against magic and area hits. */
    evadeMagicArea: 0.5,
    critMult: 1.5,
    /** Net haste cap, and the floor (−1 = cooldowns at most doubled). */
    hasteCap: 0.75,
    slowFloor: -1,
    /** "Enemy deals less damage" cap, and "party takes less damage" cap. */
    dealLessCap: 0.5,
    takeLessCap: 0.75,
    /** Melee from the back row deals this much. */
    backRowMeleeMult: 0.5,
    frontWeight: 3,
    backWeight: 1,
    /** ± damage variance. */
    variance: 0.1,
    /** Bosses and Wardens are immune to stuns this long after a stun. */
    bossStunImmunity: 8,
    /** A fight still going at this many seconds is a loss (EA c). */
    timeLimit: 300,
    /** Equipped skills start each fight at this share of their cooldown; built-ins at the second. */
    skillStartCd: 0.3,
    builtInStartCd: 0.5,
    /** EZ a (testing): multiplies party skill hits; 1 = off. */
    partySkillMult: 1,
  },

  hero: {
    startAttr: 10,
    startMain: 15,
    perPoint: {
      strPhysPower: 2, strArmor: 1,
      /** K3 (0.7): Agi's damage comes from crits. Was 0.004 and no crit damage. */
      agiCrit: 0.02, agiCritDmg: 0.01, /** Q2 a (0.7): was 1. */ agiEvasion: 4, agiAccuracy: 1,
      intMagicPower: 2, intWard: 3,
      vitHp: 10, vitRegen: 0.005,
    },
    /**
     * U2 (0.7): evens out what each character adds to a party (characters.md → Balance). `dmg`
     * multiplies all damage the character deals, `hp` its max HP, `power` its physical and magic power, `heal` its own heals (Mend and
     * ignited brands), `summonHp` and `summonDmg` its summons, on top of tuning.summons.
     */
    characters: {
      ravager: { dmg: 1.15, hp: 1, power: 1 },
      pistoleer: { dmg: 1.1, hp: 1, power: 1 },
      /** `heal`: × the heal of their Mend (and the Inquisitor's ignited brands). */
      zealot: { dmg: 1, hp: 1, power: 0.6, heal: 0.3 },
      obsidian: { dmg: 1, hp: 1, power: 1 },
      wildwalker: { dmg: 1.3, hp: 1, power: 1 },
      rustmancer: { dmg: 1, hp: 1, power: 0.75, heal: 0.3 },
      justiciar: { dmg: 1, hp: 1, power: 0.8 },
      stalker: { dmg: 0.75, hp: 1, power: 1 },
      augur: { dmg: 1, hp: 1, power: 0.65 },
      ironclad: { dmg: 1, hp: 1.3, power: 1 },
      /** `dmg` is applied with the base stats (hero.ts); `takeLess`: damage he takes is this much lower. */
      penitent: { dmg: 0.7, hp: 1, power: 1, takeLess: 0.05 },
      marrow: { dmg: 1, hp: 1, power: 0.55, heal: 0.5, summonHp: 0.6, summonDmg: 0.85 },
    },
    /** Each Agility character's own bonus per 20 Agi (0.7), on top of their older one. */
    agiBonus: {
      /** Pistoleer, Covering Fire: enemies she hits deal this much less damage. */
      coverDealLess: 0.03, coverTime: 3,
      /** Wildwalker, per form: damage taken in Bear, share of damage healed in Wolf, magic power in Stag. */
      bearTakeLess: 0.03, wolfHeal: 0.03, stagMagic: 6,
      /** Stalker, Smoke: the party's evasion rating when they enter Blur. */
      smokeEvasion: 0.1, smokeTime: 3,
      /** Penitent: damage taken, for each whole 5% of HP missing (up to 40%). */
      penitentTakeLess: 0.0075,
    },
    /** Points per level: fixed main attribute, fixed Vit, free. */
    levelMain: 1,
    levelVit: 1,
    levelFree: 2,
    /** XP to next level = base × level^exp. */
    xpBase: 50,
    xpExp: 1.2,
    /** FA b: past xpLateFrom, each level costs an extra (level / xpLateFrom)^xpLateExp. */
    xpLateFrom: 10,
    xpLateExp: 3,
    /** Levels where active and passive slots open. */
    activeSlotLevels: [1, 5, 15, 30],
    passiveSlotLevels: [10, 20, 40],
    /** A one-handed weapon in the offhand adds this share of its damage. */
    dualWield: 0.5,
    twinBarrelShot: 0.6, // the Pistoleer's gun pair: each of the two shots
    /** Fists, when no weapon is equipped. */
    unarmedDmg: 3,
    unarmedInterval: 2,
  },

  recovery: {
    /** After each won fight: this share of max HP, plus the Vit regen %. */
    postFight: 0.1,
    /** In fights, a tenth of the Vit regen % per second. */
    inFightRegenShare: 0.1,
    rest: 0.4,
  },

  rewards: {
    /** XP per won fight, × the depth factor (DU d). */
    xp: { fight: 150, elite: 300, boss: 600, warden: 1500 },
    /** Gold per won fight, × tier. */
    gold: { fight: 4, elite: 15, boss: 30, warden: 100 },
    treasureGold: 20,
    treasureItemsMin: 2,
    treasureItemsMax: 3,
    drops: { fight: 1, elite: 1, boss: 2, warden: 3 },
    shardsBoss: 1,
    shardsWarden: 5,
    /** Chance of 1 Shard per won Fight or Elite, from this tier on (ER a). */
    shardChance: 0.02,
    shardChanceFromTier: 3,
    firstFallShards: 3,
    /** Scrap per salvaged item by rarity, × the item's tier. */
    scrap: { common: 1, uncommon: 2, rare: 4, epic: 8, unique: 8 },
    /** A Warden's drops include at least one of this rarity or better. */
    wardenMinRarity: 2,
  },

  economy: {
    packSize: 20,
    umbraShrineCost: 3,
    /** camp.md → Costs. Shrine levels: flat Shards; buildings: Gold × level², Forge also Scrap × level. */
    shrineCost: 10,
    forgeGold: 100, forgeScrap: 20,
    quartermasterGold: 150,
    waygateGold: 200,
    /** Quartermaster, per level (Tuning 6). */
    qmPackSlots: 5,
    qmHeal: 0.02,
    qmGold: 0.1,
    /** Recruit hints: −this share of a shrine level's Shard cost each, at most hintMax per level. */
    hintCut: 0.2,
    hintMax: 3,
    /** Shards from a hint node whose god's shrine is complete ("a few": placeholder). */
    hintShards: 2,
    /** Waygate shortcuts: free this many tiers or more below the deepest; closer costs this × tier in Shards. */
    shortcutFreeBelow: 2,
    shortcutShardsPerTier: 2,
    /** Respec: Gold × roster level, after the free ones. */
    respecGoldPerLevel: 10,
  },

  /** items-economy.md → Forge. Scrap × current tier; each Forge level takes this share off what's left. */
  forge: {
    /** Doubled in 0.7 (Q3 c; was 3/6/12/24/24 and 5/10/20): Scrap piled up unused. */
    temper: { common: 6, uncommon: 12, rare: 24, epic: 48, unique: 48 },
    reroll: { uncommon: 10, rare: 20, epic: 40 },
    /** Relic Shards to temper (0.7): Epic a flat 1, Unique 1 × the current tier (was 1 flat for Uniques only). */
    temperShards: { epic: 1 },
    uniqueTemperShardsPerTier: 1,
    levelCut: 0.1,
  },

  /** items-economy.md → Merchant (Tuning 6). */
  merchant: {
    stockMin: 4,
    stockMax: 6,
    /** Stock rarity weights: merchants sell Rare and better only (0.7; were the drop weights, 60/25/12/3). */
    rarityWeights: { rare: 2, epic: 1 },
    /** Chance for each ware to be a unique of the region's theme instead (0.7; was never). Priced as an Epic. */
    uniqueChance: 0.01,
    /** Item values × item tier. Uniques are valued as Epics. Selling gives sellShare of the value. */
    price: { common: 20, uncommon: 50, rare: 120, epic: 300, unique: 300 },
    /** Buying costs this share of the value (0.7: 10% off; was 1). Sale prices don't change. */
    buyShare: 0.9,
    sellShare: 0.2,
  },

  items: {
    /** FA b: gear's per-tier growth as a share of the enemies' tier step (0.5 × 1 = +50% per tier). */
    tierGrowth: 0.5,
    /**
     * Requirements (affix-plan.md → Requirements): the base asks 10 of its attribute, each affix 2.5 more,
     * all × (1 + 0.3 × (tier − 1)), rounded up. An off-attribute affix asks its own attribute, from 10.
     */
    reqBase: 10,
    reqPerAffix: 2.5,
    reqTierGrowth: 0.3,
    /** Drop rarity weights, the same everywhere (items-economy.md → Drops). */
    rarityWeights: { common: 60, uncommon: 25, rare: 12, epic: 3 },
    /** Random affixes by rarity: [prefixes, suffixes]. An Uncommon's one affix takes either side. */
    affixSides: { common: [0, 0], uncommon: [0, 0], rare: [1, 1], epic: [2, 2] },
    affixCount: { common: 0, uncommon: 1, rare: 2, epic: 4 },
    /** Each affix rolls between these shares of its tier-1 size. */
    affixRollMin: 0.75,
    affixRollMax: 1.25,
    /** Item cards show that range as this many equal roll tiers, T1 the best. */
    affixRollTiers: 5,
    /** A slot weight of 1 in the affix tables is worth this much; an affix that doesn't fit the base's attribute × offFit. */
    slotWeight: 100,
    offFit: 0.5,
    /** Hybrids give this share of each stat's pure size. */
    hybridShare: 0.6,
    /** Per-tier growth as a share of the tier step: percentages and HP grow slower than flat stats (affix-plan.md → Sizes). */
    pctTierGrowth: 0.2,
    hpTierGrowth: 0.25,
    /**
     * Affix sizes at tier 1 (affix-plan.md, lab-checked 2026-12-15). Generic ones grow with the item's tier
     * by kind (flat, HP, percentage or fixed: see AFFIX_STATS in items.ts). Special affixes don't grow.
     */
    affixes: {
      // generic: pure stats
      str: 2, agi: 2, int: 2, vit: 1,
      physPower: 4, magicPower: 7, physPowerPct: 0.15, magicPowerPct: 0.08, dmgPct: 0.06, mrPierce: 0.3,
      maxHp: 12, maxHpPct: 0.06, armor: 10, armorPct: 0.15, evasion: 12, evasionPct: 0.3,
      wardMax: 15, wardMaxPct: 0.3, healDone: 0.15, dmgReduce: 0.03,
      crit: 0.05, critDmg: 0.25, haste: 0.04, accuracy: 8, mr: 20, regen: 0.01, healRecv: 0.15,
      buffDuration: 0.1, dotDuration: 0.25, critResist: 0.3, dotTaken: -0.2,
      // special prefixes (trinkets)
      openingStrike: 0.3, bloodied: 0.15, unscathed: 0.1, leeching: 0.03, mighty: 0.01, lacerating: 0.25,
      echo: 0.4, momentum: 0.03, rallying: 0.05, sundering: 0.03, giantslayer: 0.1, glassEdge: 0.2, firstBlood: 1,
      // special suffixes (trinkets)
      foresight: 0.25, prospector: 0.1, scholar: 0.1, salvager: 0.15, fleet: 0.05, fieldMedic: 0.03, luckyFind: 0.05,
      secondWind: 0.15, openingWard: 0.1, guarding: 0.05, vengeful: 0.2, wardSiphon: 0.01, lastLight: 0.1,
    },
    /** Party-wide special affixes add up across the party to these caps. */
    partyCaps: { foresight: 1, prospector: 0.5, scholar: 0.5, salvager: 0.75, fleet: 0.25, fieldMedic: 0.15, luckyFind: 0.25 },
    /** Trinkets never drop as Common, which would carry nothing (gap filled in 0.2). */
    trinketMinRarity: 1,
    /** Unique chance per dropped item in a region of its theme; a boss has 5 × (items-economy.md → Uniques). */
    uniqueChance: 0.005,
    uniqueBossMult: 5,
    /** Weapon, offhand and armor bases at tier 1 (items-economy.md). */
    bases: [
      { base: 'sword', name: 'Sword', slot: 'main', attr: 'str', hands: 1, dmg: 10, interval: 2.0, mods: [] },
      { base: 'mace', name: 'Mace', slot: 'main', attr: 'str', hands: 1, dmg: 12, interval: 2.2, mods: [] },
      { base: 'greataxe', name: 'Greataxe', slot: 'main', attr: 'str', hands: 2, dmg: 18, interval: 2.6, mods: [] },
      { base: 'dagger', name: 'Dagger', slot: 'main', attr: 'agi', hands: 1, dmg: 7, interval: 1.5, mods: [] },
      { base: 'gun', name: 'Gun', slot: 'main', attr: 'agi', hands: 1, dmg: 8, interval: 2.0, ranged: true, mods: [] },
      { base: 'bow', name: 'Bow', slot: 'main', attr: 'agi', hands: 2, dmg: 14, interval: 2.4, ranged: true, mods: [] },
      { base: 'wand', name: 'Wand', slot: 'main', attr: 'int', hands: 1, dmg: 4, interval: 2.0, ranged: true, magic: true, mods: [{ stat: 'magicPower', flat: 8 }] },
      { base: 'staff', name: 'Staff', slot: 'main', attr: 'int', hands: 2, dmg: 6, interval: 2.4, ranged: true, magic: true, mods: [{ stat: 'magicPower', flat: 15 }] },
      { base: 'shield', name: 'Shield', slot: 'off', attr: 'str', hands: 1, mods: [{ stat: 'armor', flat: 15 }] },
      { base: 'focus', name: 'Focus', slot: 'off', attr: 'int', hands: 1, mods: [{ stat: 'magicPower', flat: 8 }] },
      { base: 'charm', name: 'Charm', slot: 'off', attr: 'agi', hands: 1, mods: [{ stat: 'crit', flat: 0.03 }] },
      { base: 'plate', name: 'Plate', slot: 'armor', attr: 'str', hands: 1, mods: [{ stat: 'armor', flat: 20 }] },
      { base: 'leather', name: 'Leather', slot: 'armor', attr: 'agi', hands: 1, mods: [{ stat: 'armor', flat: 8 }, { stat: 'evasion', flat: 10 }] },
      { base: 'robes', name: 'Robes', slot: 'armor', attr: 'int', hands: 1, mods: [{ stat: 'armor', flat: 3 }, { stat: 'wardMax', flat: 15 }] },
      // Trinkets: no base stat, only affixes. One per attribute, for the requirement.
      { base: 'ring', name: 'Ring', slot: 'trinket', attr: 'str', hands: 1, mods: [] },
      { base: 'talisman', name: 'Talisman', slot: 'trinket', attr: 'agi', hands: 1, mods: [] },
      { base: 'amulet', name: 'Amulet', slot: 'trinket', attr: 'int', hands: 1, mods: [] },
    ],
  },

  maze: {
    /** Node chances (Tuning 5). */
    nodeChances: { fight: 47, elite: 18, event: 10, treasure: 8, shrine: 6, rest: 5, merchant: 4, recruit: 2 },
    /** Chance of a 3rd regular fork (EU a). 2 forks give 8 rooms before the boss, 3 give 11; 1 in 3 averages 9. */
    thirdForkChance: 1 / 3,
    /** An event comes from the region's own pool this often, else from the other themes' (events.md, Q16 b). */
    ownEventChance: 0.75,
  },

  /** maze.md → Shrines, events and rests. A half-strength blessing gives half of each number. */
  effects: {
    /** A shrine's offering without a follower: Gold × tier, for this share of the blessing. */
    offeringGold: 20,
    offeringShare: 0.5,
    primalHp: 0.1,
    /** In-fight regen is raised by this much (1 = doubled). */
    primalRegen: 1,
    machinaArmor: 0.15,
    devotionWard: 0.1,
    umbraCrit: 0.1,
    fortuneGold: 0.25,
    bountyXp: 0.25,
    vigorHeal: 2,
    frailHp: 0.1,
    sluggishHaste: 0.1,
    exposedArmor: 0.15,
    unluckyCrit: 0.05,
    wearyHeal: 0.5,
    hauntedWard: 0.1,
    /** Boss weakened: HP it starts without. */
    bossWeak: 0.15,
  },

  /** events.md → Shared parts. Gold is × tier. */
  events: {
    smallGold: 15,
    largeGold: 40,
    goodRarity: 2,
    scoutForks: 2,
  },

  enemies: {
    /** Base stats at tier 1 (open question 12). */
    roles: {
      // Magic resistance (affix-plan.md → Enemy magic resistance): it scales with depth like armor.
      bruiser: { hp: 320, atk: 8, interval: 2, armor: 20, evasion: 10, mr: 10 },
      tank: { hp: 500, atk: 5, interval: 2, armor: 60, evasion: 5, mr: 20 },
      caster: { hp: 180, atk: 10, interval: 3, armor: 10, evasion: 0, mr: 40, magic: true, ranged: true },
      archer: { hp: 200, atk: 7, interval: 2, armor: 10, evasion: 20, mr: 10, ranged: true },
      special: { hp: 250, atk: 7, interval: 2, armor: 15, evasion: 10, mr: 15 },
    },
    mult: {
      elite: { hp: 2.5, dmg: 1.5 },
      boss: { hp: 6, dmg: 1.5 },
      warden: { hp: 15, dmg: 2.5 },
    },
    /** Each Warden's own share of the Warden multipliers, so the six are about equally hard (0.7). */
    wardens: {
      mire: { hp: 0.8, dmg: 1 }, foundry: { hp: 0.6, dmg: 2 }, crypt: { hp: 1, dmg: 1.2 },
      wildwood: { hp: 0.8, dmg: 1.3 }, sanctum: { hp: 1, dmg: 1.6 }, abyss: { hp: 1, dmg: 1 },
    },
    /** The scripted first-run Warden's extra HP. */
    firstRunWardenHp: 3,
    crit: 0.05,
    fightSizeMin: 3,
    fightSizeMax: 5,
    /** Random elite modifiers: one more from each of these tiers on (combat.md → Elite modifiers, Q1 a). */
    eliteModTiers: [1, 3, 5],
    eliteMods: {
      hasted: 0.25, armored: 1.5, vampiric: 0.2, warded: 0.25, thorned: 0.15,
      frenzyBelow: 0.5, frenzyDmg: 0.3, frenzyHaste: 0.2,
      regen: 0.01, commander: 0.15, volatile: 3, dread: 0.1, dreadSeconds: 4,
    },
  },

  mire: {
    /** Region rule: damage over time × this, for both sides. */
    dotMult: 1.25,
    familyWeights: { bogBrute: 3, mudback: 2, fenWitch: 2, thornArcher: 2, leechSwarm: 1, bloater: 1 },
    /** Length of the family's bleeds and poisons (Drowner, Fen Witch, Quillspitter, Leech Swarm, Toxic). */
    dotSeconds: 4,
    bruteBleed: 0.2,
    mudChance: 0.2,
    mudArmor: 0.3,
    mudSeconds: 3,
    /** Quillspitter and Toxic poison: share of the attack over 4 s. */
    poison: 0.3,
    leech: { hp: 120, atk: 4, interval: 1.5, armor: 0, evasion: 15 },
    bloater: { hp: 250, atk: 6, armor: 5, evasion: 0 },
    bloaterBurst: 3,
    bloaterBurstSeconds: 6,
    motherCallCd: 12,
    motherEnemyCap: 6,
    floodAt: 0.3,
    floodPerStack: 1.0,
    floodEvery: 5,
    titanEngulfCd: 12,
    titanEngulfStun: 2,
    titanEngulfToxin: 3,
    /** Was 1.5 (0.7): over half of the Titan's damage. */
    toxinPerStack: 0.4,
    /** The scripted first-run Titan keeps its old Toxin, HP and damage: the party has to fall there. */
    toxinPerStackFirstRun: 1.5,
    toxinMax: 10,
    risingWaterEvery: 30,
    risingWaterStep: 0.1,
  },

  /** 0.3 placeholders (Q4 a): Claude's starting numbers, listed in regions.md; kept after the 0.7 balance pass and playtest. */
  foundry: {
    /** Region rule: armor × this, for both sides. */
    armorMult: 1.2,
    familyWeights: { hammerDrone: 3, bulwarkEngine: 2, arcCoil: 2, rivetGunner: 2, repairBot: 1, scrapGolem: 1 },
    /** Mauler: every nth hit is a slam that can't be evaded, × this damage. */
    hammerEvery: 4,
    hammerSlam: 1.5,
    /** Wallwright: its back row's armor bonus while it stands. */
    bulwarkArmor: 0.2,
    /** Arc Coil: party members hit, and each jump's share of the one before. */
    arcTargets: 3,
    arcFalloff: 0.8,
    /** Rivet Gunner: armor lost per hit, stacks, seconds. */
    rivet: { hp: 180, atk: 4, interval: 1.2, armor: 10, evasion: 20 },
    rivetShred: 0.05,
    rivetStacks: 3,
    rivetSeconds: 5,
    /** Patcher: heals the most damaged machine for this share of its max HP. */
    repairBot: { hp: 160, atk: 4, interval: 2.5, armor: 15, evasion: 5 },
    repairEvery: 4,
    repairShare: 0.1,
    scrapGolem: { hp: 300, atk: 7, armor: 30, evasion: 0 },
    golemReassemble: 0.3,
    /** Overclocked (elite modifier). */
    overclockedHaste: 0.2,
    /** The Great Furnace. Heat wave: × its attack as magic damage on the whole party. */
    furnaceWaveCd: 10,
    furnaceWave: 1.2,
    furnaceVentSeconds: 3,
    furnaceVentTaken: 0.5,
    furnaceBotsAt: 0.5,
    /** The Iron Brow (Warden, Q1 b draft). Plating: extra armor, minus this per crit taken. */
    colossusPlating: 0.6,
    colossusPlatingPerCrit: 0.05,
    colossusSlamCd: 10,
    colossusSlam: 0.6,
    colossusOverheatEvery: 30,
    colossusOverheatHaste: 0.15,
  },

  crypt: {
    /** Region rule: healing × this, for both sides. */
    healMult: 0.7,
    familyWeights: { ghoul: 3, boneKnight: 2, lichAcolyte: 2, graveArcher: 2, wailingSpirit: 1, gravedigger: 1 },
    /** Ghoul's Gnaw: healing received, seconds. */
    gnaw: -0.2,
    gnawSeconds: 4,
    /** Bone Knight's bone shield: blocks one hit every this many seconds. */
    boneShieldEvery: 5,
    /** Cantor: heals for this share of its Drain damage. */
    drain: 0.5,
    wailingSpirit: { hp: 150, atk: 6, interval: 3, armor: 5, evasion: 15, mr: 20, magic: true, ranged: true },
    fadeEvery: 6,
    fadeSeconds: 2,
    wailSlow: 0.15,
    wailSeconds: 3,
    gravedigger: { hp: 200, atk: 5, interval: 2.5, armor: 10, evasion: 5 },
    raiseEvery: 8,
    /** A raised zombie: this share of the fallen enemy's max HP. */
    zombieHp: 0.5,
    /** Withering (elite modifier): max HP lost per hit, and the most stacks. */
    withering: 0.02,
    witheringMax: 10,
    /** The Hollow King. Mark of the Grave: share of max HP lost per second. */
    kingMarkCd: 15,
    kingMarkPerSec: 0.05,
    kingMarkSeconds: 5,
    kingRaiseAt: 0.5,
    /** The First Dead (Warden, Q1 b draft). Death Grip: × its attack as magic damage, a share healed back. */
    sovereignGripCd: 12,
    sovereignGrip: 1.0,
    sovereignGripSilence: 3,
    sovereignGripDrain: 0.5,
    /** Grave Tide: Ghouls called at each threshold. */
    sovereignTideGhouls: 2,
    /** Encroaching Dark: every n seconds, the party's healing received drops by this much more. */
    sovereignDarkEvery: 30,
    sovereignDarkStep: 0.1,
  },

  /** 0.4 placeholders (Q3 a): Claude's starting numbers, listed in regions.md; kept after the 0.7 balance pass and playtest. */
  wildwood: {
    /** Region rule: haste added for both sides. */
    hasteAdd: 0.15,
    familyWeights: { direWolf: 3, ironhideBoar: 2, thornspeaker: 2, huntMarker: 2, shadowPanther: 1, mossShambler: 1 },
    /** Packwolf's Pack: damage per other Packwolf standing. */
    pack: 0.1,
    /** Ironhide Boar's charge: a skill; × its attack, and the stun. */
    boarChargeCd: 8,
    boarCharge: 1.2,
    boarStun: 1,
    /** Thornspeaker's Brambles: party members hit, × its attack as magic damage over 4 s, and each beast heals × its attack. */
    brambleTargets: 2,
    bramble: 1.0,
    brambleSeconds: 4,
    brambleHeal: 0.5,
    /** Hunt-Marker: a skill; damage taken by the marked member. */
    markCd: 8,
    markTaken: 0.2,
    markSeconds: 5,
    shadowPanther: { evasion: 40 },
    mossShambler: { hp: 350, armor: 10 },
    /** Moss Shambler: share of max HP regenerated per second (counts as healing). */
    shamblerRegen: 0.03,
    /** Alpha (elite modifier): damage for every other enemy while it stands. */
    alpha: 0.1,
    /** The Hunt-Lord. The Hunt: a skill; every enemy focuses one party member. */
    huntCd: 12,
    huntSeconds: 4,
    frenzyAt: 0.5,
    frenzyHaste: 0.3,
    /** The Tiger King (Warden, Q1 a draft). Rending Pounce: × its attack on a back-row member, plus a bleed. */
    matriarchPounceCd: 10,
    matriarchPounce: 1,
    matriarchBleed: 0.5,
    matriarchWolves: 2,
    /** Overgrowth: every n seconds, she regenerates this much more of her max HP per second. */
    overgrowthEvery: 30,
    overgrowthStep: 0.005,
  },

  sanctum: {
    /** Region rule: Judgment every n seconds, stunning each side's top damage dealer. */
    judgmentEvery: 10,
    judgmentStun: 1,
    familyWeights: { templeGuard: 3, ironSaint: 2, silencer: 2, chainbow: 2, bellRinger: 1, martyr: 1 },
    /** Wrathguard's Wrath: damage after being controlled, and for how long. */
    wrath: 0.3,
    wrathSeconds: 4,
    /** Graven Saint's Rebuke: a skill; the party's front row must target it. */
    rebukeCd: 10,
    rebukeSeconds: 3,
    /** Silencer: a skill; silences the member with the shortest skill cooldowns. */
    silencerCd: 9,
    silencerSeconds: 2,
    /** Chainbow: slow per bolt, seconds, stacks. */
    chainSlow: 0.2,
    chainSeconds: 3,
    chainStacks: 2,
    /** Bell-Ringer: a skill; seconds added to every party skill on cooldown. */
    bellCd: 12,
    bellAdd: 2,
    /** Martyr: on death, every enemy heals this share of max HP and is immune to control for n seconds. */
    martyrHeal: 0.15,
    martyrImmune: 3,
    /** The Arbiter. Verdict: a skill announced n seconds ahead; the party's skills or basic attacks stop. */
    verdictCd: 12,
    verdictWarn: 3,
    verdictSeconds: 3,
    arbiterFastAt: 0.5,
    arbiterFastEvery: 5,
    /** The Scribe (Warden, Q1 a draft). Sentence: stuns the top damage dealer, who then takes more damage. */
    inquisitorSentenceCd: 12,
    inquisitorSentenceStun: 2,
    inquisitorSentenceTaken: 0.25,
    inquisitorSentenceSeconds: 5,
    inquisitorMartyrs: 2,
    /** The Full Account: every n seconds, Judgment stuns this much longer. */
    inquisitionEvery: 30,
    inquisitionStep: 0.5,
  },

  abyss: {
    /** Region rule: crit chance added for both sides. */
    critAdd: 0.15,
    familyWeights: { gloomfang: 3, veilHulk: 2, voidSeer: 2, shadeArcher: 2, flicker: 1, mirrorShade: 1 },
    /** Gloomfang: its crits inflict Dread. */
    dread: 0.1,
    dreadSeconds: 4,
    /** Veil Hulk: share of a crit's extra damage it ignores. */
    hulkCritCut: 0.5,
    /** Gazer's Gaze: a skill; the highest-evasion member loses this share of evasion rating. */
    gazeCd: 8,
    gazeCut: 0.3,
    gazeSeconds: 5,
    shadeArcher: { evasion: 40 },
    /** Slower than its hide, so it can be hit between attacks (2 s hidden, 1.5 s open). */
    flicker: { hp: 150, atk: 9, interval: 3.5, armor: 5, evasion: 20 },
    /** Flicker: untargetable after each attack. */
    flickerHide: 2,
    /** Mirror Shade: the copy's share of max HP. */
    mirrorCopy: 0.3,
    /** Umbral (elite modifier): evasion rating. */
    umbral: 0.25,
    /** The Lightless One. Darkness: a skill; the party's single-target physical attacks miss, and it crits more. */
    darkCd: 15,
    darkSeconds: 5,
    darkMiss: 0.3,
    darkCrit: 0.3,
    lightlessFlickersAt: 0.5,
    /** The Destroyer (Warden, Q1 a draft). Umbral Lash: × its attack as magic damage on the 2 lowest-HP members. */
    mawLashCd: 10,
    mawLash: 1.1,
    mawLashTargets: 2,
    mawShades: 2,
    /** Eclipse: every n seconds, enemies get this much more crit chance. */
    eclipseEvery: 30,
    eclipseCrit: 0.1,
  },
};

export type Tuning = typeof TUNING;

/** A deep copy of the starting values, so overrides can be undone. */
const DEFAULTS: Tuning = JSON.parse(JSON.stringify(TUNING));

/** Set one value by its dotted path, e.g. `combat.armorK` or `enemies.mult.boss.hp`. */
export function setTuning(path: string, value: number): void {
  const keys = path.split('.');
  let o: any = TUNING;
  for (const k of keys.slice(0, -1)) {
    if (typeof o[k] !== 'object' || o[k] === null) throw new Error(`No tuning group "${path}"`);
    o = o[k];
  }
  const last = keys[keys.length - 1];
  if (typeof o[last] !== 'number') throw new Error(`"${path}" is not a tuning number`);
  if (!Number.isFinite(value)) throw new Error(`"${path}" needs a number`);
  o[last] = value;
}

export function getTuning(path: string): number {
  let o: any = TUNING;
  for (const k of path.split('.')) o = o?.[k];
  if (typeof o !== 'number') throw new Error(`"${path}" is not a tuning number`);
  return o;
}

/** Undo every override. */
export function resetTuning(): void {
  const assign = (dst: any, src: any) => {
    for (const [k, v] of Object.entries(src)) {
      if (v && typeof v === 'object' && !Array.isArray(v) && dst[k] && typeof dst[k] === 'object') assign(dst[k], v);
      else dst[k] = JSON.parse(JSON.stringify(v));
    }
  };
  assign(TUNING, DEFAULTS);
}

/** Every tunable number with its path, for listing. */
export function listTuning(): { path: string; value: number }[] {
  const out: { path: string; value: number }[] = [];
  const walk = (o: any, p: string) => {
    if (Array.isArray(o)) return; // tables (item bases, slot levels) are edited in this file
    for (const [k, v] of Object.entries(o)) {
      const path = p ? `${p}.${k}` : k;
      if (typeof v === 'number') out.push({ path, value: v });
      else if (v && typeof v === 'object') walk(v, path);
    }
  };
  walk(TUNING, '');
  return out;
}
