/** Skills and supports as scrolls: their levels, your three places, the spare ones, Overreach and Soul Cores (docs/gdd/0.4/skill-items.md). */
import { supportSlots, type Slot, type SupportLevels } from '../data/builds';
import { SOUL_CORE } from '../data/currencies';
import { BAG_SIZE, MAX_SKILL_LEVEL, PRICES, SCROLL_DROPS, skillLevel, skillXpAt, SPARE_PLACES } from '../data/economy';
import { OVERREACH } from '../data/events';
import { expectedSkillLevel, scrollNeed } from '../data/numbers';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, SUPPORTS, supportFits, type SkillId, type SupportId } from '../data/skills';
import { rngFor, type GameState, type Place } from './game';
import { isScroll, type Scroll, type Thing } from './items';
import type { Rng } from './rng';

/** One of your three skill places. Its supports stay when the skill changes. */
export interface SkillPlace { skill: Scroll | null; supports: Scroll[] }
export const emptyPlaces = (): SkillPlace[] => [0, 1, 2].map(() => ({ skill: null, supports: [] }));

// ---------- What a scroll is ----------
export const SCROLL_IDS = [...Object.keys(MAIN_SKILLS), ...Object.keys(SECONDARY_SKILLS), ...Object.keys(SUPPORTS)] as (SkillId | SupportId)[];
export const isSupport = (id: SkillId | SupportId): id is SupportId => id in SUPPORTS;
export const tierOf = (id: SkillId | SupportId) => (isSupport(id) ? SUPPORTS[id].tier : skillInfo(id).tier);
export const nameOf = (id: SkillId | SupportId) => (isSupport(id) ? `Support: ${SUPPORTS[id].name}` : skillInfo(id).name);
export const priceOf = (id: SkillId | SupportId) => PRICES[tierOf(id)]!;
export const newScroll = (rng: Rng, id: SkillId | SupportId, level = 1): Scroll => ({ id: Math.floor(rng.next() * 2 ** 40).toString(36), scroll: id, xp: skillXpAt(level) });
/** Its own level, whoever holds it. Only Overreach gets it past 20. */
export const scrollLevel = (s: Scroll) => (s.over ? MAX_SKILL_LEVEL + 1 : skillLevel(s.xp));
/** The character level a scroll asks for at one of its levels (SB5 a). */
export const levelNeeded = (level: number) => Math.ceil(scrollNeed(level));
/** The level it works at for a character: the highest they meet. Attributes come on top, in the fight. */
export function levelFor(s: Scroll, characterLevel: number): number {
  let level = scrollLevel(s);
  while (level > 1 && levelNeeded(level) > characterLevel) level--;
  return level;
}

// ---------- Where scrolls are ----------
export type Spot = { at: 'skill'; place: number } | { at: 'support'; place: number; /** The support it replaces, by id. */ instead?: string } | { at: 'spare' } | { at: 'bag' } | { at: 'stash' } | { at: 'loot' };
export type FoundScroll = { scroll: Scroll; spot: Spot };
const things = (g: GameState, place: Place): Thing[] => (place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result?.loot ?? []);
/** Scrolls you fight with. */
export const inUse = (g: Pick<GameState, 'skills'>): Scroll[] => g.skills.flatMap((p) => [...(p.skill ? [p.skill] : []), ...p.supports]);
/** Everything that earns XP and that Overreach can take: in use, or in a spare place. */
export const withYou = (g: Pick<GameState, 'skills' | 'spare'>): Scroll[] => [...inUse(g), ...g.spare];
export function findScroll(g: GameState, id: string): FoundScroll | null {
  for (const [place, p] of g.skills.entries()) {
    if (p.skill?.id === id) return { scroll: p.skill, spot: { at: 'skill', place } };
    const scroll = p.supports.find((s) => s.id === id);
    if (scroll) return { scroll, spot: { at: 'support', place } };
  }
  const spare = g.spare.find((s) => s.id === id);
  if (spare) return { scroll: spare, spot: { at: 'spare' } };
  for (const at of ['bag', 'stash', 'loot'] as const) {
    const scroll = things(g, at).find((x) => x.id === id);
    if (scroll && isScroll(scroll)) return { scroll, spot: { at } };
  }
  return null;
}
/** Where a scroll goes when you put it away: the stash at the entrance, the bag in the maze. */
export const homeOf = (g: GameState): 'bag' | 'stash' => (g.delve ? 'bag' : 'stash');

/** The supports a skill would see beside a new one, so Spell Totem opens the totem supports. */
const beside = (p: SkillPlace, without?: SupportId): SupportId[] => [...(p.skill?.core ? [p.skill.core] : []), ...p.supports.map((s) => s.scroll as SupportId)].filter((s) => s !== without);
export const supportFitsPlace = (g: GameState, place: number, id: SupportId): boolean => {
  const p = g.skills[place]!;
  return !!p.skill && supportFits(id, p.skill.scroll as SkillId, beside(p, id));
};
/** The same skill can't be in two places at once. */
const skillElsewhere = (g: GameState, id: SkillId, place: number) => g.skills.some((p, i) => i !== place && p.skill?.scroll === id);
const placeOf = (s: Spot) => ('place' in s ? s.place : -1);
const same = (a: Spot, b: Spot) => a.at === b.at && placeOf(a) === placeOf(b);

/** Why a scroll can't go somewhere, or null. */
export function moveProblem(g: GameState, id: string, to: Spot): string | null {
  const found = findScroll(g, id);
  if (!found) return 'It’s gone';
  const { scroll, spot } = found;
  if (same(spot, to)) return 'It’s there already';
  if (to.at === 'stash' && g.delve) return 'The stash is at the entrance';
  if (to.at === 'loot') return 'That doesn’t go there';
  if (to.at === 'bag') return g.bag.length >= BAG_SIZE ? 'Your bag is full' : null;
  if (to.at === 'stash') return null;
  if (tierOf(scroll.scroll) > g.level) return `Needs level ${tierOf(scroll.scroll)}`;
  if (to.at === 'spare') return g.spare.length >= SPARE_PLACES ? 'Your spare places are full' : null;
  const target = g.skills[to.place];
  if (!target) return 'That doesn’t go there';
  const support = isSupport(scroll.scroll);
  if ((to.at === 'support') !== support) return 'That doesn’t go there';
  if (to.at === 'skill') {
    if (spot.at === 'skill') return overflow(g, spot.place, to.place).length > room(g) ? 'Your bag is full' : null;
    return skillElsewhere(g, scroll.scroll as SkillId, to.place) ? 'Another place has this skill' : null;
  }
  if (!target.skill) return 'It needs a skill first';
  const old = 'instead' in to ? target.supports.find((s) => s.id === to.instead) : undefined;
  const others = beside(target, scroll.scroll as SupportId).filter((s) => s !== old?.scroll);
  if (!supportFits(scroll.scroll as SupportId, target.skill.scroll as SkillId, others)) return 'It doesn’t fit this skill';
  if (target.supports.some((s) => s.scroll === scroll.scroll)) return null; // the two copies change places
  if (old) return spot.at === 'support' && g.spare.length >= SPARE_PLACES && !room(g) ? 'Your bag is full' : null;
  return target.supports.length >= supportSlots(g.level, to.place) ? 'No free support slot' : null;
}
const room = (g: GameState) => (g.delve ? BAG_SIZE - g.bag.length : Infinity);
/** Supports that no longer have a slot when two places change over. */
const overflow = (g: GameState, a: number, b: number): Scroll[] => [...g.skills[a]!.supports.slice(supportSlots(g.level, b)), ...g.skills[b]!.supports.slice(supportSlots(g.level, a))];

/**
 * Moves a scroll. One it replaces goes where the new one came from.
 * Moving a skill to another place takes its supports along. Returns why not, or null.
 */
export function moveScroll(g: GameState, id: string, to: Spot): string | null {
  const problem = moveProblem(g, id, to);
  if (problem) return problem;
  const { scroll, spot } = findScroll(g, id)!;
  if (to.at === 'skill' && spot.at === 'skill') {
    const extra = overflow(g, spot.place, to.place);
    [g.skills[spot.place], g.skills[to.place]] = [g.skills[to.place]!, g.skills[spot.place]!];
    for (const p of g.skills) p.supports = p.supports.filter((s) => !extra.includes(s));
    (g.delve ? g.bag : g.stash).push(...extra);
    return null;
  }
  let old: Scroll | null = null;
  if (to.at === 'skill') old = g.skills[to.place]!.skill;
  else if (to.at === 'support') old = g.skills[to.place]!.supports.find((s) => s.scroll === scroll.scroll) ?? (to.instead ? g.skills[to.place]!.supports.find((s) => s.id === to.instead) : null) ?? null;
  // From one skill to another, a different support it replaces is put away, as it may not fit there.
  const away = old && spot.at === 'support' && old.scroll !== scroll.scroll ? old : null;
  // Out of its old place, which the replaced one takes.
  const swap = <T extends Thing>(list: T[]) => { list.splice(list.findIndex((x) => x.id === id), 1, ...(old && !away ? [old as unknown as T] : [])); };
  if (spot.at === 'skill') g.skills[spot.place]!.skill = null;
  else if (spot.at === 'support') swap(g.skills[spot.place]!.supports);
  else if (spot.at === 'spare') swap(g.spare);
  else swap(things(g, spot.at));
  if (to.at === 'skill') g.skills[to.place]!.skill = scroll;
  else if (to.at === 'support') {
    const { supports } = g.skills[to.place]!;
    if (old) supports[supports.indexOf(old)] = scroll;
    else supports.push(scroll);
  } else if (to.at === 'spare') g.spare.push(scroll);
  else things(g, to.at).push(scroll);
  if (away) (g.spare.length < SPARE_PLACES ? g.spare : things(g, homeOf(g))).push(away);
  return null;
}
/** Out of use: to a spare place if one is free, else to the stash or the bag. */
export const putAway = (g: GameState, id: string): string | null => (moveProblem(g, id, { at: 'spare' }) ? moveScroll(g, id, { at: homeOf(g) }) : moveScroll(g, id, { at: 'spare' }));

/** Where a double click puts a scroll: the first empty place it fits, else a spare place (IV2 a). */
export function firstSpot(g: GameState, s: Scroll): Spot {
  const at = isSupport(s.scroll) ? 'support' : 'skill';
  const place = g.skills.findIndex((p, i) => (at === 'skill' ? !p.skill : !p.supports.some((x) => x.scroll === s.scroll)) && !moveProblem(g, s.id, { at, place: i }));
  return place < 0 ? { at: 'spare' } : { at, place };
}

// ---------- Fighting with them ----------
/** Supports that work right now: fitting, and within the open slots. The rest stay in their place, inactive. */
export function activeSupports(g: GameState, place: number): Scroll[] {
  const p = g.skills[place]!;
  if (!p.skill) return [];
  const open = p.supports.slice(0, supportSlots(g.level, place));
  const all = [...(p.skill.core ? [p.skill.core] : []), ...open.map((s) => s.scroll as SupportId)];
  return open.filter((s) => supportFits(s.scroll as SupportId, p.skill!.scroll as SkillId, all));
}
/** A place as the fight sees it, or null while it's empty. */
export function slotFor(g: GameState, place: number): (Slot & { level: number }) | null {
  const { skill } = g.skills[place]!;
  if (!skill) return null;
  const active = activeSupports(g, place);
  const levels: SupportLevels = Object.fromEntries(active.map((s) => [s.scroll, levelFor(s, g.level)]));
  const supports = active.map((s) => s.scroll as SupportId);
  // A Soul Core's support never doubles one you've slotted.
  if (skill.core && !supports.includes(skill.core) && supportFits(skill.core, skill.scroll as SkillId, supports)) {
    supports.push(skill.core);
    levels[skill.core] = SOUL_CORE.level;
  }
  return { skill: skill.scroll as SkillId, supports, levels, place, level: levelFor(skill, g.level) };
}

// ---------- Buying and finding ----------
export function buyProblem(g: GameState, id: SkillId | SupportId): string | null {
  if (tierOf(id) > g.level) return `Level ${tierOf(id)}`;
  return g.gold < priceOf(id) ? 'Not enough Gold' : null;
}
/** A new scroll goes where it's of use, so a new character can fight right away. Returns where it went. */
export function buy(g: GameState, id: SkillId | SupportId): Spot | null {
  if (g.delve || buyProblem(g, id)) return null;
  g.gold -= priceOf(id);
  const scroll = newScroll(rngFor(g), id);
  g.stash.push(scroll);
  const spots: Spot[] = isSupport(id)
    ? g.skills.flatMap((p, place) => (p.supports.some((s) => s.scroll === id) ? [] : [{ at: 'support' as const, place }]))
    : g.skills.flatMap((p, place) => (p.skill ? [] : [{ at: 'skill' as const, place }]));
  const spot = [...spots, { at: 'spare' as const }].find((s) => !moveProblem(g, scroll.id, s));
  if (spot) moveScroll(g, scroll.id, spot);
  return spot ?? { at: 'stash' };
}
/** At most one scroll from a won fight, among those your level has unlocked, with part of the level expected on that floor (SB4 a). */
export function rollScroll(rng: Rng, kind: 'normal' | 'elite' | 'boss', floor: number, characterLevel: number): Scroll[] {
  if (!rng.chance(SCROLL_DROPS[kind])) return [];
  const open = SCROLL_IDS.filter((id) => tierOf(id) <= characterLevel);
  return [newScroll(rng, open[rng.int(0, open.length - 1)]!, Math.max(1, Math.round(expectedSkillLevel(floor) * rng.range(SCROLL_DROPS.from, SCROLL_DROPS.to))))];
}
/** XP for everything in use or in a spare place (SB3 a). Returns those that gained a level. */
export function gainScrollXp(g: GameState, xp: number): { id: SkillId | SupportId; level: number }[] {
  const ups: { id: SkillId | SupportId; level: number }[] = [];
  for (const s of withYou(g)) {
    const before = scrollLevel(s);
    s.xp += xp;
    if (scrollLevel(s) > before) ups.push({ id: s.scroll, level: scrollLevel(s) });
  }
  return ups;
}

// ---------- Corruption ----------
export const canOverreach = (s: Scroll) => !s.corrupted && scrollLevel(s) === MAX_SKILL_LEVEL;
/** What Overreach could take right now. */
export const overreachable = (g: GameState) => withYou(g).filter(canOverreach);
/** After the fight is won: level 21, or 1 to 3 levels gone (OV1 a, SB6 d). Corrupted either way. */
export function overreach(rng: Rng, s: Scroll): { worked: boolean; lost: number } {
  s.corrupted = true;
  if (rng.chance(OVERREACH.chance)) {
    s.over = true;
    return { worked: true, lost: 0 };
  }
  const lost = rng.int(...OVERREACH.loses);
  s.xp = skillXpAt(MAX_SKILL_LEVEL - lost);
  return { worked: false, lost };
}
export const coresFor = (id: SkillId): SupportId[] => (Object.keys(SUPPORTS) as SupportId[]).filter((s) => supportFits(s, id));
/** Why a Soul Core can't be used on a scroll, or null. */
export function coreProblem(g: GameState, s: Scroll): string | null {
  if (isSupport(s.scroll)) return 'Only works on skills';
  if (s.corrupted) return 'It’s corrupted already';
  if (scrollLevel(s) < MAX_SKILL_LEVEL) return `Needs level ${MAX_SKILL_LEVEL}`;
  if (!coresFor(s.scroll).length) return 'No support fits it';
  if (g.delve) return 'Only at the entrance';
  return g.purse.currencies.soulCore ? null : 'You have no Soul Core';
}
export function useSoulCore(g: GameState, id: string): string | null {
  const found = findScroll(g, id);
  if (!found) return 'It’s gone';
  const { scroll } = found;
  const problem = coreProblem(g, scroll);
  if (problem) return problem;
  const fitting = coresFor(scroll.scroll as SkillId);
  g.purse.currencies.soulCore!--;
  scroll.corrupted = true;
  scroll.core = fitting[rngFor(g).int(0, fitting.length - 1)]!;
  return null;
}
