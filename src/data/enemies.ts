/**
 * Who you meet in MVP 0.1's three regions (docs/gdd/enemies.md).
 * Life and damage multiply the averages in numbers.ts (EN3 d: each enemy type lists its own damage).
 */
import type { DamageType } from '../rules/character';

export type Ailment = 'bleed' | 'burn' | 'chill' | 'shock' | 'poison' | 'dread';
export interface Enemy {
  name: string; icon: string; type: DamageType;
  ranged?: boolean;
  /** Spells can't be evaded, and only spell block stops them. */
  spell?: boolean;
  life: number; damage: number;
  effect?: Ailment; chance?: number;
  /** Moves in order, repeating. Without one, it only attacks. */
  pattern?: Move[];
}
export type Move = 'attack' | 'big' | 'flurry' | 'inflict' | 'guard' | 'ward' | 'summon' | 'mend' | 'drain';
export const MOVES: Record<Move, { label: string; damage: number; hits: number }> = {
  attack: { label: 'Attack', damage: 1, hits: 1 },
  big: { label: 'Big hit', damage: 1, hits: 1 },
  flurry: { label: 'Flurry', damage: 0.45, hits: 3 },
  inflict: { label: 'Afflict', damage: 0.8, hits: 1 },
  guard: { label: 'Guard', damage: 0, hits: 0 },
  ward: { label: 'Ward', damage: 0, hits: 0 },
  summon: { label: 'Call for help', damage: 0, hits: 0 },
  mend: { label: 'Mend', damage: 0, hits: 0 },
  drain: { label: 'Drain mana', damage: 0.6, hits: 1 },
};
export const MOVE = {
  /** While guarding, until its next action. */
  guard: 0.5,
  /** Ward for its whole side, as a share of each one's own max life. It refills, never stacks (RE1 c). */
  ward: 0.1,
  mend: 0.05, mendBelow: 0.7,
  drain: 0.2,
  summonSize: 3, summonLimit: 3,
  eliteBig: 1.8,
};
export interface Elite extends Enemy { pattern: Move[] }
export interface Boss extends Elite {
  signature: Exclude<DamageType, 'physical'>;
  /** A guardian's Attack and Flurry are physical; its other hits deal its own type (EB2 a). */
  guardian?: boolean;
  /** Shown as "?" until the boss has used them once (C2 d, HB1 a). */
  hidden: Move[];
  line: string;
}
export interface Region {
  name: string; text: string;
  normal: Enemy[]; rare: Enemy; elites: Elite[]; bosses: Boss[]; guardian: Boss;
  /** One line per floor; together they make one memory (N12 a). */
  memories: string[];
}
export type RegionId = 'kiln' | 'ledger' | 'shore';

/** Machina packs give ward every 3rd action (RE1 c). */
const WARDERS: Move[] = ['attack', 'attack', 'ward'];

export const REGIONS: Record<RegionId, Region> = {
  kiln: {
    name: 'The Kiln Below', text: 'Everything here is being fired, glazed or both.',
    normal: [
      { name: 'Cinder Hounds', icon: 'fang', type: 'primal', life: 0.85, damage: 1, effect: 'burn', chance: 0.15 },
      { name: 'Hook Bearers', icon: 'hook', type: 'physical', life: 1, damage: 1.1, effect: 'bleed', chance: 0.25 },
      { name: 'Clay Sentries', icon: 'shield', type: 'physical', life: 1.25, damage: 0.9 },
      { name: 'Slag Imps', icon: 'claw', type: 'primal', life: 0.9, damage: 1.1 },
      { name: 'Soot Archers', icon: 'bow', type: 'physical', ranged: true, life: 0.9, damage: 1.2 },
      { name: 'Spark Lamps', icon: 'lamp', type: 'primal', ranged: true, spell: true, life: 0.8, damage: 1, effect: 'shock', chance: 0.15 },
    ],
    rare: { name: 'Pit Foremen', icon: 'whip', type: 'physical', life: 1, damage: 1, effect: 'bleed', chance: 0.25 },
    elites: [
      { name: 'The Stoker', icon: 'flame', type: 'primal', life: 0.95, damage: 0.9, effect: 'burn', chance: 0.25, pattern: ['attack', 'attack', 'inflict'] },
      { name: 'Kiln Overseer', icon: 'horns', type: 'physical', life: 1.05, damage: 1.05, pattern: ['attack', 'guard', 'big'] },
    ],
    bosses: [
      { name: 'Mother of Kettles', icon: 'kettle', type: 'primal', signature: 'primal', life: 1, damage: 0.95, effect: 'burn', chance: 0.2, pattern: ['attack', 'inflict', 'attack', 'big'], hidden: ['inflict'], line: 'You are underdone.' },
      { name: 'The Glazier', icon: 'mask', type: 'physical', signature: 'machina', life: 0.95, damage: 1, pattern: ['attack', 'guard', 'flurry', 'big'], hidden: ['guard'], line: 'Hold still. This only works if you hold still.' },
      { name: 'Ninety-Nine Bricks', icon: 'brick', type: 'physical', signature: 'devotion', life: 1.1, damage: 0.95, pattern: ['attack', 'attack', 'summon', 'big'], hidden: ['summon'], line: 'We were a hundred. We are recruiting.' },
    ],
    guardian: { name: 'The Last Fire', icon: 'crown', guardian: true, type: 'primal', signature: 'primal', life: 1.1, damage: 1, effect: 'burn', chance: 0.25, pattern: ['attack', 'flurry', 'summon', 'big', 'attack', 'inflict', 'attack', 'big'], hidden: ['summon', 'inflict'], line: 'I have kept this fire for nine hundred years. You brought no wood.' },
    memories: [
      'A kitchen. Someone humming, badly.', 'The hum had words once. You knew them.', 'Your hands smelled of flour. Not yours, the other pair.', 'There was a rule about the good bowl.',
      'You broke the good bowl.', 'Nobody shouted. That was worse.', 'You glued it. You were proud of the glue.', 'It leaked for years, and it was used every day.',
      'Someone left, and the bowl stayed.', 'You took the bowl with you when you went down. You’re nearly sure.',
    ],
  },
  ledger: {
    name: 'The Ten Ledgers', text: 'Every sin has a form. Every form has a queue.',
    normal: [
      { name: 'Ox Bailiffs', icon: 'horns', type: 'physical', life: 1.2, damage: 1 },
      { name: 'Paper Clerks', icon: 'scroll', type: 'devotion', life: 0.8, damage: 0.9 },
      { name: 'Abacus Guards', icon: 'shield', type: 'machina', life: 1.1, damage: 0.9, pattern: WARDERS },
      { name: 'Debt Collectors', icon: 'claw', type: 'physical', life: 1, damage: 1.1, effect: 'bleed', chance: 0.25 },
      { name: 'Quill Throwers', icon: 'bow', type: 'physical', ranged: true, life: 0.85, damage: 1.2, effect: 'poison', chance: 0.25 },
      { name: 'Seal Casters', icon: 'seal', type: 'devotion', ranged: true, spell: true, life: 0.8, damage: 1 },
    ],
    rare: { name: 'Horse-Faced Ushers', icon: 'whip', type: 'physical', life: 1.05, damage: 1 },
    elites: [
      { name: 'Bronze Auditor', icon: 'mask', type: 'machina', life: 1.1, damage: 0.9, pattern: ['attack', 'ward', 'attack', 'big'] },
      { name: 'Ink Magistrate', icon: 'scroll', type: 'umbra', life: 0.95, damage: 0.95, effect: 'poison', chance: 0.35, pattern: ['attack', 'inflict', 'flurry'] },
    ],
    bosses: [
      { name: 'The Under-Secretary', icon: 'scroll', type: 'devotion', signature: 'devotion', life: 0.95, damage: 0.95, pattern: ['attack', 'drain', 'attack', 'big'], hidden: ['drain'], line: 'Do you have an appointment? No? Then you are early.' },
      { name: 'Judge Halfmoon', icon: 'seal', type: 'physical', signature: 'devotion', life: 1.05, damage: 1, pattern: ['attack', 'flurry', 'mend', 'big'], hidden: ['mend'], line: 'Guilty. We can do the trial afterwards.' },
      { name: 'The Unpaid Army', icon: 'crown', type: 'physical', signature: 'umbra', life: 1, damage: 1, effect: 'bleed', chance: 0.25, pattern: ['attack', 'summon', 'attack', 'big'], hidden: ['summon'], line: 'Back pay. All of it. Now.' },
    ],
    guardian: { name: 'The Keeper of the Tenth Ledger', icon: 'crown', guardian: true, type: 'umbra', signature: 'umbra', life: 1.1, damage: 1, effect: 'dread', chance: 0.5, pattern: ['attack', 'drain', 'guard', 'big', 'attack', 'flurry', 'inflict', 'big'], hidden: ['drain', 'guard'], line: 'Your page is blank. I dislike a blank page.' },
    memories: [
      'A signature. Your own, probably.', 'It was on a promise, near the bottom.', 'You read the top. Nobody reads the middle.', 'Someone asked if you were sure. You said yes quickly.',
      'The ink was still wet when you regretted it.', 'You went back. The office was closed.', 'You waited on the step until morning.', 'They opened late. They were kind about it.',
      'The promise could be changed, but only downward.', 'You signed again. That one you read.',
    ],
  },
  shore: {
    name: 'The Quiet Shore', text: 'The tide went out some time ago and has not explained itself.',
    normal: [
      { name: 'Tide Husks', icon: 'skull', type: 'physical', life: 1.1, damage: 1 },
      { name: 'Salt Maidens', icon: 'ice', type: 'primal', life: 0.9, damage: 0.9, effect: 'chill', chance: 0.25 },
      { name: 'Reed Stalkers', icon: 'claw', type: 'physical', life: 0.85, damage: 1.15, effect: 'bleed', chance: 0.25 },
      { name: 'Grave Crabs', icon: 'shield', type: 'machina', life: 1.3, damage: 0.85, pattern: WARDERS },
      { name: 'Drowned Archers', icon: 'bow', type: 'physical', ranged: true, life: 0.9, damage: 1.2 },
      { name: 'Paper Lanterns', icon: 'lamp', type: 'umbra', ranged: true, spell: true, life: 0.75, damage: 0.95, effect: 'dread', chance: 0.4 },
    ],
    rare: { name: 'Eight Thunders’ Children', icon: 'smite', type: 'primal', life: 0.95, damage: 0.9, effect: 'shock', chance: 0.25 },
    elites: [
      { name: 'The Ferryman’s Understudy', icon: 'mask', type: 'umbra', life: 1, damage: 0.95, effect: 'dread', chance: 0.5, pattern: ['attack', 'attack', 'big'] },
      { name: 'Barnacle Knight', icon: 'horns', type: 'physical', life: 1.1, damage: 1, pattern: ['attack', 'guard', 'flurry'] },
    ],
    bosses: [
      { name: 'Lady Low Tide', icon: 'ice', type: 'primal', signature: 'primal', life: 0.95, damage: 0.95, effect: 'chill', chance: 0.3, pattern: ['attack', 'inflict', 'flurry', 'big'], hidden: ['inflict'], line: 'Walk in. It’s only cold for a while.' },
      { name: 'The Bell Under Water', icon: 'kettle', type: 'machina', signature: 'machina', life: 1.05, damage: 1, pattern: ['attack', 'guard', 'attack', 'big'], hidden: ['guard'], line: '…' },
      { name: 'Old Net and His Catch', icon: 'hook', type: 'physical', signature: 'umbra', life: 1, damage: 1, effect: 'bleed', chance: 0.25, pattern: ['attack', 'summon', 'flurry', 'big'], hidden: ['summon'], line: 'Bigger than the last one. Still throwing it back.' },
    ],
    guardian: { name: 'The One Who Ate Here Once', icon: 'crown', guardian: true, type: 'umbra', signature: 'umbra', life: 1.1, damage: 1, effect: 'dread', chance: 0.5, pattern: ['attack', 'inflict', 'summon', 'big', 'attack', 'mend', 'flurry', 'big'], hidden: ['summon', 'mend'], line: 'Don’t eat anything. That’s how they keep you. I had a plum.' },
    memories: [
      'Water, up to the ankles. You were small.', 'A hand held yours. It was not worried.', 'You asked what was on the other side.', 'The answer was “more of this, probably”.',
      'You found that very funny.', 'Later you found it less funny.', 'You came back alone, once, in winter.', 'You stood where the hand had been.',
      'You said something out loud. It was your name.', 'The water said it back, a little wrong.',
    ],
  },
};
export const REGION_IDS = Object.keys(REGIONS) as RegionId[];
