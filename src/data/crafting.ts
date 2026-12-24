/** The crafting bench: what each action costs and says (docs/gdd/crafting.md). */
import type { CurrencyId } from './currencies';
import type { AffixId, Rarity } from './items';

export type BenchId = 'add' | 'holdPrefixes' | 'holdSuffixes' | 'clear' | 'reroll' | 'kindle' | 'fill' | 'promote' | 'forge' | 'gamble' | 'extend' | 'strip' | 'wipe' | 'tune' | 'retouch';
export type ActionId = BenchId | CurrencyId;
/** What an action costs at item level 1. Gold and Scraps rise 8% per item level, boss material doesn't. */
export interface Cost { gold?: number; scraps?: number; material?: number }
interface Action { name: string; text: string; cost: Cost }

export const BENCH: Record<BenchId, Action> = {
  add: { name: 'Add an affix you choose', text: 'Its tier is two below the best. One per item.', cost: { scraps: 8 } },
  holdPrefixes: { name: 'Hold Prefixes', text: 'Reroll, Strip and Wipe can’t touch them. Takes a suffix place.', cost: { material: 1 } },
  holdSuffixes: { name: 'Hold Suffixes', text: 'Reroll, Strip and Wipe can’t touch them. Takes a prefix place.', cost: { material: 1 } },
  clear: { name: 'Clear', text: 'Removes the affix you chose, or the hold.', cost: { scraps: 2 } },
  reroll: { name: 'Reroll', text: 'Same rarity, everything else random.', cost: { gold: 10 } },
  kindle: { name: 'Kindle', text: 'Common becomes Magic, with 1 or 2 affixes.', cost: { scraps: 4 } },
  fill: { name: 'Fill', text: 'Adds a random affix to a Magic item with 1.', cost: { scraps: 4 } },
  promote: { name: 'Promote', text: 'Adds a random affix to a Magic item with 2. It becomes Rare.', cost: { scraps: 10 } },
  forge: { name: 'Forge', text: 'Common becomes Rare, with 3 to 6 affixes.', cost: { scraps: 20 } },
  gamble: { name: 'Gamble', text: 'Common becomes Magic, Rare 1 time in 5, or Unique 1 time in 100.', cost: { gold: 10 } },
  extend: { name: 'Extend', text: 'Adds a random affix to a Rare item.', cost: { scraps: 25 } },
  strip: { name: 'Strip', text: 'Removes a random affix.', cost: { gold: 20, scraps: 10 } },
  wipe: { name: 'Wipe', text: 'Removes all affixes.', cost: { gold: 5, scraps: 5 } },
  tune: { name: 'Tune', text: 'Rerolls the affixes’ numbers within their tiers.', cost: { gold: 60 } },
  retouch: { name: 'Retouch', text: 'Rerolls the innate effect’s number.', cost: { gold: 15 } },
};
export const REROLL_RARE: Cost = { gold: 40 };
export const GAMBLE_RARE = 0.2;
/** How the bench groups them. */
export const BENCH_GROUPS: [string, BenchId[]][] = [
  ['You choose', ['add', 'holdPrefixes', 'holdSuffixes', 'clear']],
  ['Random', ['reroll', 'kindle', 'fill', 'promote', 'forge', 'gamble', 'extend', 'strip', 'wipe', 'tune', 'retouch']],
];

/** The affixes you can choose from (CS5, RC6 b). Each only goes where it can already drop. */
export const CRAFTED_POOL: readonly AffixId[] = [
  'life', 'mana', 'manaPiece', 'manaRod', 'manaStaff', 'defFlat', 'defFlatWard', 'defFlatTwo', 'defFlatTwoWard', 'defInc', 'wPhys', 'wFlat2', 'wFlat1', 'wFire2', 'wFire1', 'wCold2', 'wCold1', 'wLight2', 'wLight1', 'addPhys', 'addFire',
  'spellSceptre', 'spellStaff', 'spellAmulet', 'primalSceptre', 'primalStaff', 'devotionSceptre', 'devotionStaff', 'machinaSceptre', 'machinaStaff', 'umbraSceptre', 'umbraStaff',
  'strength', 'dexterity', 'intelligence', 'resPrimal', 'resDevotion', 'resMachina', 'resUmbra', 'resThree', 'wSpeed', 'attackSpeed', 'wCrit', 'critChance', 'wCritDamage', 'accuracy', 'manaRegen',
  'castSpeed', 'castSpeedStaff', 'primalJewel', 'devotionJewel', 'machinaJewel', 'umbraJewel', 'wLeech',
];
/** Affixes whose chosen version is weaker than anything that drops: tier −1. */
export const BELOW_DROPS: Partial<Record<string, readonly (readonly [number, number])[]>> = { wLeech: [[1, 1.5]] };

/** Taking back one passive point, at character level 1 (GL8 a). A full reset costs boss material. */
export const REFUND = { point: 5, reset: 1 };
/** The merchant's stock (GL3 b). */
export const STOCK = { gear: 10, rareChance: 0.25, below: 2 };
/** Slots that get max mana only from the bench (MM1 a): plate, leather, and weapons no caster holds. */
export const BENCH_ONLY: readonly AffixId[] = ['manaPiece', 'manaRod', 'manaStaff'];
/** How often a gamble gives a Unique for the same slot (UQ2 a). */
export const GAMBLE_UNIQUE = 0.01;
/** Boss material from salvaging a Unique (CR8 a). */
export const UNIQUE_SALVAGE = 1;
export const BULK: readonly Rarity[] = ['common', 'magic'];
