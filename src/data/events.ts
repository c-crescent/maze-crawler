/** Events (docs/gdd/events.md, and docs/gdd/0.3/invasion.md): a fight with something extra. */
import type { InvaderId } from './enemies';
import type { Kind } from './items';

export type EventKind = 'lockbox' | 'ritual' | 'shrine' | 'gambler' | 'invasion' | 'overreach';
export const EVENT_KINDS: EventKind[] = ['lockbox', 'ritual', 'shrine', 'gambler', 'invasion', 'overreach'];
/** Invasions start here, where the first Uniques do. */
export const INVASION_FROM = 10;
/** From here on, and only while you carry a scroll it can be used on (OV2 a). */
export const OVERREACH = { from: 71, chance: 0.5, loses: [1, 3] } as const;
export type BoxId = 'weapon' | 'armour' | 'jewellery' | 'flask' | 'scraps';
export type ShrineId = 'damage' | 'guard' | 'speed' | 'charges' | 'life' | 'drops';
/** What waits at an event node. A Lockbox's category and a Shrine's bonus are settled before you see them. */
export type FloorEvent = { kind: 'lockbox'; box: BoxId } | { kind: 'ritual' } | { kind: 'shrine'; shrine: ShrineId } | { kind: 'gambler' } | { kind: 'invasion'; group: InvaderId } | { kind: 'overreach' };

export const EVENTS: Record<EventKind, { name: string; icon: string }> = {
  lockbox: { name: 'Lockbox', icon: 'chest' },
  ritual: { name: 'Ritual', icon: 'candles' },
  shrine: { name: 'Shrine', icon: 'shrine' },
  gambler: { name: 'Gambler', icon: 'dice' },
  invasion: { name: 'Invasion', icon: 'comet' },
  overreach: { name: 'Overreach', icon: 'reach' },
};

/** LG5 c: 2 items of one kind at elite odds, or the Scraps of 2 Rares. */
export const BOX_ITEMS = 2;
export const BOXES: Record<BoxId, { name: string; kinds?: readonly Kind[] }> = {
  weapon: { name: 'Weapons', kinds: ['weapon'] },
  armour: { name: 'Armour', kinds: ['body', 'helmet', 'gloves', 'boots', 'shield'] },
  jewellery: { name: 'Belts and jewellery', kinds: ['belt', 'ring', 'amulet'] },
  flask: { name: 'Flasks' },
  scraps: { name: 'Scraps' },
};
export const BOX_IDS = Object.keys(BOXES) as BoxId[];

/** LG6 a */
export const RITUAL_ITEMS = 5;

/** In percent. */
export interface ShrineBonus { damage?: number; lessTaken?: number; speed?: number; charges?: number; lifePerTurn?: number; drops?: number }
/** LG7 a: one at random, for your next 3 fights on the floor. */
export const SHRINE_FIGHTS = 3;
export const SHRINES: Record<ShrineId, { text: string; gives: ShrineBonus }> = {
  damage: { text: '30% increased damage', gives: { damage: 30 } },
  guard: { text: '25% less damage taken', gives: { lessTaken: 25 } },
  speed: { text: '20% increased attack and cast speed', gives: { speed: 20 } },
  charges: { text: 'Double flask charges', gives: { charges: 100 } },
  life: { text: '3% of max life restored per turn', gives: { lifePerTurn: 3 } },
  drops: { text: 'Double item drops', gives: { drops: 100 } },
};
export const SHRINE_IDS = Object.keys(SHRINES) as ShrineId[];

/** LG8 a: a copy this often, otherwise the item is destroyed. */
export const GAMBLE_CHANCE = 0.5;
