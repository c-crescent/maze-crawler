// The game state machine: camp, runs, nodes, fights, decision stops, levels and loot.
// Pure and deterministic: the same state + the same inputs always play out the same.
import { Battle, type LogLine } from './battle';
import { depthFactor, STEP, tierOf, xpToNext } from './formulas';
import { Rng, type RngState } from './rng';
import { generateRegion, NODE_LABEL, NOT_READY, type NodeType, type Region } from './maze';
import { activePool, activeSlots, applyLevelFixed, buildHeroUnit, canEquip, def, maxHpOf, newHero, passivePool, passiveSlots, syncHeroFromUnit, type Hero } from './hero';
import { currentItemSeq, randomItem, setItemSeq, type Item } from './items';
import { mireEncounter, MIRE, type EncounterKind } from '../content/mire';
import { TUNING as T } from './tuning';

export const SAVE_VERSION = 1;
export const PARTY_MAX = 4;
/** Scrap per salvaged item: by rarity, × the item's tier (items-economy.md: Currencies). */
export function scrapValue(it: Item): number { return T.rewards.scrap[it.rarity] * it.tier; }
export function packSize(): number { return T.economy.packSize; }

export type Stop =
  | { kind: 'fork'; options: NodeType[] }
  | { kind: 'boss'; node: NodeType }
  | { kind: 'levelup' }
  | { kind: 'fullpack' }
  | { kind: 'fallen' };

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
  umbraShrine: number;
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
    pack: [], gold: 0, scrap: 0, shards: 0, umbraShrine: 0, depthRecord: 0, falls: 0, runs: 0, speed: 1,
    run: null, stop: null, log: [],
  };
}

export interface FightInfo { node: EncounterKind; depth: number; tier: number; level: number; firstRun: boolean }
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
    this.s.party = this.roster().slice(0, PARTY_MAX); // the top of the roster always goes
    // EL a: the scripted first run repeats until the first fall, so leaving early doesn't skip it.
    const firstRun = this.s.falls === 0;
    this.s.runs++;
    for (const id of this.s.party) this.s.heroes[id].hp = maxHpOf(this.s.heroes[id]);
    this.s.run = this.newRegionRun(0, firstRun);
    this.log(`The party descends into the maze. Depth 1: the ${MIRE.name}.`, 'info');
    this.rev++;
  }

  private newRegionRun(depth: number, firstRun: boolean, prev?: RunState): RunState {
    return {
      depth, firstRun,
      region: generateRegion(this.rng, depth, firstRun),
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
    } else if (node === 'rest') {
      for (const id of this.s.party) {
        const h = this.s.heroes[id];
        h.hp = Math.min(maxHpOf(h), h.hp + Math.round(maxHpOf(h) * T.recovery.rest));
      }
      this.log(`Rest: the party heals ${Math.round(T.recovery.rest * 100)}% of max HP.`, 'info');
    } else if (node === 'treasure') {
      const gold = T.rewards.treasureGold * tier;
      this.s.gold += gold;
      const n = this.rng.int(T.rewards.treasureItemsMin, T.rewards.treasureItemsMax);
      this.log(`Treasure: ${gold} Gold and ${n} items.`, 'info');
      for (let i = 0; i < n; i++) this.addLoot(randomItem(this.rng, tier));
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
      this.s.run = this.newRegionRun(depth, run.firstRun, run);
      this.log(`Depth ${depth + 1}: the ${MIRE.name} again (only the Mire exists in 0.1).`, 'info');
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
    if (!this.s.stop && this.s.run && this.s.pack.length >= packSize() && !this.s.run.autoSalvage) this.setStop({ kind: 'fullpack' });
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
    return { node: run.node as EncounterKind, depth: run.depth, tier: tierOf(run.depth), level: this.s.level, firstRun: run.firstRun };
  }

  private startFight(): void {
    const run = this.s.run!;
    const node = run.node as EncounterKind;
    const tier = tierOf(run.depth);
    const b = new Battle({ tier, rng: this.rng, dotMult: T.mire.dotMult, log: (l) => this.log(l.text, l.kind) });
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      if (h.hp <= 0) continue;
      b.add(buildHeroUnit(h, this.s.level));
    }
    for (const e of mireEncounter(this.rng, node, tier, run.firstRun && node === 'warden', run.depth % T.scaling.regionsPerTier)) b.add(e);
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
    const gold = T.rewards.gold[node] * tier;
    this.s.gold += gold;
    this.log(`Victory in ${b.time.toFixed(0)} s: +${xp} XP, +${gold} Gold.`, 'kill');
    // Post-fight recovery: 10% + the Vit regen %. Fallen members get back up with it (placeholder).
    for (const id of this.s.party) {
      const h = this.s.heroes[id];
      const m = maxHpOf(h);
      h.hp = Math.min(m, h.hp + Math.round(m * (T.recovery.postFight + T.hero.perPoint.vitRegen * h.attrs.vit)));
    }
    const R = T.rewards;
    if (node === 'boss') { this.s.shards += R.shardsBoss; this.log(`+${R.shardsBoss} Relic Shard.`, 'info'); }
    if ((node === 'fight' || node === 'elite') && tier >= R.shardChanceFromTier && this.rng.chance(R.shardChance)) { this.s.shards += 1; this.log('+1 Relic Shard.', 'info'); }
    if (node === 'warden') { this.s.shards += R.shardsWarden; this.log(`+${R.shardsWarden} Relic Shards.`, 'info'); }
    this.advanceCursor();
    const drops = T.rewards.drops[node];
    for (let i = 0; i < drops; i++) this.addLoot(randomItem(this.rng, tier));
    this.gainXp(xp);
  }

  private fall(run: RunState): void {
    this.s.falls++;
    this.log(`The party has fallen at depth ${run.depth + 1}. The maze shifts.`, 'warn');
    if (run.firstRun) {
      this.s.shards += T.rewards.firstFallShards;
      this.log(`First fall: +${T.rewards.firstFallShards} Relic Shards. The Umbra shrine at camp can now be raised. 2× speed is unlocked.`, 'info');
    }
    this.s.run!.phase = 'stop';
    this.s.stop = { kind: 'fallen' };
  }

  // ---------------- loot ----------------
  private addLoot(it: Item): void {
    const run = this.s.run;
    if (this.s.pack.length >= packSize()) {
      this.salvageItem(it, 'pack full');
      if (run && !run.autoSalvage && !this.s.stop) this.setStop({ kind: 'fullpack' });
      return;
    }
    this.s.pack.push(it);
    this.s.itemSeq = currentItemSeq();
    this.log(`Found: ${it.name}.`);
    if (this.s.pack.length >= packSize() && run && !run.autoSalvage && !this.s.stop) this.setStop({ kind: 'fullpack' });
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
      for (const n of T.hero.activeSlotLevels.slice(1)) if (this.s.level >= n && this.s.level - gained < n) this.log(`A new active skill slot opens.`, 'info');
      for (const n of T.hero.passiveSlotLevels) if (this.s.level >= n && this.s.level - gained < n) this.log(`A new passive skill slot opens.`, 'info');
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

  // ---------------- camp ----------------
  raiseUmbraShrine(): string | null {
    if (this.s.umbraShrine >= 1) return 'Already raised';
    const cost = T.economy.umbraShrineCost;
    if (this.s.shards < cost) return `Needs ${cost} Relic Shards`;
    this.s.shards -= cost;
    this.s.umbraShrine = 1;
    this.s.unlocked.push('obsidian');
    if (this.s.party.length < PARTY_MAX) this.s.party.push('obsidian');
    // Locked followers level with the roster on their presets, so she joins at the roster level.
    const h = this.s.heroes.obsidian;
    h.hp = maxHpOf(h);
    this.log('The Umbra shrine is raised. The Obsidian joins the roster.', 'kill');
    this.rev++;
    return null;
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

  equip(heroId: string, itemId: number, slot: 'main' | 'off' | 'armor'): string | null {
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
    if (this.s.pack.length - 1 + freed.length > packSize()) return 'The pack is full';
    this.s.pack.splice(idx, 1);
    if (slot === 'main' && it.hands === 2) h.gear.off = undefined;
    h.gear[slot] = it;
    this.s.pack.push(...freed);
    this.touch(h);
    return null;
  }

  unequip(heroId: string, slot: 'main' | 'off' | 'armor'): string | null {
    if (!this.canEdit()) return 'Not during a fight';
    const h = this.s.heroes[heroId];
    const it = h?.gear[slot];
    if (!it) return null;
    if (this.s.pack.length >= packSize()) return 'The pack is full';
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
