// The Codex's enemy entries (ui.md → Codex): what each one does, in short words and without numbers (C3 a),
// so nothing here has to follow the tuning. Keyed by the enemy's name in its region file. Placeholder text until 0.9.
import type { Role } from './enemies';
import type { ThemeId } from './regions';

export interface Beast { name: string; role: Role; row: 'front' | 'back'; text: string }
export interface BigBeast { name: string; text: string[] }
export interface RegionBeasts { family: Beast[]; elite: { name: string; text: string }; boss: BigBeast; warden: BigBeast }

const b = (name: string, role: Role, row: 'front' | 'back', text: string): Beast => ({ name, role, row, text });

export const BESTIARY: Record<ThemeId, RegionBeasts> = {
  mire: {
    family: [
      b('Bog Brute', 'bruiser', 'front', 'Its hits leave a bleed.'),
      b('Mudback', 'tank', 'front', 'When hit, it sometimes cakes itself in mud for more armor.'),
      b('Fen Witch', 'caster', 'back', "Her poison cloud covers the party's whole front row. She has no other attack."),
      b('Thorn Archer', 'archer', 'back', 'Its arrows are poisoned.'),
      b('Leech Swarm', 'special', 'front', 'Weak, and comes in pairs. It heals itself with the damage its leeches do over time.'),
      b('Bloater', 'special', 'front', 'Bursts when killed and poisons the whole front row.'),
    ],
    elite: { name: 'Toxic', text: 'Every hit adds a poison.' },
    boss: { name: 'Mire Mother', text: ['Leech Call: calls in Leech Swarms.', 'When low on HP, she floods the field: everyone takes damage that keeps growing until the fight ends.'] },
    warden: { name: 'The Drowned Titan', text: ['Toxin: each hit adds a stack of poison that lasts until cleansed.', 'Engulf: drags the healthiest front-row member under, stunned and with more Toxin.', 'Bloat: spits out Bloaters twice as its HP falls.', 'Rising Water: damage over time on the party grows the longer the fight lasts.'] },
  },
  foundry: {
    family: [
      b('Hammer Drone', 'bruiser', 'front', "Every few hits comes a heavy slam that can't be evaded."),
      b('Bulwark Engine', 'tank', 'front', 'While it stands, the enemy back row has more armor.'),
      b('Arc Coil', 'caster', 'back', 'Its lightning jumps between several party members.'),
      b('Rivet Gunner', 'archer', 'back', 'Fires fast. Each hit lowers armor for a while, and it stacks.'),
      b('Repair Bot', 'special', 'back', 'Keeps repairing the most damaged machine.'),
      b('Scrap Golem', 'special', 'front', 'The first time it falls, it pulls itself back together.'),
    ],
    elite: { name: 'Overclocked', text: 'It acts faster.' },
    boss: { name: 'The Great Furnace', text: ['Heat Wave: magic damage to the whole party. Then it vents, and takes much more damage while it does.', 'Below half HP, it calls in Repair Bots.'] },
    warden: { name: 'The Iron Colossus', text: ['Plating: very high armor. Every crit it takes knocks some of it off.', "Piston Slam: hits the whole front row and can't be evaded.", 'Assembly Line: builds Scrap Golems twice as its HP falls.', 'Overheat: it gets faster the longer the fight lasts.'] },
  },
  crypt: {
    family: [
      b('Ghoul', 'bruiser', 'front', 'Its gnawing cuts the healing its target receives.'),
      b('Bone Knight', 'tank', 'front', 'Its bone shield blocks one hit completely every few seconds.'),
      b('Lich Acolyte', 'caster', 'back', 'Drains life: it heals itself with part of its damage.'),
      b('Grave Archer', 'archer', 'back', 'Aims at the party member with the lowest HP %.'),
      b('Wailing Spirit', 'special', 'back', "Fades from time to time and can't be targeted. Its wail slows the party."),
      b('Gravedigger', 'special', 'back', 'Raises a fallen enemy as a weak zombie.'),
    ],
    elite: { name: 'Withering', text: "Each hit lowers its target's max HP until the fight ends." },
    boss: { name: 'The Hollow King', text: ['Mark of the Grave: the party member with the most HP keeps losing a share of it for a while. Ward absorbs it.', 'Below half HP, he raises every fallen enemy at once.'] },
    warden: { name: 'The Pale Sovereign', text: ['Death Grip: silences the party member with the lowest HP and drains them.', 'Grave Tide: Ghouls claw their way up twice as its HP falls.', 'Encroaching Dark: the party receives less healing the longer the fight lasts.'] },
  },
  wildwood: {
    family: [
      b('Dire Wolf', 'bruiser', 'front', 'Hits harder for every other Dire Wolf still standing.'),
      b('Ironhide Boar', 'tank', 'front', 'Charges the party member in front of it and stuns them.'),
      b('Thornspeaker', 'caster', 'back', 'Its brambles hurt two party members over time, and heal the beasts a little.'),
      b('Hunt-Marker', 'archer', 'back', 'Marks whoever deals the most damage: every beast hits them harder.'),
      b('Shadow Panther', 'special', 'front', "Hard to hit, and its attacks reach the party's back row."),
      b('Moss Shambler', 'special', 'front', 'Regenerates all the time. Cuts to healing work on it.'),
    ],
    elite: { name: 'Alpha', text: 'While it stands, every other enemy deals more damage.' },
    boss: { name: 'The Hunt-Lord', text: ['The Hunt: every enemy goes for the party member with the lowest HP % for a while. A taunt pulls them off.', 'Below half HP, he goes into a frenzy and acts faster.'] },
    warden: { name: 'The Thorn Matriarch', text: ["Rending Pounce: leaps at the back row with a hit that can't be evaded, and leaves a bleed.", 'The Pack Answers: Dire Wolves join twice as her HP falls.', 'Overgrowth: she regenerates faster the longer the fight lasts.'] },
  },
  sanctum: {
    family: [
      b('Temple Guard', 'bruiser', 'front', 'After being stunned, slowed or silenced, it hits harder for a while.'),
      b('Iron Saint', 'tank', 'front', "Immune to control. Its Rebuke forces the party's front row to target it."),
      b('Silencer', 'caster', 'back', 'Silences the party member whose skills come back fastest.'),
      b('Chainbow', 'archer', 'back', 'Its bolts slow their target, and it stacks.'),
      b('Bell-Ringer', 'special', 'back', 'Its toll delays every party skill that is on cooldown.'),
      b('Martyr', 'special', 'front', 'When killed, it heals every enemy and makes them immune to control for a moment.'),
    ],
    elite: { name: 'Unyielding', text: 'Control effects on it wear off in half the time.' },
    boss: { name: 'The Arbiter', text: ["Verdict: announced a few seconds ahead. Either no one can use skills, or no one's basic attacks work, for a while.", 'Below half HP, Judgment comes twice as often.'] },
    warden: { name: 'The High Inquisitor', text: ['Sentence: stuns whoever has dealt the most damage, who then takes more damage for a while.', 'The Choir: Martyrs step forward twice as its HP falls.', 'The Inquisition: Judgment stuns longer the longer the fight lasts.'] },
  },
  abyss: {
    family: [
      b('Gloomfang', 'bruiser', 'front', 'Its crits inflict Dread.'),
      b('Veil Hulk', 'tank', 'front', 'Crits against it do only half their extra damage.'),
      b('Void Seer', 'caster', 'back', 'Its gaze lowers the evasion of the party member who has the most.'),
      b('Shade Archer', 'archer', 'back', 'Hard to hit. Its first shot in a fight always crits.'),
      b('Flicker', 'special', 'back', "After each attack, it hides and can't be targeted for a moment."),
      b('Mirror Shade', 'special', 'front', 'The first crit it takes splits off a weaker copy.'),
    ],
    elite: { name: 'Umbral', text: 'Harder to hit.' },
    boss: { name: 'The Lightless One', text: ["Darkness: for a while, many of the party's single-target attacks miss, and the boss crits more. Area attacks and spells aren't affected.", 'Below half HP, it calls in Flickers.'] },
    warden: { name: 'The Void Maw', text: ['Umbral Lash: magic damage to the two party members with the lowest HP %. Its crits inflict Dread.', 'Shatter: Mirror Shades step out of it twice as its HP falls.', 'Eclipse: every enemy crits more the longer the fight lasts.'] },
  },
};

/** An enemy's entry text, by species. */
export function beastText(species: string | undefined): string[] {
  for (const r of Object.values(BESTIARY)) {
    const f = r.family.find((x) => x.name === species);
    if (f) return [f.text];
    for (const big of [r.boss, r.warden]) if (big.name === species) return big.text;
  }
  return [];
}

/** An elite's own theme modifier, read from its name ("Toxic Bog Brute"). */
export function eliteText(name: string, species: string | undefined): { name: string; text: string } | undefined {
  if (!species || name === species) return undefined;
  return Object.values(BESTIARY).find((r) => name === `${r.elite.name} ${species}`)?.elite;
}

export const ROLE_TEXT: Record<Role, { name: string; text: string }> = {
  bruiser: { name: 'Bruiser', text: 'hits hard up front' },
  tank: { name: 'Tank', text: 'soaks up hits' },
  caster: { name: 'Caster', text: 'magic from the back' },
  archer: { name: 'Archer', text: 'shoots from the back' },
  special: { name: 'Special', text: 'has its own trick' },
};
