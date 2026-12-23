/** The merchant's gear and flasks, selling, salvaging, and paid passive refunds (docs/gdd/entrance.md). */
import { REFUND, STOCK } from '../data/crafting';
import { MERCHANT, priceAt, resale } from '../data/economy';
import { canRemovePassive, move, rngFor, setPassive, type GameState, type Place } from './game';
import { isFlask, newFlask, rollItem, rollUtility, type Loot } from './items';
import type { Rarity } from '../data/items';
import type { PassiveId } from '../data/passives';
import type { Rng } from './rng';

export type Way = 'sell' | 'salvage';
export const priceOfLoot = (x: Loot) => priceAt(isFlask(x) ? MERCHANT.flask : x.rarity === 'rare' ? MERCHANT.rare : MERCHANT.magic, x.level);
/** What an item is worth: as much Gold sold as Scraps salvaged. */
export const worthOf = (x: Loot) => resale(isFlask(x) ? 'flask' : x.rarity, x.level);

/** 10 pieces of gear, a life, a mana and a utility flask, up to your deepest beaten floor (GL3 b, UF4 a). */
export function makeStock(rng: Rng, deepest: number): Loot[] {
  const top = Math.max(1, deepest);
  const gear = Array.from({ length: STOCK.gear }, () => rollItem(rng, rng.int(Math.max(1, top - STOCK.below), top), rng.chance(STOCK.rareChance) ? 'rare' : 'magic'));
  return [...gear, ...(['life', 'mana', rollUtility(rng, top)] as const).map((kind) => newFlask(rng, kind, top))];
}
/** New stock, if it's due (GL4 a). Returns whether there is any. */
export function restock(g: GameState): boolean {
  if (g.stock || g.delve) return false;
  g.stock = makeStock(rngFor(g), g.deepest);
  return true;
}
export const buyLootProblem = (g: GameState, x: Loot) => (g.gold < priceOfLoot(x) ? 'Not enough Gold' : null);
/** What you buy goes in the bag, or in the stash when the bag is full. */
export function buyLoot(g: GameState, id: string): string | null {
  const x = g.stock?.find((i) => i.id === id);
  if (!x || g.delve) return 'It’s gone';
  const problem = buyLootProblem(g, x);
  if (problem) return problem;
  g.gold -= priceOfLoot(x);
  g.stock = g.stock!.filter((i) => i !== x);
  g.stash.push(x);
  move(g, 'stash', 'bag', id);
  return null;
}

const listAt = (g: GameState, place: Place): Loot[] => (place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result?.loot ?? []);
/** Selling happens at the entrance; salvaging anywhere, and in the maze the Scraps are only carried (E3 a). */
function part(g: GameState, place: Place, gone: readonly Loot[], way: Way): string | null {
  if (way === 'sell' && g.delve) return 'The merchant is at the entrance';
  const from = listAt(g, place);
  const total = gone.reduce((a, x) => a + worthOf(x), 0);
  for (const x of gone) from.splice(from.indexOf(x), 1);
  if (way === 'sell') g.gold += total;
  else (g.delve?.purse ?? g.purse).scraps += total;
  return null;
}
export function partWith(g: GameState, place: Place, id: string, way: Way): string | null {
  const x = listAt(g, place).find((i) => i.id === id);
  return x ? part(g, place, [x], way) : 'It’s gone';
}
/** Every Common or every Magic piece of gear in the bag or the stash. Never flasks, copies or halves. */
export const bulkOf = (g: GameState, place: Place, rarity: Rarity) => listAt(g, place).filter((x) => !isFlask(x) && !x.fixed && x.rarity === rarity);
export const partWithAll = (g: GameState, place: Place, rarity: Rarity, way: Way) => part(g, place, bulkOf(g, place, rarity), way);

// ---------- Passives ----------
/** Gold for taking back one point (GL8 a). */
export const refundPrice = (g: GameState) => priceAt(REFUND.point, g.level);
export const canRefund = (g: GameState, id: PassiveId) => canRemovePassive(g, id) && g.gold >= refundPrice(g);
export function refundPassive(g: GameState, id: PassiveId): boolean {
  if (!canRefund(g, id)) return false;
  g.gold -= refundPrice(g);
  setPassive(g, id, g.passives[id]! - 1);
  return true;
}
/** Every point back, for boss material (E5 a). */
export const canReset = (g: GameState) => !g.delve && Object.keys(g.passives).length > 0 && g.purse.material >= REFUND.reset;
export function resetPassives(g: GameState): boolean {
  if (!canReset(g)) return false;
  g.purse.material -= REFUND.reset;
  g.passives = {};
  return true;
}
