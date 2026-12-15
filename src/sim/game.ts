// The game state machine: camp, runs, nodes, fights, decision stops, levels and loot.
// Pure and deterministic: the same state + the same inputs always play out the same.
import { Battle, type LogLine } from './battle';
import { depthFactor, STEP, tierOf, xpToNext } from './formulas';
import { Rng, type RngState } from './rng';
import { generateRegion, NODE_LABEL, NOT_READY, SCRIPTED_WARDEN_DEPTH, type NodeType, type Region } from './maze';
import { activePool, activeSlots, applyLevelFixed, buildHeroUnit, canEquip, def, heroBaseStats, mainAttr, maxHpOf, newHero, passivePool, passiveSlots, syncHeroFromUnit, type Hero } from './hero';
import { buyPrice, currentItemSeq, rarityRank, RARITY_NAME, retier, rollAffix, rollItem, rollUnique, scrapValue, sellPrice, setItemSeq, type GearSlot, type Item } from './items';
import type { EncounterKind } from '../content/enemies';
import { drawTheme, themeOf, type ThemeId } from '../content/regions';
import { CHARACTERS, GODS, type GodId } from '../content/characters';
import { GOD_IDS, nextFollower, shrineMax } from '../content/shrines';
import { TUNING as T } from './tuning';

export const SAVE_VERSION = 3;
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
  | { kind: 'loot'; items: number[] };

export interface RunState {
  depth: number;
  firstRun: boolean;
  region: Region;
  stepIdx: number;
  path: NodeType[] | null; // the chosen fork path, walked node by node
  pathIdx: number;
  phase: 'travel' | 'fight' | 'stop';
  travelT: number;
  node: NodeType | null; // node being entered or fought
  autoSalvage: boolean;
  nodesCleared: number;
  /** A merchant's goods while the party is at one. */
  merchant?: Item[];
  /** Q2 a: the themes still to come before the deck is reshuffled. */
  themeDeck: ThemeId[];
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
  /** Waygate: the tier the next run starts at. */
  startTier: number;
  depthRecord: number;
  falls: number;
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
    buildings: { forge: 0, quartermaster: 0, waygate: 0 }, salvageBelow: 0, wardensBeaten: [], startTier: 1,
    depthRecord: 0, falls: 0, runs: 0, speed: 1,
    run: null, stop: null, log: [],
  };
}

export interface FightInfo { node: EncounterKind; depth: number; tier: number; level: number; firstRun: boolean; theme: ThemeId }
/** Optional listener for the headless balance runner. */
export interface GameObserver {
  fightStart?(b: Battle, info: FightInfo): void;
  fightEnd?(b: Battle, result: 'won' | 'lost', info: FightInfo): void;
}

export interface Summary { seconds: number; fights: number; xp: number; items: number; levels: number; gold: number }

/** Wraps state with the parts that live only in memory (the running fight). */
export class Game {
  rng: Rng;
  battle: Battle | null = null;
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
    this.summary = { seconds: 0, fights: 0, xp: 0, items: 0, levels: 0, gold: 0 };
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
    if (tier > 1) this.log(`The Waygate opens onto tier ${tier}${cost ? ` (−${cost} Relic Shards)` : ''}.`, 'info');
    this.log(`The party descends into the maze. Depth ${depth + 1}: the ${themeOf(this.s.run.region.theme).name}.`, 'info');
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
    // Q3 a: the scripted first run stays in the Mire (onboarding is tuned for it). Later runs draw from the deck.
    const themeDeck = prev ? [...prev.themeDeck] : [];
    const theme: ThemeId = firstRun ? 'mire' : drawTheme(this.rng, themeDeck, prev?.region.theme);
    return {
      depth, firstRun, themeDeck,
      region: generateRegion(this.rng, depth, firstRun, theme),
      stepIdx: 0, path: null, pathIdx: 0,
      phase: 'travel', travelT: this.travelTime(), node: null,
      autoSalvage: prev?.autoSalvage ?? false, nodesCleared: prev?.nodesCleared ?? 0,
    };
  }

  private travelTime(): number { return T.time.travelMin + this.rng.next() * (T.time.travelMax - T.time.travelMin); }

  /** The node the party is walking toward, or null if a fork comes next. */
  nextNode(): NodeType | null {
    const run = this.s.run;
    if (!run) return null;
    if (run.path) return run.path[run.pathIdx];
    const st = run.region.steps[run.stepIdx];
    return st && st.t === 'node' ? st.node : null;
  }

  /** What the party can see: nodes up to and including the next fork. */
  visibleAhead(): { node?: NodeType; fork?: NodeType[] }[] {
    const run = this.s.run;
    if (!run) return [];
    const out: { node?: NodeType; fork?: NodeType[] }[] = [];
    if (run.path) for (let i = run.pathIdx; i < run.path.length; i++) out.push({ node: run.path[i] }); // EO a: the chosen path is visible
    for (let i = run.stepIdx + (run.path ? 1 : 0); i < run.region.steps.length; i++) {
      const st = run.region.steps[i];
      if (st.t === 'fork') { out.push({ fork: st.paths.map((p) => p[0]) }); break; }
      out.push({ node: st.node });
    }
    return out;
  }

  private arrive(): void {
    const run = this.s.run!;
    const st = run.region.steps[run.stepIdx];
    if (!run.path && st.t === 'fork') {
      this.setStop({ kind: 'fork', options: st.paths.map((p) => p[0]) });
      return;
    }
    const node = this.nextNode()!;
    run.node = node;
    if (node === 'boss' || node === 'warden') {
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
    if (NOT_READY[node]) {
      this.log(`${NODE_LABEL[node]}: Not ready yet (coming in ${NOT_READY[node]}). The party walks on.`, 'info');
    } else if (node === 'merchant') {
      const n = this.rng.int(T.merchant.stockMin, T.merchant.stockMax);
      run.merchant = [];
      for (let i = 0; i < n; i++) run.merchant.push(rollItem(this.rng, tier));
      this.s.itemSeq = currentItemSeq();
      this.log(`A merchant spreads out ${n} wares.`, 'info');
      this.setStop({ kind: 'merchant' });
      return;
    } else if (node === 'recruit') {
      this.recruitHint(run.region.recruitGod ?? this.rng.pick(GOD_IDS));
    } else if (node === 'rest') {
      for (const id of this.s.party) {
        const h = this.s.heroes[id];
        h.hp = Math.min(maxHpOf(h), h.hp + Math.round(maxHpOf(h) * T.recovery.rest));
      }
      this.log(`Rest: the party heals ${Math.round(T.recovery.rest * 100)}% of max HP.`, 'info');
    } else if (node === 'treasure') {
      const got = this.gainGold(T.rewards.treasureGold * tier);
      const n = this.rng.int(T.rewards.treasureItemsMin, T.rewards.treasureItemsMax);
      this.log(`Treasure: ${got} Gold and ${n} items.`, 'info');
      for (let i = 0; i < n; i++) this.addLoot(this.dropItem(tier, false));
    }
    this.advanceCursor();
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
      this.log(`Depth ${depth + 1}: the ${themeOf(this.s.run.region.theme).name}.`, 'info');
    } else {
      run.phase = 'travel';
      run.travelT = this.travelTime();
    }
  }

  private setStop(stop: Stop): void {
    this.s.stop = stop;
    if (this.s.run) this.s.run.phase = 'stop';
  }

  // ---------------- stop answers ----------------
  chooseFork(i: number): void {
    const run = this.s.run;
    const st = run?.region.steps[run.stepIdx];
    if (!run || this.s.stop?.kind !== 'fork' || st?.t !== 'fork') return;
    run.path = st.paths[i];
    run.pathIdx = 0;
    this.s.stop = null;
    this.log(`The party takes the ${i === 0 ? 'left' : 'right'} path.`, 'info');
    const node = run.path[0];
    run.node = node;
    // The fork node itself is reached at once: the walk was the approach to the fork.
    if (node === 'boss' || node === 'warden') { this.setStop({ kind: 'boss', node }); return; }
    this.enterNode(node);
    this.rev++;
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
    if (!this.s.stop && this.s.run && this.s.pack.length >= packSize(this.s) && !this.s.run.autoSalvage) this.setStop({ kind: 'fullpack' });
    this.rev++;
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
    if (Object.values(this.s.pendingPoints).some((n) => n > 0)) this.s.stop = { kind: 'levelup' };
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
      b.add(buildHeroUnit(h, this.s.level));
    }
    for (const e of theme.encounter(this.rng, node, tier, run.firstRun && node === 'warden', run.depth % T.scaling.regionsPerTier)) b.add(e);
    const foes = b.units.filter((u) => u.side === 1).map((u) => u.name);
    this.log(`${NODE_LABEL[node]}: ${foes.join(', ')}.`, node === 'fight' ? 'info' : 'warn');
    this.observer?.fightStart?.(b, this.fightInfo());
    b.start();
    this.battle = b;
  }

  private endFight(result: 'won' | 'lost'): void {
    const b = this.battle!;
    const run = this.s.run!;
    const node = run.node as EncounterKind;
    const tier = tierOf(run.depth);
    this.observer?.fightEnd?.(b, result, this.fightInfo());
    this.battle = null;
    for (const u of b.units) if (u.kind === 'hero' && u.heroId) syncHeroFromUnit(this.s.heroes[u.heroId], u, b);
    if (result === 'lost') {
      this.fall(run);
      return;
    }
    if (this.summary) this.summary.fights++;
    const xp = Math.round(T.rewards.xp[node] * depthFactor(tier));
    const gold = this.gainGold(T.rewards.gold[node] * tier);
    this.log(`Victory in ${b.time.toFixed(0)} s: +${xp} XP, +${gold} Gold.`, 'kill');
    // Post-fight recovery: 10% + the regen % (Vit and gear). Fallen members get back up with it (placeholder).
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      const m = maxHpOf(h);
      const qm = this.s.buildings.quartermaster * T.economy.qmHeal;
      h.hp = Math.min(m, h.hp + Math.round(m * (T.recovery.postFight + qm + heroBaseStats(h).regen)));
    }
    const R = T.rewards;
    if (node === 'boss') { this.s.shards += R.shardsBoss; this.log(`+${R.shardsBoss} Relic Shard.`, 'info'); }
    if ((node === 'fight' || node === 'elite') && tier >= R.shardChanceFromTier && this.rng.chance(R.shardChance)) { this.s.shards += 1; this.log('+1 Relic Shard.', 'info'); }
    if (node === 'warden') { this.s.shards += R.shardsWarden; this.log(`+${R.shardsWarden} Relic Shards.`, 'info'); }
    const loot: Item[] = [];
    const bossy = node === 'boss' || node === 'warden';
    for (let i = 0; i < T.rewards.drops[node]; i++) {
      // A Warden's drops include at least one Rare or better.
      loot.push(this.dropItem(tier, bossy, node === 'warden' && i === 0 ? T.rewards.wardenMinRarity : 0));
    }
    if (node === 'warden') {
      const key = `${run.region.theme}:${tier}`;
      this.log(`The Warden falls. The way to tier ${tier + 1} is open.`, 'kill');
      if (!this.s.wardensBeaten.includes(key)) {
        this.s.wardensBeaten.push(key);
        // The first win over each theme-and-tier Warden gives a unique from the theme's pool.
        const u = rollUnique(this.rng, tier, run.region.theme);
        if (u) loot[loot.length - 1] = u;
      }
    }
    this.advanceCursor();
    for (const it of loot) this.addLoot(it);
    this.gainXp(xp);
  }

  private fall(run: RunState): void {
    this.s.falls++;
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
    return rollItem(this.rng, tier, minRarity);
  }

  private addLoot(it: Item): void {
    const run = this.s.run;
    this.s.itemSeq = currentItemSeq();
    const size = packSize(this.s);
    if (it.rarity === 'unique') {
      // Uniques are never salvaged, so one is kept even in a full pack. Notable loot stops the game.
      this.s.pack.push(it);
      this.log(`Found a unique: ${it.name}!`, 'kill');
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
      if (run && !run.autoSalvage && !this.s.stop) this.setStop({ kind: 'fullpack' });
      return;
    }
    this.s.pack.push(it);
    this.log(`Found: ${it.rarity === 'common' ? '' : `${RARITY_NAME[it.rarity]} `}${it.name}.`);
    if (this.s.pack.length >= size && run && !run.autoSalvage && !this.s.stop) this.setStop({ kind: 'fullpack' });
  }

  /** Gold from any source, with the Quartermaster's bonus. Returns what was gained. */
  private gainGold(n: number): number {
    const got = Math.round(n * (1 + this.s.buildings.quartermaster * T.economy.qmGold));
    this.s.gold += got;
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
    if (!this.s.stop && Object.values(this.s.pendingPoints).some((n) => n > 0)) this.setStop({ kind: 'levelup' });
  }

  spendPoint(heroId: string, attr: 'str' | 'agi' | 'int' | 'vit'): void {
    if ((this.s.pendingPoints[heroId] ?? 0) <= 0) return;
    this.s.pendingPoints[heroId]--;
    this.s.heroes[heroId].attrs[attr]++;
    if (attr === 'vit') this.s.heroes[heroId].hp += T.hero.perPoint.vitHp;
    this.rev++;
  }

  spendByPreset(): void {
    for (const [id, n] of Object.entries(this.s.pendingPoints)) {
      const h = this.s.heroes[id];
      h.attrs[h.preset] += n;
      if (h.preset === 'vit') h.hp += T.hero.perPoint.vitHp * n;
    }
    this.s.pendingPoints = {};
    this.finishLevelUp();
  }

  finishLevelUp(): void {
    if (this.s.stop?.kind !== 'levelup') return;
    for (const [id, n] of Object.entries(this.s.pendingPoints)) if (n > 0) this.s.heroes[id].attrs[this.s.heroes[id].preset] += n;
    this.s.pendingPoints = {};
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
      shards: it.rarity === 'unique' ? T.forge.uniqueTemperShards : 0,
    };
  }

  temperError(it: Item): string | null {
    if (this.s.run) return 'Only at camp';
    if (this.s.buildings.forge < 1) return 'Build the Forge first';
    if (it.tier >= this.currentTier()) return 'Already at the current tier';
    const c = this.temperCost(it);
    if (this.s.scrap < c.scrap) return `Needs ${c.scrap} Scrap`;
    if (this.s.shards < c.shards) return `Needs ${c.shards} Relic Shard`;
    return null;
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

  /** Reroll one affix into a new random one (not one the item already has). */
  reroll(itemId: number, idx: number): string | null {
    const it = this.findItem(itemId);
    if (!it) return 'No such item';
    const why = this.rerollError(it);
    if (why) return why;
    if (idx < 0 || idx >= it.affixes.length) return 'No such affix';
    this.s.scrap -= this.rerollCost(it);
    const others = it.affixes.filter((_, i) => i !== idx).map((a) => a.k);
    it.affixes[idx] = rollAffix(this.rng, others);
    this.log(`Rerolled an affix on ${it.name}.`, 'info');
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
    this.log(`Bought ${it.name} for ${price} Gold.`, 'info');
    this.rev++;
    return null;
  }

  sell(itemId: number): string | null {
    if (this.s.stop?.kind !== 'merchant') return 'No merchant here';
    const it = this.s.pack.find((i) => i.id === itemId);
    if (!it) return 'No such item';
    this.s.pack = this.s.pack.filter((i) => i.id !== itemId);
    const got = this.gainGold(sellPrice(it));
    this.log(`Sold ${it.name} for ${got} Gold.`, 'info');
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

  private touch(h: Hero): void {
    h.hp = Math.min(h.hp, maxHpOf(h));
    this.rev++;
  }

  equip(heroId: string, itemId: number, slot: GearSlot): string | null {
    if (!this.canEdit()) return 'Not during a fight';
    const h = this.s.heroes[heroId];
    const idx = this.s.pack.findIndex((i) => i.id === itemId);
    if (!h || idx < 0) return 'No such item';
    const it = this.s.pack[idx];
    const why = canEquip(h, it, slot);
    if (why) return why;
    const freed: Item[] = [];
    if (h.gear[slot]) freed.push(h.gear[slot]!);
    if (slot === 'main' && it.hands === 2 && h.gear.off) freed.push(h.gear.off);
    if (this.s.pack.length - 1 + freed.length > packSize(this.s)) return 'The pack is full';
    this.s.pack.splice(idx, 1);
    if (slot === 'main' && it.hands === 2) h.gear.off = undefined;
    h.gear[slot] = it;
    this.s.pack.push(...freed);
    this.touch(h);
    return null;
  }

  unequip(heroId: string, slot: GearSlot): string | null {
    if (!this.canEdit()) return 'Not during a fight';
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

  private salvageItem(it: Item, why?: string): void {
    const n = scrapValue(it);
    this.s.scrap += n;
    this.log(`${it.name} is salvaged${why ? ` (${why})` : ''}: +${n} Scrap.`);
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
