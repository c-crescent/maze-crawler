/**
 * Item bases, innate effects and affixes (gear.md). Affix values and item levels are the docs' AF list.
 * Bases, innate effects and drop weights: docs/gdd/items.md.
 */
import { DEFENCES, DEFENCE_ITEM_LEVELS, WEAPONS, WEAPON_DAMAGE, type DefenceLine, type WeaponType } from './numbers';
import { line } from './curves';

export type Rarity = 'common' | 'magic' | 'rare';
export type Kind = 'weapon' | 'body' | 'helmet' | 'gloves' | 'boots' | 'shield' | 'belt' | 'ring' | 'amulet';
/** Every number an item can carry. Percentages are stored as whole numbers (15 = 15%). */
export type StatKey =
  | 'wPhysInc' | 'wPhysMin' | 'wPhysMax' | 'wFireMin' | 'wFireMax' | 'wColdMin' | 'wColdMax' | 'wLightMin' | 'wLightMax' | 'wAccuracy' | 'wSpeed' | 'wCrit'
  | 'wCritDamage' | 'wLifeOnHit' | 'wLeech' | 'wBleed' | 'wStun'
  | 'defFlat' | 'defInc' | 'blockInc' | 'spellBlock'
  | 'life' | 'mana' | 'strength' | 'dexterity' | 'intelligence' | 'allAttributes' | 'resPrimal' | 'resUmbra' | 'resDevotion' | 'resMachina' | 'resThree'
  | 'regen' | 'stunRecovery' | 'accuracy' | 'attackSpeed' | 'flaskCharges' | 'lifeOnKill' | 'manaOnKill' | 'manaRegen' | 'critChance' | 'critDamage'
  | 'physMin' | 'physMax' | 'fireMin' | 'fireMax' | 'coldMin' | 'coldMax' | 'lightMin' | 'lightMax'
  | 'armour' | 'evasion' | 'ward' | 'armourInc' | 'evasionInc' | 'wardInc' | 'block'
  | 'spellDamage' | 'castSpeed' | 'primalDamage' | 'devotionDamage' | 'machinaDamage' | 'umbraDamage';
export type StatRoll = Partial<Record<StatKey, number>>;
type Range = readonly [number, number];

export interface Affix {
  name: string; kind: 'prefix' | 'suffix'; on: readonly (Kind | 'one' | 'two' | WeaponType)[];
  /** Two affixes of the same family can't be on one item. */
  family: string;
  stats: readonly StatKey[];
  /** Item level, then one range per stat, worst tier first. */
  tiers: readonly { at: number; ranges: readonly Range[] }[];
  /** Only on pieces with this defence. */
  text: string;
}

const tiers = (stats: number, rows: readonly (readonly number[])[]) =>
  rows.map((r) => ({ at: r[0]!, ranges: Array.from({ length: stats }, (_, i): Range => [r[1 + i * 2]!, r[2 + i * 2]!]) }));
const add = (kind: Affix['kind'], on: Affix['on'], name: string, stats: StatKey | StatKey[], text: string, rows: number[][], family?: string): Affix => {
  const list = Array.isArray(stats) ? stats : [stats];
  return { name, kind, on, stats: list, text, family: family ?? list[0]!, tiers: tiers(list.length, rows) };
};
const PIECES = ['body', 'helmet', 'gloves', 'boots', 'shield'] as const;
const EVERY = [...PIECES, 'belt', 'ring', 'amulet'] as const;
const JEWELLERY = ['ring', 'amulet'] as const;
const ATTACKERS = ['gloves', 'ring', 'amulet'] as const;
const RES = [[1, 6, 11], [12, 12, 17], [24, 18, 23]];
const ATTRIBUTE = [[1, 8, 12], [11, 13, 17], [22, 18, 22]];

export const AFFIXES = {
  // Weapon prefixes
  wPhys: add('prefix', ['weapon'], 'Brutal', 'wPhysInc', '{0}% increased physical damage', [[1, 40, 49], [11, 50, 64], [23, 65, 84]]),
  wPhysAcc: add('prefix', ['weapon'], 'Sworn', ['wPhysInc', 'wAccuracy'], '{0}% increased physical damage, +{1} accuracy', [[1, 15, 19, 16, 20], [11, 20, 24, 21, 46], [23, 25, 34, 47, 72]], 'wPhysAcc'),
  wFlat2: add('prefix', ['two'], 'Jagged', ['wPhysMin', 'wPhysMax'], 'Adds {0}–{1} physical damage', [[2, 2, 2, 4, 5], [13, 6, 8, 12, 15], [21, 10, 13, 21, 25], [29, 13, 17, 28, 32]]),
  wFlat1: add('prefix', ['one'], 'Jagged', ['wPhysMin', 'wPhysMax'], 'Adds {0}–{1} physical damage', [[2, 1, 1, 2, 3], [13, 4, 5, 8, 9], [21, 6, 9, 13, 15], [29, 8, 12, 17, 20]]),
  wFire2: add('prefix', ['two'], 'Smouldering', ['wFireMin', 'wFireMax'], 'Adds {0}–{1} fire damage', [[1, 3, 5, 6, 7], [11, 14, 20, 29, 33], [18, 23, 31, 47, 54], [26, 32, 44, 65, 76]]),
  wFire1: add('prefix', ['one'], 'Smouldering', ['wFireMin', 'wFireMax'], 'Adds {0}–{1} fire damage', [[1, 1, 2, 3, 4], [11, 8, 10, 15, 18], [18, 12, 17, 25, 29], [26, 17, 24, 35, 41]]),
  wCold2: add('prefix', ['two'], 'Rimed', ['wColdMin', 'wColdMax'], 'Adds {0}–{1} cold damage', [[2, 2, 3, 6, 7], [12, 12, 17, 26, 30], [19, 21, 28, 42, 48], [27, 29, 40, 58, 68]]),
  wCold1: add('prefix', ['one'], 'Rimed', ['wColdMin', 'wColdMax'], 'Adds {0}–{1} cold damage', [[2, 1, 2, 3, 4], [12, 7, 9, 14, 16], [19, 11, 15, 23, 26], [27, 16, 21, 31, 37]]),
  wLight2: add('prefix', ['two'], 'Crackling', ['wLightMin', 'wLightMax'], 'Adds {0}–{1} lightning damage', [[3, 2, 2, 10, 11], [13, 3, 3, 46, 53], [19, 4, 5, 76, 88]]),
  wLight1: add('prefix', ['one'], 'Crackling', ['wLightMin', 'wLightMax'], 'Adds {0}–{1} lightning damage', [[3, 1, 1, 5, 6], [13, 2, 2, 25, 29], [19, 2, 2, 41, 48]]),
  // Weapon suffixes
  wSpeed: add('suffix', ['weapon'], 'of Haste', 'wSpeed', '{0}% increased attack speed', [[1, 5, 7], [11, 8, 10], [22, 11, 13], [30, 14, 16]]),
  wCrit: add('suffix', ['weapon'], 'of the Needle', 'wCrit', '{0}% increased crit chance', [[1, 10, 14], [20, 15, 19], [30, 20, 24]]),
  wCritDamage: add('suffix', ['weapon'], 'of Spite', 'wCritDamage', '+{0}% crit damage', [[8, 10, 14], [21, 15, 19], [30, 20, 24]]),
  wLifeOnHit: add('suffix', ['weapon'], 'of the Tick', 'wLifeOnHit', '{0} life per enemy hit', [[8, 2, 3], [20, 4, 6], [30, 7, 10]]),
  wManaOnKill: add('suffix', ['weapon'], 'of Sips', 'manaOnKill', '{0} mana per kill', [[1, 4, 6], [24, 7, 10]]),
  wLeech: add('suffix', ['weapon'], 'of the Leech', 'wLeech', '{0}% of physical attack damage as lifesteal', [[20, 2, 2.4]]),
  // Armour and jewellery prefixes
  life: add('prefix', EVERY, 'Hale', 'life', '+{0} max life', [[1, 3, 9], [5, 10, 24], [11, 25, 39], [18, 40, 54], [24, 55, 69], [30, 70, 84]]),
  defFlat: add('prefix', PIECES, 'Stout', 'defFlat', '+{0} {defence}', [[1, 6, 12], [11, 13, 35], [17, 36, 63], [23, 64, 82], [29, 83, 101]]),
  defFlatWard: add('prefix', PIECES, 'Humming', 'defFlat', '+{0} {defence}', [[3, 3, 5], [11, 6, 11], [17, 12, 16], [23, 17, 23], [29, 24, 30]]),
  defInc: add('prefix', PIECES, 'Tempered', 'defInc', '{0}% increased {defence}', [[3, 15, 26], [17, 27, 42], [29, 43, 55]]),
  defStun: add('prefix', PIECES, 'Braced', ['defInc', 'stunRecovery'], '{0}% increased {defence}, {1}% stun recovery', [[1, 6, 13, 6, 7], [17, 14, 20, 8, 9], [29, 21, 26, 10, 11]], 'defStun'),
  addPhys: add('prefix', ATTACKERS, 'Barbed', ['physMin', 'physMax'], 'Adds {0}–{1} physical damage to attacks', [[5, 1, 1, 2, 2], [13, 2, 3, 4, 5], [19, 3, 4, 6, 7], [28, 4, 6, 9, 10]]),
  addFire: add('prefix', ATTACKERS, 'Scorching', ['fireMin', 'fireMax'], 'Adds {0}–{1} fire damage to attacks', [[1, 1, 1, 2, 2], [12, 3, 5, 7, 8], [20, 5, 7, 11, 13], [28, 7, 10, 15, 18]]),
  mana: add('prefix', ['belt', 'ring', 'amulet'], 'Deep', 'mana', '+{0} max mana', [[1, 15, 19], [11, 20, 24], [17, 25, 29], [23, 30, 34], [29, 35, 39]]),
  armourInc: add('prefix', ['amulet'], 'Granite', 'armourInc', '{0}% increased armour', [[2, 4, 8], [18, 9, 13], [30, 14, 18]]),
  evasionInc: add('prefix', ['amulet'], 'Fleet', 'evasionInc', '{0}% increased evasion', [[2, 4, 8], [19, 9, 13], [30, 14, 18]]),
  wardInc: add('prefix', ['amulet'], 'Glyphed', 'wardInc', '{0}% increased ward', [[3, 2, 4], [18, 5, 7], [30, 8, 10]]),
  ringEvasion: add('prefix', ['ring'], 'Sidelong', 'evasion', '+{0} evasion', [[1, 3, 10], [18, 11, 35], [29, 36, 60]]),
  ringWard: add('prefix', ['ring', 'belt'], 'Whispering', 'ward', '+{0} ward', [[3, 1, 3], [11, 4, 8], [17, 9, 12], [23, 13, 15], [29, 16, 19]]),
  blockInc: add('prefix', ['shield'], 'Stubborn', 'blockInc', '{0}% increased block chance', [[2, 40, 45], [15, 46, 51]]),
  spellBlock: add('prefix', ['shield'], 'Silent', 'spellBlock', '+{0}% spell block chance', [[16, 4, 5], [28, 6, 7]]),
  // Armour and jewellery suffixes
  strength: add('suffix', EVERY, 'of the Buffalo', 'strength', '+{0} Strength', ATTRIBUTE),
  dexterity: add('suffix', EVERY, 'of the Swallow', 'dexterity', '+{0} Dexterity', ATTRIBUTE),
  intelligence: add('suffix', EVERY, 'of the Tortoise', 'intelligence', '+{0} Intelligence', ATTRIBUTE),
  resPrimal: add('suffix', EVERY, 'of Rain', 'resPrimal', '+{0}% Primal resistance', RES),
  resDevotion: add('suffix', EVERY, 'of Doubt', 'resDevotion', '+{0}% Devotion resistance', RES),
  resMachina: add('suffix', EVERY, 'of Rust', 'resMachina', '+{0}% Machina resistance', RES),
  resUmbra: add('suffix', EVERY, 'of Noon', 'resUmbra', '+{0}% Umbra resistance', [[16, 5, 10], [30, 11, 15]]),
  regen: add('suffix', EVERY, 'of Mending', 'regen', '{0} life per turn', [[1, 1, 2], [7, 2, 8], [19, 8, 16]]),
  stunRecovery: add('suffix', ['body', 'shield', 'helmet', 'boots', 'belt'], 'of Balance', 'stunRecovery', '{0}% stun recovery', [[1, 11, 13], [17, 14, 16], [28, 17, 19]]),
  accuracy: add('suffix', ['gloves', 'helmet', 'ring', 'amulet'], 'of the Hawk', 'accuracy', '+{0} accuracy', [[1, 50, 100], [20, 100, 165]]),
  attackSpeed: add('suffix', ['gloves'], 'of Quick Hands', 'attackSpeed', '{0}% increased attack speed', [[1, 5, 7], [11, 8, 10], [22, 11, 13]]),
  flaskCharges: add('suffix', ['belt'], 'of Thirst', 'flaskCharges', '{0}% increased flask charges gained', [[2, 5, 10], [16, 11, 16]]),
  lifeOnKill: add('suffix', ATTACKERS, 'of the Ghoul', 'lifeOnKill', '{0} life per kill', [[1, 7, 10], [23, 12, 18]]),
  manaOnKill: add('suffix', ATTACKERS, 'of Sips', 'manaOnKill', '{0} mana per kill', [[1, 4, 6], [24, 7, 10]]),
  manaRegen: add('suffix', JEWELLERY, 'of the Tide', 'manaRegen', '{0}% increased mana regeneration', [[2, 10, 19], [18, 20, 29], [29, 30, 39]]),
  critChance: add('suffix', ['amulet'], 'of the Needle', 'critChance', '{0}% increased crit chance', [[5, 10, 14], [20, 15, 19], [30, 20, 24]]),
  critDamage: add('suffix', ['amulet'], 'of Spite', 'critDamage', '+{0}% crit damage', [[8, 8, 12], [21, 13, 19]]),
  allAttributes: add('suffix', JEWELLERY, 'of the Menagerie', 'allAttributes', '+{0} to all attributes', [[1, 1, 4], [11, 5, 8], [22, 9, 12]]),
  resThree: add('suffix', ['shield', 'ring', 'amulet'], 'of Shelter', 'resThree', '+{0}% Primal, Devotion and Machina resistance', [[12, 3, 5], [24, 6, 8]]),
  // Spell power and damage of one type (RC6 b), on sceptres, staves and jewellery. All four types use poedb's fire numbers.
  spellSceptre: add('prefix', ['sceptre'], 'Chanting', 'spellDamage', '{0}% increased spell damage', [[2, 10, 19], [11, 20, 29], [23, 30, 39]]),
  spellStaff: add('prefix', ['staff'], 'Chanting', 'spellDamage', '{0}% increased spell damage', [[2, 18, 34], [11, 35, 52], [23, 53, 69]]),
  spellAmulet: add('prefix', ['amulet'], 'Chanting', 'spellDamage', '{0}% increased spell damage', [[5, 3, 7], [20, 8, 12]]),
  castSpeed: add('suffix', ['sceptre', ...JEWELLERY], 'of Swift Tongues', 'castSpeed', '{0}% increased cast speed', [[2, 5, 8], [15, 9, 12], [30, 13, 16]]),
  castSpeedStaff: add('suffix', ['staff'], 'of Swift Tongues', 'castSpeed', '{0}% increased cast speed', [[2, 8, 13], [15, 14, 19], [30, 20, 25]]),
  primalSceptre: add('prefix', ['sceptre'], 'Feral', 'primalDamage', '{0}% increased Primal damage', [[2, 10, 19], [11, 20, 29], [23, 30, 39]]),
  primalStaff: add('prefix', ['staff'], 'Feral', 'primalDamage', '{0}% increased Primal damage', [[2, 18, 34], [11, 35, 52], [23, 53, 69]]),
  primalJewel: add('suffix', JEWELLERY, 'of the Wild', 'primalDamage', '{0}% increased Primal damage', [[8, 10, 12], [22, 13, 15]]),
  devotionSceptre: add('prefix', ['sceptre'], 'Hallowed', 'devotionDamage', '{0}% increased Devotion damage', [[2, 10, 19], [11, 20, 29], [23, 30, 39]]),
  devotionStaff: add('prefix', ['staff'], 'Hallowed', 'devotionDamage', '{0}% increased Devotion damage', [[2, 18, 34], [11, 35, 52], [23, 53, 69]]),
  devotionJewel: add('suffix', JEWELLERY, 'of Hymns', 'devotionDamage', '{0}% increased Devotion damage', [[8, 10, 12], [22, 13, 15]]),
  machinaSceptre: add('prefix', ['sceptre'], 'Geared', 'machinaDamage', '{0}% increased Machina damage', [[2, 10, 19], [11, 20, 29], [23, 30, 39]]),
  machinaStaff: add('prefix', ['staff'], 'Geared', 'machinaDamage', '{0}% increased Machina damage', [[2, 18, 34], [11, 35, 52], [23, 53, 69]]),
  machinaJewel: add('suffix', JEWELLERY, 'of Levers', 'machinaDamage', '{0}% increased Machina damage', [[8, 10, 12], [22, 13, 15]]),
  umbraSceptre: add('prefix', ['sceptre'], 'Gloaming', 'umbraDamage', '{0}% increased Umbra damage', [[2, 10, 19], [11, 20, 29], [23, 30, 39]]),
  umbraStaff: add('prefix', ['staff'], 'Gloaming', 'umbraDamage', '{0}% increased Umbra damage', [[2, 18, 34], [11, 35, 52], [23, 53, 69]]),
  umbraJewel: add('suffix', JEWELLERY, 'of Midnight', 'umbraDamage', '{0}% increased Umbra damage', [[8, 10, 12], [22, 13, 15]]),
} satisfies Record<string, Affix>;
export type AffixId = keyof typeof AFFIXES;
export const affix = (id: AffixId): Affix => AFFIXES[id];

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
const need = line([[1, 10], [10, 26], [20, 42], [30, 56]]);
const needs = (at: number, lean: string): Partial<Attributes> => {
  const n = Math.round(need(at) * (lean.length > 1 ? 0.6 : 1));
  const out: Partial<Attributes> = {};
  if (lean.includes('s')) out.strength = n;
  if (lean.includes('d')) out.dexterity = n;
  if (lean.includes('i')) out.intelligence = n;
  return out;
};
const grow = (at: number, [a, b]: Range, [c, d]: Range): Range => [Math.round(line([[1, a], [30, c]])(at)), Math.round(line([[1, b], [30, d]])(at))];

/** Seven bases per weapon type, one innate effect per type. */
const WEAPON_TIERS = [1, 5, 10, 15, 20, 25, 30];
interface WeaponLine { lean: string; share?: number; crit?: [number, number]; names: string[]; innate: [StatKey, Range, Range, string] }
const WEAPON_LINES: Record<WeaponType, WeaponLine> = {
  dao: { lean: 'sd', names: ['Rust Dao', 'Ox-Tail Dao', 'Goose-Quill Dao', 'Willow Dao', 'Nine-Ring Dao', 'Moon Dao', 'Tiger-Head Dao'], innate: ['wSpeed', [3, 4], [6, 8], '{0}% increased attack speed'] },
  sceptre: { lean: 's', share: 1.05, crit: [3, 0.08], names: ['Bent Rod', 'River Sceptre', 'Bronze Vajra', 'Antler Sceptre', 'Bell Sceptre', 'Lotus Vajra', 'Thunder Vajra'], innate: ['primalDamage', [8, 12], [20, 30], '{0}% increased Primal damage'] },
  flail: { lean: 's', names: ['Rice Thresher', 'Chain Thresher', 'Spiked Ball', 'Meteor Flail', 'Temple Censer', 'Wolf-Tooth Flail', 'Star Flail'], innate: ['wCritDamage', [8, 12], [20, 30], '+{0}% crit damage'] },
  dagger: { lean: 'di', share: 0.9, crit: [4, 0.09], names: ['Shiv', 'Tanto', 'Kris', 'Jambiya', 'Bone Kris', 'Mirror Tanto', 'Serpent Kris'], innate: ['wCrit', [15, 20], [30, 40], '{0}% increased crit chance'] },
  sword: { lean: 'sd', crit: [5, 0.065], names: ['Notched Greatsword', 'Field Greatsword', 'Nodachi', 'Claymore', 'Khanda', 'Flamberge', 'River-Cutter'], innate: ['wAccuracy', [15, 25], [80, 120], '+{0} accuracy'] },
  axe: { lean: 's', names: ['Woodcutter', 'Bearded Axe', 'Bardiche', 'Tabar', 'Headsman', 'Crescent Axe', 'Parashu'], innate: ['wBleed', [5, 8], [12, 18], '{0}% chance to cause bleeding'] },
  hammer: { lean: 's', names: ['Mallet', 'Post Driver', 'Kanabo', 'Stone Maul', 'Bell Hammer', 'Iron Kanabo', 'Mountain Maul'], innate: ['wStun', [4, 6], [8, 12], '{0}% chance to stun'] },
  spear: { lean: 'sd', names: ['Sharp Stick', 'Boar Spear', 'Yari', 'Trident', 'Tasselled Spear', 'Naginata', 'Dragon-Tongue Spear'], innate: ['wCritDamage', [10, 15], [25, 35], '+{0}% crit damage'] },
  staff: { lean: 'si', names: ['Walking Stick', 'Quarterstaff', 'Ring Staff', 'Monk Staff', 'Ironwood Staff', 'Pilgrim Staff', 'Tree of Bells'], innate: ['block', [8, 10], [12, 15], '+{0}% block chance'] },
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
    innate: { stat: l.innate[0], range: grow(at, l.innate[1], l.innate[2]), text: l.innate[3] },
  };
}));

const ARMOUR_LINES: Record<DefenceLine, { lean: string; tiers: string[]; pieces: string[]; block: number }> = {
  armour: { lean: 's', tiers: ['Scrap', 'Banded', 'Lamellar', 'Colossus'], pieces: ['Plate', 'Helm', 'Gauntlets', 'Greaves', 'Tower Shield'], block: 24 },
  evasion: { lean: 'd', tiers: ['Rag', 'Hide', 'Lacquered', 'Shadow'], pieces: ['Coat', 'Hood', 'Wraps', 'Shoes', 'Buckler'], block: 26 },
  ward: { lean: 'i', tiers: ['Threadbare', 'Prayer', 'Runed', 'Astral'], pieces: ['Robe', 'Circlet', 'Gloves', 'Slippers', 'Charm Shield'], block: 22 },
  'armour-evasion': { lean: 'sd', tiers: ['Studded', 'Scaled', 'Riveted', 'Drake'], pieces: ['Jerkin', 'Cap', 'Grips', 'Boots', 'Round Shield'], block: 26 },
  'armour-ward': { lean: 'si', tiers: ['Pilgrim', 'Bell', 'Gilded', 'Saint'], pieces: ['Mail', 'Crown', 'Mitts', 'Sabatons', 'Shrine Shield'], block: 24 },
  'evasion-ward': { lean: 'di', tiers: ['Moth', 'Reed', 'Silk', 'Mirage'], pieces: ['Mantle', 'Mask', 'Sleeves', 'Sandals', 'Fan Shield'], block: 24 },
};
const PIECE_INNATE: Record<(typeof PIECES)[number], [StatKey, Range, Range, string]> = {
  body: ['life', [3, 5], [18, 25], '+{0} max life'],
  helmet: ['mana', [3, 5], [12, 18], '+{0} max mana'],
  gloves: ['accuracy', [8, 12], [40, 60], '+{0} accuracy'],
  boots: ['regen', [1, 1], [5, 8], '{0} life per turn'],
  shield: ['stunRecovery', [5, 8], [12, 16], '{0}% stun recovery'],
};
const armourBases: Base[] = (Object.keys(ARMOUR_LINES) as DefenceLine[]).flatMap((l) => DEFENCE_ITEM_LEVELS.flatMap((at, t) => PIECES.map((kind, p): Base => {
  const a = ARMOUR_LINES[l];
  const inn = PIECE_INNATE[kind];
  return {
    id: `${l}-${kind}${t}`, name: `${a.tiers[t]} ${a.pieces[p]}`, kind, at, icon: kind, needs: needs(at, a.lean),
    defence: { line: l, armour: DEFENCES[l].armour?.[t]![p] ?? 0, evasion: DEFENCES[l].evasion?.[t]![p] ?? 0, ward: DEFENCES[l].ward?.[t]![p] ?? 0 },
    ...(kind === 'shield' ? { block: a.block + (t === 3 ? 2 : 0) } : {}),
    innate: { stat: inn[0], range: grow(at, inn[1], inn[2]), text: inn[3] },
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
  trinket('ring', 'ironBand', 'Iron Band', 1, 'accuracy', [15, 25], '+{0} accuracy'),
  trinket('ring', 'coralRing', 'Coral Ring', 1, 'life', [6, 10], '+{0} max life'),
  trinket('ring', 'pearlRing', 'Pearl Ring', 1, 'mana', [10, 15], '+{0} max mana'),
  trinket('ring', 'emberRing', 'Ember Ring', 5, 'resPrimal', [12, 18], '+{0}% Primal resistance'),
  trinket('ring', 'candleRing', 'Candle Ring', 5, 'resDevotion', [12, 18], '+{0}% Devotion resistance'),
  trinket('ring', 'cogRing', 'Cog Ring', 5, 'resMachina', [12, 18], '+{0}% Machina resistance'),
  trinket('ring', 'duskRing', 'Dusk Ring', 12, 'resUmbra', [10, 15], '+{0}% Umbra resistance'),
  trinket('ring', 'jadeRing', 'Jade Ring', 18, 'life', [20, 30], '+{0} max life'),
  trinket('ring', 'opalRing', 'Opal Ring', 25, 'resThree', [8, 10], '+{0}% Primal, Devotion and Machina resistance'),
  trinket('amulet', 'bearTooth', 'Bear Tooth', 1, 'strength', [8, 12], '+{0} Strength'),
  trinket('amulet', 'heronFeather', 'Heron Feather', 1, 'dexterity', [8, 12], '+{0} Dexterity'),
  trinket('amulet', 'owlStone', 'Owl Stone', 1, 'intelligence', [8, 12], '+{0} Intelligence'),
  trinket('amulet', 'riverBi', 'River Bi', 10, 'regen', [3, 6], '{0} life per turn'),
  trinket('amulet', 'tigerClaw', 'Tiger Claw', 18, 'critDamage', [12, 18], '+{0}% crit damage'),
  trinket('amulet', 'knotCharm', 'Knot Charm', 25, 'allAttributes', [8, 12], '+{0} to all attributes'),
];
export const BASES: Record<string, Base> = Object.fromEntries([...weaponBases, ...armourBases, ...trinkets].map((b) => [b.id, b]));

// ---------- Drops (DR) ----------
export const DROPS = {
  /** How often each kind of item drops. */
  kinds: { weapon: 24, body: 11, helmet: 11, gloves: 11, boots: 11, shield: 7, belt: 8, ring: 11, amulet: 6 } as Record<Kind, number>,
  normalChance: 0.6,
  /** Common, Magic, Rare; the Unique chance is added to Rare in MVP 0.1 (DQ2 a). */
  rarity: { normal: [0.69, 0.25, 0.06], elite: [0.38, 0.5, 0.12], boss: [0, 0.76, 0.24] } as Record<'normal' | 'elite' | 'boss', [number, number, number]>,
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
