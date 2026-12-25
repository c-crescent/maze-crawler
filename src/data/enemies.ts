/**
 * Who you meet in the seven regions, in Invasions and in the gods' trials (docs/gdd/enemies.md, and regions.md, invasion.md, trials.md and texts.md in docs/gdd/0.3).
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
export type Move = 'attack' | 'big' | 'flurry' | 'inflict' | 'guard' | 'ward' | 'summon' | 'mend' | 'drain' | 'heal';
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
  heal: { label: 'Heal their side', damage: 0, hits: 0 },
};
export const MOVE = {
  /** While guarding, until its next action. */
  guard: 0.5,
  /** Ward for its whole side, as a share of each one's own max life. It refills, never stacks (RE1 c). */
  ward: 0.1,
  mend: 0.05, mendBelow: 0.7,
  /** Each living enemy on its side regains this share of its own max life (RG3 a). */
  heal: 0.05,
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
  /** A rule of its own, shown from the start of the fight (BR1 a). */
  rule?: RuleId;
}
export interface Region {
  name: string; text: string;
  normal: Enemy[]; rare: Enemy; elites: Elite[]; bosses: Boss[]; guardian: Boss;
  /** One line per floor; together they make one memory (N12 a). */
  memories: string[];
}
export type RegionId = 'kiln' | 'ledger' | 'shore' | 'bridge' | 'market' | 'cellars' | 'hall';

/** Machina packs give ward every 3rd action (RE1 c). */
const WARDERS: Move[] = ['attack', 'attack', 'ward'];
/** In the four regions of 0.3, Devotion packs heal their side and Umbra packs afflict, also every 3rd action (RG3 a). */
const HEALERS: Move[] = ['attack', 'attack', 'heal'];
const AFFLICTERS: Move[] = ['attack', 'attack', 'inflict'];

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
  bridge: {
    name: 'The Narrow Bridge', text: 'Everyone crosses. The width is a matter of opinion.',
    normal: [
      { name: 'Smoke Jackals', icon: 'fang', type: 'umbra', life: 0.85, damage: 1, effect: 'dread', chance: 0.4, pattern: AFFLICTERS },
      { name: 'Toll Takers', icon: 'coin', type: 'physical', life: 1.2, damage: 1 },
      { name: 'Ash Wardens', icon: 'shield', type: 'physical', life: 1, damage: 1.1, effect: 'bleed', chance: 0.25 },
      { name: 'Cold Embers', icon: 'flame', type: 'primal', life: 0.9, damage: 1, effect: 'burn', chance: 0.15 },
      { name: 'Span Slingers', icon: 'bow', type: 'physical', ranged: true, life: 0.9, damage: 1.2 },
      { name: 'Night Whisperers', icon: 'cry', type: 'umbra', ranged: true, spell: true, life: 0.75, damage: 0.95, effect: 'dread', chance: 0.4, pattern: AFFLICTERS },
    ],
    rare: { name: 'The Weighers', icon: 'scale', type: 'devotion', life: 0.95, damage: 0.9, pattern: HEALERS },
    elites: [
      { name: 'The Short Measure', icon: 'scale', type: 'devotion', life: 1.05, damage: 0.9, pattern: ['attack', 'mend', 'big'] },
      { name: 'Rail Shadow', icon: 'skull', type: 'umbra', life: 0.95, damage: 0.95, effect: 'dread', chance: 0.5, pattern: ['attack', 'inflict', 'big'] },
    ],
    bosses: [
      { name: 'The Bridge Inspector', icon: 'scroll', type: 'physical', signature: 'devotion', life: 1.05, damage: 1, pattern: ['attack', 'flurry', 'guard', 'big'], hidden: ['guard'], line: 'The bridge is safe. It’s you I have concerns about.' },
      { name: 'The Unaired Room', icon: 'mask', type: 'umbra', signature: 'umbra', life: 0.95, damage: 0.95, effect: 'dread', chance: 0.4, pattern: ['attack', 'inflict', 'attack', 'flurry', 'big'], hidden: ['inflict'], line: 'Close the door. No, with you on this side.' },
      { name: 'The Dogs at the Rail', icon: 'fang', type: 'physical', signature: 'primal', life: 1, damage: 1, effect: 'bleed', chance: 0.25, pattern: ['attack', 'flurry', 'summon', 'big'], hidden: ['summon'], line: 'Sit. No. You.' },
    ],
    guardian: { name: 'The Last Handrail', icon: 'crown', guardian: true, type: 'umbra', signature: 'umbra', life: 1.1, damage: 1, effect: 'dread', chance: 0.5, pattern: ['attack', 'inflict', 'flurry', 'big', 'attack', 'guard', 'attack', 'big'], hidden: ['inflict', 'guard'], line: 'Hold on to me. They all did, at first.' },
    memories: [
      'A bridge, wide enough for one. There were two of you.',
      'You argued about who went first. Politely, for hours.',
      'You went first. You still think about that.',
      'Halfway, you were told not to look down. You looked.',
      'It was a long way to nothing.',
      'You carried the bags. They carried the opinions.',
      'The wind took a hat. It was the good hat.',
      'On the far side you turned around to say something clever.',
      'The bridge was empty. It was very clean.',
      'You have had the clever thing ready ever since.',
    ],
  },
  market: {
    name: 'The Night Market', text: 'Open all night. It has only ever been night.',
    normal: [
      { name: 'Stall Keepers', icon: 'shop', type: 'physical', life: 1.1, damage: 1 },
      { name: 'Porridge Ladlers', icon: 'kettle', type: 'devotion', life: 0.9, damage: 0.9, pattern: HEALERS },
      { name: 'Cutpurses', icon: 'dagger', type: 'physical', life: 0.85, damage: 1.15, effect: 'bleed', chance: 0.25 },
      { name: 'Joss Oxen', icon: 'horns', type: 'devotion', life: 1.1, damage: 0.95, pattern: HEALERS },
      { name: 'Coin Throwers', icon: 'coin', type: 'physical', ranged: true, life: 0.85, damage: 1.2 },
      { name: 'Incense Sellers', icon: 'incense', type: 'umbra', ranged: true, spell: true, life: 0.75, damage: 0.95, effect: 'poison', chance: 0.25, pattern: AFFLICTERS },
    ],
    rare: { name: 'Market Wardens', icon: 'whip', type: 'physical', life: 1.05, damage: 1 },
    elites: [
      { name: 'The Haggler', icon: 'coin', type: 'physical', life: 1, damage: 1.05, pattern: ['attack', 'drain', 'big'] },
      { name: 'Lantern Matron', icon: 'lamp', type: 'devotion', life: 1.05, damage: 0.9, pattern: ['attack', 'mend', 'flurry'] },
    ],
    bosses: [
      { name: 'Grandmother Second Helping', icon: 'kettle', type: 'devotion', signature: 'devotion', life: 1.05, damage: 0.95, pattern: ['attack', 'drain', 'flurry', 'big'], hidden: ['drain'], line: 'You’re thin. Eat. You’ll forget you were worried.' },
      { name: 'The Honest Scale', icon: 'scale', type: 'physical', signature: 'machina', life: 1, damage: 1, pattern: ['attack', 'attack', 'guard', 'big'], hidden: ['guard'], line: 'I have never once been wrong. I have been alone a great deal.' },
      { name: 'The Crowd', icon: 'mask', type: 'physical', signature: 'umbra', life: 0.95, damage: 1, pattern: ['summon', 'attack', 'flurry', 'big'], hidden: ['summon'], line: 'Excuse us. Excuse us. Excuse us.' },
    ],
    guardian: { name: 'The Landlord of the Last Stall', icon: 'crown', guardian: true, type: 'devotion', signature: 'devotion', life: 1.1, damage: 1, pattern: ['attack', 'summon', 'flurry', 'big', 'attack', 'mend', 'drain', 'big'], hidden: ['summon', 'mend'], line: 'Rent is due. You’ve been standing there for some time.' },
    memories: [
      'A market, open only when it should be shut.',
      'You had three coins and a list.',
      'The list was in someone else’s handwriting. It was firm about onions.',
      'You bought everything except the onions.',
      'The last coin went on a paper horse.',
      'It was for someone who had always wanted a horse.',
      'You burned it, as one does. It went up very well.',
      'You waited to feel something. You felt hungry.',
      'A woman gave you porridge and asked for nothing. You should have asked.',
      'You remember the onions. You don’t remember whose list it was.',
    ],
  },
  cellars: {
    name: 'The Seven Cellars', text: 'Seven floors of treasure, all of it sitting on something.',
    normal: [
      { name: 'Hooded Coils', icon: 'snake', type: 'physical', life: 0.9, damage: 1.1, effect: 'poison', chance: 0.25 },
      { name: 'Jewel Guards', icon: 'shield', type: 'machina', life: 1.25, damage: 0.85, pattern: WARDERS },
      { name: 'Cellar Wrestlers', icon: 'fist', type: 'physical', life: 1.2, damage: 0.95 },
      { name: 'Shed Skins', icon: 'skin', type: 'umbra', life: 0.85, damage: 1, effect: 'poison', chance: 0.25, pattern: AFFLICTERS },
      { name: 'Fang Spitters', icon: 'fang', type: 'physical', ranged: true, life: 0.85, damage: 1.2, effect: 'poison', chance: 0.25 },
      { name: 'Lamp Gems', icon: 'lamp', type: 'primal', ranged: true, spell: true, life: 0.8, damage: 1, effect: 'shock', chance: 0.15 },
    ],
    rare: { name: 'Crowned Coils', icon: 'snake', type: 'physical', life: 1, damage: 1, effect: 'poison', chance: 0.25 },
    elites: [
      { name: 'Venom Steward', icon: 'snake', type: 'umbra', life: 0.95, damage: 0.95, effect: 'poison', chance: 0.35, pattern: ['attack', 'attack', 'inflict'] },
      { name: 'Jewelled Hood', icon: 'crown', type: 'machina', life: 1.1, damage: 0.9, pattern: ['attack', 'ward', 'flurry'] },
    ],
    bosses: [
      { name: 'The Unwound', icon: 'snake', type: 'physical', signature: 'umbra', life: 0.95, damage: 1, effect: 'poison', chance: 0.25, pattern: ['attack', 'flurry', 'inflict', 'big'], hidden: ['inflict'], line: 'Give me a moment. I know where my head is.' },
      { name: 'The Gem in the Dark', icon: 'gem', type: 'machina', signature: 'machina', life: 1.05, damage: 0.95, pattern: ['guard', 'attack', 'flurry', 'big'], hidden: ['guard'], line: 'Everyone who wanted me is still here. Mind the floor.' },
      { name: 'The Lamp Eater', icon: 'lamp', type: 'primal', signature: 'primal', life: 0.95, damage: 0.95, effect: 'shock', chance: 0.2, pattern: ['attack', 'attack', 'inflict', 'flurry', 'big'], hidden: ['inflict'], line: 'You brought a light. How thoughtful.' },
    ],
    guardian: { name: 'The Thousandth Hood', icon: 'crown', guardian: true, type: 'machina', signature: 'machina', life: 1.1, damage: 1, pattern: ['attack', 'summon', 'ward', 'big', 'attack', 'flurry', 'drain', 'big'], hidden: ['summon', 'drain'], line: 'The other nine hundred and ninety-nine were very disappointed in you.' },
    memories: [
      'Stairs, going down. You counted them for company.',
      'Seven doors. You had keys for six.',
      'Behind the first was wine. Behind the second, less wine.',
      'You were looking for something you had put away safely.',
      'So safely that nobody was told. You included.',
      'In the dark, something moved over to make room for you.',
      'It shed its skin while you talked. It was a good listener.',
      'You told it about the seventh door.',
      'It already knew. It had the key.',
      'You thanked it and went back up. There were fewer stairs.',
    ],
  },
  hall: {
    name: 'The Cold Hall', text: 'There is a place set for you. It has been there a while.',
    normal: [
      { name: 'Frost Sleepers', icon: 'ice', type: 'primal', life: 1.1, damage: 0.9, effect: 'chill', chance: 0.25 },
      { name: 'Nail Hoarders', icon: 'claw', type: 'physical', life: 1, damage: 1.1, effect: 'bleed', chance: 0.25 },
      { name: 'Door Hounds', icon: 'fang', type: 'physical', life: 0.85, damage: 1.15 },
      { name: 'Hall Wardens', icon: 'shield', type: 'machina', life: 1.3, damage: 0.85, pattern: WARDERS },
      { name: 'Icicle Throwers', icon: 'bow', type: 'physical', ranged: true, life: 0.9, damage: 1.2 },
      { name: 'Mist Singers', icon: 'fog', type: 'primal', ranged: true, spell: true, life: 0.75, damage: 0.95, effect: 'chill', chance: 0.25 },
    ],
    rare: { name: 'Unburied Oarsmen', icon: 'skull', type: 'umbra', life: 0.95, damage: 0.95, effect: 'dread', chance: 0.4, pattern: AFFLICTERS },
    elites: [
      { name: 'The Latecomer', icon: 'ice', type: 'primal', life: 1, damage: 0.9, effect: 'chill', chance: 0.3, pattern: ['attack', 'inflict', 'big'] },
      { name: 'Keel Breaker', icon: 'hammer', type: 'physical', life: 1.05, damage: 1.05, pattern: ['attack', 'flurry', 'big'] },
    ],
    bosses: [
      { name: 'The Empty Chair', icon: 'chair', type: 'devotion', signature: 'devotion', life: 1, damage: 0.95, pattern: ['attack', 'mend', 'attack', 'big'], hidden: ['mend'], line: 'You may sit. Others have.' },
      { name: 'The Ship of Nails', icon: 'ship', type: 'physical', signature: 'machina', life: 1.1, damage: 0.95, effect: 'bleed', chance: 0.25, pattern: ['attack', 'summon', 'attack', 'flurry', 'big'], hidden: ['summon'], line: 'Nearly finished. We’re only short by ten.' },
      { name: 'The Long Winter', icon: 'ice', type: 'primal', signature: 'primal', life: 0.95, damage: 0.95, effect: 'chill', chance: 0.3, pattern: ['attack', 'attack', 'inflict', 'big'], hidden: ['inflict'], line: 'I was only meant to stay three months.' },
    ],
    guardian: { name: 'The Half-Thawed Queen', icon: 'crown', guardian: true, type: 'primal', signature: 'primal', life: 1.1, damage: 1, effect: 'chill', chance: 0.3, pattern: ['attack', 'inflict', 'flurry', 'big', 'attack', 'guard', 'mend', 'big'], hidden: ['inflict', 'mend'], line: 'Half of me is pleased to see you.' },
    memories: [
      'Snow at the door. You had been expected yesterday.',
      'They had kept a chair for you. They had not kept the soup.',
      'Everyone in the hall knew your name. You nodded a lot.',
      'Someone had died, and you were the last to hear.',
      'It was awkward, because you had asked how they were.',
      'You sat down. It was not the chair they had kept.',
      'Nobody said so until the second toast.',
      'You offered to move. They said it was only a chair.',
      'It was still warm. That was the trouble.',
      'You left before the thaw. You took the cold with you, by mistake.',
    ],
  },
};
export const REGION_IDS = Object.keys(REGIONS) as RegionId[];

// ---------- Trials (docs/gdd/0.3/trials.md) ----------
export type GodId = 'artio' | 'tvashtar';
export type RuleId = 'fury' | 'idols' | 'pressure' | 'glaze' | 'recruiting' | 'triplicate' | 'sentence' | 'tolling' | 'tangled' | 'stale' | 'seconds' | 'balance' | 'rewind' | 'deepCold' | 'redrawn' | 'packed';
export interface Trial extends Boss { rule: RuleId }
/** Fury: 3% more damage after each of its actions, up to 45%. Idols: 30% less damage taken while a helper stands. */
export const TRIAL = { level: 55, fury: 0.03, furyMax: 0.45, idols: 0.3 };
/** The remixes' rules (docs/gdd/0.4/bosses.md). */
export const RULE = {
  pressure: 0.1, pressureMax: 3, glaze: 0.2, recruits: 2, recruitLimit: 6, triplicate: 0.2, sentence: 1.2, sentenceBelow: 0.5, stale: 0.5, seconds: 0.02, balance: 1.2, rewind: 0.25, deepCold: 1.15,
  redrawn: 0.15, packedFlasks: 3, packedBelow: 0.4, packedHeal: 0.1,
};
export const BOSS_RULES: Record<RuleId, { name: string; text: string }> = {
  fury: { name: 'Fury', text: 'After each of its actions, it deals 3% more damage, up to 45%.' },
  idols: { name: 'Idols', text: 'While any of its helpers stand, it takes 30% less damage.' },
  pressure: { name: 'Pressure', text: 'Each of its Big hits is 10% stronger than the last, up to 30%.' },
  glaze: { name: 'Glaze', text: 'It starts with ward worth 20% of its life.' },
  recruiting: { name: 'Recruiting', text: 'Two of its packs can stand at once, and it can call six per fight.' },
  triplicate: { name: 'In triplicate', text: 'Using the same skill twice in a row deals 20% less damage.' },
  sentence: { name: 'Sentence', text: 'Below half its life, it acts 20% faster.' },
  tolling: { name: 'Tolling', text: 'Its Big hit comes every 3rd action instead of every 4th.' },
  tangled: { name: 'Tangled', text: 'After its Big hit lands, you can’t use flasks until you’ve acted once.' },
  stale: { name: 'Stale air', text: 'Your life regeneration and lifesteal are halved.' },
  seconds: { name: 'Seconds', text: 'Each flask you drink also heals it for 2% of its life.' },
  balance: { name: 'Balance', text: 'Whichever of you has the smaller share of life left deals 20% more damage.' },
  rewind: { name: 'Rewind', text: 'The first time it dies, it comes back with 25% of its life.' },
  deepCold: { name: 'Deep cold', text: 'While you’re chilled, it deals 15% more damage to you.' },
  redrawn: { name: 'Redrawn', text: 'With each Big hit, it starts taking 15% less damage from the type that has hurt it most since the last one.' },
  packed: { name: 'Packed for the trip', text: 'It carries 3 flasks. Below 40% life, it drinks one before it acts and regains 10% of its life.' },
};
export const TRIALS: Record<GodId, Trial> = {
  artio: { name: 'The Bear Who Was Woken', icon: 'bear', guardian: true, type: 'primal', signature: 'primal', life: 1.1, damage: 1, effect: 'burn', chance: 0.25, pattern: ['attack', 'flurry', 'inflict', 'big', 'attack', 'mend', 'flurry', 'big'], hidden: ['inflict', 'mend'], line: 'I want you to know how well I was sleeping.', rule: 'fury' },
  tvashtar: { name: 'The First Attempt', icon: 'totem', guardian: true, type: 'machina', signature: 'machina', life: 1, damage: 1, pattern: ['attack', 'summon', 'attack', 'big', 'ward', 'flurry', 'attack', 'big'], hidden: ['summon', 'ward'], line: 'I was made first. You can see what was learned.', rule: 'idols' },
};

// ---------- Floors 71-100 (docs/gdd/0.4/bosses.md, heart.md) ----------
/** Older bosses, changed: any of them can wait on any floor from 71 on. */
export const REMIXES = {
  kettles: { name: 'Mother of Kettles, Boiled Dry', icon: 'kettle', type: 'primal', signature: 'primal', life: 1, damage: 0.95, effect: 'burn', chance: 0.25, pattern: ['attack', 'inflict', 'flurry', 'big'], hidden: ['inflict'], line: 'There was soup. Then there was steam. Now there’s me.', rule: 'pressure' },
  glazier: { name: 'The Glazier, Twice Fired', icon: 'mask', type: 'physical', signature: 'machina', life: 0.85, damage: 1, pattern: ['attack', 'guard', 'flurry', 'big'], hidden: ['guard'], line: 'The first firing was for strength. The second was personal.', rule: 'glaze' },
  bricks: { name: 'Nine Hundred and Ninety-Nine Bricks', icon: 'brick', type: 'physical', signature: 'primal', life: 1.05, damage: 0.95, pattern: ['attack', 'summon', 'attack', 'big'], hidden: [], line: 'Recruitment went well.', rule: 'recruiting' },
  secretary: { name: 'The Acting Secretary', icon: 'scroll', type: 'devotion', signature: 'devotion', life: 1, damage: 0.95, pattern: ['attack', 'drain', 'flurry', 'big'], hidden: ['drain'], line: 'The Under-Secretary is away. I have all of the forms and none of the patience.', rule: 'triplicate' },
  judge: { name: 'Judge Fullmoon', icon: 'seal', type: 'physical', signature: 'devotion', life: 1.05, damage: 1, pattern: ['attack', 'flurry', 'mend', 'big'], hidden: ['mend'], line: 'I read your appeal. It was very moving. Guilty.', rule: 'sentence' },
  bell: { name: 'The Bell Above Water', icon: 'kettle', type: 'machina', signature: 'machina', life: 1.05, damage: 0.95, pattern: ['attack', 'guard', 'big'], hidden: ['guard'], line: 'Sorry. Was that loud?', rule: 'tolling' },
  net: { name: 'Old Net and a Bigger Catch', icon: 'hook', type: 'physical', signature: 'umbra', life: 1, damage: 1, effect: 'bleed', chance: 0.25, pattern: ['attack', 'summon', 'flurry', 'big'], hidden: ['summon'], line: 'Bigger than the last one. I might keep it.', rule: 'tangled' },
  room: { name: 'The Room Next Door', icon: 'mask', type: 'umbra', signature: 'umbra', life: 1, damage: 0.95, effect: 'dread', chance: 0.4, pattern: ['attack', 'inflict', 'flurry', 'big'], hidden: ['inflict'], line: 'You’ll find it’s just the same in here. Breathe in.', rule: 'stale' },
  grandmother: { name: 'Grandmother Third Helping', icon: 'kettle', type: 'devotion', signature: 'devotion', life: 1.05, damage: 0.95, pattern: ['attack', 'mend', 'flurry', 'big'], hidden: ['mend'], line: 'Back already, and still so thin. Nobody counts in this house.', rule: 'seconds' },
  scale: { name: 'The Corrected Scale', icon: 'scale', type: 'physical', signature: 'machina', life: 1, damage: 1, pattern: ['attack', 'flurry', 'guard', 'big'], hidden: ['guard'], line: 'There was one mistake. It has been found. It was you.', rule: 'balance' },
  rewound: { name: 'The Rewound', icon: 'snake', type: 'umbra', signature: 'umbra', life: 0.8, damage: 1, effect: 'poison', chance: 0.25, pattern: ['attack', 'flurry', 'inflict', 'big'], hidden: ['inflict'], line: 'We’ve done this before. You were better the first time.', rule: 'rewind' },
  winter: { name: 'The Second Winter', icon: 'ice', type: 'primal', signature: 'primal', life: 0.95, damage: 0.95, effect: 'chill', chance: 0.3, pattern: ['attack', 'attack', 'inflict', 'big'], hidden: ['inflict'], line: 'The first one was practice.', rule: 'deepCold' },
} satisfies Record<string, Boss>;
export type RemixId = keyof typeof REMIXES;
export const REMIX_IDS = Object.keys(REMIXES) as RemixId[];
/** Never one of the last few you beat (BR4 a). */
export const REMIX_MEMORY = 5;
export const DEEP_GUARDIANS = {
  mapmaker: { name: 'The Mapmaker', icon: 'scroll', guardian: true, type: 'machina', signature: 'machina', life: 1.1, damage: 1, pattern: ['attack', 'flurry', 'guard', 'big', 'attack', 'summon', 'attack', 'big'], hidden: ['guard', 'summon'], line: 'You’re standing on a part I haven’t drawn.', rule: 'redrawn' },
  ahead: { name: 'The One Who Went Ahead', icon: 'you', guardian: true, type: 'umbra', signature: 'umbra', life: 1.1, damage: 1, effect: 'dread', chance: 0.5, pattern: ['attack', 'drain', 'flurry', 'big', 'attack', 'inflict', 'flurry', 'big'], hidden: ['drain', 'inflict'], line: 'I got this far too. The trick is not getting any further.', rule: 'packed' },
} satisfies Record<string, Boss>;
/** The heart's guardian: one boss in three phases, each a third of its life (HG1 a, HG2 a). */
export const HEART: readonly [Boss, Boss, Boss] = [
  { name: 'The Safekeeper', icon: 'keeper', guardian: true, type: 'machina', signature: 'machina', life: 1.5, damage: 1, pattern: ['attack', 'guard', 'flurry', 'big'], hidden: [], line: 'You told me to let nobody in. You were very clear about you.', rule: 'glaze' },
  { name: 'The Safekeeper', icon: 'keeper', guardian: true, type: 'devotion', signature: 'devotion', life: 1.5, damage: 1, pattern: ['summon', 'attack', 'mend', 'big'], hidden: [], line: 'I’ve asked some people to help you leave.', rule: 'idols' },
  { name: 'The Safekeeper', icon: 'keeper', guardian: true, type: 'umbra', signature: 'umbra', life: 1.5, damage: 1, effect: 'dread', chance: 0.5, pattern: ['attack', 'inflict', 'flurry', 'big'], hidden: [], line: 'Fine. Take it. See if it still fits.', rule: 'fury' },
];
export const HEART_BEATEN = 'I kept it dry. I want that written down.';
export type DeepBossId = RemixId | keyof typeof DEEP_GUARDIANS | 'heart';
export const deepBoss = (id: DeepBossId): Boss => (id === 'heart' ? HEART[0] : ({ ...REMIXES, ...DEEP_GUARDIANS } as Record<string, Boss>)[id]!);
/** The bosses that never change floors. */
export const FIXED_BOSS: Partial<Record<number, DeepBossId>> = { 80: 'mapmaker', 90: 'ahead', 100: 'heart' };

// ---------- Invasion (docs/gdd/0.3/invasion.md) ----------
export type InvaderId = 'surveyors' | 'stars' | 'grinders' | 'hounds';
/** Heavenly groups: rare groups that appear nowhere else. */
export const INVADERS: Record<InvaderId, Enemy> = {
  surveyors: { name: 'Cloud Surveyors', icon: 'scroll', type: 'devotion', life: 1.05, damage: 0.9, pattern: HEALERS },
  stars: { name: 'Fallen Stars', icon: 'star', type: 'primal', life: 0.9, damage: 1.1, effect: 'burn', chance: 0.35, pattern: AFFLICTERS },
  grinders: { name: 'Moon Grinders', icon: 'moon', type: 'machina', life: 1.1, damage: 0.9, pattern: WARDERS },
  hounds: { name: 'Eclipse Hounds', icon: 'fang', type: 'umbra', life: 0.95, damage: 1, effect: 'dread', chance: 0.5, pattern: AFFLICTERS },
};
export const INVADER_IDS = Object.keys(INVADERS) as InvaderId[];
export const RETINUE: Enemy[] = [
  { name: 'Feathered Porters', icon: 'claw', type: 'physical', life: 1.1, damage: 1 },
  { name: 'Comet Slingers', icon: 'bow', type: 'physical', ranged: true, life: 0.85, damage: 1.2 },
];
