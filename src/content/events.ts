// The 20 events (docs/gdd/events.md), built from shared parts. Titles are working titles and the lines are
// placeholders until the narrative pass. Every choice's effect text is made from its parts, so the two can't drift.
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import type { GodId } from './characters';
import { BOONS, CURSES, godTheme, type BoonId, type CurseId } from './effects';
import type { ThemeId } from './regions';

type Size = 'small' | 'large';

export type Part =
  | { k: 'gold'; size: Size }
  | { k: 'pay'; size: Size }
  | { k: 'item'; n?: number; good?: boolean }
  | { k: 'heal'; pct: number }
  | { k: 'hurt'; pct: number }
  | { k: 'scout' }
  | { k: 'bless'; god: GodId | 'random' }
  | { k: 'boon'; id: BoonId }
  | { k: 'curse'; id: CurseId | 'random' }
  | { k: 'lift' }
  | { k: 'shard' }
  | { k: 'bossWeak' }
  /** Everything after a fight in the list is paid once it's won. */
  | { k: 'fight'; elite?: boolean }
  | { k: 'gamble'; chance: number; win: Part[]; lose: Part[] };

/** What a locked choice needs in the party. 'shown' is the god the event itself follows (the Pilgrim). */
export type Need = { god: GodId | 'shown' } | { cls: 'str' | 'agi' | 'int' };

export interface EventChoice { label: string; needs?: Need; parts: Part[] }
export interface EventDef {
  id: string;
  title: string;
  line: string;
  /** Missing = a general event. */
  theme?: ThemeId;
  /** The event follows a god, rolled when it comes up and shown. */
  followsGod?: boolean;
  choices: EventChoice[];
}

const gold = (size: Size): Part => ({ k: 'gold', size });
const pay = (size: Size): Part => ({ k: 'pay', size });
const item: Part = { k: 'item' };
const good: Part = { k: 'item', good: true };
const heal = (pct: number): Part => ({ k: 'heal', pct });
const hurt = (pct: number): Part => ({ k: 'hurt', pct });
const scout: Part = { k: 'scout' };
const bless = (god: GodId | 'random'): Part => ({ k: 'bless', god });
const boon = (id: BoonId): Part => ({ k: 'boon', id });
const curse = (id: CurseId | 'random'): Part => ({ k: 'curse', id });
const lift: Part = { k: 'lift' };
const weak: Part = { k: 'bossWeak' };
const fight: Part = { k: 'fight' };
const elite: Part = { k: 'fight', elite: true };

export const EVENTS: EventDef[] = [
  // ---------------- general ----------------
  { id: 'abandoned-camp', title: 'The Abandoned Camp', line: 'A camp, left in a hurry.', choices: [
    { label: 'Search the packs', parts: [item] },
    { label: 'Rest by the cold fire', parts: [heal(0.3)] },
    { label: 'Follow the tracks', needs: { god: 'primal' }, parts: [item, boon('bounty')] },
  ] },
  { id: 'toll-keeper', title: 'The Toll Keeper', line: 'Someone stands in the passage with a hand out.', choices: [
    { label: 'Pay', parts: [pay('small'), scout] },
    { label: 'Refuse', parts: [fight, scout] },
    { label: 'Slip past unseen', needs: { god: 'umbra' }, parts: [scout, gold('small')] },
  ] },
  { id: 'bleeding-altar', title: 'The Bleeding Altar', line: 'The stone is wet, and warm.', choices: [
    { label: 'Offer blood', parts: [hurt(0.2), bless('random')] },
    { label: 'Walk past', parts: [] },
    { label: 'Consecrate it', needs: { god: 'devotion' }, parts: [bless('devotion'), heal(0.2)] },
  ] },
  { id: 'sealed-vault', title: 'The Sealed Vault', line: 'A heavy door, and scratches around the lock.', choices: [
    { label: 'Pry it open', parts: [item, curse('weary')] },
    { label: 'Leave it', parts: [] },
    { label: 'Break it down', needs: { cls: 'str' }, parts: [good] },
  ] },
  { id: 'gambler', title: 'The Gambler', line: 'Three cups, one coin, and a smile.', choices: [
    { label: 'Bet', parts: [pay('small'), { k: 'gamble', chance: 0.5, win: [gold('large')], lose: [] }] },
    { label: 'Decline', parts: [] },
    { label: 'Cheat', needs: { cls: 'agi' }, parts: [gold('large')] },
  ] },
  { id: 'whispering-tome', title: 'The Whispering Tome', line: 'The pages turn on their own.', choices: [
    { label: 'Read it', parts: [boon('bounty'), curse('unlucky')] },
    { label: 'Burn it', parts: [lift] },
    { label: 'Decipher it', needs: { cls: 'int' }, parts: [boon('bounty'), boon('keenEye')] },
  ] },
  { id: 'broken-automaton', title: 'The Broken Automaton', line: 'One eye still glows.', choices: [
    { label: 'Salvage it', parts: [item] },
    { label: 'Leave it', parts: [] },
    { label: 'Wake it', needs: { god: 'machina' }, parts: [bless('machina'), scout] },
  ] },
  { id: 'wounded-pilgrim', title: 'The Wounded Pilgrim', line: 'A traveler sits against the wall, breathing hard.', followsGod: true, choices: [
    { label: 'Share your supplies', parts: [pay('small'), boon('vigor')] },
    { label: 'Ignore them', parts: [] },
    { label: 'Pray together', needs: { god: 'shown' }, parts: [heal(0.3), { k: 'shard' }] },
  ] },
  // ---------------- Lowmere ----------------
  { id: 'sunken-chest', title: 'The Sunken Chest', theme: 'mire', line: 'A lid, just under the black water.', choices: [
    { label: 'Wade in', parts: [hurt(0.15), item] },
    { label: 'Leave it', parts: [] },
    { label: 'Draw it out with a spell', needs: { cls: 'int' }, parts: [good] },
  ] },
  { id: 'witchs-hut', title: "The Witch's Hut", theme: 'mire', line: 'Smoke from a crooked chimney.', choices: [
    { label: 'Buy a draught', parts: [pay('small'), heal(0.4)] },
    { label: 'Raid the hut', parts: [fight, good] },
    { label: 'Trade herbs', needs: { god: 'primal' }, parts: [bless('primal'), heal(0.2)] },
  ] },
  // ---------------- Cinderhall ----------------
  { id: 'furnace-valve', title: 'The Furnace Valve', theme: 'foundry', line: 'The pipe shakes. The needle is in the red.', choices: [
    { label: 'Open it', parts: [hurt(0.15), weak] },
    { label: 'Leave it', parts: [] },
    { label: 'Wrench it shut', needs: { cls: 'str' }, parts: [weak] },
  ] },
  { id: 'scrap-heap', title: 'The Scrap Heap', theme: 'foundry', line: 'Sharp edges, and something shining underneath.', choices: [
    { label: 'Dig through it', parts: [item, curse('exposed')] },
    { label: 'Leave it', parts: [] },
    { label: 'Sort it properly', needs: { god: 'machina' }, parts: [{ k: 'item', n: 2 }] },
  ] },
  // ---------------- Hollowmarch ----------------
  { id: 'open-grave', title: 'The Open Grave', theme: 'crypt', line: 'The earth is fresh. The coffin is not.', choices: [
    { label: 'Rob it', parts: [gold('large'), curse('haunted')] },
    { label: 'Rebury it', parts: [heal(0.2)] },
    { label: 'Say the rites', needs: { god: 'devotion' }, parts: [bless('devotion'), lift] },
  ] },
  { id: 'ossuary-door', title: 'The Ossuary Door', theme: 'crypt', line: 'A door of bones, shut from the inside.', choices: [
    { label: 'Force it', parts: [elite, good] },
    { label: 'Leave it', parts: [] },
    { label: 'Speak with the dead', needs: { god: 'umbra' }, parts: [scout, boon('bounty')] },
  ] },
  // ---------------- Greenmaw ----------------
  { id: 'hunters-snare', title: "The Hunter's Snare", theme: 'wildwood', line: 'A beast hangs in the rope, watching.', choices: [
    { label: 'Free the beast', parts: [boon('vigor')] },
    { label: 'Take the bait', parts: [gold('small'), fight] },
    { label: 'Calm it', needs: { god: 'primal' }, parts: [bless('primal'), scout] },
  ] },
  { id: 'old-tree', title: 'The Old Tree', theme: 'wildwood', line: 'It was here before the maze.', choices: [
    { label: 'Climb it', parts: [hurt(0.1), scout] },
    { label: 'Rest in its roots', parts: [heal(0.3), curse('sluggish')] },
    { label: 'Climb to the crown', needs: { cls: 'agi' }, parts: [boon('keenEye')] },
  ] },
  // ---------------- Vesperhold ----------------
  { id: 'reliquary', title: 'The Reliquary', theme: 'sanctum', line: 'Gold and glass, and no guard in sight.', choices: [
    { label: 'Take the relic', parts: [good, curse('unlucky')] },
    { label: 'Pray', parts: [heal(0.2)] },
    { label: 'Receive it', needs: { god: 'devotion' }, parts: [good] },
  ] },
  { id: 'trial', title: 'The Trial', theme: 'sanctum', line: 'The bench is full. The dock is empty.', choices: [
    { label: 'Stand trial', parts: [elite, weak] },
    { label: 'Pay the indulgence', parts: [pay('large'), bless('random')] },
    { label: 'Fix the judging wheel', needs: { god: 'machina' }, parts: [weak, gold('small')] },
  ] },
  // ---------------- Nightwell ----------------
  { id: 'mirror-pool', title: 'The Mirror Pool', theme: 'abyss', line: 'The reflections move a moment too late.', choices: [
    { label: 'Look in', parts: [{ k: 'gamble', chance: 0.5, win: [bless('random')], lose: [curse('random')] }] },
    { label: 'Walk on', parts: [] },
    { label: 'Step through', needs: { god: 'umbra' }, parts: [bless('umbra'), good] },
  ] },
  { id: 'voice-in-the-dark', title: 'The Voice in the Dark', theme: 'abyss', line: 'It knows a name. It might be yours.', choices: [
    { label: 'Follow it', parts: [boon('bounty'), curse('frail')] },
    { label: 'Light a torch', parts: [pay('small'), lift] },
    { label: 'Stalk it', needs: { cls: 'agi' }, parts: [good] },
  ] },
];

export const eventDef = (id: string): EventDef | undefined => EVENTS.find((e) => e.id === id);

export const goldOf = (size: Size, tier: number) => (size === 'small' ? T.events.smallGold : T.events.largeGold) * tier;

/** Gold a choice asks for up front. */
export function priceOf(c: EventChoice, tier: number): number {
  return c.parts.reduce((a, x) => a + (x.k === 'pay' ? goldOf(x.size, tier) : 0), 0);
}

const usesBossWeak = (e: EventDef) => e.choices.some((c) => c.parts.some((x) => x.k === 'bossWeak'));

/**
 * Which event comes up (Q16 b): 3 in 4 from the region's own pool (general plus its theme), 1 in 4 from the other
 * themes. None repeats in a run until every one that can show up here has been seen (Q17 a); `seen` is updated.
 * B6 a: events that weaken the boss don't come up in a region that ends in a Warden.
 */
export function drawEvent(rng: Rng, theme: ThemeId, warden: boolean, seen: string[]): EventDef {
  const can = EVENTS.filter((e) => !(warden && usesBossWeak(e)));
  let left = can.filter((e) => !seen.includes(e.id));
  if (!left.length) {
    const last = seen.at(-1);
    for (const e of can) { const i = seen.indexOf(e.id); if (i >= 0) seen.splice(i, 1); }
    left = can.filter((e) => e.id !== last);
  }
  const own = left.filter((e) => !e.theme || e.theme === theme);
  const other = left.filter((e) => e.theme && e.theme !== theme);
  const pickOwn = rng.chance(T.maze.ownEventChance);
  const pool = (pickOwn ? own : other).length ? (pickOwn ? own : other) : (pickOwn ? other : own);
  const e = rng.pick(pool);
  seen.push(e.id);
  return e;
}

export const CLASS_NAME = { str: 'Vanguard', agi: 'Skirmisher', int: 'Adept' } as const;

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** A part in words, with the numbers it has now (tier, the party's Gold bonus). */
export function partText(x: Part, tier: number, gold: (n: number) => number): string {
  switch (x.k) {
    case 'gold': return `+${gold(goldOf(x.size, tier))} Gold`;
    case 'pay': return `−${goldOf(x.size, tier)} Gold`;
    case 'item': return x.n && x.n > 1 ? `${x.n} items` : x.good ? 'a good item (Rare or better)' : 'an item';
    case 'heal': return `heal ${pct(x.pct)}`;
    case 'hurt': return `−${pct(x.pct)} HP for everyone`;
    case 'scout': return `Scout ahead (shows the next ${T.events.scoutForks} forks)`;
    case 'bless': return x.god === 'random' ? 'a random god blessing' : `the ${godTheme(x.god)} blessing`;
    case 'boon': return `${BOONS[x.id].name} (${BOONS[x.id].text()})`;
    case 'curse': return x.id === 'random' ? 'a random curse' : `the ${CURSES[x.id].name} curse (${CURSES[x.id].text()})`;
    case 'lift': return 'lifts your oldest curse';
    case 'shard': return '+1 Relic Shard';
    case 'bossWeak': return `the region's boss starts with ${pct(T.effects.bossWeak)} less HP`;
    case 'fight': return x.elite ? 'an Elite fight' : 'a fight';
    case 'gamble': {
      const win = partsText(x.win, tier, gold);
      return x.lose.length ? `${pct(x.chance)} ${win}, ${pct(1 - x.chance)} ${partsText(x.lose, tier, gold)}` : `${pct(x.chance)} chance: ${win}`;
    }
  }
}
export function partsText(ps: Part[], tier: number, gold: (n: number) => number): string {
  if (!ps.length) return 'nothing happens';
  // A cost or a fight comes first, then what it pays.
  return ps.map((x, i) => (i > 0 && ['pay', 'hurt', 'fight'].includes(ps[i - 1].k) ? `then ${partText(x, tier, gold)}` : partText(x, tier, gold))).join(', ');
}

