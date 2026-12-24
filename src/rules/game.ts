/** The whole game outside a fight: your character, the maze, the entrance. Everything in GameState can be saved as text. */
import { supportSlots, type Setup, type Slot, type Tuning } from '../data/builds';
import { BAG_SIZE, DEATH_XP, FLASK_SLOTS, goldForUnits, MAP, MAX_FLOOR, PRICES, skillLevel, STARTING_GOLD, trialPrice, UNITS, xpForUnits, xpShare, xpToNext } from '../data/economy';
import { REGION_IDS, REGIONS, TRIAL, type GodId, type Region, type RegionId } from '../data/enemies';
import { LOW_LIFE } from '../data/flasks';
import { CHARACTER, ENEMY, type WeaponType } from '../data/numbers';
import { canAdd, canRemove, GOD_IDS, passive, removeProblem, TRIAL_FROM, type Allocation, type PassiveId } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, SUPPORTS, supportFits, type MainSkillId, type SecondarySkillId, type SkillId, type SupportId } from '../data/skills';
import { makeStats, ownAttributes, type Stats } from './character';
import type { FloorEvent, ShrineId } from '../data/events';
import { canGamble, eventLoot, rollEvents } from './events';
import { Fight, REPLAY_VERSION, type FightAction, type Outcome } from './fight';
import { restores } from './flasks';
import { activeGear, baseOf, chargesPerUse, flaskStat, GEAR_SLOTS, isFlask, maxCharges, newFlask, rollItem, rollLoot, slotsFor, twoHanded, type Equipment, type Flask, type GearSlot, type Item, type Loot } from './items';
import { addPurse, emptyPurse, rollPurse, type Purse } from './purse';
import { Rng } from './rng';

export type NodeType = 'fight' | 'elite' | 'boss';
export interface FloorNode { id: number; layer: number; lane: number; type: NodeType; next: number[]; seed: number; cleared: boolean;
  /** On the floor's event step. The fight itself is a rare one (LG4 a). */
  event?: FloorEvent;
}
export interface FightResult {
  outcome: Outcome; node: NodeType; xp: number; gold: number; levels: number; skillUps: { id: SkillId | SupportId; level: number }[];
  loot: Loot[]; purse: Purse; memory?: string;
  /** The gatekeeper has news: the shrines are open. */
  shrines?: boolean;
  /** The god whose trial this was. `identity`: you just won it for the first time. */
  trial?: GodId; identity?: boolean;
  turns: number; lifeLost: number;
  event?: FloorEvent;
  /** Ids of a Ritual's items while you may still take one. */
  offers?: string[];
  /** What the Gambler did with your item. */
  gamble?: { item: Item; copied: boolean };
  /** On death: what the maze kept. */
  lostItems?: number; lostGold?: number; lostXp?: number; lostPurse?: Purse;
}
export interface Delve {
  floor: number; nodes: FloorNode[];
  /** Nodes you walked through, oldest first. Empty while you stand on the stairs. */
  path: number[];
  /** Null means full. */
  life: number | null; gold: number;
  /** Found on this delve. Yours once you're back at the entrance, gone if you die. */
  purse: Purse;
  bossBeaten: boolean;
  /** The Long Grudge: rage kept from the last fight. */
  rage: number;
  /** The Shrine bonus you carry on this floor, and how many fights it still lasts. */
  shrine: { id: ShrineId; left: number } | null;
  /** `v` is the replay version it was started with; `gamble` is the worn item at stake. */
  fight: { v: number; node: number; seed: number; setup: Setup; actions: FightAction[]; gamble?: GearSlot } | null;
}
export interface TrialFight { v: number; god: GodId; seed: number; setup: Setup; actions: FightAction[] }
export interface GameState {
  v: 2; seed: number; rolls: number;
  level: number; xp: number; gold: number; deepest: number; finished: boolean;
  /** You've been told that the shrines are open. */
  shrinesOpen: boolean;
  /** Whose aspect you have now, whose trials you've won, and your points in each tree (P2 b). */
  god: GodId | null; won: GodId[]; aspects: Partial<Record<GodId, Allocation>>;
  trial: TrialFight | null;
  /** The last floor boss you beat, so the next floor brings another one (EB5 a). */
  lastBoss?: string;
  regions: RegionId[];
  /** XP of every skill and support you own. */
  owned: Partial<Record<SkillId | SupportId, number>>;
  main: Slot<MainSkillId> | null;
  secondary: [Slot<SecondarySkillId> | null, Slot<SecondarySkillId> | null];
  aurasOff: SkillId[];
  start: 0 | 2;
  /** Points in the tree every class shares; aspect points are in `aspects`. */
  passives: Allocation;
  worn: Equipment; flasks: Flask[]; bag: Loot[]; stash: Loot[];
  purse: Purse;
  /** The merchant's gear and flasks. Null means new stock is due. */
  stock: Loot[] | null;
  /** You beat a floor boss on this delve, so the merchant restocks when you're back (GL4 a). */
  restock: boolean;
  memories: string[];
  delve: Delve | null;
  /** The last fight's result, until you leave the loot screen. */
  result: FightResult | null;
  tuning: Tuning;
}
export const NO_TUNING: Tuning = { buildTest: false, life: 1, damage: 1 };

export function rngFor(g: GameState): Rng {
  return new Rng((g.seed + Math.imul(++g.rolls, 0x9e3779b1)) >>> 0);
}

export const STARTING_WEAPONS: WeaponType[] = ['axe', 'hammer', 'sceptre', 'dao'];
export function newGame(seed: number, weapon: WeaponType = 'axe'): GameState {
  const g: GameState = {
    v: 2, seed, rolls: 0, level: 1, xp: 0, gold: STARTING_GOLD, deepest: 0, finished: false, shrinesOpen: false, god: null, won: [], aspects: {}, trial: null, regions: [], owned: {}, main: null, secondary: [null, null],
    aurasOff: [], start: 0, passives: {}, worn: {}, flasks: [], bag: [], stash: [], purse: emptyPurse(), stock: null, restock: false, memories: [], delve: null, result: null, tuning: NO_TUNING,
  };
  const rng = rngFor(g);
  const left = [...REGION_IDS];
  while (left.length) g.regions.push(...left.splice(rng.int(0, left.length - 1), 1));
  g.worn.weapon = rollItem(rng, 1, 'common', `${weapon}0`);
  g.flasks = [newFlask(rng, 'life', 1), newFlask(rng, 'mana', 1)];
  return g;
}

// ---------- Your character ----------
export const regionOf = (g: GameState, floor: number) => REGIONS[g.regions[Math.min(g.regions.length - 1, Math.floor((floor - 1) / 10))]!];
export const levelOf = (g: GameState, id: SkillId | SupportId) => skillLevel(g.owned[id] ?? 0);
/** Every point that counts now: the shared tree and your current god's. */
export const allPassives = (g: GameState): Allocation => ({ ...g.passives, ...(g.god ? g.aspects[g.god] : {}) });
/** Aspect nodes only work while you have their god. */
const yours = (g: GameState, id: PassiveId) => { const n = passive(id); return n.kind !== 'aspect' || n.god === g.god; };
export const canAddPassive = (g: GameState, id: PassiveId) => yours(g, id) && canAdd(allPassives(g), id, g.level);
export const canRemovePassive = (g: GameState, id: PassiveId) => !g.delve && yours(g, id) && canRemove(allPassives(g), id, g.level);
export const passiveRemoveProblem = (g: GameState, id: PassiveId) => (g.delve ? 'Only at the entrance' : removeProblem(allPassives(g), id, g.level));
export function setPassive(g: GameState, id: PassiveId, ranks: number) {
  const n = passive(id);
  const tree = n.kind === 'aspect' ? (g.aspects[n.god!] ??= {}) : g.passives;
  if (ranks > 0) tree[id] = ranks;
  else delete tree[id];
}

/** Supports that work on this skill right now: owned, fitting, and within the open slots. The rest stay slotted, inactive. */
export function activeSupports(g: GameState, slot: Slot<SkillId>): SupportId[] {
  const open = slot.supports.slice(0, supportSlots(g.level)).filter((s) => g.owned[s] !== undefined);
  return open.filter((s) => supportFits(s, slot.skill, open));
}
const live = <T extends SkillId>(g: GameState, slot: Slot<T> | null): Slot<T> | null => (slot && g.owned[slot.skill] !== undefined ? { skill: slot.skill, supports: activeSupports(g, slot) } : null);

export function setupFor(g: GameState, over: Partial<Setup> = {}): Setup {
  const floor = g.delve?.floor ?? Math.max(1, g.deepest);
  const levels: Setup['levels'] = {};
  for (const id of Object.keys(g.owned) as (SkillId | SupportId)[]) levels[id] = levelOf(g, id);
  return {
    floor, fight: 'normal', start: g.start, level: g.level, skillLevel: 1, gear: 'normal', defence: 'armour', weapon: 'axe', offhand: 'none',
    main: live(g, g.main), secondary: g.secondary.map((s) => live(g, s)).filter((s): s is Slot<SecondarySkillId> => !!s), passives: allPassives(g), tuning: g.tuning,
    worn: g.worn, flasks: g.flasks, levels, aurasOff: g.aurasOff, region: g.regions[Math.min(g.regions.length - 1, Math.floor((floor - 1) / 10))]!,
    regionsBeaten: Math.floor(g.deepest / 10), ...over,
  };
}
export const statsFor = (g: GameState, worn: Equipment = g.worn): Stats => makeStats(setupFor(g, { worn }));
export const currentLife = (g: GameState) => { const max = statsFor(g).maxLife; return Math.min(max, g.delve?.life ?? max); };

/** Average weapon damage per 100 time of a plain attack: enough to compare weapons. */
export function attackPower(s: Stats): number {
  const dual = s.weapons.length > 1 ? 1.1 : 1;
  const flat = s.added.reduce((a, x) => a + (x.min + x.max) / 2, 0);
  const each = s.weapons.map((w) => (w.min + w.max) / 2 + flat + w.added.reduce((a, x) => a + (x.min + x.max) / 2, 0));
  const m = s.mods;
  const one = ['dao', 'sceptre', 'flail', 'dagger'].includes(s.weapons[0]!.type);
  const mean = (of: (w: Stats['weapons'][number]) => number) => s.weapons.reduce((a, w) => a + of(w), 0) / s.weapons.length;
  const paired = s.weapons.length > 1;
  const speed = (mean((w) => w.speed) / 100) * dual * (1 + s.attackSpeedInc + m.meleeSpeed + (one ? m.oneHandSpeed : m.twoHandSpeed) + mean((w) => m[`${w.type}Speed`]) + (paired ? m.dualSpeed : 0));
  const inc = 1 + s.strengthDamage + m.meleePhysical + m.physicalDamage + (one ? m.oneHandDamage : m.twoHandDamage) + mean((w) => m[`${w.type}Damage`]) + (paired ? m.dualDamage : 0);
  const noCrit = s.has('trueAim') || s.unique('nothingPersonal');
  const crit = noCrit ? 0 : mean((w) => w.crit) * (1 + s.critInc + m.critChance + m.attackCrit);
  const critDamage = 0.5 + s.critDamage + m.critDamage + m.attackCritDamage + mean((w) => w.critDamage);
  const more = (s.unique('nothingPersonal') ? 1.3 : 1) * (s.unique('twinOfNobody') && !paired && !s.hasShield ? 1.2 : 1) * (s.unique('apron') ? 0.7 : 1);
  return (each.reduce((a, b) => a + b, 0) / each.length) * speed * inc * more * (1 + Math.min(1, crit) * critDamage);
}

// ---------- Gear ----------
/** What you'd wear after equipping an item, and what comes off. */
export function withItem(worn: Equipment, item: Item, slot: GearSlot): { worn: Equipment; off: Item[] } {
  const next: Equipment = { ...worn };
  const off: Item[] = [];
  const drop = (s: GearSlot) => { if (next[s]) { off.push(next[s]); delete next[s]; } };
  drop(slot);
  if (slot === 'weapon' && twoHanded(item)) drop('offhand');
  if (slot === 'offhand' && twoHanded(next.weapon)) drop('weapon');
  next[slot] = item;
  return { worn: next, off };
}
/** Why an item can't be equipped, or null. */
export function equipProblem(g: GameState, item: Item, slot: GearSlot): string | null {
  const { worn } = withItem(g.worn, item, slot);
  const { inactive, attributes } = activeGear(worn, ownAttributes(allPassives(g)));
  if (!inactive.has(slot)) return null;
  const names = { strength: 'Strength', dexterity: 'Dexterity', intelligence: 'Intelligence' } as const;
  const missing = (Object.entries(baseOf(item).needs) as [keyof typeof names, number][]).filter(([k, v]) => attributes[k] < v).map(([k, v]) => `${v} ${names[k]}`);
  return `Needs ${missing.join(' and ') || 'more attributes'}`;
}
export type Place = 'bag' | 'stash' | 'loot';
const list = (g: GameState, place: Place): Loot[] => (place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result?.loot ?? []);
export const bagFull = (g: GameState) => g.bag.length >= BAG_SIZE;

export function equip(g: GameState, place: Place, id: string, slot: GearSlot): string | null {
  const from = list(g, place);
  const i = from.findIndex((x) => x.id === id);
  const item = from[i];
  if (!item || isFlask(item) || !slotsFor(item, g.worn).includes(slot)) return 'That doesn’t go there';
  const problem = equipProblem(g, item, slot);
  if (problem) return problem;
  const { worn, off } = withItem(g.worn, item, slot);
  const over = place === 'bag' ? Math.max(0, g.bag.length - 1 + off.length - BAG_SIZE) : 0;
  if (over && g.delve) return 'Your bag is full';
  const life = g.delve ? currentLife(g) : null;
  // At the entrance, whatever the bag can't hold goes to the stash.
  from.splice(i, 1, ...off.slice(0, off.length - over));
  g.stash.push(...off.slice(off.length - over));
  g.worn = worn;
  if (g.delve && g.delve.life !== null) g.delve.life = life;
  return null;
}
export function unequip(g: GameState, slot: GearSlot): string | null {
  const item = g.worn[slot];
  if (!item) return null;
  if (!g.delve) g.stash.push(item);
  else if (bagFull(g)) return 'Your bag is full';
  else g.bag.push(item);
  delete g.worn[slot];
  return null;
}
export function swapRings(g: GameState) {
  const { ring1, ring2, ...rest } = g.worn;
  g.worn = { ...rest, ...(ring2 ? { ring1: ring2 } : {}), ...(ring1 ? { ring2: ring1 } : {}) };
}
export function equipFlask(g: GameState, place: Place, id: string, index: number): string | null {
  const from = list(g, place);
  const i = from.findIndex((x) => x.id === id);
  const flask = from[i];
  if (!flask || !isFlask(flask)) return 'That isn’t a flask';
  const old = g.flasks[index];
  if (!old && g.flasks.length >= FLASK_SLOTS) return 'No free flask slot';
  from.splice(i, 1, ...(old ? [old] : []));
  if (old) g.flasks[index] = flask;
  else g.flasks.push(flask);
  return null;
}
export function unequipFlask(g: GameState, index: number): string | null {
  if (g.delve && bagFull(g)) return 'Your bag is full';
  const [f] = g.flasks.splice(index, 1);
  if (f) (g.delve ? g.bag : g.stash).push(f);
  return null;
}
export function move(g: GameState, from: Place, to: Place, id: string): string | null {
  const a = list(g, from);
  const i = a.findIndex((x) => x.id === id);
  if (i < 0) return 'It’s gone';
  if (to === 'bag' && bagFull(g)) return 'Your bag is full';
  if (to === 'stash' && g.delve) return 'The stash is at the entrance';
  list(g, to).push(...a.splice(i, 1));
  return null;
}
export function discard(g: GameState, place: Place, id: string) {
  const a = list(g, place);
  const i = a.findIndex((x) => x.id === id);
  if (i >= 0) a.splice(i, 1);
}

// ---------- Skills and the shop ----------
export const priceOf = (id: SkillId | SupportId) => PRICES[id in SUPPORTS ? SUPPORTS[id as SupportId].tier : skillInfo(id as SkillId).tier]!;
export const tierOf = (id: SkillId | SupportId) => (id in SUPPORTS ? SUPPORTS[id as SupportId].tier : skillInfo(id as SkillId).tier);
export const nameOf = (id: SkillId | SupportId) => (id in SUPPORTS ? `Support: ${SUPPORTS[id as SupportId].name}` : skillInfo(id as SkillId).name);
export function buyProblem(g: GameState, id: SkillId | SupportId): string | null {
  if (g.owned[id] !== undefined) return 'Owned';
  if (tierOf(id) > g.level) return `Level ${tierOf(id)}`;
  if (g.gold < priceOf(id)) return 'Not enough Gold';
  return null;
}
/** Buying a skill puts it in the first free slot, so a new character can fight right away. */
export function buy(g: GameState, id: SkillId | SupportId): boolean {
  if (g.delve || buyProblem(g, id)) return false;
  g.gold -= priceOf(id);
  g.owned[id] = 0;
  if (id in MAIN_SKILLS && !g.main) g.main = { skill: id as MainSkillId, supports: [] };
  if (id in SECONDARY_SKILLS) {
    const i = g.secondary.findIndex((s) => !s);
    if (i >= 0) g.secondary[i] = { skill: id as SecondarySkillId, supports: [] };
  }
  return true;
}
export type SkillSlot = 'main' | 0 | 1;
const slotOf = (g: GameState, at: SkillSlot): Slot<SkillId> | null => (at === 'main' ? g.main : g.secondary[at]);
/** Supports stay slotted when you change the skill (character.md). */
export function setSkill(g: GameState, at: SkillSlot, skill: SkillId | null) {
  const supports = slotOf(g, at)?.supports ?? [];
  if (at === 'main') g.main = skill ? { skill: skill as MainSkillId, supports } : null;
  else {
    const other = g.secondary[at === 0 ? 1 : 0];
    if (skill && other?.skill === skill) g.secondary[at === 0 ? 1 : 0] = g.secondary[at] ?? null;
    g.secondary[at] = skill ? { skill: skill as SecondarySkillId, supports } : null;
  }
}
/** The supports a skill would see beside a new one, so Spell Totem opens the totem supports. */
export const supportFitsSlot = (g: GameState, at: SkillSlot, id: SupportId): boolean => {
  const slot = slotOf(g, at);
  return !!slot && supportFits(id, slot.skill, slot.supports.filter((s) => s !== id));
};
/** You own one copy of each support, so it sits in one skill at a time. */
export function toggleSupport(g: GameState, at: SkillSlot, id: SupportId) {
  const slot = slotOf(g, at);
  if (!slot || g.owned[id] === undefined) return;
  if (slot.supports.includes(id)) slot.supports = slot.supports.filter((s) => s !== id);
  else {
    if (slot.supports.length >= supportSlots(g.level)) return;
    for (const s of [g.main, ...g.secondary]) if (s) s.supports = s.supports.filter((x) => x !== id);
    slot.supports = [...slot.supports, id];
  }
}

// ---------- The maze ----------
export const startingFloors = (g: GameState) => (g.deepest === 0 ? [1] : Array.from({ length: g.deepest }, (_, i) => i + 1));

export function makeFloor(rng: Rng, floor: number): FloorNode[] {
  const length = rng.int(MAP.minLength, MAP.maxLength) - 1;
  const layers: FloorNode[][] = [];
  let id = 0;
  const node = (layer: number, lane: number, type: NodeType): FloorNode => ({ id: id++, layer, lane, type, next: [], seed: Math.floor(rng.next() * 2 ** 31), cleared: false });
  const lanes = rng.int(3, MAP.lanes);
  let open = new Set<number>(Array.from({ length: lanes }, (_, i) => i).filter((l) => l < 2 || rng.chance(0.5)));
  for (let layer = 0; layer < length; layer++) {
    const row = [...open].sort().map((lane) => node(layer, lane, layer >= MAP.firstEliteLayer && rng.chance(MAP.eliteChance) ? 'elite' : 'fight'));
    layers.push(row);
    const next = new Set<number>();
    const links = new Map<FloorNode, number[]>();
    for (const n of row) {
      const options = [n.lane - 1, n.lane, n.lane + 1].filter((l) => l >= 0 && l < lanes);
      const first = options[rng.int(0, options.length - 1)]!;
      const picks = new Set([first]);
      if (rng.chance(0.55)) picks.add(options[rng.int(0, options.length - 1)]!);
      if (row.length === 1) for (const l of options) picks.add(l);
      links.set(n, [...picks].sort());
      for (const l of picks) next.add(l);
    }
    open = next;
    for (const [n, picks] of links) n.next = picks; // lanes for now, ids once the next row exists
  }
  const boss = node(length, 1, 'boss');
  layers.forEach((row, i) => {
    for (const n of row) n.next = i === length - 1 ? [boss.id] : n.next.map((lane) => layers[i + 1]!.find((m) => m.lane === lane)!.id);
  });
  // One step of every floor is all events, so each path crosses exactly one (LG2 d).
  const eventLayer = rollEvents(rng, layers, floor);
  // Every floor has at least one elite to find.
  const all = layers.flat();
  if (!all.some((n) => n.type === 'elite')) {
    const late = all.filter((n) => n.layer >= MAP.firstEliteLayer && n.layer !== eventLayer);
    late[rng.int(0, late.length - 1)]!.type = 'elite';
  }
  return [...all, boss];
}

export function enterFloor(g: GameState, floor: number) {
  const { life, gold, purse, rage } = g.delve ?? { life: null, gold: 0, purse: emptyPurse(), rage: 0 };
  g.delve = { floor, nodes: makeFloor(rngFor(g), floor), path: [], life, gold, purse, rage, bossBeaten: false, shrine: null, fight: null };
}
export const hereId = (d: Delve): number | null => d.path[d.path.length - 1] ?? null;
export function choices(d: Delve): FloorNode[] {
  const here = hereId(d);
  if (here === null) return d.nodes.filter((n) => n.layer === 0);
  return d.nodes[here]!.next.map((id) => d.nodes[id]!);
}
export function stepBack(g: GameState) {
  g.delve?.path.pop();
}
/** A rare fight is a kind of fight node, and the node shows it (MZ2 a). */
export const isRare = (n: FloorNode) => n.type === 'fight' && !n.event && new Rng(n.seed).chance(MAP.rareChance);
/** Refuses an event: you walk past it, with no fight and no reward (LG3 b). It stays there until you win one. */
export function walkPast(g: GameState, id: number): boolean {
  const node = g.delve!.nodes[id];
  if (!node?.event || !choices(g.delve!).includes(node)) return false;
  g.delve!.path.push(id);
  return true;
}
/** Walks to a node: a cleared one is free, any other starts its fight. The Gambler also needs to know which worn item is at stake. */
export function goTo(g: GameState, id: number, gamble?: GearSlot): Fight | null {
  const d = g.delve!;
  const node = d.nodes[id];
  if (!node || !choices(d).includes(node)) return null;
  if (node.cleared) {
    d.path.push(id);
    return null;
  }
  if (node.event?.kind === 'gambler' && !(gamble && canGamble(g.worn[gamble]))) return null;
  const rng = new Rng(node.seed);
  const region = regionOf(g, d.floor);
  const setup = setupFor(g, {
    fight: node.event || isRare(node) ? 'rare' : node.type === 'fight' ? 'normal' : node.type,
    foe: node.type === 'boss' ? (d.floor % 10 === 0 ? -1 : pickBoss(rng, region, g.lastBoss)) : rng.int(0, region.elites.length - 1),
    ...(d.life === null ? {} : { life: d.life }), ...(d.shrine ? { shrine: d.shrine.id } : {}),
    ...(node.event?.kind === 'invasion' ? { invader: node.event.group } : {}), ...(d.rage ? { rage: d.rage } : {}),
  });
  // A copy, so nothing you change later can alter a saved fight.
  d.fight = { v: REPLAY_VERSION, node: id, seed: node.seed, setup: JSON.parse(JSON.stringify(setup)) as Setup, actions: [], ...(node.event?.kind === 'gambler' ? { gamble } : {}) };
  return resumeFight(g);
}
/** Never the floor boss you beat last (EB5 a). */
function pickBoss(rng: Rng, region: Region, last?: string): number {
  const open = region.bosses.flatMap((b, i) => (b.name === last ? [] : [i]));
  return open[rng.int(0, open.length - 1)]!;
}
export function resumeFight(g: GameState): Fight | null {
  const f = g.delve?.fight;
  return f ? Fight.replay({ v: REPLAY_VERSION, seed: f.seed, setup: f.setup, actions: f.actions }) : null;
}

// ---------- Shrines, trials and gods ----------
/** Your first blessing is free however often you try; after that every attempt costs Gold (E10 a, CG1 a). */
export const attemptPrice = (g: GameState) => (g.won.length ? trialPrice(g.level) : 0);
export function trialProblem(g: GameState, god: GodId): string | null {
  if (g.level < TRIAL_FROM) return `Opens at level ${TRIAL_FROM}`;
  if (g.delve) return 'The shrines are at the entrance';
  if (g.god === god) return 'You already have this blessing';
  return g.gold < attemptPrice(g) ? 'Not enough Gold' : null;
}
/** Starts a god's trial. Going back to a god whose trial you've won costs the same, but skips the fight (CG2 a). */
export function startTrial(g: GameState, god: GodId): Fight | null {
  if (trialProblem(g, god)) return null;
  g.gold -= attemptPrice(g);
  if (g.won.includes(god)) {
    g.god = god;
    return null;
  }
  refill(g);
  // The boss is always the same level, however deep you've been.
  const setup = setupFor(g, { fight: 'boss', trial: god, floor: TRIAL.level - ENEMY.levelsAbove.boss });
  g.trial = { v: REPLAY_VERSION, god, seed: Math.floor(rngFor(g).next() * 2 ** 31), setup: JSON.parse(JSON.stringify(setup)) as Setup, actions: [] };
  return resumeTrial(g);
}
export function resumeTrial(g: GameState): Fight | null {
  const t = g.trial;
  return t ? Fight.replay({ v: REPLAY_VERSION, seed: t.seed, setup: t.setup, actions: t.actions }) : null;
}
/** No XP, Gold or loot; a loss costs only the attempt. A win gives the aspect at once. */
export function finishTrial(g: GameState, f: Fight): FightResult {
  const { god } = g.trial!;
  const won = f.outcome === 'won';
  g.trial = null;
  refill(g);
  if (won) {
    if (!g.won.includes(god)) g.won.push(god);
    g.god = god;
  }
  g.result = { outcome: f.outcome!, node: 'boss', xp: 0, gold: 0, levels: 0, skillUps: [], loot: [], purse: emptyPurse(), turns: f.tally.turns, lifeLost: f.tally.taken, trial: god, ...(won ? { identity: true } : {}) };
  return g.result;
}

const refill = (g: GameState) => { for (const f of g.flasks) f.charges = maxCharges(f); };
/** Back at the entrance: full life and full flasks. Returns whether the shrines just opened. */
function arrive(g: GameState): boolean {
  g.delve = null;
  refill(g);
  if (g.restock) g.stock = null;
  g.restock = false;
  if (g.shrinesOpen || g.level < TRIAL_FROM) return false;
  g.shrinesOpen = true;
  return true;
}
/** Going back is free and keeps everything (Q5). */
export function leaveMaze(g: GameState): boolean {
  if (!g.delve) return false;
  g.gold += g.delve.gold;
  addPurse(g.purse, g.delve.purse);
  return arrive(g);
}

function gainXp(g: GameState, amount: number): number {
  const before = g.level;
  if (g.level >= CHARACTER.maxLevel) return 0;
  g.xp += amount;
  while (g.level < CHARACTER.maxLevel && g.xp >= xpToNext(g.level)) g.xp -= xpToNext(g.level++);
  if (g.level >= CHARACTER.maxLevel) g.xp = 0;
  return g.level - before;
}

/** Writes a finished fight into the game and leaves its result for the loot screen. */
export function finishFight(g: GameState, f: Fight): FightResult {
  const d = g.delve!;
  const node = d.nodes[d.fight!.node]!;
  const { gamble } = d.fight!;
  const result: FightResult = { outcome: f.outcome!, node: node.type, xp: 0, gold: 0, levels: 0, skillUps: [], loot: [], purse: emptyPurse(), turns: f.tally.turns, lifeLost: f.tally.taken, ...(node.event ? { event: node.event } : {}) };
  d.fight = null;
  g.result = result;
  for (const flask of g.flasks) flask.charges = f.flasks.find((x) => x.id === flask.id)?.charges ?? flask.charges;
  g.aurasOff = f.setup.secondary.map((s) => s.skill).filter((id) => f.auras[id] === false);

  if (f.outcome === 'lost') {
    result.lostItems = g.bag.length;
    result.lostGold = Math.round(d.gold);
    result.lostPurse = d.purse;
    result.lostXp = g.level >= CHARACTER.maxLevel ? 0 : Math.round(Math.min(g.xp, xpToNext(g.level) * DEATH_XP));
    g.xp -= result.lostXp;
    g.bag = [];
    result.shrines = arrive(g);
    return result;
  }
  if (f.outcome === 'fled') {
    result.shrines = leaveMaze(g);
    return result;
  }

  for (const s of f.spoils) {
    const units = UNITS[s.rank];
    result.xp += xpForUnits(units, s.level) * xpShare(g.level, s.level);
    result.gold += goldForUnits(units, s.level);
  }
  result.xp = Math.round(result.xp);
  result.gold = Math.round(result.gold);
  for (const id of Object.keys(g.owned) as (SkillId | SupportId)[]) {
    const before = levelOf(g, id);
    g.owned[id]! += result.xp;
    if (levelOf(g, id) > before) result.skillUps.push({ id, level: levelOf(g, id) });
  }
  result.levels = gainXp(g, result.xp);
  d.gold += result.gold;
  d.life = f.life;
  d.rage = f.stats.unique('longGrudge') ? f.rage : 0;
  node.cleared = true;
  d.path.push(node.id);
  const kind = node.type === 'fight' ? 'normal' : node.type;
  const loot = () => rollLoot(rngFor(g), kind, d.floor, f.spoils.length);
  if (node.event?.kind !== 'lockbox' && node.event?.kind !== 'ritual') result.loot = loot();
  if (f.setup.shrine === 'drops') result.loot.push(...loot());
  result.purse = rollPurse(rngFor(g), node.type === 'boss' && d.floor % 10 === 0 ? 'guardian' : kind, d.floor, g.deepest);
  if (d.shrine && --d.shrine.left <= 0) d.shrine = null;
  if (node.event) eventLoot(g, rngFor(g), node.event, result, gamble);
  addPurse(d.purse, result.purse);
  if (node.type === 'boss') {
    d.bossBeaten = true;
    g.restock = true;
    if (f.setup.foe !== undefined && f.setup.foe >= 0) g.lastBoss = regionOf(g, d.floor).bosses[f.setup.foe]!.name;
    d.life = null; // beating a boss heals you fully (M12 a)
    refill(g);
    if (d.floor > g.deepest) {
      g.deepest = d.floor;
      result.memory = regionOf(g, d.floor).memories[(d.floor - 1) % 10]!;
      g.memories.push(result.memory);
      if (d.floor === MAX_FLOOR) g.finished = true;
    }
  }
  return result;
}

/** Drinking between fights. Mana is always full there, so only life flasks matter. */
export function drinkProblem(g: GameState): string | null {
  if (!g.flasks.some((f) => f.flask === 'life' && f.charges >= chargesPerUse(f))) return 'No charges';
  return currentLife(g) >= statsFor(g).maxLife ? 'Already full' : null;
}
/** Between fights there are no turns, so "of Leftovers" comes at once. */
function drinkable(g: GameState, f: Flask): number {
  const now = restores(f, currentLife(g) <= LOW_LIFE * statsFor(g).maxLife);
  return now * (1 + flaskStat(f, 'leftovers') / 100);
}
export function drinkLife(g: GameState): boolean {
  if (!g.delve || drinkProblem(g)) return false;
  const flask = g.flasks.filter((f) => f.flask === 'life' && f.charges >= chargesPerUse(f)).sort((a, b) => drinkable(g, b) - drinkable(g, a) || a.charges - b.charges)[0]!;
  const max = statsFor(g).maxLife;
  g.delve.life = Math.min(max, currentLife(g) + drinkable(g, flask));
  flask.charges -= chargesPerUse(flask);
  return true;
}

// ---------- Saving ----------
export const SAVE_KEY = 'maze-crawler-0.3-save';
/** Where games from before 0.3 are. They stay there, but nothing uses them any more (UC5 d). */
export const OLD_SAVE_KEY = 'maze-crawler-mvp-save';
export function parseSave(text: string): GameState | null {
  try {
    const g = JSON.parse(text) as GameState;
    if (g.v !== 2 || !Array.isArray(g.bag) || !Array.isArray(g.flasks) || typeof g.level !== 'number') return null;
    // Anything from an older build that no longer exists would break the screens.
    const known = (x: Loot) => isFlask(x) || !!baseOf(x);
    if (![...g.bag, ...g.stash, ...GEAR_SLOTS.flatMap((s) => g.worn[s] ?? [])].every(known)) return null;
    if (g.god && !GOD_IDS.includes(g.god)) return null;
    if (g.stock && !g.stock.every(known)) g.stock = null;
    // A fight saved by an older build would play out differently: you're back in front of it instead. A trial you paid for is free to start again.
    if (g.delve && g.delve.fight?.v !== REPLAY_VERSION) g.delve.fight = null;
    if (g.trial && g.trial.v !== REPLAY_VERSION) {
      if (g.won.length) g.gold += attemptPrice(g);
      g.trial = null;
    }
    return g;
  } catch {
    return null;
  }
}
