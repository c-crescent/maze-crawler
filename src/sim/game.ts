// The game state machine: camp, runs, nodes, fights, decision stops, levels and loot.
// Pure and deterministic: the same state + the same inputs always play out the same.
import { Battle, type LogLine } from './battle';
import { depthFactor, STEP, tierOf, xpToNext } from './formulas';
import { Rng, type RngState } from './rng';
import { generateRegion, NODE_LABEL, roomGod, roomKey, SCRIPTED_WARDEN_DEPTH, type NodeType, type Region } from './maze';
import { activePool, activeSlots, applyLevelFixed, buildHeroUnit, canEquip, def, heroBaseStats, mainAttr, maxHpOf, hpPerVit, newHero, passivePool, passiveSlots, syncHeroFromUnit, type Hero } from './hero';
import { AFFIXES, buyPrice, currentItemSeq, itemLabel, itemName, itemReqs, rarityRank, RARITY_NAME, reqText, retier, rollAffix, rollItem, rollMerchantItem, affixValue, rollUnique, scrapValue, sellPrice, setItemSeq, type AffixKey, type GearSlot, type Item } from './items';
import type { EncounterKind } from '../content/enemies';
import { drawTheme, themeOf, type ThemeId } from '../content/regions';
import { CHARACTERS, GODS, type GodId } from '../content/characters';
import { GOD_IDS, nextFollower, shrineMax } from '../content/shrines';
import { applyToEnemy, applyToHero, BOONS, blessingText, CURSE_IDS, CURSES, godTheme, goldBonus, noEffects, recoveryMult, xpMult, type BoonId, type CurseId, type Effects } from '../content/effects';
import { CLASS_NAME, drawEvent, eventDef, goldOf, partsText, priceOf, type EventChoice, type EventDef, type Need, type Part } from '../content/events';
import { ELITE_MODS, type EliteModId } from '../content/eliteMods';
import { DefeatRecorder, type Defeat, type Tally } from './defeat';
import { TUNING as T } from './tuning';

export const SAVE_VERSION = 6;
export const PARTY_MAX = 4;
export { scrapValue };

/** Round a cost up, ignoring rounding noise (100 × 0.9² is 81, not 81.00000000000001 → 82). */
const costUp = (n: number) => Math.ceil(n - 1e-9);

export type Building = 'forge' | 'quartermaster' | 'waygate';
export const BUILDINGS: Building[] = ['forge', 'quartermaster', 'waygate'];

/** Pack slots: 20, plus 5 per Quartermaster level. */
export function packSize(s?: GameState): number { return T.economy.packSize + (s?.buildings.quartermaster ?? 0) * T.economy.qmPackSlots; }

export type Stop =
  | { kind: 'fork'; options: NodeType[] }
  | { kind: 'boss'; node: NodeType }
  | { kind: 'levelup' }
  | { kind: 'fullpack' }
  | { kind: 'fallen' }
  | { kind: 'merchant' }
  /** Notable loot (a unique): the items found, by id. */
  | { kind: 'loot'; items: number[] }
  /** A Shrine with no follower of its god in the party: pay an offering, or walk on. */
  | { kind: 'shrine'; god: GodId }
  /** An event; its details are in run.event. */
  | { kind: 'event' };

/** The event the party is at. While one of its fights runs, `after` is what it still owes once the fight is won. */
export interface EventState { id: string; god?: GodId; after?: Part[] }

/** A room as the Ahead bar and a revealed fork show it. */
export interface RoomView { node: NodeType; god?: GodId }
export interface AheadView extends Partial<RoomView> { /** A fork, by its number of paths. */ fork?: number; /** Its paths' first rooms, if revealed. */ revealed?: RoomView[] }

/** A choice on the event card. */
export interface ChoiceView { i: number; label: string; text: string; /** What unlocked it, e.g. "Primal". */ lock?: string; /** Why it can't be taken now. */ error?: string }

/** Decision stops that can be turned off (maze.md → Turning stops off). Defeat always stops (H1). */
export type StopKey = 'fork' | 'boss' | 'levelup' | 'event' | 'loot' | 'fullpack' | 'merchant';
export const STOP_KEYS: StopKey[] = ['fork', 'boss', 'levelup', 'event', 'merchant', 'loot', 'fullpack'];
export const allStops = (): Record<StopKey, boolean> => ({ fork: true, boss: true, levelup: true, event: true, merchant: true, loot: true, fullpack: true });

/** What the party has met, for the Codex. Enemies by species; effects as "bless:primal", "frail", "vigor"… Uniques are in uniquesFound. */
export type SeenKind = 'theme' | 'enemy' | 'event' | 'effect' | 'mod';
export const nothingSeen = (): Record<SeenKind, string[]> => ({ theme: [], enemy: [], event: [], effect: [], mod: [] });

export interface RunState {
  depth: number;
  firstRun: boolean;
  region: Region;
  stepIdx: number;
  path: NodeType[] | null; // the chosen fork path, walked node by node
  pathIdx: number;
  /** Which path of the fork was taken. */
  pathChoice: number;
  phase: 'travel' | 'fight' | 'stop';
  travelT: number;
  /** How long the current walk takes in all, for the travel bar. Older saves lack it. */
  travelDur?: number;
  node: NodeType | null; // node being entered or fought
  autoSalvage: boolean;
  nodesCleared: number;
  /** A merchant's goods while the party is at one. */
  merchant?: Item[];
  /** Q2 a: the themes still to come before the deck is reshuffled. */
  themeDeck: ThemeId[];
  /** Blessings, boons and curses: until the region or the run ends. */
  effects: Effects;
  /** Forks in this region whose first rooms are shown, by step. */
  revealed: number[];
  /** Forks Foresight has already rolled for. */
  foreseen: number[];
  /** Reveals left over from a Scout ahead near the region's end: they carry into the next one (B10 a). */
  scoutCarry: number;
  event?: EventState;
  /** Events met this run, oldest first. */
  eventsSeen: string[];
  /** What the run has brought in. Runs begun before 0.9 lack it. */
  tally?: Tally;
}

export interface GameState {
  v: number;
  rng: RngState;
  itemSeq: number;
  time: number; // sim seconds played
  savedAt: number; // wall clock ms
  level: number;
  xp: number;
  heroes: Record<string, Hero>;
  unlocked: string[];
  party: string[];
  pendingPoints: Record<string, number>;
  pack: Item[];
  gold: number;
  scrap: number;
  shards: number;
  /** Shrine levels raised, per god. */
  shrines: Record<GodId, number>;
  /** Recruit hints held, per god. */
  hints: Record<GodId, number>;
  buildings: Record<Building, number>;
  /** Auto-salvage: finds of a rarity rank below this (0 = off, 1 = Commons, … 3 = up to Rare) become Scrap. */
  salvageBelow: number;
  /** Warden theme-and-tier pairs beaten, e.g. "mire:1" (each gives a unique the first time). */
  wardensBeaten: string[];
  /** Uniques ever found, kept or not (a Warden's first-win unique prefers new ones). */
  uniquesFound: string[];
  /** Which decision stops are on. Off: the stop's default is taken and the run goes on. */
  stops: Record<StopKey, boolean>;
  /** What the Codex shows. */
  seen: Record<SeenKind, string[]>;
  /** Waygate: the tier the next run starts at. */
  startTier: number;
  depthRecord: number;
  falls: number;
  /** The last defeat, for the card and the camp's line. */
  lastDefeat: Defeat | null;
  runs: number;
  speed: 1 | 2;
  run: RunState | null;
  stop: Stop | null;
  log: LogLine[];
}

export function newGame(seed = Date.now()): GameState {
  const starters = ['ravager', 'pistoleer', 'zealot'];
  const heroes: Record<string, Hero> = {};
  for (const id of ['ravager', 'pistoleer', 'zealot', 'obsidian']) heroes[id] = newHero(id);
  return {
    v: SAVE_VERSION, rng: { s: seed >>> 0 }, itemSeq: currentItemSeq(), time: 0, savedAt: Date.now(),
    level: 1, xp: 0, heroes, unlocked: starters, party: [...starters], pendingPoints: {},
    pack: [], gold: 0, scrap: 0, shards: 0,
    shrines: { primal: 0, machina: 0, devotion: 0, umbra: 0 }, hints: { primal: 0, machina: 0, devotion: 0, umbra: 0 },
    buildings: { forge: 0, quartermaster: 0, waygate: 0 }, salvageBelow: 0, wardensBeaten: [], uniquesFound: [], stops: allStops(), seen: nothingSeen(), startTier: 1,
    depthRecord: 0, falls: 0, lastDefeat: null, runs: 0, speed: 1,
    run: null, stop: null, log: [],
  };
}

export interface FightInfo { node: EncounterKind; depth: number; tier: number; level: number; firstRun: boolean; theme: ThemeId }
/** Optional listener for the headless balance runner. */
export interface GameObserver {
  fightStart?(b: Battle, info: FightInfo): void;
  fightEnd?(b: Battle, result: 'won' | 'lost', info: FightInfo): void;
  /** Maze content met: an event, or a blessing, boon or curse gained. */
  note?(kind: 'event' | 'shrine' | 'blessing' | 'boon' | 'curse' | 'lifted' | 'revealed', id: string): void;
}

export interface Summary { seconds: number; fights: number; xp: number; items: number; levels: number; gold: number; /** Names of uniques found. */ uniques: string[] }

/** Wraps state with the parts that live only in memory (the running fight). */
export class Game {
  rng: Rng;
  battle: Battle | null = null;
  private recorder: DefeatRecorder | null = null;
  /** Bumped on every change so the UI can re-render. */
  rev = 0;
  summary: Summary | null = null;
  observer?: GameObserver;

  constructor(public s: GameState) {
    this.rng = new Rng(s.rng);
    setItemSeq(s.itemSeq);
  }

  // ---------------- log ----------------
  log(text: string, kind?: LogLine['kind']): void {
    this.s.log.push({ t: this.s.time, text, kind });
    if (this.s.log.length > 300) this.s.log.splice(0, this.s.log.length - 300);
  }

  // ---------------- settings and Codex ----------------
  /** Turn a decision stop on or off. One that is already showing still waits for its answer (H4). */
  setStopOn(k: StopKey, on: boolean): void { this.s.stops[k] = on; this.rev++; }

  private markSeen(kind: SeenKind, id: string | undefined): void {
    if (id && !this.s.seen[kind].includes(id)) this.s.seen[kind].push(id);
  }

  // ---------------- time ----------------
  /** Advance by real seconds (already multiplied by speed). Stops on a decision stop. */
  advance(seconds: number): number {
    let done = 0;
    while (done + STEP <= seconds + 1e-9) {
      if (!this.s.run || this.s.stop) break;
      this.step(STEP);
      done += STEP;
    }
    this.rev++;
    return done;
  }

  /** Catch-up after time away (capped by the caller). Returns a summary. */
  catchUp(seconds: number): Summary {
    const before = { xp: this.totalXp(), items: this.s.pack.length, level: this.s.level, gold: this.s.gold };
    this.summary = { seconds: 0, fights: 0, xp: 0, items: 0, levels: 0, gold: 0, uniques: [] };
    const done = this.advance(seconds);
    const sum = this.summary;
    sum.seconds = done;
    sum.xp = this.totalXp() - before.xp;
    sum.items = Math.max(0, this.s.pack.length - before.items);
    sum.levels = this.s.level - before.level;
    sum.gold = this.s.gold - before.gold;
    this.summary = null;
    return sum;
  }

  private totalXp(): number {
    let t = this.s.xp;
    for (let l = 1; l < this.s.level; l++) t += xpToNext(l);
    return t;
  }

  private step(dt: number): void {
    const run = this.s.run;
    if (!run) return;
    this.s.time += dt;
    if (run.phase === 'travel') {
      run.travelT -= dt;
      if (run.travelT <= 0) this.arrive();
    } else if (run.phase === 'fight') {
      if (!this.battle) { this.startFight(); return; }
      this.battle.step(dt);
      if (this.battle.over) this.endFight(this.battle.over);
    }
  }

  // ---------------- runs ----------------
  canStartRun(): string | null {
    if (this.s.run) return 'A run is already going';
    if (!this.s.unlocked.length) return 'No one to send';
    return null;
  }

  startRun(): void {
    if (this.canStartRun()) return;
    // EL a: the scripted first run repeats until the first fall, so leaving early doesn't skip it.
    const firstRun = this.s.falls === 0;
    const tier = firstRun ? 1 : this.s.startTier;
    if (this.shortcutError(tier)) return;
    const cost = this.shortcutCost(tier);
    this.s.shards -= cost;
    this.s.party = this.roster().slice(0, PARTY_MAX); // the top of the roster always goes
    this.s.runs++;
    for (const id of this.s.party) this.s.heroes[id].hp = maxHpOf(this.s.heroes[id]);
    const depth = (tier - 1) * T.scaling.regionsPerTier;
    this.s.run = this.newRegionRun(depth, firstRun);
    this.s.run.tally = { fights: 0, level: this.s.level, gold: 0, items: 0 };
    this.foresee();
    if (tier > 1) this.log(`The Waygate opens onto tier ${tier}${cost ? ` (−${cost} Relic Shards)` : ''}.`, 'info');
    this.log(`The party descends into the maze. Depth ${depth + 1}: ${themeOf(this.s.run.region.theme).name}.`, 'info');
    this.rev++;
  }

  // ---------------- Waygate shortcuts (camp.md → Shortcuts) ----------------
  /** The deepest tier a shortcut reaches: Waygate level n opens tier n + 1. */
  deepestShortcut(): number { return this.s.buildings.waygate + 1; }

  /** Shards to start at a tier: free at depth 0 and 2+ tiers below the deepest shortcut, else 2 × tier. */
  shortcutCost(tier: number): number {
    if (tier <= 1 || tier <= this.deepestShortcut() - T.economy.shortcutFreeBelow) return 0;
    return T.economy.shortcutShardsPerTier * tier;
  }

  shortcutError(tier: number): string | null {
    if (tier < 1 || tier > this.deepestShortcut()) return 'No shortcut to that tier';
    const c = this.shortcutCost(tier);
    if (this.s.shards < c) return `Needs ${c} Relic Shards`;
    return null;
  }

  setStartTier(tier: number): void {
    if (this.s.run || tier < 1 || tier > this.deepestShortcut()) return;
    this.s.startTier = tier;
    this.rev++;
  }

  private newRegionRun(depth: number, firstRun: boolean, prev?: RunState): RunState {
    // Q3 a: the scripted first run stays in Lowmere (onboarding is tuned for it). Later runs draw from the deck.
    const themeDeck = prev ? [...prev.themeDeck] : [];
    const theme: ThemeId = firstRun ? 'mire' : drawTheme(this.rng, themeDeck, prev?.region.theme);
    this.markSeen('theme', theme);
    return {
      depth, firstRun, themeDeck,
      region: generateRegion(this.rng, depth, firstRun, theme),
      stepIdx: 0, path: null, pathIdx: 0, pathChoice: 0,
      effects: noEffects(), revealed: [], foreseen: [], scoutCarry: prev?.scoutCarry ?? 0, eventsSeen: [...(prev?.eventsSeen ?? [])],
      phase: 'travel', ...this.walk(), node: null,
      autoSalvage: prev?.autoSalvage ?? false, nodesCleared: prev?.nodesCleared ?? 0,
      ...(prev?.tally ? { tally: prev.tally } : {}),
    };
  }

  private travelTime(): number { return (T.time.travelMin + this.rng.next() * (T.time.travelMax - T.time.travelMin)) * (1 - this.partyBonus('fleet')); }
  private walk(): { travelT: number; travelDur: number } { const t = this.travelTime(); return { travelT: t, travelDur: t }; }

  /** The node the party is walking toward, or null if a fork comes next. */
  nextNode(): NodeType | null {
    const run = this.s.run;
    if (!run) return null;
    if (run.path) return run.path[run.pathIdx];
    const st = run.region.steps[run.stepIdx];
    return st && st.t === 'node' ? st.node : null;
  }

  /** What the party can see: nodes up to and including the next fork. */
  visibleAhead(): AheadView[] {
    const run = this.s.run;
    if (!run) return [];
    const out: AheadView[] = [];
    const room = (node: NodeType, key: string): RoomView => ({ node, god: roomGod(run.region, node, key) });
    if (run.path) for (let i = run.pathIdx; i < run.path.length; i++) out.push(room(run.path[i], roomKey(run.stepIdx, run.pathChoice, i))); // EO a: the chosen path is visible
    for (let i = run.stepIdx + (run.path ? 1 : 0); i < run.region.steps.length; i++) {
      const st = run.region.steps[i];
      if (st.t === 'fork') { out.push({ fork: st.paths.length, revealed: this.forkRooms(i) }); break; }
      out.push(room(st.node, roomKey(i)));
    }
    return out;
  }

  // ---------------- fork hints (maze.md → Fork hints) ----------------
  /** A fork's first rooms, if it's revealed. Defaults to the fork the party stands at. */
  forkRooms(step = this.s.run?.stepIdx ?? 0): RoomView[] | undefined {
    const run = this.s.run;
    const st = run?.region.steps[step];
    if (!run || st?.t !== 'fork') return undefined;
    if (!run.effects.boons.includes('keenEye') && !run.revealed.includes(step)) return undefined;
    return st.paths.map((p, j) => ({ node: p[0], god: roomGod(run.region, p[0], roomKey(step, j, 0)) }));
  }

  /** The region's forks still ahead, by step. */
  private forksAhead(): number[] {
    const run = this.s.run!;
    const out: number[] = [];
    for (let i = run.stepIdx + (run.path ? 1 : 0); i < run.region.steps.length; i++) if (run.region.steps[i].t === 'fork') out.push(i);
    return out;
  }

  /** Reveal the next n forks. What the region has no forks for carries into the next one. */
  private reveal(n: number): void {
    const run = this.s.run!;
    const ahead = this.forksAhead();
    for (const f of ahead.slice(0, n)) if (!run.revealed.includes(f)) run.revealed.push(f);
    run.scoutCarry = Math.max(run.scoutCarry, n - ahead.length);
    this.observer?.note?.('revealed', String(n));
  }

  /** A party-wide special affix (Foresight, Prospector…): every worn one adds up, to its cap (affix-plan.md → Special pool). */
  partyBonus(k: AffixKey & keyof typeof T.items.partyCaps): number {
    let c = 0;
    for (const id of this.s.party) for (const it of Object.values(this.s.heroes[id].gear)) for (const a of it?.affixes ?? []) if (a.k === k) c += affixValue(a, it!.tier);
    return Math.min(T.items.partyCaps[k], c);
  }

  /** The party's chance to foresee a fork: every worn Foresight affix adds up, to at most 100%. */
  foresight(): number { return this.partyBonus('foresight'); }

  /** Foresight rolls once per fork, when the fork comes into view (or on reaching it, if the trinket went on later). */
  private foresee(): void {
    const run = this.s.run;
    if (!run) return;
    const f = this.forksAhead()[0];
    if (f === undefined || run.foreseen.includes(f) || this.forkRooms(f)) return;
    const c = this.foresight();
    if (c <= 0) return;
    run.foreseen.push(f);
    if (!this.rng.chance(c)) return;
    run.revealed.push(f);
    this.log('Foresight: the next fork is revealed.', 'info');
  }

  private arrive(): void {
    const run = this.s.run!;
    const st = run.region.steps[run.stepIdx];
    if (!run.path && st.t === 'fork') {
      this.foresee();
      if (!this.s.stops.fork) { this.takePath(this.rng.int(0, st.paths.length - 1)); return; }
      this.setStop({ kind: 'fork', options: st.paths.map((p) => p[0]) });
      return;
    }
    const node = this.nextNode()!;
    run.node = node;
    if ((node === 'boss' || node === 'warden') && this.s.stops.boss) {
      this.setStop({ kind: 'boss', node });
      return;
    }
    this.enterNode(node);
  }

  private enterNode(node: NodeType): void {
    const run = this.s.run!;
    const tier = tierOf(run.depth);
    if (node === 'fight' || node === 'elite' || node === 'boss' || node === 'warden') {
      run.phase = 'fight';
      this.startFight();
      return;
    }
    if (node === 'shrine') {
      this.enterShrine(roomGod(run.region, 'shrine', this.currentRoom()) ?? this.rng.pick(GOD_IDS));
      return;
    }
    if (node === 'event') {
      this.enterEvent();
      return;
    }
    if (node === 'merchant' && !this.s.stops.merchant) {
      this.log('The party walks past a merchant.', 'info');
    } else if (node === 'merchant') {
      const n = this.rng.int(T.merchant.stockMin, T.merchant.stockMax);
      run.merchant = [];
      for (let i = 0; i < n; i++) run.merchant.push(rollMerchantItem(this.rng, tier, run.region.theme));
      this.s.itemSeq = currentItemSeq();
      this.log(`A merchant spreads out ${n} wares.`, 'info');
      this.setStop({ kind: 'merchant' });
      return;
    } else if (node === 'recruit') {
      this.recruitHint(run.region.recruitGod ?? this.rng.pick(GOD_IDS));
    } else if (node === 'rest') {
      this.healParty(T.recovery.rest);
      this.log(`Rest: the party heals ${Math.round(T.recovery.rest * 100)}% of max HP.`, 'info');
    } else if (node === 'treasure') {
      const got = this.gainGold(T.rewards.treasureGold * tier);
      const n = this.rng.int(T.rewards.treasureItemsMin, T.rewards.treasureItemsMax);
      this.log(`Treasure: ${got} Gold and ${n} items.`, 'info');
      for (let i = 0; i < n; i++) this.addLoot(this.dropItem(tier, false));
    }
    this.advanceCursor();
  }

  /** The room the party is in, for its god. */
  private currentRoom(): string {
    const run = this.s.run!;
    return run.path ? roomKey(run.stepIdx, run.pathChoice, run.pathIdx) : roomKey(run.stepIdx);
  }

  /** Heal everyone by a share of their max HP. */
  private healParty(share: number): void {
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      h.hp = Math.min(maxHpOf(h), h.hp + Math.round(maxHpOf(h) * share));
    }
  }

  // ---------------- blessings and curses (maze.md → Shrines, events and rests) ----------------
  /** A god's blessing. The same god's doesn't stack: the stronger one is kept. */
  private bless(god: GodId, strength: number): void {
    this.markSeen('effect', `bless:${god}`);
    const e = this.s.run!.effects;
    if ((e.blessings[god] ?? 0) >= strength) { this.log(`The party already has the ${godTheme(god)} blessing.`, 'info'); return; }
    e.blessings[god] = strength;
    this.log(`${godTheme(god)} blessing${strength < 1 ? ' (half strength)' : ''}: ${blessingText(god, strength)}, until the region ends.`, 'kill');
    this.observer?.note?.('blessing', god);
  }

  private addBoon(id: BoonId): void {
    const e = this.s.run!.effects;
    if (!e.boons.includes(id)) e.boons.push(id);
    this.log(`${BOONS[id].name}: ${BOONS[id].text()}, until the region ends.`, 'kill');
    this.observer?.note?.('boon', id);
    this.markSeen('effect', id);
  }

  private addCurse(id: CurseId): void {
    const e = this.s.run!.effects;
    if (!e.curses.includes(id)) e.curses.push(id);
    this.log(`Cursed: ${CURSES[id].name} (${CURSES[id].text()}), until the region ends.`, 'warn');
    this.observer?.note?.('curse', id);
    this.markSeen('effect', id);
  }

  /** Lift the oldest curse (B7 a). */
  private liftCurse(): void {
    const id = this.s.run!.effects.curses.shift();
    if (!id) return;
    this.log(`The ${CURSES[id].name} curse is lifted.`, 'kill');
    this.observer?.note?.('lifted', id);
  }

  /** Does anyone in the party follow this god? */
  hasFollower(god: GodId): boolean { return this.s.party.some((id) => def(id).god === god); }

  /** An offering's price at a Shrine. */
  offeringCost(): number { return T.effects.offeringGold * tierOf(this.s.run?.depth ?? 0); }

  private enterShrine(god: GodId): void {
    this.observer?.note?.('shrine', god);
    if (this.hasFollower(god)) {
      this.log(`A ${godTheme(god)} shrine answers its follower.`, 'info');
      this.shrineVisit(god, 1);
      this.advanceCursor();
    } else if (this.s.stops.event) {
      this.log(`A ${godTheme(god)} shrine. No one here follows its gods.`, 'info');
      this.setStop({ kind: 'shrine', god });
    } else this.resolveShrine(god, this.s.gold >= this.offeringCost()); // Q9 a: pay if you have the Gold
  }

  /** A blessing or an offering lifts a curse and reveals the next fork; walking on does neither. */
  private shrineVisit(god: GodId, strength: number): void {
    this.bless(god, strength);
    this.liftCurse();
    this.reveal(1);
  }

  private resolveShrine(god: GodId, pay: boolean): void {
    if (pay) {
      const c = this.offeringCost();
      this.s.gold -= c;
      this.log(`The party leaves an offering: −${c} Gold.`, 'info');
      this.shrineVisit(god, T.effects.offeringShare);
    } else this.log('The party walks on from the shrine.', 'info');
    this.advanceCursor();
  }

  /** Answer an offering. */
  answerShrine(pay: boolean): string | null {
    const st = this.s.stop;
    if (st?.kind !== 'shrine' || !this.s.run) return 'No shrine here';
    if (pay && this.s.gold < this.offeringCost()) return `Needs ${this.offeringCost()} Gold`;
    this.s.stop = null;
    this.resolveShrine(st.god, pay);
    this.checkLevelStop();
    this.rev++;
    return null;
  }

  // ---------------- events (events.md) ----------------
  private enterEvent(): void {
    const run = this.s.run!;
    const warden = run.region.steps.some((s) => s.t === 'node' && s.node === 'warden');
    const e = drawEvent(this.rng, run.region.theme, warden, run.eventsSeen);
    run.event = { id: e.id, god: e.followsGod ? this.rng.pick(GOD_IDS) : undefined };
    this.log(`Event: ${e.title}.`, 'info');
    this.observer?.note?.('event', e.id);
    this.markSeen('event', e.id);
    if (this.s.stops.event) { this.setStop({ kind: 'event' }); return; }
    this.resolveEvent(this.rng.pick(this.eventChoices().filter((c) => !c.error)).i);
  }

  private meets(n: Need, shown?: GodId): boolean {
    if ('cls' in n) return this.s.party.some((id) => def(id).cls === n.cls);
    const god = n.god === 'shown' ? shown : n.god;
    return !!god && this.hasFollower(god);
  }

  /** The event the party is at. */
  eventNow(): { def: EventDef; god?: GodId } | null {
    const ev = this.s.run?.event;
    const d = ev && eventDef(ev.id);
    return d ? { def: d, god: ev.god } : null;
  }

  /** The choices on the card. A locked one the party can't take isn't there (Q11 a); one it can't pay for is, with why (B5 a). */
  eventChoices(): ChoiceView[] {
    const ev = this.eventNow();
    if (!ev) return [];
    const tier = tierOf(this.s.run!.depth);
    const out: ChoiceView[] = [];
    ev.def.choices.forEach((c: EventChoice, i) => {
      if (c.needs && !this.meets(c.needs, ev.god)) return;
      const price = priceOf(c, tier);
      const n = c.needs;
      out.push({
        i, label: c.label, text: partsText(c.parts, tier, (x) => this.goldFor(x)),
        lock: !n ? undefined : 'cls' in n ? CLASS_NAME[n.cls] : godTheme(n.god === 'shown' ? ev.god! : n.god),
        error: this.s.gold < price ? `Needs ${price} Gold` : undefined,
      });
    });
    return out;
  }

  chooseEvent(i: number): string | null {
    if (this.s.stop?.kind !== 'event' || !this.s.run) return 'No event here';
    const c = this.eventChoices().find((x) => x.i === i);
    if (!c) return 'No such choice';
    if (c.error) return c.error;
    this.s.stop = null;
    this.resolveEvent(i);
    if (!this.battle) this.checkLevelStop();
    this.rev++;
    return null;
  }

  private resolveEvent(i: number): void {
    const run = this.s.run!;
    const c = this.eventNow()!.def.choices[i];
    this.log(`The party's choice: ${c.label}.`, 'info');
    const at = c.parts.findIndex((x) => x.k === 'fight');
    if (at < 0) {
      this.applyParts(c.parts);
      this.leaveEvent();
      return;
    }
    // What comes after the fight is saved with the run, so a reload in the middle of it still pays.
    this.applyParts(c.parts.slice(0, at));
    const f = c.parts[at] as Part & { k: 'fight' };
    run.event!.after = c.parts.slice(at + 1);
    run.node = f.elite ? 'elite' : 'fight';
    run.phase = 'fight';
    this.startFight();
  }

  private leaveEvent(): void {
    this.s.run!.event = undefined;
    this.advanceCursor();
  }

  private applyParts(parts: Part[]): void {
    const run = this.s.run!;
    const tier = tierOf(run.depth);
    for (const x of parts) {
      switch (x.k) {
        case 'gold': this.log(`+${this.gainGold(goldOf(x.size, tier))} Gold.`, 'info'); break;
        case 'pay': this.s.gold -= goldOf(x.size, tier); this.log(`−${goldOf(x.size, tier)} Gold.`, 'info'); break;
        case 'item': for (let n = 0; n < (x.n ?? 1); n++) this.addLoot(this.dropItem(tier, false, x.good ? T.events.goodRarity : 0)); break;
        case 'heal': this.healParty(x.pct); this.log(`The party heals ${Math.round(x.pct * 100)}% of max HP.`, 'info'); break;
        case 'hurt':
          // It can't kill: each is left with at least 1 HP.
          for (const id of this.s.party) { const h = this.s.heroes[id]; if (h.hp > 0) h.hp = Math.max(1, h.hp - Math.round(maxHpOf(h) * x.pct)); }
          this.log(`Everyone loses ${Math.round(x.pct * 100)}% of max HP.`, 'warn');
          break;
        case 'scout': this.reveal(T.events.scoutForks); this.log(`Scouted ahead: the next ${T.events.scoutForks} forks are revealed.`, 'info'); break;
        // A random blessing or curse prefers one the party doesn't have.
        case 'bless': this.bless(x.god === 'random' ? this.pickNew(GOD_IDS, (g) => (run.effects.blessings[g] ?? 0) >= 1) : x.god, 1); break;
        case 'boon': this.addBoon(x.id); break;
        case 'curse': this.addCurse(x.id === 'random' ? this.pickNew(CURSE_IDS, (c) => run.effects.curses.includes(c)) : x.id); break;
        case 'lift': this.liftCurse(); break;
        case 'shard': this.s.shards++; this.log('+1 Relic Shard.', 'info'); break;
        case 'bossWeak': run.effects.bossWeak = true; this.log(`The region's boss is weakened: ${Math.round(T.effects.bossWeak * 100)}% less HP.`, 'kill'); break;
        case 'gamble': {
          const won = this.rng.chance(x.chance);
          if (!won && !x.lose.length) this.log('No luck.', 'warn');
          this.applyParts(won ? x.win : x.lose);
          break;
        }
        case 'fight': break; // handled by resolveEvent
      }
    }
  }

  private pickNew<K>(all: readonly K[], has: (k: K) => boolean): K {
    const fresh = all.filter((k) => !has(k));
    return this.rng.pick(fresh.length ? fresh : all);
  }

  private advanceCursor(): void {
    const run = this.s.run;
    if (!run) return;
    run.nodesCleared++;
    run.node = null;
    if (run.path) {
      run.pathIdx++;
      if (run.pathIdx >= run.path.length) { run.path = null; run.pathIdx = 0; run.stepIdx++; }
    } else run.stepIdx++;
    if (run.stepIdx >= run.region.steps.length) {
      // Region cleared: move to the next one.
      const depth = run.depth + 1;
      this.s.depthRecord = Math.max(this.s.depthRecord, depth);
      // V6 a: if the party beats the scripted Warden, the script is over and the run goes on as a normal one.
      this.s.run = this.newRegionRun(depth, run.firstRun && depth <= SCRIPTED_WARDEN_DEPTH, run);
      if (depth % T.scaling.regionsPerTier === 0) this.log(`The party breaks through to tier ${tierOf(depth)}. Enemies grow stronger.`, 'warn');
      this.log(`Depth ${depth + 1}: ${themeOf(this.s.run.region.theme).name}.`, 'info');
      const carry = this.s.run.scoutCarry;
      this.s.run.scoutCarry = 0;
      if (carry > 0) this.reveal(carry);
    } else {
      run.phase = 'travel';
      Object.assign(run, this.walk());
    }
    this.foresee();
  }

  private setStop(stop: Stop): void {
    this.s.stop = stop;
    if (this.s.run) this.s.run.phase = 'stop';
  }

  // ---------------- stop answers ----------------
  chooseFork(i: number): void {
    if (this.s.stop?.kind !== 'fork') return;
    this.s.stop = null;
    this.takePath(i);
    this.rev++;
  }

  /** Walk down a path of the fork the party stands at. */
  private takePath(i: number): void {
    const run = this.s.run;
    const st = run?.region.steps[run.stepIdx];
    if (!run || st?.t !== 'fork') return;
    run.path = st.paths[i];
    run.pathIdx = 0;
    run.pathChoice = i;
    this.log(`The party takes the ${i === 0 ? 'left' : 'right'} path.`, 'info');
    this.foresee(); // the next fork comes into view
    const node = run.path[0];
    run.node = node;
    // The fork node itself is reached at once: the walk was the approach to the fork.
    this.enterNode(node);
  }

  confirmBoss(): void {
    if (this.s.stop?.kind !== 'boss' || !this.s.run) return;
    const node = this.s.stop.node;
    this.s.stop = null;
    this.enterNode(node);
    this.rev++;
  }

  /** Full pack: keep going, auto-salvaging new finds (salvage gives Scrap from 0.2; in 0.1 they're discarded). */
  keepGoing(): void {
    if (this.s.stop?.kind !== 'fullpack' || !this.s.run) return;
    this.s.run.autoSalvage = true;
    this.resumeAfterStop();
  }

  /** Stops raised after a node (level-up, full pack) resume the walk to the next node. */
  private resumeAfterStop(): void {
    this.s.stop = null;
    if (this.s.run) this.s.run.phase = 'travel';
    this.checkLevelStop();
    if (this.s.pack.length >= packSize(this.s)) this.packStop();
    this.rev++;
  }

  /** A full pack stops the run, unless the stop is off or the player chose to keep going: then finds are salvaged. */
  private packStop(): void {
    if (this.s.stops.fullpack && !this.s.stop && this.s.run && !this.s.run.autoSalvage) this.setStop({ kind: 'fullpack' });
  }

  /** Return to camp: the run ends and the maze shifts. Not during a fight. */
  returnToCamp(): void {
    if (!this.s.run || this.battle) return;
    this.log(`The party returns to camp from depth ${this.s.run.depth + 1}. The maze shifts.`, 'info');
    this.endRun();
  }

  private endRun(): void {
    this.s.run = null;
    this.s.startTier = Math.min(this.s.startTier, this.deepestShortcut());
    this.battle = null;
    this.s.stop = null;
    for (const h of Object.values(this.s.heroes)) h.hp = maxHpOf(h);
    this.checkLevelStop();
    this.rev++;
  }

  acknowledgeFall(): void {
    if (this.s.stop?.kind !== 'fallen') return;
    this.s.stop = null;
    this.endRun();
  }

  // ---------------- fights ----------------
  private fightInfo(): FightInfo {
    const run = this.s.run!;
    return { node: run.node as EncounterKind, depth: run.depth, tier: tierOf(run.depth), level: this.s.level, firstRun: run.firstRun, theme: run.region.theme };
  }

  private startFight(): void {
    const run = this.s.run!;
    const node = run.node as EncounterKind;
    const tier = tierOf(run.depth);
    const theme = themeOf(run.region.theme);
    const b = new Battle({ tier, rng: this.rng, ...theme.battle(), log: (l) => this.log(l.text, l.kind) });
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      if (h.hp <= 0) continue;
      const u = buildHeroUnit(h, this.s.level);
      applyToHero(u, run.effects);
      b.add(u);
    }
    for (const e of theme.encounter(this.rng, node, tier, run.firstRun && node === 'warden', run.depth % T.scaling.regionsPerTier)) { applyToEnemy(e, run.effects); b.add(e); }
    const foes = b.units.filter((u) => u.side === 1).map((u) => u.name + (u.eliteMods?.length ? ` (${u.eliteMods.map((m) => ELITE_MODS[m as EliteModId].name).join(', ')})` : ''));
    this.log(`${NODE_LABEL[node]}: ${foes.join(', ')}.`, node === 'fight' ? 'info' : 'warn');
    this.recorder = new DefeatRecorder(b, this.s.party.filter((id) => this.s.heroes[id].hp <= 0).map((id) => this.heroName(id)));
    b.observer = this.recorder;
    this.observer?.fightStart?.(b, this.fightInfo());
    this.markFoes(b);
    b.start();
    this.recorder.begin();
    this.battle = b;
  }

  private markFoes(b: Battle): void {
    for (const u of b.units) if (u.side === 1) {
      this.markSeen('enemy', u.species);
      for (const m of u.eliteMods ?? []) this.markSeen('mod', m);
    }
  }

  private endFight(result: 'won' | 'lost'): void {
    const b = this.battle!;
    const run = this.s.run!;
    const node = run.node as EncounterKind;
    const tier = tierOf(run.depth);
    this.observer?.fightEnd?.(b, result, this.fightInfo());
    this.battle = null;
    this.markFoes(b); // also those who joined later
    for (const u of b.units) if (u.kind === 'hero' && u.heroId) syncHeroFromUnit(this.s.heroes[u.heroId], u, b);
    if (result === 'lost') {
      const d = this.recorder!.summary({ depth: run.depth, theme: run.region.theme });
      if (run.tally) d.run = { ...run.tally, to: this.s.level };
      this.s.lastDefeat = d;
      this.fall(run);
      return;
    }
    if (run.tally) run.tally.fights++;
    if (this.summary) this.summary.fights++;
    const xp = Math.round(T.rewards.xp[node] * depthFactor(tier) * xpMult(run.effects) * (1 + this.partyBonus('scholar')));
    const gold = this.gainGold(T.rewards.gold[node] * tier);
    this.log(`Victory in ${b.time.toFixed(0)} s: +${xp} XP, +${gold} Gold.`, 'kill');
    const rec = recoveryMult(run.effects);
    // Post-fight recovery: 10% + the regen % (Vit and gear) + Field Medic, halved by Weary and doubled by Vigor. Fallen members get back up with it (placeholder).
    const medic = this.partyBonus('fieldMedic');
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      const m = maxHpOf(h);
      const qm = this.s.buildings.quartermaster * T.economy.qmHeal;
      h.hp = Math.min(m, h.hp + Math.round(m * (T.recovery.postFight + qm + medic + heroBaseStats(h).regen) * rec));
    }
    const R = T.rewards;
    if (node === 'boss') { this.s.shards += R.shardsBoss; this.log(`+${R.shardsBoss} Relic Shard.`, 'info'); }
    if ((node === 'fight' || node === 'elite') && tier >= R.shardChanceFromTier && this.rng.chance(R.shardChance)) { this.s.shards += 1; this.log('+1 Relic Shard.', 'info'); }
    if (node === 'warden') { this.s.shards += R.shardsWarden; this.log(`+${R.shardsWarden} Relic Shards.`, 'info'); }
    const loot: Item[] = [];
    const bossy = node === 'boss' || node === 'warden';
    // Each random elite modifier past the first drops one more item (Q3 b).
    const extra = b.units.reduce((a, u) => a + Math.max(0, (u.eliteMods?.length ?? 0) - 1), 0);
    for (let i = 0; i < T.rewards.drops[node] + extra; i++) {
      // A Warden's drops include at least one Rare or better.
      loot.push(this.dropItem(tier, bossy, node === 'warden' && i === 0 ? T.rewards.wardenMinRarity : 0));
    }
    if (node === 'warden') {
      const key = `${run.region.theme}:${tier}`;
      this.log(`The Warden falls. The way to tier ${tier + 1} is open.`, 'kill');
      if (!this.s.wardensBeaten.includes(key)) {
        this.s.wardensBeaten.push(key);
        // The first win over each theme-and-tier Warden gives a unique from the theme's pool.
        // It prefers one never found in this save, counting what dropped just now (Q22 a).
        const found = [...this.s.uniquesFound, ...loot.slice(0, -1).flatMap((it) => it.unique ?? [])];
        const u = rollUnique(this.rng, tier, run.region.theme, found);
        if (u) loot[loot.length - 1] = u;
      }
    }
    // An event's fight: now it pays what it promised.
    if (run.event) { const after = run.event.after ?? []; run.event = undefined; this.applyParts(after); }
    this.advanceCursor();
    for (const it of loot) this.addLoot(it);
    this.gainXp(xp);
  }

  private fall(run: RunState): void {
    this.s.falls++;
    if (this.s.falls === 1 && this.s.lastDefeat) this.s.lastDefeat.firstShards = T.rewards.firstFallShards;
    this.log(`The party has fallen at depth ${run.depth + 1}. The maze shifts.`, 'warn');
    if (this.s.falls === 1) { // also when it comes after a beaten scripted Warden
      this.s.shards += T.rewards.firstFallShards;
      this.log(`First fall: +${T.rewards.firstFallShards} Relic Shards. The Umbra shrine at camp can now be raised. 2× speed is unlocked.`, 'info');
    }
    this.s.run!.phase = 'stop';
    this.s.stop = { kind: 'fallen' };
  }

  // ---------------- loot ----------------
  /** A dropped item: a unique of the region's theme at a small chance (5 × from bosses), else a random one. */
  private dropItem(tier: number, boss: boolean, minRarity = 0): Item {
    const run = this.s.run;
    const chance = T.items.uniqueChance * (boss ? T.items.uniqueBossMult : 1);
    if (run && this.rng.chance(chance)) {
      const u = rollUnique(this.rng, tier, run.region.theme);
      if (u) return u;
    }
    return rollItem(this.rng, tier, minRarity, undefined, this.partyBonus('luckyFind'));
  }

  private addLoot(it: Item): void {
    if (this.s.run?.tally) this.s.run.tally.items++;
    this.s.itemSeq = currentItemSeq();
    const size = packSize(this.s);
    if (it.rarity === 'unique') {
      if (it.unique && !this.s.uniquesFound.includes(it.unique)) this.s.uniquesFound.push(it.unique);
      // Uniques are never salvaged, so one is kept even in a full pack. Notable loot stops the game.
      this.s.pack.push(it);
      this.log(`Found a unique: ${it.name}!`, 'kill');
      this.summary?.uniques.push(it.name);
      if (!this.s.stops.loot) { // it stays in the pack, and may have filled it
        if (this.s.pack.length >= size) this.packStop();
        return;
      }
      if (this.s.stop?.kind === 'loot') this.s.stop.items.push(it.id);
      else if (!this.s.stop) this.setStop({ kind: 'loot', items: [it.id] });
      return;
    }
    if (rarityRank(it.rarity) < this.s.salvageBelow) {
      this.salvageItem(it, 'auto-salvage');
      return;
    }
    if (this.s.pack.length >= size) {
      this.salvageItem(it, 'pack full');
      this.packStop();
      return;
    }
    this.s.pack.push(it);
    this.log(`Found: ${it.rarity === 'common' ? '' : `${RARITY_NAME[it.rarity]} `}${itemLabel(it)}.`);
    if (this.s.pack.length >= size) this.packStop();
  }

  /** What an amount of Gold comes to with the Quartermaster's bonus, Fortune and Prospector (they add up). */
  goldFor(n: number): number {
    return Math.round(n * (1 + this.s.buildings.quartermaster * T.economy.qmGold + (this.s.run ? goldBonus(this.s.run.effects) : 0) + this.partyBonus('prospector')));
  }

  /** Gold from any source, with bonuses. Returns what was gained. Sales don't count as the run's gain. */
  private gainGold(n: number, sale = false): number {
    const got = this.goldFor(n);
    this.s.gold += got;
    if (!sale && this.s.run?.tally) this.s.run.tally.gold += got;
    return got;
  }

  /** A recruit-hint node: a hint for that god's next shrine level, or a few Shards once the shrine is complete. */
  private recruitHint(god: GodId): void {
    const name = GODS[god].theme;
    if (this.s.shrines[god] >= shrineMax(god)) {
      this.s.shards += T.economy.hintShards;
      this.log(`Recruit hint (${name}): the shrine is complete. +${T.economy.hintShards} Relic Shards.`, 'info');
      return;
    }
    this.s.hints[god]++;
    this.log(`Recruit hint (${name}): the ${name} shrine's next level will cost less.`, 'info');
  }

  // ---------------- levels ----------------
  private gainXp(xp: number): void {
    this.s.xp += xp;
    let gained = 0;
    while (this.s.xp >= xpToNext(this.s.level)) {
      this.s.xp -= xpToNext(this.s.level);
      this.s.level++;
      gained++;
      for (const h of Object.values(this.s.heroes)) {
        applyLevelFixed(h);
        if (this.s.party.includes(h.id) && this.s.unlocked.includes(h.id)) {
          this.s.pendingPoints[h.id] = (this.s.pendingPoints[h.id] ?? 0) + T.hero.levelFree;
        } else h.attrs[h.preset] += T.hero.levelFree; // the bench follows presets
      }
    }
    if (gained) {
      this.log(`Level up! The roster is now level ${this.s.level}.`, 'kill');
      const opened = (levels: number[], kind: string) => {
        for (const n of levels) if (this.s.level >= n && this.s.level - gained < n) {
          this.log(`A new ${kind} skill slot opens. Everyone gets a free respec.`, 'info');
          for (const h of Object.values(this.s.heroes)) h.freeRespecs++;
        }
      };
      opened(T.hero.activeSlotLevels.slice(1), 'active');
      opened(T.hero.passiveSlotLevels, 'passive');
      this.checkLevelStop();
    }
  }

  private checkLevelStop(): void {
    if (this.s.stop || !Object.values(this.s.pendingPoints).some((n) => n > 0)) return;
    if (this.s.stops.levelup) this.setStop({ kind: 'levelup' });
    else this.spendPending();
  }

  /** Spend every point left by each character's preset. */
  private spendPending(): void {
    for (const [id, n] of Object.entries(this.s.pendingPoints)) {
      const h = this.s.heroes[id];
      h.attrs[h.preset] += n;
      if (h.preset === 'vit') h.hp = Math.min(maxHpOf(h), Math.round(h.hp + hpPerVit(id) * n));
    }
    this.s.pendingPoints = {};
  }

  spendPoint(heroId: string, attr: 'str' | 'agi' | 'int' | 'vit'): void {
    if ((this.s.pendingPoints[heroId] ?? 0) <= 0) return;
    this.s.pendingPoints[heroId]--;
    this.s.heroes[heroId].attrs[attr]++;
    if (attr === 'vit') { const h = this.s.heroes[heroId]; h.hp = Math.min(maxHpOf(h), Math.round(h.hp + hpPerVit(heroId))); }
    this.rev++;
  }

  spendByPreset(): void {
    this.spendPending();
    this.finishLevelUp();
  }

  finishLevelUp(): void {
    if (this.s.stop?.kind !== 'levelup') return;
    this.spendPending();
    this.resumeAfterStop();
  }

  // ---------------- shrines (camp.md → Recruitment) ----------------
  /** Hints that count toward the god's next shrine level (at most 3). */
  hintsApplied(god: GodId): number { return Math.min(T.economy.hintMax, this.s.hints[god]); }

  /** The next shrine level's Shard cost, after hints: −20% each, at most −60%. */
  shrineCost(god: GodId): number {
    const base = god === 'umbra' && this.s.shrines.umbra === 0 ? T.economy.umbraShrineCost : T.economy.shrineCost;
    return Math.max(1, Math.round(base * (1 - T.economy.hintCut * this.hintsApplied(god))));
  }

  /** Why the next level can't be raised now, or null. */
  shrineError(god: GodId): string | null {
    if (this.s.run) return 'Only at camp';
    const f = nextFollower(god, this.s.shrines[god]);
    if (!f) return 'Complete';
    if (!CHARACTERS[f.id]) return `${f.name} arrives in ${f.arrives ?? 'a later version'}`;
    const c = this.shrineCost(god);
    if (this.s.shards < c) return `Needs ${c} Relic Shards`;
    return null;
  }

  raiseShrine(god: GodId): string | null {
    const why = this.shrineError(god);
    if (why) return why;
    const f = nextFollower(god, this.s.shrines[god])!;
    this.s.shards -= this.shrineCost(god);
    this.s.hints[god] -= this.hintsApplied(god); // extra hints carry over to the next level
    this.s.shrines[god]++;
    this.join(f.id);
    this.log(`The ${GODS[god].theme} shrine is raised. The ${def(f.id).name} joins the roster.`, 'kill');
    this.rev++;
    return null;
  }

  /** 0.1 name, kept for the balance runner and tests. */
  raiseUmbraShrine(): string | null { return this.raiseShrine('umbra'); }

  /** A new follower joins at the roster level: followers not yet called level on their presets. */
  private join(id: string): void {
    if (!this.s.heroes[id]) {
      const h = newHero(id);
      for (let l = 1; l < this.s.level; l++) { applyLevelFixed(h); h.attrs[h.preset] += T.hero.levelFree; }
      // camp.md → Respec: one free respec to start, plus one for every slot opened so far (the first active one is given).
      h.freeRespecs += activeSlots(this.s.level) - 1 + passiveSlots(this.s.level);
      this.s.heroes[id] = h;
      this.s.itemSeq = currentItemSeq(); // the new starting gear used up ids
    }
    if (!this.s.unlocked.includes(id)) this.s.unlocked.push(id);
    if (this.s.party.length < PARTY_MAX && !this.s.party.includes(id)) this.s.party.push(id);
    const h = this.s.heroes[id];
    h.hp = maxHpOf(h);
  }

  // ---------------- buildings (camp.md → Buildings, Costs) ----------------
  buildCost(k: Building): { gold: number; scrap: number; record?: number } {
    const n = this.s.buildings[k] + 1;
    const E = T.economy;
    if (k === 'forge') return { gold: E.forgeGold * n * n, scrap: E.forgeScrap * n };
    if (k === 'quartermaster') return { gold: E.quartermasterGold * n * n, scrap: 0 };
    return { gold: E.waygateGold * n * n, scrap: 0, record: n * T.scaling.regionsPerTier };
  }

  buildError(k: Building): string | null {
    if (this.s.run) return 'Only at camp';
    const c = this.buildCost(k);
    if (c.record !== undefined && this.s.depthRecord < c.record) return `Needs a depth record of ${c.record + 1}`;
    if (this.s.gold < c.gold) return `Needs ${c.gold} Gold`;
    if (this.s.scrap < c.scrap) return `Needs ${c.scrap} Scrap`;
    return null;
  }

  build(k: Building): string | null {
    const why = this.buildError(k);
    if (why) return why;
    const c = this.buildCost(k);
    this.s.gold -= c.gold;
    this.s.scrap -= c.scrap;
    this.s.buildings[k]++;
    const name = { forge: 'Forge', quartermaster: 'Quartermaster', waygate: 'Waygate' }[k];
    this.log(this.s.buildings[k] === 1 ? `The ${name} is built.` : `The ${name} is now level ${this.s.buildings[k]}.`, 'kill');
    this.rev++;
    return null;
  }

  // ---------------- Forge (items-economy.md → Forge) ----------------
  /** The current tier: the deepest tier reached. Tempering raises items to it. */
  currentTier(): number { return tierOf(this.s.depthRecord); }

  private forgeMult(): number { return Math.pow(1 - T.forge.levelCut, this.s.buildings.forge); }

  /** An item in the pack or worn by anyone. */
  findItem(id: number): Item | undefined {
    const p = this.s.pack.find((i) => i.id === id);
    if (p) return p;
    for (const h of Object.values(this.s.heroes)) for (const it of Object.values(h.gear)) if (it?.id === id) return it;
    return undefined;
  }

  temperCost(it: Item): { scrap: number; shards: number } {
    return {
      scrap: costUp(T.forge.temper[it.rarity] * this.currentTier() * this.forgeMult()),
      shards: it.rarity === 'unique' ? T.forge.uniqueTemperShardsPerTier * this.currentTier() : ((T.forge.temperShards as Record<string, number>)[it.rarity] ?? 0),
    };
  }

  temperError(it: Item): string | null {
    if (this.s.run) return 'Only at camp';
    if (this.s.buildings.forge < 1) return 'Build the Forge first';
    if (it.tier >= this.currentTier()) return 'Already at the current tier';
    const c = this.temperCost(it);
    if (this.s.scrap < c.scrap) return `Needs ${c.scrap} Scrap`;
    if (this.s.shards < c.shards) return `Needs ${c.shards} Relic Shard${c.shards === 1 ? '' : 's'}`;
    return null;
  }

  /** Tempering raises an item's requirements: who wears it and wouldn't meet them at the current tier (null if nobody). */
  temperWarning(it: Item): string | null {
    const owner = Object.values(this.s.heroes).find((h) => Object.values(h.gear).some((x) => x?.id === it.id));
    if (!owner) return null;
    const after = itemReqs({ ...it, tier: this.currentTier() }).filter((q) => owner.attrs[q.attr] < q.n);
    return after.length ? `At tier ${this.currentTier()} it needs ${reqText(after)}, more than ${def(owner).name} has: it stays worn, but can't be put back on once taken off` : null;
  }

  temper(itemId: number): string | null {
    const it = this.findItem(itemId);
    if (!it) return 'No such item';
    const why = this.temperError(it);
    if (why) return why;
    const c = this.temperCost(it);
    this.s.scrap -= c.scrap;
    this.s.shards -= c.shards;
    retier(it, this.currentTier());
    this.log(`Tempered: ${it.name} is now tier ${it.tier}.`, 'info');
    for (const h of Object.values(this.s.heroes)) h.hp = Math.min(h.hp, maxHpOf(h));
    this.rev++;
    return null;
  }

  rerollCost(it: Item): number {
    const base = (T.forge.reroll as Record<string, number>)[it.rarity] ?? 0;
    return costUp(base * this.currentTier() * this.forgeMult());
  }

  rerollError(it: Item): string | null {
    if (this.s.run) return 'Only at camp';
    if (it.rarity === 'unique') return "A unique's affixes can't be changed";
    if (!it.affixes.length) return 'No affixes';
    const need = rarityRank(it.rarity); // Uncommon needs level 1, Rare 2, Epic 3
    if (this.s.buildings.forge < need) return `Needs Forge level ${need}`;
    const c = this.rerollCost(it);
    if (this.s.scrap < c) return `Needs ${c} Scrap`;
    return null;
  }

  /** Reroll one affix into a new random one of the same side (not one the item has, nor the one it replaces). */
  reroll(itemId: number, idx: number): string | null {
    const it = this.findItem(itemId);
    if (!it) return 'No such item';
    const why = this.rerollError(it);
    if (why) return why;
    if (idx < 0 || idx >= it.affixes.length) return 'No such affix';
    this.s.scrap -= this.rerollCost(it);
    // The new affix keeps the old one's side, and a trinket's special affix stays special (affix-plan.md → Forge).
    const old = AFFIXES[it.affixes[idx].k];
    const others = it.affixes.filter((_, i) => i !== idx).map((a) => a.k);
    it.affixes[idx] = rollAffix(this.rng, it, old.side, others, !!old.special, it.affixes[idx].k);
    const was = it.name;
    it.name = itemName(it);
    this.log(`Rerolled an affix on ${was}${it.name === was ? '' : `: now ${it.name}`}.`, 'info');
    for (const h of Object.values(this.s.heroes)) h.hp = Math.min(h.hp, maxHpOf(h));
    this.rev++;
    return null;
  }

  // ---------------- respec (characters.md → Levels) ----------------
  respecCost(heroId: string): number {
    return this.s.heroes[heroId].freeRespecs > 0 ? 0 : T.economy.respecGoldPerLevel * this.s.level;
  }

  respecError(heroId: string): string | null {
    if (this.s.run) return 'Only at camp';
    if (this.s.stop) return 'Finish the current choice first';
    const h = this.s.heroes[heroId];
    if (!h || !this.s.unlocked.includes(heroId)) return 'No such character';
    if (this.s.level <= 1) return 'Nothing to respec yet';
    const c = this.respecCost(heroId);
    if (this.s.gold < c) return `Needs ${c} Gold`;
    return null;
  }

  /** Give back every free attribute point; they're spent again on the level-up card. */
  respec(heroId: string): string | null {
    const why = this.respecError(heroId);
    if (why) return why;
    const h = this.s.heroes[heroId];
    const c = this.respecCost(heroId);
    if (c) this.s.gold -= c; else h.freeRespecs--;
    const fresh = newHero(heroId).attrs;
    const levels = this.s.level - 1;
    fresh[mainAttr(h)] += T.hero.levelMain * levels;
    fresh.vit += T.hero.levelVit * levels;
    h.attrs = fresh;
    this.s.pendingPoints[heroId] = T.hero.levelFree * levels;
    h.hp = maxHpOf(h);
    this.log(`${def(h).name}'s attributes are reset: ${T.hero.levelFree * levels} points to spend${c ? ` (−${c} Gold)` : ' (free respec)'}.`, 'info');
    this.s.stop = { kind: 'levelup' };
    this.rev++;
    return null;
  }

  // ---------------- merchant (items-economy.md → Merchant) ----------------
  buy(itemId: number): string | null {
    const run = this.s.run;
    if (this.s.stop?.kind !== 'merchant' || !run?.merchant) return 'No merchant here';
    const it = run.merchant.find((i) => i.id === itemId);
    if (!it) return 'Sold out';
    const price = buyPrice(it);
    if (this.s.gold < price) return `Needs ${price} Gold`;
    if (this.s.pack.length >= packSize(this.s)) return 'The pack is full';
    this.s.gold -= price;
    run.merchant = run.merchant.filter((i) => i.id !== itemId);
    this.s.pack.push(it);
    if (it.unique && !this.s.uniquesFound.includes(it.unique)) this.s.uniquesFound.push(it.unique);
    this.log(`Bought ${itemLabel(it)} for ${price} Gold.`, 'info');
    this.rev++;
    return null;
  }

  sell(itemId: number): string | null {
    if (this.s.stop?.kind !== 'merchant') return 'No merchant here';
    const it = this.s.pack.find((i) => i.id === itemId);
    if (!it) return 'No such item';
    this.s.pack = this.s.pack.filter((i) => i.id !== itemId);
    const got = this.gainGold(sellPrice(it), true);
    this.log(`Sold ${itemLabel(it)} for ${got} Gold.`, 'info');
    this.rev++;
    return null;
  }

  leaveMerchant(): void {
    const run = this.s.run;
    if (this.s.stop?.kind !== 'merchant' || !run) return;
    run.merchant = undefined;
    this.s.stop = null;
    this.advanceCursor();
    this.checkLevelStop();
    this.rev++;
  }

  /** Notable loot: the party goes on. */
  takeLoot(): void {
    if (this.s.stop?.kind !== 'loot') return;
    this.resumeAfterStop();
  }

  // ---------------- pack ----------------
  /** Auto-salvage threshold: finds below this rarity rank become Scrap (0 = off). Uniques never. */
  setSalvageBelow(rank: number): void {
    this.s.salvageBelow = Math.max(0, Math.min(3, Math.round(rank)));
    this.rev++;
  }

  /** Salvage every pack item of a rarity below `rank` (not uniques). */
  salvageBelowNow(rank: number): number {
    const go = this.s.pack.filter((i) => i.rarity !== 'unique' && rarityRank(i.rarity) < rank);
    for (const it of go) { this.s.pack = this.s.pack.filter((i) => i !== it); this.salvageItem(it); }
    this.rev++;
    return go.length;
  }

  /** Everyone unlocked, in camp order: the party first, then the bench. The top PARTY_MAX always go. */
  roster(): string[] {
    return [...this.s.party, ...this.s.unlocked.filter((id) => !this.s.party.includes(id))];
  }

  /** At camp: move a character up or down the roster; the top PARTY_MAX become the party. */
  moveInRoster(id: string, dir: -1 | 1): void {
    if (this.s.run) return;
    const r = this.roster();
    const i = r.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= r.length) return;
    [r[i], r[j]] = [r[j], r[i]];
    this.s.unlocked = r;
    this.s.party = r.slice(0, PARTY_MAX);
    this.rev++;
  }

  togglePartyMember(id: string): void {
    if (this.s.run || !this.s.unlocked.includes(id)) return;
    const i = this.s.party.indexOf(id);
    if (i >= 0) this.s.party.splice(i, 1);
    else if (this.s.party.length < PARTY_MAX) this.s.party.push(id);
    this.rev++;
  }

  setSpeed(x: 1 | 2): void { if (x === 1 || this.s.falls > 0) { this.s.speed = x; this.rev++; } }

  // ---------------- party tab (outside fights) ----------------
  canEdit(): boolean { return !this.battle; }

  /** Gear can change at any time. A fight's units are built when it starts, so during one the change takes effect after it. */
  gearPending(heroId: string): boolean { return !!this.battle?.units.some((u) => u.heroId === heroId); }

  private touch(h: Hero): void {
    h.hp = Math.min(h.hp, maxHpOf(h));
    this.rev++;
  }

  equip(heroId: string, itemId: number, slot: GearSlot): string | null {
    const h = this.s.heroes[heroId];
    const idx = this.s.pack.findIndex((i) => i.id === itemId);
    if (!h || idx < 0) return 'No such item';
    const it = this.s.pack[idx];
    const why = canEquip(h, it, slot);
    if (why) return why;
    const freed: Item[] = [];
    if (h.gear[slot]) freed.push(h.gear[slot]!);
    if (slot === 'main' && it.hands === 2 && h.gear.off) freed.push(h.gear.off);
    // Only a two-hander taking off two items adds to the pack; a one-for-one swap is fine even when it's over its size.
    if (freed.length > 1 && this.s.pack.length - 1 + freed.length > packSize(this.s)) return 'The pack is full';
    this.s.pack.splice(idx, 1);
    if (slot === 'main' && it.hands === 2) h.gear.off = undefined;
    h.gear[slot] = it;
    this.s.pack.push(...freed);
    this.touch(h);
    return null;
  }

  unequip(heroId: string, slot: GearSlot): string | null {
    const h = this.s.heroes[heroId];
    const it = h?.gear[slot];
    if (!it) return null;
    if (this.s.pack.length >= packSize(this.s)) return 'The pack is full';
    h.gear[slot] = undefined;
    this.s.pack.push(it);
    this.touch(h);
    return null;
  }

  /** Salvage an item from the pack into Scrap. */
  discard(itemId: number): void {
    const it = this.s.pack.find((i) => i.id === itemId);
    if (!it) return;
    this.s.pack = this.s.pack.filter((i) => i.id !== itemId);
    this.salvageItem(it);
    this.rev++;
  }

  /** Scrap for salvaging an item, with the party's Salvager bonus. */
  scrapFor(it: Item): number { return Math.round(scrapValue(it) * (1 + this.partyBonus('salvager'))); }

  private salvageItem(it: Item, why?: string): void {
    const n = this.scrapFor(it);
    this.s.scrap += n;
    this.log(`${itemLabel(it)} is salvaged${why ? ` (${why})` : ''}: +${n} Scrap.`);
  }

  setSkill(heroId: string, kind: 'active' | 'passive', idx: number, skillId: string | null): string | null {
    if (!this.canEdit()) return 'Not during a fight';
    const h = this.s.heroes[heroId];
    const list = kind === 'active' ? h.actives : h.passives;
    const max = kind === 'active' ? activeSlots(this.s.level) : passiveSlots(this.s.level);
    if (idx >= max) return 'That slot is locked';
    if (skillId) {
      const pool = kind === 'active' ? activePool(h) : passivePool(h);
      if (!pool.some((s) => s.id === skillId)) return 'Unknown skill';
      const dup = list.indexOf(skillId);
      if (dup >= 0) list[dup] = list[idx] ?? null; // swap
    }
    list[idx] = skillId;
    this.rev++;
    return null;
  }

  setRow(heroId: string, row: 'front' | 'back'): void {
    if (!this.canEdit()) return;
    this.s.heroes[heroId].row = row;
    this.rev++;
  }

  movePartyMember(heroId: string, dir: -1 | 1): void {
    if (!this.canEdit()) return;
    const p = this.s.party;
    const i = p.indexOf(heroId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j], p[i]];
    this.rev++;
  }

  setPreset(heroId: string, attr: 'str' | 'agi' | 'int' | 'vit'): void {
    this.s.heroes[heroId].preset = attr;
    this.rev++;
  }

  heroName(id: string): string { return def(id).name; }
}
