// The Codex's rules and terms (ui.md → Codex): always open (C2 a). Numbers come from tuning.ts. Placeholder text until 0.9.
import type { NodeType } from '../sim/maze';
import { TUNING as T } from '../sim/tuning';

const p = (n: number) => `${Math.round(n * 100)}%`;
const C = () => T.combat;

export const ROOM_TEXT: Record<NodeType, () => string> = {
  fight: () => "A group of the region's enemies.",
  elite: () => 'A tougher enemy with random modifiers, and two others. More XP, Gold and loot.',
  treasure: () => 'A loot cache.',
  rest: () => `The party heals ${p(T.recovery.rest)} of max HP.`,
  shrine: () => "With a follower of one of its gods in the party: its domain's blessing until the region ends. Without one, an offering of Gold gives half of it. Either lifts the oldest curse and shows the next fork.",
  event: () => "Something happens, and you choose what to do. Some choices open only with a certain domain's follower or class.",
  merchant: () => 'Buys and sells for Gold.',
  recruit: () => "A hint of a domain's next follower: its shrine's next level costs less. If the shrine is complete, a few Relic Shards instead.",
  boss: () => 'Ends the region.',
  warden: () => `Ends every ${T.scaling.regionsPerTier}th region. Far tougher than a boss. Beyond it, a new tier begins and enemies grow stronger.`,
};

export interface Term { name: string; text: string }
export const TERMS: { title: string; terms: () => Term[] }[] = [
  {
    title: 'Fighting',
    terms: () => [
      { name: 'Rows', text: `The front row is targeted more often than the back row. If everyone in front falls, the back row counts as the front. Melee attacks made from the back row deal ${p(1 - C().backRowMeleeMult)} less damage.` },
      { name: 'Basic attacks', text: "Every unit attacks on its weapon's timer. Wands and staffs deal magic damage." },
      { name: 'Skills', text: 'Used by themselves as soon as they are ready, in the order of their slots. A skill with nothing to do waits.' },
      { name: 'Time limit', text: `A fight that reaches ${C().timeLimit} seconds is lost.` },
      { name: 'After a fight', text: `Everyone heals ${p(T.recovery.postFight)} of max HP plus their Regen. Fallen members get back up with it.` },
      { name: 'Falling', text: 'When the whole party is down, the run ends and the maze shifts. Levels, gear and the pack are kept.' },
    ],
  },
  {
    title: 'Numbers',
    terms: () => [
      { name: 'Physical and magic', text: 'Physical damage is lowered by armor, magic damage by magic resistance. Both count for less in deeper tiers.' },
      { name: 'Crit', text: `A crit deals ×${C().critMult} damage. Crit Damage adds to that. Agility raises both.` },
      { name: 'Overcrit and red crit', text: 'Past 100% crit chance every hit crits, and the rest is the chance of an overcrit, which adds the extra damage twice. Past 200%, red crits add it three times, and so on.' },
      { name: 'Evasion', text: "The chance to avoid an attack, measured against the attacker's accuracy. The party also evades magic and area hits, at half that chance. Enemies can't evade yours, and an attack that says it can't be evaded always lands." },
      { name: 'Accuracy', text: `Agility and gear add accuracy. It cancels the target's evade chance, and whatever is left over becomes crit damage: ${C().overHitCritDmg}% for each 1% past a sure hit. Deeper tiers need more of it.` },
      { name: 'Haste', text: `Shortens cooldowns and the time between attacks, by at most ${p(C().hasteCap)}. Slow takes away from it.` },
      { name: 'Ward', text: 'A shield that takes damage before HP. It refills at the start of each fight.' },
      { name: 'Regen', text: 'A share of max HP healed after each fight, and a little during it.' },
    ],
  },
  {
    title: 'Statuses',
    terms: () => [
      { name: 'Stun', text: `Stops everything. Bosses and Wardens can't be stunned again for ${C().bossStunImmunity} seconds after one.` },
      { name: 'Silence', text: 'Stops skills. Basic attacks go on.' },
      { name: 'Disarm', text: 'Stops basic attacks. Skills go on.' },
      { name: 'Slow', text: "Takes away haste. Slows don't add up: the strongest one counts." },
      { name: 'Dread', text: 'Deals less damage.' },
      { name: 'Bleed', text: 'Physical damage every second. Armor lowers it.' },
      { name: 'Poison and fire', text: 'Magic damage every second. Magic resistance lowers it.' },
      { name: 'Taunt', text: 'Forces enemies to target the taunter. The newest taunt wins.' },
      { name: 'Cleanse', text: 'Removes damage over time, stun, silence, disarm, slow and Dread. Curses on the party stay.' },
    ],
  },
  {
    title: 'The maze and the camp',
    terms: () => [
      { name: 'Regions and tiers', text: `A run is a chain of regions, each ending in a boss. ${T.scaling.regionsPerTier} regions make a tier, and enemies only grow stronger at a new tier.` },
      { name: 'The shift', text: 'Whenever a run ends, the maze reshapes itself.' },
      { name: 'Gold', text: 'For buildings, merchants, offerings and respecs.' },
      { name: 'Scrap', text: 'From salvaged items, for the Forge.' },
      { name: 'Relic Shards', text: 'From bosses and Wardens, mainly for raising shrines, which call new followers.' },
    ],
  },
];
