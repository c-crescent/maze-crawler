/** Everything you can own besides Gold and items: Scraps, boss material and the rare currencies that drop. */
import { CURRENCY_CHANCE, CURRENCY_IDS, CURRENCY_REACH, currencyShare, MATERIAL_CHANCE, type CurrencyId } from '../data/currencies';
import type { Rng } from './rng';

export interface Purse { scraps: number; material: number;
  /** From Invasions; the merchant turns them into Uniques. */
  blueprints: number; currencies: Partial<Record<CurrencyId, number>> }
export const emptyPurse = (): Purse => ({ scraps: 0, material: 0, blueprints: 0, currencies: {} });
export function addPurse(to: Purse, from: Purse) {
  to.scraps += from.scraps;
  to.material += from.material;
  to.blueprints += from.blueprints;
  for (const id of CURRENCY_IDS) if (from.currencies[id]) to.currencies[id] = (to.currencies[id] ?? 0) + from.currencies[id];
}
export const purseEmpty = (p: Purse) => !p.scraps && !p.material && !p.blueprints && !CURRENCY_IDS.some((id) => p.currencies[id]);

/** What a won fight leaves on top of its loot (CP3 b, GL7 a). */
export function rollPurse(rng: Rng, kind: keyof typeof CURRENCY_CHANCE, floor: number, deepest: number): Purse {
  const out = emptyPurse();
  if (floor < deepest - CURRENCY_REACH) return out;
  if ((kind === 'boss' || kind === 'guardian') && rng.chance(MATERIAL_CHANCE[kind])) out.material = 1;
  if (rng.chance(CURRENCY_CHANCE[kind])) {
    out.currencies[rollCurrency(rng, floor)] = 1;
  }
  return out;
}
/** Which rare currency it is, by their usual shares. */
export function rollCurrency(rng: Rng, floor: number): CurrencyId {
  let left = rng.next() * CURRENCY_IDS.reduce((a, id) => a + currencyShare(id, floor), 0);
  return CURRENCY_IDS.find((x) => (left -= currencyShare(x, floor)) < 0) ?? CURRENCY_IDS[0]!;
}
