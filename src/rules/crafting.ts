/** The crafting bench (docs/gdd/crafting.md). `change` works out a result without touching the item; `craft` pays and applies it. */
import { BELOW_DROPS, BENCH, BENCH_ONLY, CRAFTED_POOL, GAMBLE_RARE, GAMBLE_UNIQUE, REROLL_RARE, type ActionId, type BenchId, type Cost } from '../data/crafting';
import { CURRENCIES, type CurrencyId } from '../data/currencies';
import { priceAt } from '../data/economy';
import { FLASK_AFFIXES, flaskAffix, type FlaskAffixId } from '../data/flasks';
import { affix, AFFIXES, DROPS, tiersOn, type AffixId, type Rarity } from '../data/items';
import { WEAPONS } from '../data/numbers';
import { rngFor, type GameState } from './game';
import { affixText, baseOf, firstTier, fits, flaskAffixText, flaskFits, GEAR_SLOTS, isFlask, isScroll, itemName, maxCharges, newUnique, openTiers, uniquesAt, type AffixRoll, type FlaskAffixRoll, type Loot, type Thing } from './items';
import { UNIQUES } from '../data/uniques';
import { Rng } from './rng';

export type Side = 'prefix' | 'suffix';
export type AnyAffix = AffixId | FlaskAffixId;
type Range = readonly [number, number];
/** An affix on gear or on a flask: the bench treats both alike. */
export type AnyRoll = Omit<AffixRoll, 'id'> & { id: AnyAffix };
export interface AffixInfo { name: string; kind: Side; text: string; tiers: readonly { at: number; ranges: readonly Range[] }[] }

export const affixInfo = (x: Loot, id: AnyAffix): AffixInfo => (isFlask(x) ? flaskAffix(id as FlaskAffixId) : { ...affix(id as AffixId), tiers: tiersOn(id as AffixId, baseOf(x)) });
export const rollsOf = (x: Loot): readonly AnyRoll[] => x.affixes;
export const rollText = (x: Loot, a: AnyRoll) => (isFlask(x) ? flaskAffixText(a as FlaskAffixRoll) : signed(affixText(a as AffixRoll, baseOf(x))));
/** Halves carry affixes with negative numbers (RC2 a): "+-9 max life" reads as "−9 max life". */
const signed = (text: string) => text.replace(/^Adds -(\S+?)–-(\S+) /, 'Removes $1–$2 ').replace(/\+-/g, '−').replace(/-(?=\d)/g, '−').replace(/−(\S+) increased/g, '$1 reduced');

const familyOf = (x: Loot, id: AnyAffix) => (isFlask(x) ? id : affix(id as AffixId).family);
const chosenRoll = (x: Loot) => rollsOf(x).find((a) => a.crafted);
const otherSide = (s: Side): Side => (s === 'prefix' ? 'suffix' : 'prefix');
/** A hold is the item's one chosen affix: it sits on the other side and counts like any other. */
export const affixCount = (x: Loot) => x.affixes.length + (x.holds?.length ?? 0);
export const sideCount = (x: Loot, side: Side) => rollsOf(x).filter((a) => affixInfo(x, a.id).kind === side).length + (x.holds ?? []).filter((h) => otherSide(h) === side).length;
/** Places per side: 1 on Magic items and flasks, 3 on Rares (CR10). */
export const sideCap = (rarity: Rarity) => (rarity === 'rare' ? 3 : rarity === 'magic' ? 1 : 0);
const rarityFor = (count: number): Rarity => (count === 0 ? 'common' : count < 3 ? 'magic' : 'rare');
const held = (x: Loot, a: AnyRoll) => !!x.holds?.includes(affixInfo(x, a.id).kind);

// ---------- Tiers ----------
/** The numbers of a tier. One past the last grows by the same step as the last two did (RC3 a). */
export function tierRanges(x: Loot, id: AnyAffix, tier: number): readonly Range[] {
  const { tiers } = affixInfo(x, id);
  if (tier < 0) return BELOW_DROPS[id] ?? tiers[0]!.ranges;
  if (tier < tiers.length) return tiers[tier]!.ranges;
  const last = tiers[tiers.length - 1]!.ranges;
  const before = tiers[tiers.length - 2]?.ranges;
  const round = (n: number) => Math.round(n * 10) / 10;
  // With a single tier there's no step to copy, so the next one starts where it ends and is as wide.
  return last.map(([a, b], i): Range => (before ? [round(2 * a - before[i]![0]), round(2 * b - before[i]![1])] : [b, round(2 * b - a)]));
}
const bestTier = (x: Loot, id: AnyAffix) => openTiers(affixInfo(x, id).tiers, x.level).length - 1;
/** Two below the best the item level allows, or the lowest (CS4 b). */
export const chosenTier = (x: Loot, id: AnyAffix) => (BELOW_DROPS[id] ? -1 : Math.max(0, bestTier(x, id) - 2));
/** "40–54" in place of each number. */
export function rangeText(x: Loot, id: AnyAffix, tier: number): string {
  const ranges = tierRanges(x, id, tier);
  const [low, high] = [0, 1].map((end) => rollText(x, { id, tier, values: ranges.map((r) => r[end as 0 | 1]) }));
  if (low === high) return low!;
  const { text } = affixInfo(x, id);
  const numbers = (s: string) => s.match(/[\d.]+/g) ?? [];
  const [a, b] = [numbers(low!), numbers(high!)];
  let i = -1;
  const joined = low!.replace(/[\d.]+/g, (v) => { i++; return a.length === b.length && v !== b[i] ? `${v}–${b[i]}` : v; });
  return text.includes('{0}–{1}') ? joined.replace(/^(Adds \S+?–\S+?)–/, '$1 to ') : joined;
}

// ---------- What fits ----------
/** Every affix that can be on this item at its level, whatever it already has. */
export function possibleAffixes(x: Loot): AnyAffix[] {
  const all = isFlask(x) ? (Object.keys(FLASK_AFFIXES) as FlaskAffixId[]).filter((id) => flaskFits(id, x.flask)) : (Object.keys(AFFIXES) as AffixId[]).filter((id) => fits(id, baseOf(x)));
  return all.filter((id) => affixInfo(x, id).tiers[0]!.at <= x.level);
}
/** What could be added right now, if the item had this rarity afterwards. */
function openAffixes(x: Loot, rarity: Rarity): AnyAffix[] {
  const taken = new Set(rollsOf(x).map((a) => familyOf(x, a.id)));
  return possibleAffixes(x).filter((id) => !taken.has(familyOf(x, id)) && sideCount(x, affixInfo(x, id).kind) < sideCap(rarity));
}
const inPool = (x: Loot, id: AnyAffix) => (isFlask(x) ? !!flaskAffix(id as FlaskAffixId).crafted : CRAFTED_POOL.includes(id as AffixId));
/** Max mana can be chosen on every slot and weapon, even where it never drops: with a sceptre's numbers in one hand, a staff's in two. */
function benchOnly(x: Loot): AnyAffix[] {
  if (isFlask(x)) return [];
  const b = baseOf(x);
  const id: AffixId = !b.weapon ? 'manaPiece' : WEAPONS[b.weapon.type].hands === 1 ? 'manaRod' : 'manaStaff';
  return BENCH_ONLY.includes(id) && (b.weapon || b.defence) && !fits(id, b) ? [id] : [];
}
export const chosenPool = (x: Loot): AnyAffix[] => [...possibleAffixes(x).filter((id) => inPool(x, id)), ...benchOnly(x)];
/** The item without its chosen affix or hold, which a new one replaces. */
function withoutChosen<T extends Loot>(x: T): T {
  const out = { ...x, affixes: rollsOf(x).filter((a) => !a.crafted) } as unknown as T;
  delete out.holds;
  return out;
}
const rarityAfterAdding = (x: Loot): Rarity => (isFlask(x) ? 'magic' : rarityFor(affixCount(x) + 1));
/** Why this affix can't be the chosen one, or null. */
export function choiceProblem(x: Loot, id: AnyAffix): string | null {
  const bare = withoutChosen(x);
  if (rollsOf(bare).some((a) => familyOf(x, a.id) === familyOf(x, id))) return 'It has this already';
  const { kind } = affixInfo(x, id);
  return sideCount(bare, kind) < sideCap(rarityAfterAdding(bare)) ? null : `No free ${kind}`;
}

const HOLDS = { holdPrefixes: 'prefix', holdSuffixes: 'suffix' } as const;
const varies = (ranges: readonly Range[]) => ranges.some(([a, b]) => a !== b);
const strippable = (x: Loot) => rollsOf(x).filter((a) => !a.sealed && !held(x, a));
/** Ascend's possible outcomes: one affix goes, another one rises. A hold can go too. */
function ascents(x: Loot): { gone: AnyRoll | 'hold'; up: AnyRoll }[] {
  const all = rollsOf(x);
  const ups = all.filter((a) => a.tier <= bestTier(x, a.id));
  const gone: (AnyRoll | 'hold')[] = [...all.filter((a) => !a.sealed), ...(x.holds?.length ? ['hold' as const] : [])];
  return gone.flatMap((g) => ups.filter((u) => u !== g).map((up) => ({ gone: g, up })));
}

/** Why an action can't be done to this item, or null. Money is a separate question. */
export function craftProblem(x: Loot, action: ActionId): string | null {
  if (x.unique) return 'Uniques can’t be crafted';
  if (x.fixed) return 'Copies and halves can’t be crafted';
  const flask = isFlask(x);
  const count = affixCount(x);
  const common = x.rarity === 'common' ? null : 'Needs a Common item';
  const adds = (rarity: Rarity) => (openAffixes(x, rarity).length ? null : 'No affix fits it at its level');
  if (flask && ['promote', 'forge', 'extend', 'seal', 'halve', 'ascend', 'grandExtend'].includes(action)) return 'Doesn’t work on flasks';
  switch (action) {
    case 'add':
      if (chosenRoll(x)?.sealed) return 'Its chosen affix is sealed';
      return chosenPool(x).some((id) => !choiceProblem(x, id)) ? null : 'No free place for an affix you choose';
    case 'holdPrefixes': case 'holdSuffixes': {
      const side = HOLDS[action];
      if (x.holds?.includes(side)) return 'It’s held already';
      if (chosenRoll(x)?.sealed) return 'Its chosen affix is sealed';
      const bare = withoutChosen(x);
      if (!rollsOf(bare).some((a) => affixInfo(x, a.id).kind === side)) return `It has no ${side} to hold`;
      return sideCount(bare, otherSide(side)) < sideCap(rarityAfterAdding(bare)) ? null : `No free ${otherSide(side)}`;
    }
    case 'clear': return x.holds?.length ? null : !chosenRoll(x) ? 'It has no affix you chose' : chosenRoll(x)!.sealed ? 'Its chosen affix is sealed' : null;
    case 'reroll': return x.rarity === 'common' ? 'Needs a Magic or Rare item' : null;
    case 'kindle': case 'gamble': return common ?? adds('magic');
    case 'forge': return common ?? adds('rare');
    case 'fill': return x.rarity !== 'magic' || count !== 1 ? 'Needs a Magic item with 1 affix' : adds('magic');
    case 'promote': return x.rarity !== 'magic' || count !== 2 ? 'Needs a Magic item with 2 affixes' : adds('rare');
    case 'extend': case 'grandExtend': return x.rarity !== 'rare' ? 'Needs a Rare item' : count >= 6 ? 'It’s full' : adds('rare');
    case 'strip': return !count ? 'It has no affixes' : strippable(x).length || x.holds?.length ? null : 'Its affixes are sealed';
    case 'wipe': return !count ? 'It has no affixes' : strippable(x).length || x.holds?.length ? null : 'Its affixes are sealed';
    case 'tune': return rollsOf(x).some((a) => !a.sealed && varies(tierRanges(x, a.id, a.tier))) ? null : 'It has no numbers to reroll';
    case 'retouch': return flask ? 'Flasks have no innate effect' : varies([baseOf(x).innate.range]) ? null : 'Its innate effect never varies';
    case 'seal': return rollsOf(x).some((a) => a.sealed) ? 'It has a sealed affix already' : x.rarity !== 'rare' || count < 4 ? 'Needs a Rare item with 4 or more affixes' : null;
    case 'halve': return x.rarity === 'rare' && !flask && ['ring', 'amulet'].includes(baseOf(x).kind) ? null : 'Needs a Rare ring or amulet';
    case 'ascend': return count < 2 ? 'Needs 2 or more affixes' : ascents(x).length ? null : 'No affix can rise further';
    case 'foresee': return x.foreseen !== undefined ? 'Its next result is showing already' : null;
    case 'copy': return null;
    case 'soulCore': return 'Only works on skills';
  }
}

// ---------- Costs ----------
export const isCurrency = (a: ActionId): a is CurrencyId => a in CURRENCIES;
/** What a bench action costs on this item. Rare currencies cost one of themselves instead. */
export function craftCost(x: Loot, action: BenchId): Cost {
  const c = action === 'reroll' && x.rarity === 'rare' ? REROLL_RARE : BENCH[action].cost;
  return { ...(c.gold ? { gold: priceAt(c.gold, x.level) } : {}), ...(c.scraps ? { scraps: priceAt(c.scraps, x.level) } : {}), ...(c.material ? { material: c.material } : {}) };
}
/** What you're short of, or null. */
export function payProblem(g: GameState, x: Loot, action: ActionId): string | null {
  if (isCurrency(action)) return g.purse.currencies[action] ? null : `You have no ${CURRENCIES[action].name}`;
  const c = craftCost(x, action);
  return (c.gold ?? 0) > g.gold ? 'Not enough Gold' : (c.scraps ?? 0) > g.purse.scraps ? 'Not enough Scraps' : (c.material ?? 0) > g.purse.material ? 'Not enough boss material' : null;
}

// ---------- Doing it ----------
const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng.next() * xs.length)]!;
const newId = (rng: Rng) => Math.floor(rng.next() * 2 ** 40).toString(36);
const value = (rng: Rng, [min, max]: Range) => (Number.isInteger(min) && Number.isInteger(max) ? rng.int(min, max) : Math.round(rng.range(min, max) * 10) / 10);
const rollAt = (rng: Rng, x: Loot, id: AnyAffix, tier: number): AnyRoll => ({ id, tier, values: tierRanges(x, id, tier).map((r) => value(rng, r)) });
const copyOf = (x: Loot): Loot => JSON.parse(JSON.stringify(x)) as Loot;
const setRolls = (x: Loot, rolls: readonly AnyRoll[]) => { (x as { affixes: AnyRoll[] }).affixes = [...rolls]; };

/** Adds random affixes with the odds drops have, up to `count` in all. */
function addRandom(rng: Rng, x: Loot, count: number, rarity: Rarity, tiers = Infinity) {
  while (affixCount(x) < count) {
    const open = openAffixes(x, rarity);
    if (!open.length) return;
    const id = pick(rng, open);
    const best = bestTier(x, id);
    setRolls(x, [...rollsOf(x), rollAt(rng, x, id, rng.int(Math.max(firstTier(best + 1, x.level), best + 1 - tiers), best))]);
  }
}
/** Rarity follows the number of affixes. An item that becomes Rare gets a new name, one that stays Rare keeps it. */
function settle(rng: Rng, x: Loot, before: Rarity, renew = false) {
  if (isFlask(x)) {
    x.rarity = affixCount(x) ? 'magic' : 'common';
    x.charges = maxCharges(x);
    return;
  }
  x.rarity = rarityFor(affixCount(x));
  if (x.rarity !== 'rare' || before !== 'rare' || renew) x.name = itemName(rng, baseOf(x), x.rarity, x.affixes);
}

/**
 * What an action turns an item into: the item itself, and a second one for Copy and Halve.
 * Only call it when `craftProblem` is null.
 */
export function change(from: Loot, action: ActionId, rng: Rng, choice?: AnyAffix): { item: Loot; extra?: Loot } {
  let x = copyOf(from);
  if (action === 'foresee') {
    x.foreseen = Math.floor(rng.next() * 2 ** 31);
    return { item: x };
  }
  if (action === 'copy') {
    const extra: Loot = { ...copyOf(x), id: newId(rng), fixed: true };
    delete extra.foreseen;
    return { item: x, extra };
  }
  delete x.foreseen;
  const roll = (count: [number, number]) => rng.int(...count);
  /** Takes off everything a random action may touch, the chosen affix and the hold included. */
  const clean = () => { setRolls(x, rollsOf(x).filter((a) => a.sealed || held(x, a))); delete x.holds; };
  let renew = false;
  switch (action) {
    case 'add':
      x = withoutChosen(x);
      setRolls(x, [...rollsOf(x), { ...rollAt(rng, x, choice!, chosenTier(x, choice!)), crafted: true }]);
      break;
    case 'holdPrefixes': case 'holdSuffixes': x = withoutChosen(x); x.holds = [HOLDS[action]]; break;
    case 'clear': x = withoutChosen(x); break;
    case 'reroll': {
      clean();
      renew = true;
      const rare = from.rarity === 'rare';
      addRandom(rng, x, rare ? pick(rng, DROPS.rareAffixes) : roll([1, 2]), from.rarity);
      break;
    }
    case 'kindle': addRandom(rng, x, roll([1, 2]), 'magic'); break;
    case 'forge': addRandom(rng, x, pick(rng, DROPS.rareAffixes), 'rare'); break;
    case 'gamble': {
      const flask = isFlask(x) ? x.flask : undefined;
      const uniques = isFlask(x) ? uniquesAt(x.level).filter((id) => UNIQUES[id].flask === flask) : uniquesAt(x.level, baseOf(x).kind);
      if (uniques.length && rng.chance(GAMBLE_UNIQUE)) return { item: { ...newUnique(rng, pick(rng, uniques), x.level), id: x.id } };
      if (!isFlask(x) && rng.chance(GAMBLE_RARE)) addRandom(rng, x, pick(rng, DROPS.rareAffixes), 'rare');
      else addRandom(rng, x, roll([1, 2]), 'magic');
      break;
    }
    case 'fill': addRandom(rng, x, 2, 'magic'); break;
    case 'promote': addRandom(rng, x, 3, 'rare'); break;
    case 'extend': addRandom(rng, x, affixCount(x) + 1, 'rare'); break;
    case 'grandExtend': addRandom(rng, x, affixCount(x) + 1, 'rare', 2); break;
    case 'strip': {
      const gone = pick(rng, [...strippable(x), ...(x.holds?.length ? ['hold' as const] : [])]);
      if (gone === 'hold') delete x.holds;
      else setRolls(x, rollsOf(x).filter((a) => a !== gone));
      break;
    }
    case 'wipe': clean(); break;
    case 'tune': setRolls(x, rollsOf(x).map((a) => (a.sealed ? a : { ...a, values: tierRanges(x, a.id, a.tier).map((r) => value(rng, r)) }))); break;
    case 'retouch': if (!isFlask(x)) x.innate = value(rng, baseOf(x).innate.range); break;
    case 'seal': {
      const locked = pick(rng, rollsOf(x));
      setRolls(x, rollsOf(x).map((a) => (a === locked ? { ...a, sealed: true } : a)));
      break;
    }
    case 'ascend': {
      const { gone, up } = pick(rng, ascents(x));
      if (gone === 'hold') delete x.holds;
      setRolls(x, rollsOf(x).filter((a) => a !== gone).map((a) => (a === up ? { ...a, ...rollAt(rng, x, a.id, a.tier + 1) } : a)));
      break;
    }
    case 'halve': {
      delete x.holds;
      settle(rng, x, from.rarity);
      const extra: Loot = { ...copyOf(x), id: newId(rng), fixed: true };
      x.fixed = true;
      const strong = rollsOf(x).map(() => rng.chance(0.5));
      const half = (y: Loot, first: boolean) => setRolls(y, rollsOf(y).map((a, i) => ({ ...a, values: a.values.map((v) => (strong[i] === first ? 2 * v : -v)) })));
      half(x, true);
      half(extra, false);
      return { item: x, extra };
    }
  }
  settle(rng, x, from.rarity, renew);
  return { item: x };
}

/** Finds one of your items wherever it is, with a way to put another in its place. */
export function findOwned(g: GameState, id: string): { item: Loot; replace: (x: Loot) => void } | null {
  for (const slot of GEAR_SLOTS) {
    const item = g.worn[slot];
    if (item?.id === id) return { item, replace: (x) => { if (!isFlask(x)) g.worn = { ...g.worn, [slot]: x }; } };
  }
  for (const list of [g.flasks, g.bag, g.stash] as Thing[][]) {
    const i = list.findIndex((x) => x.id === id);
    const item = list[i];
    if (item && !isScroll(item)) return { item, replace: (x) => { list[i] = x; } };
  }
  return null;
}
/** A foreseen item always gives the same result to the same action, until something is done to it. */
const foreseenRng = (x: Loot, action: ActionId, choice?: AnyAffix) => new Rng([...`${action}${action === 'add' ? choice : ''}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193), x.foreseen! ^ 0x811c9dc5) >>> 0);
/** What Foresee shows for the action you're looking at. */
export function foresee(x: Loot, action: ActionId, choice?: AnyAffix): { item: Loot; extra?: Loot } | null {
  if (x.foreseen === undefined || action === 'foresee' || action === 'copy' || (action === 'add' && (!choice || choiceProblem(x, choice))) || craftProblem(x, action)) return null;
  return change(x, action, foreseenRng(x, action, choice), choice);
}

/** Does an action to one of your items, at the entrance. Returns why not, or null. */
export function craft(g: GameState, id: string, action: ActionId, choice?: AnyAffix): string | null {
  if (g.delve) return 'The bench is at the entrance';
  const found = findOwned(g, id);
  if (!found) return 'It’s gone';
  const { item, replace } = found;
  const problem = craftProblem(item, action) ?? (action !== 'add' ? null : !choice || !chosenPool(item).includes(choice) ? 'Pick an affix first' : choiceProblem(item, choice)) ?? payProblem(g, item, action);
  if (problem) return problem;
  const result = foresee(item, action, choice) ?? change(item, action, rngFor(g), choice);
  if (isCurrency(action)) g.purse.currencies[action]!--;
  else {
    const c = craftCost(item, action);
    g.gold -= c.gold ?? 0;
    g.purse.scraps -= c.scraps ?? 0;
    g.purse.material -= c.material ?? 0;
  }
  replace(result.item);
  if (result.extra) g.stash.push(result.extra);
  return null;
}
