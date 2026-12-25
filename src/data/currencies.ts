/** Scraps, boss material and the rare currencies that drop as items (crafting.md, "Costs and drop rates"). */
export type CurrencyId = 'grandExtend' | 'seal' | 'ascend' | 'halve' | 'copy' | 'foresee' | 'soulCore';
/** `share`: how often each one is the one that drops, out of 1,000. */
export const CURRENCIES: Record<CurrencyId, { name: string; share: number; text: string }> = {
  grandExtend: { name: 'Grand Extend', share: 382, text: 'Adds an affix to a Rare item, at one of the best two tiers it allows.' },
  seal: { name: 'Seal', share: 254, text: 'Locks a random affix for good, on a Rare item with 4 or more.' },
  ascend: { name: 'Ascend', share: 191, text: 'Removes a random affix and raises another one by a tier.' },
  halve: { name: 'Halve', share: 165, text: 'Splits a Rare ring or amulet in two. Each affix is doubled on one and negative on the other.' },
  copy: { name: 'Copy', share: 4, text: 'Makes a copy of an item. The copy can’t be crafted.' },
  foresee: { name: 'Foresee', share: 4, text: 'Shows an item’s next random result before you commit.' },
  // Its share only counts on floors where it drops: see `currencyShares`.
  soulCore: { name: 'Soul Core', share: 0, text: 'Corrupts a level 20 skill, and gives it a random support that needs no slot. Used under Skills.' },
};
/** Soul Cores drop from here on, as 15% of all rare currencies. The others keep their shares of the rest (OV5 a). */
export const SOUL_CORE = { from: 71, share: 0.15, level: 10 };
export const currencyShare = (id: CurrencyId, floor: number) => (id !== 'soulCore' ? CURRENCIES[id].share : floor >= SOUL_CORE.from ? (1000 * SOUL_CORE.share) / (1 - SOUL_CORE.share) : 0);
export const CURRENCY_IDS = Object.keys(CURRENCIES) as CurrencyId[];

/** At most one rare currency per fight won (CP3 b). */
export const CURRENCY_CHANCE = { normal: 0.005, elite: 0.025, boss: 0.1, guardian: 0.25 };
/** Guardians always leave 1 boss material, other floor bosses sometimes (GL7 a). */
export const MATERIAL_CHANCE = { boss: 0.2, guardian: 1 };
/** Both only drop on floors this close to the deepest one you've beaten. */
export const CURRENCY_REACH = 10;
