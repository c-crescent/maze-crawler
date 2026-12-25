/**
 * Item bases, innate effects and affixes (gear.md). Affix values and item levels are the docs' AF list.
 * Bases, innate effects and drop weights: docs/gdd/items.md.
 */
import { DEFENCES, DEFENCE_ITEM_LEVELS, WEAPONS, WEAPON_DAMAGE, type DefenceLine, type WeaponType } from './numbers';
import { line } from './curves';

export type Rarity = 'common' | 'magic' | 'rare' | 'unique';
export type Kind = 'weapon' | 'body' | 'helmet' | 'gloves' | 'boots' | 'shield' | 'belt' | 'ring' | 'amulet';
/** Every number an item can carry. Percentages are stored as whole numbers (15 = 15%). */
export type StatKey =
  | 'wPhysInc' | 'wPhysMin' | 'wPhysMax' | 'wFireMin' | 'wFireMax' | 'wColdMin' | 'wColdMax' | 'wLightMin' | 'wLightMax' | 'wAccuracy' | 'wSpeed' | 'wCrit'
  | 'wCritDamage' | 'wLifeOnHit' | 'wLeech' | 'wBleed' | 'wStun'
  | 'defFlat' | 'defFlat2' | 'flatArmour' | 'flatEvasion' | 'flatWard' | 'defInc' | 'blockInc' | 'spellBlock'
  | 'life' | 'mana' | 'strength' | 'dexterity' | 'intelligence' | 'allAttributes' | 'resPrimal' | 'resUmbra' | 'resDevotion' | 'resMachina' | 'resThree'
  | 'regen' | 'stunRecovery' | 'accuracy' | 'attackSpeed' | 'flaskCharges' | 'lifeOnKill' | 'manaOnKill' | 'manaRegen' | 'critChance' | 'critDamage'
  | 'physMin' | 'physMax' | 'fireMin' | 'fireMax' | 'coldMin' | 'coldMax' | 'lightMin' | 'lightMax'
  | 'armour' | 'evasion' | 'ward' | 'armourInc' | 'evasionInc' | 'wardInc' | 'block'
  | 'spellDamage' | 'castSpeed' | 'primalDamage' | 'devotionDamage' | 'machinaDamage' | 'umbraDamage'
  | 'spellFireMin' | 'spellFireMax' | 'spellColdMin' | 'spellColdMax' | 'spellLightMin' | 'spellLightMax' | 'spellCrit' | 'burnChance' | 'chillChance' | 'shockChance'
  | 'dotMulti' | 'burnMulti' | 'bleedMulti' | 'regenInc'
  | 'wUmbraMin' | 'wUmbraMax' | 'maxPrimal' | 'maxDevotion' | 'maxMachina' | 'maxUmbra' | 'maxAll' | 'skillsAll' | 'skillsPhysical' | 'skillsPrimal' | 'skillsDevotion' | 'spellsPhysical' | 'spellsPrimal' | 'lessPhysical' | 'primalAttack';
export type StatRoll = Partial<Record<StatKey, number>>;
type Range = readonly [number, number];

export interface Affix {
  name: string; kind: 'prefix' | 'suffix'; on: readonly (Kind | 'one' | 'two' | WeaponType)[];
  /** Two affixes of the same family can't be on one item. */
  family: string;
  stats: readonly StatKey[];
  /** Item level, then one range per stat, worst tier first. */
  tiers: readonly Tier[];
  text: string;
  /** Only on pieces with this defence, mixed ones included. */
  defence?: 'armour' | 'evasion' | 'ward';
  /** Only on pieces with one defence, or only on pieces with two. */
  mixed?: boolean;
  /** Slots whose tiers end early (BA2 a): the item level of the last tier they get. */
  stops?: Partial<Record<Kind, number>>;
}
export interface Tier { at: number; ranges: readonly Range[] }

const tiers = (stats: number, rows: readonly (readonly number[])[]) =>
  rows.map((r) => ({ at: r[0]!, ranges: Array.from({ length: stats }, (_, i): Range => [r[1 + i * 2]!, r[2 + i * 2]!]) }));
const add = (kind: Affix['kind'], on: Affix['on'], name: string, stats: StatKey | StatKey[], text: string, rows: number[][], family?: string, more: Partial<Affix> = {}): Affix => {
  const list = Array.isArray(stats) ? stats : [stats];
  return { name, kind, on, stats: list, text, family: family ?? list[0]!, tiers: tiers(list.length, rows), ...more };
};
const PIECES = ['body', 'helmet', 'gloves', 'boots', 'shield'] as const;
const EVERY = [...PIECES, 'belt', 'ring', 'amulet'] as const;
const JEWELLERY = ['ring', 'amulet'] as const;
const ATTACKERS = ['gloves', 'ring', 'amulet'] as const;
const RES = [[1, 6, 11], [12, 12, 17], [24, 18, 23], [36, 24, 29], [48, 30, 35], [60, 36, 41], [72, 42, 45], [84, 46, 48]];
const ATTRIBUTE = [[1, 8, 12], [11, 13, 17], [22, 18, 22], [33, 23, 27], [44, 28, 32], [55, 33, 37], [66, 38, 42], [74, 43, 50], [82, 51, 55], [85, 56, 60]];
const ROD = [[2, 10, 19], [11, 20, 29], [23, 30, 39], [35, 40, 54], [46, 55, 69], [58, 70, 84], [64, 85, 99], [84, 100, 109]];
const STAFF = [[2, 18, 34], [11, 35, 52], [23, 53, 69], [35, 70, 95], [46, 96, 120], [58, 121, 149], [79, 150, 174], [84, 175, 200]];
const JEWEL = [[8, 10, 12], [22, 13, 15], [36, 16, 18], [50, 19, 22], [64, 23, 26]];
const SPELL_CRIT = [[11, 40, 49], [21, 50, 59], [28, 60, 69], [41, 70, 79], [59, 80, 89], [76, 90, 109]];
const CHANCE = [[15, 18, 24], [45, 25, 30], [75, 31, 40]];
const CHANCE_STAFF = [[15, 25, 32], [45, 33, 42], [75, 43, 55]];
const MAX_RES = [[68, 1, 1], [75, 2, 2], [81, 3, 3]];
const OLD_WOUNDS = [[4, 26, 35], [12, 36, 45], [36, 46, 55], [64, 56, 65], [78, 66, 75]];
const HAND_ARM: Affix['stops'] = { gloves: 46, boots: 46, helmet: 62, shield: 62 };
/** Only one slot gets the last tier of each attribute. */
const lastOn = (kind: Kind): Partial<Affix> => ({ stops: Object.fromEntries(EVERY.filter((k) => k !== kind).map((k) => [k, 82])) });

export const AFFIXES = {
  // Weapon prefixes
  wPhys: add('prefix', ['weapon'], 'Brutal', 'wPhysInc', '{0}% increased physical damage', [[1, 40, 49], [11, 50, 64], [23, 65, 84], [35, 85, 109], [46, 110, 134], [60, 135, 154], [73, 155, 169], [83, 170, 179]]),
  wPhysAcc: add('prefix', ['weapon'], 'Sworn', ['wPhysInc', 'wAccuracy'], '{0}% increased physical damage, +{1} accuracy', [[1, 15, 19, 16, 20], [11, 20, 24, 21, 46], [23, 25, 34, 47, 72], [35, 35, 44, 73, 97], [46, 45, 54, 98, 123], [60, 55, 64, 124, 149], [73, 65, 74, 150, 174], [83, 75, 79, 175, 200]], 'wPhysAcc'),
  wFlat2: add('prefix', ['two'], 'Jagged', ['wPhysMin', 'wPhysMax'], 'Adds {0}–{1} physical damage', [[2, 2, 2, 4, 5], [13, 6, 8, 12, 15], [21, 10, 13, 21, 25], [29, 13, 17, 28, 32], [36, 16, 22, 35, 40], [46, 20, 28, 43, 51], [54, 25, 33, 52, 61], [65, 30, 40, 63, 73], [77, 34, 47, 72, 84]]),
  wFlat1: add('prefix', ['one'], 'Jagged', ['wPhysMin', 'wPhysMax'], 'Adds {0}–{1} physical damage', [[2, 1, 1, 2, 3], [13, 4, 5, 8, 9], [21, 6, 9, 13, 15], [29, 8, 12, 17, 20], [36, 11, 14, 21, 25], [46, 13, 18, 27, 31], [54, 16, 21, 32, 38], [65, 19, 25, 39, 45], [77, 22, 29, 45, 52]]),
  wFire2: add('prefix', ['two'], 'Smouldering', ['wFireMin', 'wFireMax'], 'Adds {0}–{1} fire damage', [[1, 3, 5, 6, 7], [11, 14, 20, 29, 33], [18, 23, 31, 47, 54], [26, 32, 44, 65, 76], [33, 45, 61, 91, 106], [42, 63, 85, 128, 148], [51, 85, 115, 172, 200], [62, 110, 150, 223, 260], [74, 137, 188, 279, 325], [82, 165, 225, 335, 390]]),
  wFire1: add('prefix', ['one'], 'Smouldering', ['wFireMin', 'wFireMax'], 'Adds {0}–{1} fire damage', [[1, 1, 2, 3, 4], [11, 8, 10, 15, 18], [18, 12, 17, 25, 29], [26, 17, 24, 35, 41], [33, 24, 33, 49, 57], [42, 34, 46, 68, 80], [51, 46, 62, 93, 107], [62, 59, 81, 120, 140], [74, 74, 101, 150, 175], [82, 89, 121, 180, 210]]),
  wCold2: add('prefix', ['two'], 'Rimed', ['wColdMin', 'wColdMax'], 'Adds {0}–{1} cold damage', [[2, 2, 3, 6, 7], [12, 12, 17, 26, 30], [19, 21, 28, 42, 48], [27, 29, 40, 58, 68], [34, 41, 55, 81, 95], [43, 57, 77, 114, 132], [52, 77, 104, 154, 178], [63, 99, 136, 200, 232], [75, 124, 170, 250, 290], [82, 149, 204, 300, 348]]),
  wCold1: add('prefix', ['one'], 'Rimed', ['wColdMin', 'wColdMax'], 'Adds {0}–{1} cold damage', [[2, 1, 2, 3, 4], [12, 7, 9, 14, 16], [19, 11, 15, 23, 26], [27, 16, 21, 31, 37], [34, 22, 30, 44, 51], [43, 31, 42, 62, 71], [52, 41, 57, 83, 97], [63, 54, 74, 108, 126], [75, 68, 92, 136, 157], [82, 81, 111, 163, 189]]),
  wLight2: add('prefix', ['two'], 'Crackling', ['wLightMin', 'wLightMax'], 'Adds {0}–{1} lightning damage', [[3, 2, 2, 10, 11], [13, 3, 3, 46, 53], [19, 4, 5, 76, 88], [31, 5, 8, 106, 123], [34, 8, 10, 148, 173], [42, 11, 14, 208, 242], [51, 14, 20, 281, 327], [63, 19, 25, 366, 425], [74, 23, 32, 458, 531], [82, 28, 38, 549, 638]]),
  wLight1: add('prefix', ['one'], 'Crackling', ['wLightMin', 'wLightMax'], 'Adds {0}–{1} lightning damage', [[3, 1, 1, 5, 6], [13, 2, 2, 25, 29], [19, 2, 2, 41, 48], [31, 3, 3, 57, 67], [34, 4, 5, 80, 94], [42, 5, 8, 112, 131], [51, 8, 10, 152, 176], [63, 10, 14, 197, 229], [74, 13, 17, 247, 286], [82, 15, 21, 296, 344]]),
  // Weapon suffixes
  wSpeed: add('suffix', ['weapon'], 'of Haste', 'wSpeed', '{0}% increased attack speed', [[1, 5, 7], [11, 8, 10], [22, 11, 13], [30, 14, 16], [37, 17, 19], [45, 20, 22], [60, 23, 25], [77, 26, 27]]),
  wCrit: add('suffix', ['weapon'], 'of the Needle', 'wCrit', '{0}% increased crit chance', [[1, 10, 14], [20, 15, 19], [30, 20, 24], [44, 25, 29], [59, 30, 34], [73, 35, 38]]),
  wCritDamage: add('suffix', ['weapon'], 'of Spite', 'wCritDamage', '+{0}% crit damage', [[8, 10, 14], [21, 15, 19], [30, 20, 24], [44, 25, 29], [59, 30, 34], [73, 35, 38]]),
  wLifeOnHit: add('suffix', ['weapon'], 'of the Tick', 'wLifeOnHit', '{0} life per enemy hit', [[8, 2, 3], [20, 4, 6], [30, 7, 10], [40, 11, 14], [50, 15, 18], [60, 19, 22], [70, 23, 26], [80, 27, 30]]),
  wManaOnKill: add('suffix', ['weapon'], 'of Sips', 'manaOnKill', '{0} mana per kill', [[1, 4, 6], [24, 7, 10], [40, 11, 15], [52, 16, 25], [66, 26, 37], [81, 38, 50]]),
  wLeech: add('suffix', ['weapon'], 'of the Leech', 'wLeech', '{0}% of physical attack damage as lifesteal', [[20, 2, 2.4], [45, 2.6, 3.2], [70, 3.5, 4.5]]),
  // Armour and jewellery prefixes
  life: add('prefix', EVERY, 'Hale', 'life', '+{0} max life', [[1, 3, 9], [5, 10, 24], [11, 25, 39], [18, 40, 54], [24, 55, 69], [30, 70, 84], [36, 85, 99], [44, 100, 114], [54, 115, 129], [64, 130, 144], [73, 145, 159], [81, 160, 174], [86, 175, 189]], undefined, { stops: { ring: 44, gloves: 54, boots: 54, amulet: 54, shield: 73, helmet: 64, belt: 64 } }),
  defFlat: add('prefix', PIECES, 'Stout', 'defFlat', '+{0} {defence}', [[1, 6, 12], [11, 13, 35], [17, 36, 63], [23, 64, 82], [29, 83, 101], [35, 102, 120], [43, 121, 150], [51, 151, 200], [60, 201, 300], [69, 301, 400], [77, 401, 500]], undefined, { mixed: false, stops: { gloves: 43, boots: 43, helmet: 51, shield: 69 } }),
  defFlatWard: add('prefix', PIECES, 'Humming', 'defFlat', '+{0} {defence}', [[3, 3, 5], [11, 6, 11], [17, 12, 16], [23, 17, 23], [29, 24, 30], [35, 31, 38], [43, 39, 49], [51, 50, 61], [60, 62, 76], [69, 77, 90], [75, 91, 100]], undefined, { defence: 'ward', mixed: false, stops: { gloves: 43, boots: 43, helmet: 51, shield: 69 } }),
  defFlatTwo: add('prefix', PIECES, 'Stout', ['defFlat', 'defFlat2'], '+{0} {first}, +{1} {second}', [[1, 5, 9, 5, 9], [18, 10, 27, 10, 27], [30, 28, 48, 28, 48], [38, 49, 85, 49, 85], [46, 86, 145, 86, 145], [58, 146, 220, 146, 220], [69, 221, 300, 221, 300], [79, 301, 375, 301, 375]], undefined, { mixed: true, stops: { gloves: 38, boots: 38, helmet: 46, shield: 69 } }),
  defFlatTwoWard: add('prefix', PIECES, 'Stout', ['defFlat', 'defFlat2'], '+{0} {first}, +{1} {second}', [[1, 5, 9, 3, 4], [18, 10, 27, 5, 12], [30, 28, 48, 13, 22], [38, 49, 85, 23, 28], [46, 86, 145, 29, 48], [58, 146, 220, 49, 60], [69, 221, 300, 61, 72], [79, 301, 375, 73, 80]], undefined, { defence: 'ward', mixed: true, stops: { gloves: 38, boots: 38, helmet: 46, shield: 69 } }),
  defInc: add('prefix', PIECES, 'Tempered', 'defInc', '{0}% increased {defence}', [[3, 15, 26], [17, 27, 42], [29, 43, 55], [42, 56, 67], [60, 68, 79], [72, 80, 91], [84, 92, 100], [86, 101, 110]], undefined, { stops: { helmet: 84, gloves: 84, boots: 84 } }),
  defStun: add('prefix', PIECES, 'Braced', ['defInc', 'stunRecovery'], '{0}% increased {defence}, {1}% stun recovery', [[1, 6, 13, 6, 7], [17, 14, 20, 8, 9], [29, 21, 26, 10, 11], [42, 27, 32, 12, 13], [60, 33, 38, 14, 15], [78, 39, 42, 16, 17]], 'defStun'),
  addPhys: add('prefix', ATTACKERS, 'Barbed', ['physMin', 'physMax'], 'Adds {0}–{1} physical damage to attacks', [[5, 1, 1, 2, 2], [13, 2, 3, 4, 5], [19, 3, 4, 6, 7], [28, 4, 6, 9, 10], [35, 5, 7, 11, 12], [44, 6, 9, 13, 15], [52, 7, 10, 15, 18], [64, 9, 12, 19, 22], [76, 11, 15, 22, 26]], undefined, { stops: { gloves: 28, ring: 44 } }),
  addFire: add('prefix', ATTACKERS, 'Scorching', ['fireMin', 'fireMax'], 'Adds {0}–{1} fire damage to attacks', [[1, 1, 1, 2, 2], [12, 3, 5, 7, 8], [20, 5, 7, 11, 13], [28, 7, 10, 15, 18], [35, 9, 12, 19, 22], [44, 11, 15, 23, 27], [52, 13, 18, 27, 31], [64, 16, 22, 32, 38], [76, 19, 25, 39, 45]], undefined, { stops: { gloves: 44 } }),
  mana: add('prefix', ['belt', 'ring', 'amulet'], 'Deep', 'mana', '+{0} max mana', [[1, 15, 19], [11, 20, 24], [17, 25, 29], [23, 30, 34], [29, 35, 39], [35, 40, 44], [42, 45, 49], [51, 50, 54], [60, 55, 59], [69, 60, 64], [75, 65, 68], [81, 69, 73], [85, 74, 78]], undefined, { stops: { belt: 75 } }),
  // Max mana goes on ward pieces and casters' weapons too (MM1 a). At the bench it fits everything: see `BENCH_ONLY`.
  manaPiece: add('prefix', PIECES, 'Deep', 'mana', '+{0} max mana', [[1, 15, 19], [11, 20, 24], [17, 25, 29], [23, 30, 34], [29, 35, 39], [35, 40, 44], [42, 45, 49], [51, 50, 54], [60, 55, 59], [69, 60, 64], [75, 65, 68], [81, 69, 73]], undefined, { defence: 'ward' }),
  manaRod: add('prefix', ['sceptre', 'dagger'], 'Deep', 'mana', '+{0} max mana', [[1, 30, 39], [11, 40, 49], [17, 50, 59], [23, 60, 69], [29, 70, 79], [35, 80, 89], [42, 90, 99], [51, 100, 109], [60, 110, 119], [69, 120, 129], [75, 130, 139], [81, 140, 159]]),
  manaStaff: add('prefix', ['staff'], 'Deep', 'mana', '+{0} max mana', [[1, 40, 49], [11, 50, 59], [17, 60, 69], [23, 70, 79], [29, 80, 89], [35, 90, 99], [42, 100, 119], [51, 120, 139], [60, 140, 159], [69, 160, 179], [75, 180, 199], [81, 200, 229]]),
  armourInc: add('prefix', ['amulet'], 'Granite', 'armourInc', '{0}% increased armour', [[2, 4, 8], [18, 9, 13], [30, 14, 18], [42, 19, 23], [56, 24, 28], [70, 29, 32], [77, 33, 36]]),
  evasionInc: add('prefix', ['amulet'], 'Fleet', 'evasionInc', '{0}% increased evasion', [[2, 4, 8], [19, 9, 13], [30, 14, 18], [42, 19, 23], [56, 24, 28], [70, 29, 32], [77, 33, 36]]),
  wardInc: add('prefix', ['amulet'], 'Glyphed', 'wardInc', '{0}% increased ward', [[3, 2, 4], [18, 5, 7], [30, 8, 10], [42, 11, 13], [56, 14, 16], [70, 17, 19], [77, 20, 22]]),
  ringEvasion: add('prefix', ['ring'], 'Sidelong', 'evasion', '+{0} evasion', [[1, 3, 10], [18, 11, 35], [29, 36, 60], [42, 61, 80], [58, 81, 120], [72, 121, 150], [84, 151, 170]]),
  ringWard: add('prefix', ['ring', 'belt'], 'Whispering', 'ward', '+{0} ward', [[3, 1, 3], [11, 4, 8], [17, 9, 12], [23, 13, 15], [29, 16, 19], [35, 20, 22], [42, 23, 26], [50, 27, 31], [59, 32, 37], [68, 38, 43], [74, 44, 47], [80, 48, 51]], undefined, { stops: { ring: 74 } }),
  blockInc: add('prefix', ['shield'], 'Stubborn', 'blockInc', '{0}% increased block chance', [[2, 40, 45], [15, 46, 51], [35, 52, 57], [48, 58, 63], [61, 64, 69], [77, 70, 75], [86, 76, 81]]),
  spellBlock: add('prefix', ['shield'], 'Silent', 'spellBlock', '+{0}% spell block chance', [[16, 4, 5], [28, 6, 7], [40, 8, 9], [55, 10, 11], [66, 12, 13], [77, 14, 15]]),
  // Armour and jewellery suffixes
  strength: add('suffix', EVERY, 'of the Buffalo', 'strength', '+{0} Strength', ATTRIBUTE, undefined, lastOn('belt')),
  dexterity: add('suffix', EVERY, 'of the Swallow', 'dexterity', '+{0} Dexterity', ATTRIBUTE, undefined, lastOn('gloves')),
  intelligence: add('suffix', EVERY, 'of the Tortoise', 'intelligence', '+{0} Intelligence', ATTRIBUTE, undefined, lastOn('helmet')),
  resPrimal: add('suffix', EVERY, 'of Rain', 'resPrimal', '+{0}% Primal resistance', RES),
  resDevotion: add('suffix', EVERY, 'of Doubt', 'resDevotion', '+{0}% Devotion resistance', RES),
  resMachina: add('suffix', EVERY, 'of Rust', 'resMachina', '+{0}% Machina resistance', RES),
  resUmbra: add('suffix', EVERY, 'of Noon', 'resUmbra', '+{0}% Umbra resistance', [[16, 5, 10], [30, 11, 15], [44, 16, 20], [56, 21, 25], [65, 26, 30], [81, 31, 35]]),
  regen: add('suffix', EVERY, 'of Mending', 'regen', '{0} life per turn', [[1, 1, 2], [7, 2, 8], [19, 8, 16], [31, 16, 24], [44, 24, 32], [55, 32, 48], [68, 48, 64], [74, 64, 96], [78, 96, 128], [83, 128, 152], [86, 152, 176]], undefined, { stops: { ring: 68, gloves: 74, boots: 74, amulet: 74, helmet: 78, belt: 78, shield: 83 } }),
  stunRecovery: add('suffix', ['body', 'shield', 'helmet', 'boots', 'belt'], 'of Balance', 'stunRecovery', '{0}% stun recovery', [[1, 11, 13], [17, 14, 16], [28, 17, 19], [42, 20, 22], [56, 23, 25], [79, 26, 28]]),
  accuracy: add('suffix', ['gloves', 'helmet', 'ring', 'amulet'], 'of the Hawk', 'accuracy', '+{0} accuracy', [[1, 50, 100], [20, 100, 165], [40, 166, 250], [60, 251, 350], [75, 351, 480], [85, 481, 600]], undefined, { stops: { ring: 75, amulet: 75 } }),
  attackSpeed: add('suffix', ['gloves'], 'of Quick Hands', 'attackSpeed', '{0}% increased attack speed', [[1, 5, 7], [11, 8, 10], [22, 11, 13], [76, 14, 16]]),
  flaskCharges: add('suffix', ['belt'], 'of Thirst', 'flaskCharges', '{0}% increased flask charges gained', [[2, 5, 10], [16, 11, 16], [32, 17, 22], [48, 23, 28], [70, 29, 34], [84, 35, 40]]),
  lifeOnKill: add('suffix', ATTACKERS, 'of the Ghoul', 'lifeOnKill', '{0} life per kill', [[1, 7, 10], [23, 12, 18], [40, 24, 32], [52, 35, 44], [66, 56, 72], [81, 84, 110]]),
  manaOnKill: add('suffix', ATTACKERS, 'of Sips', 'manaOnKill', '{0} mana per kill', [[1, 4, 6], [24, 7, 10], [40, 11, 15], [52, 16, 25], [66, 26, 37], [81, 38, 50]]),
  manaRegen: add('suffix', JEWELLERY, 'of the Well', 'manaRegen', '{0}% increased mana regeneration', [[2, 10, 19], [18, 20, 29], [29, 30, 39], [42, 40, 49], [55, 50, 59], [79, 60, 69]]),
  critChance: add('suffix', ['amulet'], 'of the Needle', 'critChance', '{0}% increased crit chance', [[5, 10, 14], [20, 15, 19], [30, 20, 24], [44, 25, 29], [58, 30, 34], [72, 35, 38]]),
  critDamage: add('suffix', ['amulet'], 'of Spite', 'critDamage', '+{0}% crit damage', [[8, 8, 12], [21, 13, 19], [31, 20, 24], [45, 25, 29], [59, 30, 34], [74, 35, 38]]),
  allAttributes: add('suffix', JEWELLERY, 'of the Menagerie', 'allAttributes', '+{0} to all attributes', [[1, 1, 4], [11, 5, 8], [22, 9, 12], [33, 13, 16], [44, 17, 20], [55, 21, 24], [66, 25, 28], [77, 29, 32], [85, 33, 35]], undefined, { stops: { ring: 33 } }),
  resThree: add('suffix', ['shield', 'ring', 'amulet'], 'of Shelter', 'resThree', '+{0}% Primal, Devotion and Machina resistance', [[12, 3, 5], [24, 6, 8], [36, 9, 11], [48, 12, 14], [60, 15, 16], [85, 17, 18]], undefined, { stops: { ring: 60 } }),
  // Spell power and damage of one type (RC6 b), on sceptres, staves and jewellery. All four types use poedb's fire numbers.
  spellSceptre: add('prefix', ['sceptre'], 'Chanting', 'spellDamage', '{0}% increased spell damage', ROD),
  spellStaff: add('prefix', ['staff'], 'Chanting', 'spellDamage', '{0}% increased spell damage', STAFF),
  spellAmulet: add('prefix', ['amulet'], 'Chanting', 'spellDamage', '{0}% increased spell damage', [[5, 3, 7], [20, 8, 12], [38, 13, 17], [56, 18, 22], [76, 23, 26]]),
  castSpeed: add('suffix', ['sceptre', ...JEWELLERY], 'of Swift Tongues', 'castSpeed', '{0}% increased cast speed', [[2, 5, 8], [15, 9, 12], [30, 13, 16], [40, 17, 20], [55, 21, 24], [72, 25, 28], [83, 29, 32]], undefined, { stops: { ring: 30, amulet: 40 } }),
  castSpeedStaff: add('suffix', ['staff'], 'of Swift Tongues', 'castSpeed', '{0}% increased cast speed', [[2, 8, 13], [15, 14, 19], [30, 20, 25], [40, 26, 31], [55, 32, 37], [72, 38, 43], [83, 44, 49]]),
  primalSceptre: add('prefix', ['sceptre'], 'Feral', 'primalDamage', '{0}% increased Primal damage', ROD),
  primalStaff: add('prefix', ['staff'], 'Feral', 'primalDamage', '{0}% increased Primal damage', STAFF),
  primalJewel: add('suffix', JEWELLERY, 'of the Wild', 'primalDamage', '{0}% increased Primal damage', JEWEL, undefined, { stops: { ring: 50 } }),
  devotionSceptre: add('prefix', ['sceptre'], 'Hallowed', 'devotionDamage', '{0}% increased Devotion damage', ROD),
  devotionStaff: add('prefix', ['staff'], 'Hallowed', 'devotionDamage', '{0}% increased Devotion damage', STAFF),
  devotionJewel: add('suffix', JEWELLERY, 'of Hymns', 'devotionDamage', '{0}% increased Devotion damage', JEWEL, undefined, { stops: { ring: 50 } }),
  machinaSceptre: add('prefix', ['sceptre'], 'Geared', 'machinaDamage', '{0}% increased Machina damage', ROD),
  machinaStaff: add('prefix', ['staff'], 'Geared', 'machinaDamage', '{0}% increased Machina damage', STAFF),
  machinaJewel: add('suffix', JEWELLERY, 'of Levers', 'machinaDamage', '{0}% increased Machina damage', JEWEL, undefined, { stops: { ring: 50 } }),
  umbraSceptre: add('prefix', ['sceptre'], 'Gloaming', 'umbraDamage', '{0}% increased Umbra damage', ROD),
  umbraStaff: add('prefix', ['staff'], 'Gloaming', 'umbraDamage', '{0}% increased Umbra damage', STAFF),
  umbraJewel: add('suffix', JEWELLERY, 'of Midnight', 'umbraDamage', '{0}% increased Umbra damage', JEWEL, undefined, { stops: { ring: 50 } }),
  // New in 0.3 (BA3 d), also from poedb.
  spellManaRod: add('prefix', ['sceptre', 'dagger'], 'Murmuring', ['spellDamage', 'mana'], '{0}% increased spell damage, +{1} max mana', [[2, 8, 12, 17, 20], [11, 13, 18, 21, 24], [23, 19, 24, 25, 28], [35, 25, 30, 29, 33], [46, 31, 36, 34, 37], [58, 37, 43, 38, 41], [80, 44, 49, 42, 45]], 'spellMana'),
  spellManaStaff: add('prefix', ['staff'], 'Murmuring', ['spellDamage', 'mana'], '{0}% increased spell damage, +{1} max mana', [[2, 14, 22, 26, 30], [11, 23, 32, 31, 35], [23, 33, 43, 36, 41], [35, 44, 53, 42, 47], [46, 54, 63, 48, 53], [58, 64, 76, 54, 59], [80, 77, 86, 60, 64]], 'spellMana'),
  spellFireRod: add('prefix', ['sceptre'], 'Fuming', ['spellFireMin', 'spellFireMax'], 'Adds {0}–{1} fire damage to spells', [[1, 1, 2, 3, 4], [11, 6, 8, 13, 15], [18, 11, 13, 21, 25], [26, 15, 20, 30, 35], [33, 22, 29, 43, 51], [42, 28, 39, 57, 67], [51, 38, 51, 77, 88], [62, 50, 64, 98, 113], [74, 62, 84, 124, 146]]),
  spellFireStaff: add('prefix', ['staff'], 'Fuming', ['spellFireMin', 'spellFireMax'], 'Adds {0}–{1} fire damage to spells', [[1, 1, 3, 5, 6], [11, 10, 15, 23, 25], [18, 18, 24, 35, 40], [26, 25, 33, 50, 59], [33, 36, 48, 73, 85], [42, 48, 65, 96, 113], [51, 64, 85, 129, 150], [62, 83, 109, 166, 191], [74, 105, 140, 210, 246]]),
  spellColdRod: add('prefix', ['sceptre'], 'Frigid', ['spellColdMin', 'spellColdMax'], 'Adds {0}–{1} cold damage to spells', [[1, 1, 2, 2, 3], [11, 5, 7, 11, 13], [18, 9, 11, 17, 20], [26, 12, 17, 25, 28], [33, 18, 23, 35, 41], [42, 24, 31, 47, 54], [51, 31, 42, 62, 73], [62, 41, 53, 79, 93], [74, 52, 69, 103, 118]]),
  spellColdStaff: add('prefix', ['staff'], 'Frigid', ['spellColdMin', 'spellColdMax'], 'Adds {0}–{1} cold damage to spells', [[1, 1, 3, 4, 5], [11, 10, 14, 20, 24], [18, 16, 20, 31, 39], [26, 23, 31, 46, 54], [33, 35, 44, 65, 76], [42, 44, 59, 88, 101], [51, 59, 79, 116, 136], [62, 76, 99, 149, 175], [74, 96, 129, 190, 223]]),
  spellLightRod: add('prefix', ['sceptre'], 'Fulminant', ['spellLightMin', 'spellLightMax'], 'Adds {0}–{1} lightning damage to spells', [[1, 1, 1, 4, 5], [11, 1, 2, 22, 23], [18, 1, 2, 36, 38], [26, 1, 4, 52, 54], [33, 2, 6, 74, 78], [42, 2, 8, 99, 104], [51, 2, 11, 132, 139], [62, 5, 14, 169, 179], [74, 5, 18, 216, 227]]),
  spellLightStaff: add('prefix', ['staff'], 'Fulminant', ['spellLightMin', 'spellLightMax'], 'Adds {0}–{1} lightning damage to spells', [[1, 1, 1, 8, 9], [11, 1, 4, 43, 45], [18, 1, 5, 66, 71], [26, 3, 8, 96, 103], [33, 3, 11, 140, 146], [42, 5, 15, 186, 196], [51, 8, 19, 248, 261], [62, 8, 26, 316, 335], [74, 11, 31, 405, 429]]),
  spellCritRod: add('suffix', ['sceptre'], 'of Sharp Words', 'spellCrit', '{0}% increased crit chance with spells', SPELL_CRIT),
  spellCritShield: add('suffix', ['shield'], 'of Sharp Words', 'spellCrit', '{0}% increased crit chance with spells', SPELL_CRIT, undefined, { defence: 'ward' }),
  spellCritStaff: add('suffix', ['staff'], 'of Sharp Words', 'spellCrit', '{0}% increased crit chance with spells', [[11, 60, 74], [21, 75, 89], [28, 90, 104], [41, 105, 119], [59, 120, 134], [76, 135, 164]]),
  burnRod: add('suffix', ['sceptre'], 'of Matches', 'burnChance', '{0}% chance to burn', CHANCE),
  burnStaff: add('suffix', ['staff'], 'of Matches', 'burnChance', '{0}% chance to burn', CHANCE_STAFF),
  chillRod: add('suffix', ['sceptre'], 'of Drafts', 'chillChance', '{0}% chance to chill', CHANCE),
  chillStaff: add('suffix', ['staff'], 'of Drafts', 'chillChance', '{0}% chance to chill', CHANCE_STAFF),
  shockRod: add('suffix', ['sceptre'], 'of Static', 'shockChance', '{0}% chance to shock', CHANCE),
  shockStaff: add('suffix', ['staff'], 'of Static', 'shockChance', '{0}% chance to shock', CHANCE_STAFF),
  armourLife: add('prefix', PIECES, 'Burly', ['flatArmour', 'life'], '+{0} armour, +{1} max life', [[30, 20, 32, 18, 23], [46, 33, 48, 24, 28], [62, 49, 96, 29, 33], [78, 97, 144, 34, 38]], 'armourLife', { defence: 'armour', stops: HAND_ARM }),
  evasionLife: add('prefix', PIECES, 'Spry', ['flatEvasion', 'life'], '+{0} evasion, +{1} max life', [[30, 14, 20, 18, 23], [46, 21, 42, 24, 28], [62, 43, 95, 29, 33], [78, 96, 120, 34, 38]], 'evasionLife', { defence: 'evasion', stops: HAND_ARM }),
  wardLife: add('prefix', PIECES, 'Thriving', ['flatWard', 'life'], '+{0} ward, +{1} max life', [[30, 8, 10, 18, 23], [46, 11, 15, 24, 28], [62, 16, 25, 29, 33], [78, 26, 30, 34, 38]], 'wardLife', { defence: 'ward', stops: HAND_ARM }),
  wardMana: add('prefix', PIECES, 'Lucid', ['flatWard', 'mana'], '+{0} ward, +{1} max mana', [[30, 8, 10, 11, 15], [46, 11, 15, 16, 19], [62, 16, 25, 20, 22], [78, 26, 30, 23, 25]], 'wardMana', { defence: 'ward', stops: HAND_ARM }),
  dotOne: add('suffix', ['one', 'amulet'], 'of Lingering', 'dotMulti', '+{0}% damage over time multiplier', [[44, 7, 11], [55, 12, 15], [68, 16, 19], [76, 20, 23], [82, 24, 26]]),
  dotTwo: add('suffix', ['two'], 'of Lingering', 'dotMulti', '+{0}% damage over time multiplier', [[44, 16, 21], [55, 24, 29], [68, 31, 35], [76, 36, 40], [82, 41, 45]]),
  burnMultiRod: add('suffix', ['sceptre'], 'of Coals', 'burnMulti', '+{0}% burn multiplier', [[4, 14, 18], [12, 19, 23], [36, 24, 28], [64, 29, 33], [78, 34, 38]]),
  burnMultiStaff: add('suffix', ['staff'], 'of Coals', 'burnMulti', '+{0}% burn multiplier', OLD_WOUNDS),
  bleedMultiStaff: add('suffix', ['staff'], 'of Old Wounds', 'bleedMulti', '+{0}% bleed multiplier', OLD_WOUNDS),
  regenInc: add('suffix', ['helmet', 'gloves', 'boots'], 'of Convalescence', 'regenInc', '{0}% increased life per turn', [[46, 9, 11], [57, 12, 14], [68, 15, 17], [76, 18, 19], [85, 20, 21]], undefined, { defence: 'armour' }),
  // New in 0.4 (AT2 b), with poedb's tiers. None can be picked at the bench.
  wUmbra1: add('prefix', ['one'], 'Starless', ['wUmbraMin', 'wUmbraMax'], 'Adds {0}–{1} Umbra damage', [[83, 56, 87, 105, 160]]),
  wUmbra2: add('prefix', ['two'], 'Starless', ['wUmbraMin', 'wUmbraMax'], 'Adds {0}–{1} Umbra damage', [[83, 98, 149, 183, 280]]),
  maxPrimal: add('suffix', ['shield'], 'of the Tide', 'maxPrimal', '+{0}% to the Primal resistance cap', MAX_RES),
  maxDevotion: add('suffix', ['shield'], 'of Heresy', 'maxDevotion', '+{0}% to the Devotion resistance cap', MAX_RES),
  maxMachina: add('suffix', ['shield'], 'of Loose Screws', 'maxMachina', '+{0}% to the Machina resistance cap', MAX_RES),
  maxUmbra: add('suffix', ['shield'], 'of Morning', 'maxUmbra', '+{0}% to the Umbra resistance cap', MAX_RES),
  maxAll: add('suffix', ['shield'], 'of Closed Doors', 'maxAll', '+{0}% to every resistance cap', [[75, 1, 1], [81, 2, 2]]),
  skillsAll: add('prefix', ['amulet'], 'Learned', 'skillsAll', '+{0} to the level of all skills', [[75, 1, 1]], 'skillLevels'),
  skillsPhysical: add('prefix', ['amulet'], 'Practised', 'skillsPhysical', '+{0} to the level of physical skills', [[75, 1, 1]], 'skillLevels'),
  skillsPrimal: add('prefix', ['amulet'], 'Untamed', 'skillsPrimal', '+{0} to the level of Primal skills', [[75, 1, 1]], 'skillLevels'),
  skillsDevotion: add('prefix', ['amulet'], 'Pious', 'skillsDevotion', '+{0} to the level of Devotion skills', [[75, 1, 1]], 'skillLevels'),
  spellsPhysical: add('prefix', ['staff'], 'Practised', 'spellsPhysical', '+{0} to the level of physical spells', [[77, 4, 4]], 'skillLevels'),
  spellsPrimal: add('prefix', ['staff'], 'Untamed', 'spellsPrimal', '+{0} to the level of Primal spells', [[77, 4, 4]], 'skillLevels'),
  lessPhysical: add('suffix', ['body', 'shield'], 'of Padding', 'lessPhysical', '{0}% less physical damage taken from hits', [[45, 4, 4], [58, 5, 5], [67, 6, 6], [77, 7, 7], [86, 8, 8]], undefined, { defence: 'armour' }),
  primalAttack: add('prefix', ['ring', 'amulet', 'belt'], 'Weathered', 'primalAttack', '{0}% increased Primal damage with attacks', [[4, 5, 10], [15, 11, 20], [30, 21, 30], [60, 31, 36], [81, 37, 42], [86, 43, 50]], undefined, { stops: { ring: 81 } }),
  primalAttack1: add('prefix', ['one'], 'Weathered', 'primalAttack', '{0}% increased Primal damage with attacks', [[4, 11, 20], [15, 21, 30], [30, 31, 36], [60, 37, 42], [81, 43, 50], [86, 51, 59]]),
  primalAttack2: add('prefix', ['two'], 'Weathered', 'primalAttack', '{0}% increased Primal damage with attacks', [[4, 19, 34], [15, 36, 51], [30, 53, 61], [60, 63, 71], [81, 73, 85], [86, 87, 100]]),
} satisfies Record<string, Affix>;
export type AffixId = keyof typeof AFFIXES;
export const affix = (id: AffixId): Affix => AFFIXES[id];

const tierCache = new Map<string, readonly Tier[]>();
/** The tiers an affix has on one base: some slots stop early, and pieces that aren't pure armour get two of them later (BA2 a). */
export function tiersOn(id: AffixId, base: Base): readonly Tier[] {
  const a = affix(id);
  const late = (id === 'defInc' || id === 'defStun') && base.defence?.line !== 'armour';
  const stop = a.stops?.[base.kind];
  if (!late && stop === undefined) return a.tiers;
  const key = `${id} ${base.id}`;
  let out = tierCache.get(key);
  if (!out) tierCache.set(key, (out = a.tiers.filter((t) => t.at <= (stop ?? Infinity)).map((t) => (late && t.at === 42 ? { ...t, at: 44 } : t))));
  return out;
}

// ---------- Bases ----------
export interface Attributes { strength: number; dexterity: number; intelligence: number }
export interface Base {
  id: string; name: string; kind: Kind; at: number; icon: string;
  weapon?: { type: WeaponType; min: number; max: number; speed: number; crit: number };
  defence?: { line: DefenceLine; armour: number; evasion: number; ward: number };
  /** A shield's block chance, in %. */
  block?: number;
  needs: Partial<Attributes>;
  innate: { stat: StatKey; range: Range; text: string };
}

/** Attributes a base asks for, by item level. Bases that lean two ways ask for 60% of each. */
const need = line([[1, 10], [10, 26], [20, 42], [30, 56], [40, 74], [50, 91], [60, 109], [70, 126]]);
const needs = (at: number, lean: string): Partial<Attributes> => {
  const n = Math.round(need(at) * (lean.length > 1 ? 0.6 : 1));
  const out: Partial<Attributes> = {};
  if (lean.includes('s')) out.strength = n;
  if (lean.includes('d')) out.dexterity = n;
  if (lean.includes('i')) out.intelligence = n;
  return out;
};
/** An innate effect's range, given at item levels 1, 30 and 70. */
const grow = (at: number, ...ranges: [Range, Range, Range]): Range => [0, 1].map((end) => Math.round(line([1, 30, 70].map((l, i) => [l, ranges[i]![end as 0 | 1]] as const))(at))) as unknown as Range;

/** Eleven bases per weapon type, one innate effect per type. */
const WEAPON_TIERS = [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70];
interface WeaponLine { lean: string; share?: number; crit?: [number, number]; names: string[]; innate: [StatKey, Range, Range, Range, string] }
const WEAPON_LINES: Record<WeaponType, WeaponLine> = {
  dao: { lean: 'sd', names: ['Rust Dao', 'Ox-Tail Dao', 'Goose-Quill Dao', 'Willow Dao', 'Nine-Ring Dao', 'Moon Dao', 'Tiger-Head Dao', 'Crane Dao', 'Thunder Dao', 'Black-Rain Dao', 'Heaven-Splitter Dao'], innate: ['wSpeed', [3, 4], [6, 8], [9, 12], '{0}% increased attack speed'] },
  sceptre: { lean: 's', share: 1.05, crit: [3, 0.08], names: ['Bent Rod', 'River Sceptre', 'Bronze Vajra', 'Antler Sceptre', 'Bell Sceptre', 'Lotus Vajra', 'Thunder Vajra', 'Jade Ruyi', 'Storm Vajra', 'Crane Sceptre', 'Mountain Vajra'], innate: ['primalDamage', [8, 12], [20, 30], [34, 44], '{0}% increased Primal damage'] },
  flail: { lean: 's', names: ['Rice Thresher', 'Chain Thresher', 'Spiked Ball', 'Meteor Flail', 'Temple Censer', 'Wolf-Tooth Flail', 'Star Flail', 'Nine-Link Flail', 'Bell-Rope Flail', 'Comet Flail', 'Eclipse Flail'], innate: ['wCritDamage', [8, 12], [20, 30], [30, 40], '+{0}% crit damage'] },
  dagger: { lean: 'di', share: 0.9, crit: [4, 0.09], names: ['Shiv', 'Tanto', 'Kris', 'Jambiya', 'Bone Kris', 'Mirror Tanto', 'Serpent Kris', 'Fang Kris', 'Widow Tanto', 'Khanjar', 'Moonless Kris'], innate: ['wCrit', [15, 20], [30, 40], [45, 55], '{0}% increased crit chance'] },
  sword: { lean: 'sd', crit: [5, 0.065], names: ['Notched Greatsword', 'Field Greatsword', 'Nodachi', 'Claymore', 'Khanda', 'Flamberge', 'River-Cutter', 'Zweihander', 'Odachi', 'Great Khanda', 'Sky-Cutter'], innate: ['wAccuracy', [15, 25], [80, 120], [300, 400], '+{0} accuracy'] },
  axe: { lean: 's', names: ['Woodcutter', 'Bearded Axe', 'Bardiche', 'Tabar', 'Headsman', 'Crescent Axe', 'Parashu', 'Moon Tabar', 'Butcher’s Bardiche', 'Elephant Axe', 'Red Parashu'], innate: ['wBleed', [5, 8], [12, 18], [20, 25], '{0}% chance to cause bleeding'] },
  hammer: { lean: 's', names: ['Mallet', 'Post Driver', 'Kanabo', 'Stone Maul', 'Bell Hammer', 'Iron Kanabo', 'Mountain Maul', 'Temple Maul', 'Ox-Skull Hammer', 'Thunder Kanabo', 'Avalanche Maul'], innate: ['wStun', [4, 6], [8, 12], [12, 16], '{0}% chance to stun'] },
  spear: { lean: 'sd', names: ['Sharp Stick', 'Boar Spear', 'Yari', 'Trident', 'Tasselled Spear', 'Naginata', 'Dragon-Tongue Spear', 'Partisan', 'Cloud Spear', 'Moon Naginata', 'Sea-Splitter'], innate: ['wCritDamage', [10, 15], [25, 35], [35, 45], '+{0}% crit damage'] },
  staff: { lean: 'si', names: ['Walking Stick', 'Quarterstaff', 'Ring Staff', 'Monk Staff', 'Ironwood Staff', 'Pilgrim Staff', 'Tree of Bells', 'Bell Staff', 'Khakkhara', 'Storm-Struck Staff', 'Banyan Staff'], innate: ['block', [8, 10], [12, 15], [18, 22], '+{0}% block chance'] },
};
const weaponBases: Base[] = (Object.keys(WEAPON_LINES) as WeaponType[]).flatMap((type) => WEAPON_TIERS.map((at, i): Base => {
  const l = WEAPON_LINES[type];
  const w = WEAPONS[type];
  // Bases take turns being quick (5 faster, 5% less damage) and heavy (the other way round).
  const quick = i === 0 ? 0 : i % 2 ? 1 : -1;
  const share = (l.share ?? 1) * (1 - 0.05 * quick);
  return {
    id: `${type}${i}`, name: l.names[i]!, kind: 'weapon', at, icon: type, needs: needs(at, l.lean),
    weapon: { type, min: Math.round(WEAPON_DAMAGE[w.hands].min(at) * share), max: Math.round(WEAPON_DAMAGE[w.hands].max(at) * share), speed: w.speed + 5 * quick, crit: l.crit?.[0] === i ? l.crit[1] : w.crit },
    innate: { stat: l.innate[0], range: grow(at, l.innate[1], l.innate[2], l.innate[3]), text: l.innate[4] },
  };
}));

const ARMOUR_LINES: Record<DefenceLine, { lean: string; tiers: string[]; pieces: string[]; block: number }> = {
  armour: { lean: 's', tiers: ['Scrap', 'Banded', 'Lamellar', 'Colossus', 'Citadel', 'Warlord', 'Mammoth', 'Mountain'], pieces: ['Plate', 'Helm', 'Gauntlets', 'Greaves', 'Tower Shield'], block: 24 },
  evasion: { lean: 'd', tiers: ['Rag', 'Hide', 'Lacquered', 'Shadow', 'Viper', 'Panther', 'Smoke', 'Nightfall'], pieces: ['Coat', 'Hood', 'Wraps', 'Shoes', 'Buckler'], block: 26 },
  ward: { lean: 'i', tiers: ['Threadbare', 'Prayer', 'Runed', 'Astral', 'Oracle', 'Moonlit', 'Starfall', 'Void'], pieces: ['Robe', 'Circlet', 'Gloves', 'Slippers', 'Charm Shield'], block: 22 },
  'armour-evasion': { lean: 'sd', tiers: ['Studded', 'Scaled', 'Riveted', 'Drake', 'Wyvern', 'Tiger', 'Basilisk', 'Dragon'], pieces: ['Jerkin', 'Cap', 'Grips', 'Boots', 'Round Shield'], block: 26 },
  'armour-ward': { lean: 'si', tiers: ['Pilgrim', 'Bell', 'Gilded', 'Saint', 'Abbot', 'Martyr', 'Relic', 'Heavenly'], pieces: ['Mail', 'Crown', 'Mitts', 'Sabatons', 'Shrine Shield'], block: 24 },
  'evasion-ward': { lean: 'di', tiers: ['Moth', 'Reed', 'Silk', 'Mirage', 'Fog', 'Crane', 'Phantom', 'Aurora'], pieces: ['Mantle', 'Mask', 'Sleeves', 'Sandals', 'Fan Shield'], block: 24 },
};
const PIECE_INNATE: Record<(typeof PIECES)[number], [StatKey, Range, Range, Range, string]> = {
  body: ['life', [3, 5], [18, 25], [30, 42], '+{0} max life'],
  helmet: ['mana', [3, 5], [12, 18], [25, 32], '+{0} max mana'],
  gloves: ['accuracy', [8, 12], [40, 60], [120, 170], '+{0} accuracy'],
  boots: ['regen', [1, 1], [5, 8], [18, 26], '{0} life per turn'],
  shield: ['stunRecovery', [5, 8], [12, 16], [18, 24], '{0}% stun recovery'],
};
const armourBases: Base[] = (Object.keys(ARMOUR_LINES) as DefenceLine[]).flatMap((l) => DEFENCE_ITEM_LEVELS.flatMap((at, t) => PIECES.map((kind, p): Base => {
  const a = ARMOUR_LINES[l];
  const inn = PIECE_INNATE[kind];
  return {
    id: `${l}-${kind}${t}`, name: `${a.tiers[t]} ${a.pieces[p]}`, kind, at, icon: kind, needs: needs(at, a.lean),
    defence: { line: l, armour: DEFENCES[l].armour?.[t]![p] ?? 0, evasion: DEFENCES[l].evasion?.[t]![p] ?? 0, ward: DEFENCES[l].ward?.[t]![p] ?? 0 },
    ...(kind === 'shield' ? { block: a.block + (t >= 3 ? 2 : 0) } : {}),
    innate: { stat: inn[0], range: grow(at, inn[1], inn[2], inn[3]), text: inn[4] },
  };
})));

/** Belts, rings and amulets ask for no attributes; their innate effect is their identity. */
const trinket = (kind: 'belt' | 'ring' | 'amulet', id: string, name: string, at: number, stat: StatKey, range: Range, text: string): Base => ({ id, name, kind, at, icon: kind, needs: {}, innate: { stat, range, text } });
const trinkets: Base[] = [
  trinket('belt', 'hideBelt', 'Hide Belt', 1, 'life', [8, 14], '+{0} max life'),
  trinket('belt', 'ropeSash', 'Rope Sash', 1, 'flaskCharges', [8, 12], '{0}% increased flask charges gained'),
  trinket('belt', 'stoneGirdle', 'Stone Girdle', 8, 'strength', [10, 15], '+{0} Strength'),
  trinket('belt', 'warBelt', 'War Belt', 16, 'life', [25, 40], '+{0} max life'),
  trinket('belt', 'chainGirdle', 'Chain Girdle', 22, 'armour', [60, 90], '+{0} armour'),
  trinket('belt', 'oxHideBelt', 'Ox-Hide Belt', 40, 'life', [45, 65], '+{0} max life'),
  trinket('belt', 'riverSash', 'River Sash', 45, 'mana', [40, 60], '+{0} max mana'),
  trinket('belt', 'ironScaleGirdle', 'Iron-Scale Girdle', 55, 'armour', [260, 320], '+{0} armour'),
  trinket('ring', 'ironBand', 'Iron Band', 1, 'accuracy', [15, 25], '+{0} accuracy'),
  trinket('ring', 'coralRing', 'Coral Ring', 1, 'life', [6, 10], '+{0} max life'),
  trinket('ring', 'pearlRing', 'Pearl Ring', 1, 'mana', [10, 15], '+{0} max mana'),
  trinket('ring', 'emberRing', 'Ember Ring', 5, 'resPrimal', [12, 18], '+{0}% Primal resistance'),
  trinket('ring', 'candleRing', 'Candle Ring', 5, 'resDevotion', [12, 18], '+{0}% Devotion resistance'),
  trinket('ring', 'cogRing', 'Cog Ring', 5, 'resMachina', [12, 18], '+{0}% Machina resistance'),
  trinket('ring', 'duskRing', 'Dusk Ring', 12, 'resUmbra', [10, 15], '+{0}% Umbra resistance'),
  trinket('ring', 'jadeRing', 'Jade Ring', 18, 'life', [20, 30], '+{0} max life'),
  trinket('ring', 'opalRing', 'Opal Ring', 25, 'resThree', [8, 10], '+{0}% Primal, Devotion and Machina resistance'),
  trinket('ring', 'moonstoneRing', 'Moonstone Ring', 35, 'ward', [15, 25], '+{0} ward'),
  trinket('ring', 'diamondRing', 'Diamond Ring', 40, 'critChance', [20, 30], '{0}% increased crit chance'),
  trinket('ring', 'blackPearlRing', 'Black Pearl Ring', 45, 'mana', [35, 50], '+{0} max mana'),
  trinket('ring', 'oldJadeRing', 'Old Jade Ring', 50, 'life', [40, 55], '+{0} max life'),
  trinket('amulet', 'bearTooth', 'Bear Tooth', 1, 'strength', [8, 12], '+{0} Strength'),
  trinket('amulet', 'heronFeather', 'Heron Feather', 1, 'dexterity', [8, 12], '+{0} Dexterity'),
  trinket('amulet', 'owlStone', 'Owl Stone', 1, 'intelligence', [8, 12], '+{0} Intelligence'),
  trinket('amulet', 'riverBi', 'River Bi', 10, 'regen', [3, 6], '{0} life per turn'),
  trinket('amulet', 'tigerClaw', 'Tiger Claw', 18, 'critDamage', [12, 18], '+{0}% crit damage'),
  trinket('amulet', 'knotCharm', 'Knot Charm', 25, 'allAttributes', [8, 12], '+{0} to all attributes'),
  trinket('amulet', 'tideStone', 'Tide Stone', 35, 'manaRegen', [20, 30], '{0}% increased mana regeneration'),
  trinket('amulet', 'sunDisc', 'Sun Disc', 40, 'spellDamage', [15, 20], '{0}% increased spell damage'),
  trinket('amulet', 'dragonBi', 'Dragon Bi', 50, 'regen', [15, 24], '{0} life per turn'),
];
export const BASES: Record<string, Base> = Object.fromEntries([...weaponBases, ...armourBases, ...trinkets].map((b) => [b.id, b]));

// ---------- Drops (DR) ----------
export const DROPS = {
  /** From this item level on, the lowest tiers stop dropping (AT1 c). */
  tiersFade: 87,
  /** How often each kind of item drops. */
  kinds: { weapon: 24, body: 11, helmet: 11, gloves: 11, boots: 11, shield: 7, belt: 8, ring: 11, amulet: 6 } as Record<Kind, number>,
  normalChance: 0.6,
  /** Common, Magic, Rare, Unique (DR2, DQ1 a). While your item level has no Unique yet, a Rare drops instead. */
  rarity: { normal: [0.69, 0.25, 0.05, 0.01], elite: [0.38, 0.5, 0.1, 0.02], boss: [0, 0.76, 0.2, 0.04] } as Record<'normal' | 'elite' | 'boss', [number, number, number, number]>,
  /** Affixes on a Rare item: 3 to 6. */
  rareAffixes: [3, 3, 4, 4, 4, 5, 5, 6],
  flaskPerPack: 0.04,
};
/** 60 words each, so 3,600 names. */
export const RARE_NAMES = {
  first: [
    'Ash', 'Monsoon', 'Bone', 'Crane', 'Hollow', 'Iron', 'Jackal', 'Kiln', 'Lotus', 'Marrow', 'Night', 'Ox', 'Pine', 'Quarry', 'Raven', 'Salt', 'Thorn', 'Tiger', 'Vulture', 'Wolf',
    'Amber', 'Bamboo', 'Barrow', 'Bitter', 'Brine', 'Cinder', 'Clay', 'Copper', 'Crow', 'Dusk', 'Dust', 'Eel', 'Famine', 'Fever', 'Flint', 'Frost', 'Gallows', 'Ginger', 'Grave', 'Heron',
    'Hornet', 'Indigo', 'Ivory', 'Jade', 'Lacquer', 'Lead', 'Locust', 'Magpie', 'Mercury', 'Mildew', 'Moth', 'Mud', 'Nettle', 'Oyster', 'Plum', 'Rust', 'Saffron', 'Smoke', 'Soot', 'Tallow',
  ],
  second: [
    'Oath', 'Tongue', 'Verdict', 'Lament', 'Bargain', 'Debt', 'Knuckle', 'Lantern', 'Mercy', 'Omen', 'Promise', 'Rest', 'Sorrow', 'Toll', 'Vow', 'Whisper', 'Heirloom', 'Regret', 'Excuse', 'Errand',
    'Alibi', 'Apology', 'Appetite', 'Argument', 'Audit', 'Bruise', 'Burden', 'Chorus', 'Confession', 'Consequence', 'Courtesy', 'Curfew', 'Custom', 'Dowry', 'Echo', 'Encore', 'Envy', 'Farewell', 'Favour', 'Fee',
    'Feud', 'Grudge', 'Gossip', 'Habit', 'Hunger', 'Inheritance', 'Insult', 'Invoice', 'Lesson', 'Lullaby', 'Memory', 'Nuisance', 'Pardon', 'Pledge', 'Receipt', 'Remedy', 'Reply', 'Rumour', 'Secret', 'Warning',
  ],
};
