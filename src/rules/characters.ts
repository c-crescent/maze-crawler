/** Several characters in one save (docs/gdd/0.4/saves.md). One plays, the others rest at the entrance. */
import { STARTING_GOLD } from '../data/economy';
import type { WeaponType } from '../data/numbers';
import { newCharacter, rngFor, type Character, type GameState } from './game';
import { restock } from './merchant';
import { withYou } from './scrolls';

export const NAME_LENGTH = 20;
/** Every field a character has of their own. TypeScript complains when one is missing. */
const OWN: Record<keyof Character, true> = {
  id: true, name: true, level: true, xp: true, deepest: true, finished: true, ending: true, heartSeen: true, shrinesOpen: true, god: true, won: true, aspects: true, trial: true, lastBoss: true, lastBosses: true,
  skills: true, spare: true, aurasOff: true, start: true, passives: true, worn: true, flasks: true, bag: true, memories: true, delve: true, result: true,
};
export const characterOf = (g: Character): Character => Object.fromEntries((Object.keys(OWN) as (keyof Character)[]).map((k) => [k, g[k]])) as unknown as Character;
/** Everyone, oldest first, the one you're playing included. */
export const everyone = (g: GameState): Character[] => [characterOf(g), ...g.others].sort((a, b) => a.id - b.id);
const away = (g: GameState) => (g.delve || g.trial || g.result ? 'Only at the entrance' : null);

/** Why a name can't be used, or null. */
export function nameProblem(g: GameState | null, name: string, own?: number): string | null {
  const x = name.trim();
  if (!x) return 'Pick a name';
  if ([...x].length > NAME_LENGTH) return `At most ${NAME_LENGTH} letters`;
  return g && everyone(g).some((c) => c.id !== own && c.name.toLowerCase() === x.toLowerCase()) ? 'Someone here has that name' : null;
}
/** Steps into someone else's shoes. The stock stays as it was made for whoever came back last. */
function become(g: GameState, next: Character) {
  restock(g);
  g.others = [...g.others.filter((c) => c.id !== next.id), characterOf(g)];
  Object.assign(g, next);
}
export function switchTo(g: GameState, id: number): string | null {
  const next = g.others.find((c) => c.id === id);
  if (!next) return 'They’re gone';
  if (away(g)) return away(g);
  become(g, next);
  return null;
}
/** Tops the shared Gold up to what a first character starts with, and no further. */
export function createCharacter(g: GameState, name: string, weapon: WeaponType): string | null {
  const problem = away(g) ?? nameProblem(g, name);
  if (problem) return problem;
  become(g, newCharacter(rngFor(g), g.nextCharacter++, name.trim(), weapon));
  g.gold = Math.max(g.gold, STARTING_GOLD);
  return null;
}
export function renameCharacter(g: GameState, id: number, name: string): string | null {
  const problem = nameProblem(g, name, id);
  if (problem) return problem;
  const c = id === g.id ? g : g.others.find((x) => x.id === id);
  if (!c) return 'They’re gone';
  c.name = name.trim();
  return null;
}
/** Their things go to the stash. `typed`: their name, to be sure. */
export function deleteCharacter(g: GameState, id: number, typed: string): string | null {
  if (away(g)) return away(g);
  if (!g.others.length) return 'The last one has to stay';
  const c = everyone(g).find((x) => x.id === id);
  if (!c) return 'They’re gone';
  if (typed.trim().toLowerCase() !== c.name.toLowerCase()) return 'Type their name to be sure';
  if (id === g.id) become(g, [...g.others].sort((a, b) => a.id - b.id)[0]!);
  g.others = g.others.filter((x) => x.id !== id);
  g.stash.push(...Object.values(c.worn), ...c.flasks, ...c.bag, ...withYou(c));
  return null;
}
