/** Events: which ones a floor has, and what winning one gives (docs/gdd/events.md). */
import { BOX_IDS, BOX_ITEMS, BOXES, EVENT_KINDS, GAMBLE_CHANCE, RITUAL_ITEMS, SHRINE_FIGHTS, SHRINE_IDS, type FloorEvent } from '../data/events';
import { resale } from '../data/economy';
import { DROPS, type Kind, type Rarity } from '../data/items';
import type { FightResult, FloorNode, GameState } from './game';
import { baseOf, rollFlask, rollItem, type GearSlot, type Item } from './items';
import type { Rng } from './rng';

const one = <T,>(rng: Rng, xs: readonly T[]): T => xs[rng.int(0, xs.length - 1)]!;
function shuffled<T>(rng: Rng, xs: readonly T[]): T[] {
  const left = [...xs];
  return xs.map(() => left.splice(rng.int(0, left.length - 1), 1)[0]!);
}

/** Turns one step of a floor into events, never the first or the last before the boss. Returns which. */
export function rollEvents(rng: Rng, layers: FloorNode[][]): number {
  const layer = rng.int(1, layers.length - 2);
  // At most four lanes, so the events on a step are always different.
  const kinds = shuffled(rng, EVENT_KINDS);
  layers[layer]!.forEach((n, i) => {
    const kind = kinds[i % kinds.length]!;
    n.type = 'fight';
    n.event = kind === 'lockbox' ? { kind, box: one(rng, BOX_IDS) } : kind === 'shrine' ? { kind, shrine: one(rng, SHRINE_IDS) } : { kind };
  });
  return layer;
}

function rarityAt(rng: Rng, odds: keyof typeof DROPS.rarity): Rarity {
  const [common, magic] = DROPS.rarity[odds];
  const r = rng.next();
  return r < common ? 'common' : r < common + magic ? 'magic' : 'rare';
}
/** An item of certain kinds, each as likely among them as in normal drops. */
function rollKind(rng: Rng, level: number, rarity: Rarity, kinds: readonly Kind[]): Item {
  for (;;) {
    const x = rollItem(rng, level, rarity);
    if (kinds.includes(baseOf(x).kind)) return x;
  }
}

/** Copies can't be gambled again. */
export const canGamble = (x: Item | undefined): x is Item => !!x && !x.fixed;

/** Adds what a won event gives, and clears the floor's other events. */
export function eventLoot(g: GameState, rng: Rng, event: FloorEvent, result: FightResult, gamble?: GearSlot) {
  const d = g.delve!;
  for (const n of d.nodes) if (n.event) n.cleared = true;
  if (event.kind === 'lockbox') {
    const { kinds } = BOXES[event.box];
    if (event.box === 'scraps') result.purse.scraps += 2 * resale('rare', d.floor);
    else for (let i = 0; i < BOX_ITEMS; i++) result.loot.push(kinds ? rollKind(rng, d.floor, rarityAt(rng, 'elite'), kinds) : rollFlask(rng, 'elite', d.floor));
  } else if (event.kind === 'ritual') {
    result.loot = Array.from({ length: RITUAL_ITEMS }, () => rollItem(rng, d.floor, rarityAt(rng, 'boss')));
    result.offers = result.loot.map((x) => x.id);
  } else if (event.kind === 'shrine') d.shrine = { id: event.shrine, left: SHRINE_FIGHTS };
  else {
    const item = g.worn[gamble!]!;
    const copied = rng.chance(GAMBLE_CHANCE);
    if (copied) {
      const copy = structuredClone(item);
      delete copy.foreseen;
      result.loot.unshift({ ...copy, id: `${item.id}-${Math.floor(rng.next() * 2 ** 30).toString(36)}`, fixed: true });
    } else delete g.worn[gamble!];
    result.gamble = { item, copied };
  }
}

/** Once you've taken one of a Ritual's items, the others are gone. */
export function settleRitual(g: GameState) {
  const r = g.result;
  if (!r?.offers || r.offers.every((id) => r.loot.some((x) => x.id === id))) return;
  r.loot = r.loot.filter((x) => !r.offers!.includes(x.id));
  delete r.offers;
}
