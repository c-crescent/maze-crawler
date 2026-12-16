// Region themes (maze.md: Region themes; regions.md). One entry per theme in the game.
import type { BattleOptions, Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import type { EncounterKind } from './enemies';
import { mireEncounter } from './mire';
import { foundryEncounter } from './foundry';
import { cryptEncounter } from './crypt';
import { wildwoodEncounter } from './wildwood';
import { sanctumEncounter } from './sanctum';
import { abyssEncounter } from './abyss';

export type ThemeId = 'mire' | 'foundry' | 'crypt' | 'wildwood' | 'sanctum' | 'abyss';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  /** The region rule, as shown on the banner. */
  rule: () => string;
  /** The rule as battle options (both sides). */
  battle: () => Partial<BattleOptions>;
  boss: string;
  warden: string;
  /** A short italic line for the banner (placeholder text until 0.9). */
  line: string;
  encounter: (rng: Rng, kind: EncounterKind, tier: number, firstRun: boolean, step: number) => Unit[];
}

const pctOf = (m: number) => Math.round(Math.abs(m - 1) * 100);

export const THEMES: Record<ThemeId, ThemeDef> = {
  mire: {
    id: 'mire', name: 'Lowmere',
    rule: () => `Damage over time +${pctOf(T.mire.dotMult)}%, for both sides.`,
    battle: () => ({ dotMult: T.mire.dotMult }),
    boss: 'The Leech Mother', warden: 'The Drowned Suitor',
    line: 'Black water, and things that feed in it.',
    encounter: mireEncounter,
  },
  foundry: {
    id: 'foundry', name: 'Cinderhall',
    rule: () => `Armor +${pctOf(T.foundry.armorMult)}%, for both sides.`,
    battle: () => ({ armorMult: T.foundry.armorMult }),
    boss: 'The Great Furnace', warden: 'The Iron Brow',
    line: 'The hammers never stop. Neither do the machines.',
    encounter: foundryEncounter,
  },
  crypt: {
    id: 'crypt', name: 'Hollowmarch',
    rule: () => `Healing −${pctOf(T.crypt.healMult)}%, for both sides.`,
    battle: () => ({ healMult: T.crypt.healMult }),
    boss: 'The Hollow King', warden: 'The First Dead',
    line: 'The dead here do not stay down.',
    encounter: cryptEncounter,
  },
  wildwood: {
    id: 'wildwood', name: 'Greenmaw',
    rule: () => `Haste +${Math.round(T.wildwood.hasteAdd * 100)}%, for both sides.`,
    battle: () => ({ hasteAdd: T.wildwood.hasteAdd }),
    boss: 'The Hunt-Lord', warden: 'The Tiger King',
    line: 'The trees are older than the maze, and the beasts are hungrier.',
    encounter: wildwoodEncounter,
  },
  sanctum: {
    id: 'sanctum', name: 'Vesperhold',
    rule: () => `Judgment: every ${T.sanctum.judgmentEvery} s, the unit on each side that dealt the most damage is stunned for ${T.sanctum.judgmentStun} s.`,
    battle: () => ({ judgmentEvery: T.sanctum.judgmentEvery, judgmentStun: T.sanctum.judgmentStun }),
    boss: 'The Arbiter', warden: 'The Scribe',
    line: 'Every blow is weighed here. The heaviest are punished.',
    encounter: sanctumEncounter,
  },
  abyss: {
    id: 'abyss', name: 'Nightwell',
    rule: () => `Crit chance +${Math.round(T.abyss.critAdd * 100)}%, for both sides.`,
    battle: () => ({ critAdd: T.abyss.critAdd }),
    boss: 'The Lightless One', warden: 'The Destroyer',
    line: 'No light reaches this far down. Only the sharpest strikes land.',
    encounter: abyssEncounter,
  },
};

export const THEME_IDS: ThemeId[] = ['mire', 'foundry', 'crypt', 'wildwood', 'sanctum', 'abyss'];

export function themeOf(id: string | undefined): ThemeDef {
  return THEMES[(id ?? 'mire') as ThemeId] ?? THEMES.mire;
}

/**
 * Q2 a: themes come as a shuffled deck: each appears once before any repeats.
 * A new deck never starts with the theme that ended the last one.
 */
export function drawTheme(rng: Rng, deck: ThemeId[], last?: ThemeId): ThemeId {
  if (!deck.length) {
    const fresh = rng.shuffle([...THEME_IDS]);
    if (fresh.length > 1 && fresh[0] === last) fresh.push(fresh.shift()!);
    deck.push(...fresh);
  }
  return deck.shift()!;
}
