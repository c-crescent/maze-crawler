/** Events: which ones a floor has, and what winning one gives (docs/gdd/events.md). */
import { BOX_IDS, BOX_ITEMS, BOXES, EVENT_KINDS, GAMBLE_CHANCE, INVASION_FROM, RITUAL_ITEMS, SHRINE_FIGHTS, SHRINE_IDS, OVERREACH, type FloorEvent } from '../data/events';
import { CURRENCY_REACH } from '../data/currencies';
import { resale } from '../data/economy';
import { INVADER_IDS } from '../data/enemies';
import type { FightResult, FloorNode, GameState } from './game';
import { overreach, withYou } from './scrolls';
import { rollDrop, rollFlask, type GearSlot, type Item } from './items';
import type { Rng } from './rng';

const one = <T,>(rng: Rng, xs: readonly T[]): T => xs[rng.int(0, xs.length - 1)]!;
function shuffled<T>(rng: Rng, xs: readonly T[]): T[] {
  const left = [...xs];
  return xs.map(() => left.splice(rng.int(0, left.length - 1), 1)[0]!);
}

/** Turns one step of a floor into events, never the first or the last before the boss. Returns which. `reach`: you have a scroll for Overreach. */
export function rollEvents(rng: Rng, layers: FloorNode[][], floor: number, reach = false): number {
  const layer = rng.int(1, layers.length - 2);
  // At most four lanes, so the events on a step are always different.
  const kinds = shuffled(rng, EVENT_KINDS.filter((k) => (k !== 'invasion' || floor >= INVASION_FROM) && (k !== 'overreach' || (reach && floor >= OVERREACH.from))));
  layers[layer]!.forEach((n, i) => {
    const kind = kinds[i % kinds.length]!;
    n.type = 'fight';
    n.event = kind === 'lockbox' ? { kind, box: one(rng, BOX_IDS) } : kind === 'shrine' ? { kind, shrine: one(rng, SHRINE_IDS) } : kind === 'invasion' ? { kind, group: one(rng, INVADER_IDS) } : { kind };
  });
  return layer;
}

/** Easy floors can't be farmed for blueprints: like rare currencies, they only drop near your deepest one. */
export const dropsBlueprint = (floor: number, deepest: number) => floor >= deepest - CURRENCY_REACH;

/** Copies can't be gambled again. */
export const canGamble = (x: Item | undefined): x is Item => !!x && !x.fixed;

/** Adds what a won event gives, and clears the floor's other events. */
export function eventLoot(g: GameState, rng: Rng, event: FloorEvent, result: FightResult, stake?: string) {
  const d = g.delve!;
  for (const n of d.nodes) if (n.event) n.cleared = true;
  if (event.kind === 'lockbox') {
    const { kinds } = BOXES[event.box];
    if (event.box === 'scraps') result.purse.scraps += 2 * resale('rare', d.floor);
    else for (let i = 0; i < BOX_ITEMS; i++) result.loot.push(kinds ? rollDrop(rng, 'elite', d.floor, kinds) : rollFlask(rng, 'elite', d.floor));
  } else if (event.kind === 'ritual') {
    result.loot = Array.from({ length: RITUAL_ITEMS }, () => rollDrop(rng, 'boss', d.floor));
    result.offers = result.loot.map((x) => x.id);
  } else if (event.kind === 'shrine') d.shrine = { id: event.shrine, left: SHRINE_FIGHTS };
  else if (event.kind === 'invasion') {
    if (dropsBlueprint(d.floor, g.deepest)) result.purse.blueprints++;
  } else if (event.kind === 'overreach') {
    const scroll = withYou(g).find((s) => s.id === stake);
    if (scroll) result.overreach = { ...overreach(rng, scroll), scroll: { ...scroll } };
  } else {
    const gamble = stake as GearSlot;
    const item = g.worn[gamble]!;
    const copied = rng.chance(GAMBLE_CHANCE);
    if (copied) {
      const copy = structuredClone(item);
      delete copy.foreseen;
      result.loot.unshift({ ...copy, id: `${item.id}-${Math.floor(rng.next() * 2 ** 30).toString(36)}`, fixed: true });
    } else delete g.worn[gamble];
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
