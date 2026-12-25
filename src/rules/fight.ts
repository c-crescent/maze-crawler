import { ARCANE_SURGE, BUILD_TEST, ENEMY, FLASK, NO_WEAPON_CRIT, RAGE, RULES, SKILL, SUPPORT, attackShare, expectedLife, spellBenchmark, spellSpread, type EnemyRank } from '../data/numbers';
import type { Setup, Slot, SupportLevels } from '../data/builds';
import { deepBoss, HEART, INVADERS, MOVE, MOVES, REGIONS, RETINUE, RULE, TRIAL, TRIALS, type Ailment, type Boss, type Elite, type Enemy, type Move, type RuleId } from '../data/enemies';
import { skillInfo, SUPPORTS, tagsOf, workingLevel, type SkillId, type SupportId, type Tag } from '../data/skills';
import { extraLevels, makeStats, type Added, type DamageType, type Stats, type SubTag, type Weapon } from './character';
import { armourReduction, evadeChance, hitChance, shockSize, stunChance } from './formulas';
import { SHRINES } from '../data/events';
import { FLASKS, LOW_LIFE, type BonusStat, type FlaskKind } from '../data/flasks';
import { bonusesOf, bonusTotal, gainCharges, removes, restores, type Bonus } from './flasks';
import { chargesPerUse, flaskName, flaskStat, type Flask } from './items';
import { Rng } from './rng';

export interface Dot { damage: number; turns: number }
export interface Shock { size: number; turns: number }
export interface Member { id: string; life: number; maxLife: number; ward: number; bleeds: Dot[]; burns: Dot[]; debuffs: Dot[]; chill: number; stunned: boolean; shock: Shock | null }
export interface Intent { kind: Move | 'approach'; target: 'you' | 'totem'; hidden: boolean }
export interface Pack {
  id: string; rank: EnemyRank; name: string; icon: string; lane: number; ranged: boolean; distance: number;
  /** A ranged pack you've advanced to: your melee reaches it until it dies (RP3). */
  reached: boolean;
  members: Member[]; size: number; nextAt: number; actions: number; stunImmune: number; intent: Intent; type: DamageType;
  enemy: Enemy | Elite | Boss;
  guarding: boolean;
  /** Called in during the fight: worth no XP, Gold or loot. */
  summoned: boolean;
  /** Fury: how much more damage it deals by now. */
  fury: number;
  /** Big hits so far, for Pressure. */
  bigs: number;
  /** Rewind: it has come back once. */
  rewound: boolean;
  /** Flasks it has left. */
  flasks: number;
  /** Redrawn: the type it takes less of, and what each type has done to it since its last Big hit. */
  drawn: DamageType | null; hurtBy: Partial<Record<DamageType, number>>;
  /** The heart's guardian: which phase it's in, from 0. */
  phase: number; heart: boolean;
}
/** What a won fight is worth: one entry per pack you started against. */
export interface Spoil { rank: EnemyRank; level: number }
/** Statuses enemies have put on you. */
export interface Ailments { burns: Dot[]; bleeds: Dot[]; poisons: Dot[]; chill: number; shock: Shock | null; dread: number[] }
export interface Totem { levels?: SupportLevels; id: string; skill: SkillId; lane: number; front: boolean; life: number; maxLife: number; nextAt: number; turns: number; supports: readonly SupportId[]; flamewoodReady: boolean; strikes: number }
export type FightAction =
  | { kind: 'main'; target?: string; front?: boolean; lane?: number }
  | { kind: 'secondary'; index: number; target?: string; front?: boolean; lane?: number }
  | { kind: 'attack'; target?: string }
  | { kind: 'flask'; slot: number }
  | { kind: 'advance'; target?: string }
  | { kind: 'wait' }
  | { kind: 'flee' };
export type Outcome = 'won' | 'lost' | 'fled';
export type HealSource = 'flask' | 'hit' | 'kill' | 'steal' | 'regen';
/** An empty `log` shows on the screen but not in the log. */
export interface FightEvent {
  turn: number; target: string; text: string; tone: 'hit' | 'crit' | 'dot' | 'hurt' | 'heal' | 'info'; log: string;
  from?: HealSource;
  /** The belt slot a flask's healing comes from. */
  slot?: number;
  /** Hurt by an explosion, not by the skill itself. */
  splash?: boolean;
}
/** What the screen shows of a fight at one moment. */
export interface Look { now: number; packs: Pack[]; totems: Totem[]; life: number; ward: number; maxWard: number; mana: number }
export type Doing = SkillId | 'attack' | 'advance' | 'wait' | FlaskKind | Intent['kind'] | 'pound' | 'devour' | 'slam' | 'turn';
/** One part of a turn, in the order it happened: your action, one pack's, one totem's, or the start of your next turn. */
export interface Step { who: string; what: Doing; events: FightEvent[]; after: Look }
export type DamageSource = 'hits' | 'bleed' | 'burn' | 'debuff' | 'totem';
export interface Tally {
  turns: number; time: number; dealt: Record<DamageSource, number>; biggestHit: number; hits: number; misses: number; crits: number;
  taken: number; absorbed: number; blocked: number; evaded: number; healed: number; lifeFlasks: number; manaFlasks: number; manaSpent: number;
  lifeSpent: number; stuns: number; timeStunned: number; normalAttacks: number; lowestLife: number;
}
/** Raise this whenever old actions would play out differently: saved fights and replays from before are then dropped. */
export const REPLAY_VERSION = 8;
export interface Replay { v: typeof REPLAY_VERSION; seed: number; setup: Setup; actions: FightAction[] }

/** The supports on something, and the levels of these copies of them. */
interface Supported { supports: readonly SupportId[]; levels?: SupportLevels }
interface Part { type: DamageType; min: number; max: number; tag?: SubTag; fromPhysical?: boolean }
interface Strike extends Supported {
  source: DamageSource; name: string; parts: Part[]; tags: readonly Tag[]; weapon?: Weapon; crit: number; more: number;
  sureHit?: boolean; chill?: number; stun?: number; debuff?: number; bleed?: number; burn?: number; shock?: number;
}
/** Up to this many totems stand in one lane, so 6 in all (SC1 a). */
export const TOTEMS_PER_LANE = 2;

const LANES = [0, 1, 2];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export class Fight {
  readonly stats: Stats;
  readonly rng: Rng;
  readonly actions: FightAction[] = [];
  packs: Pack[] = [];
  totems: Totem[] = [];
  corpses = [0, 0, 0];
  events: FightEvent[] = [];
  /** The last action, step by step. Only kept while `recording`, which the screen turns on. */
  steps: Step[] = [];
  recording = false;
  private open: { who: string; what: Doing; from: number } | null = null;
  outcome: Outcome | null = null;

  now = 0;
  life: number;
  mana: number;
  ward: number;
  nextAt = 0;
  zeal = 0;
  rage = 0;
  steelskin = 0;
  molten = 0;
  fistWindow = 0;
  /** Your turns of Arcane Surge left. */
  surge = 0;
  /** Appetite: lifesteal you didn't need, kept as ward until the fight ends. */
  spare = 0;
  buffs: Partial<Record<SkillId, number>> = {};
  cooldowns: Partial<Record<SkillId, number>> = {};
  auras: Partial<Record<SkillId, boolean>> = {};
  /** Your belt, in order, with the charges as they are now. */
  flasks: Flask[];
  /** Flask bonuses that are still running. */
  bonuses: Bonus[] = [];
  ailments: Ailments = { burns: [], bleeds: [], poisons: [], chill: 0, shock: null, dread: [] };
  readonly spoils: Spoil[] = [];
  /** Hidden boss moves you've already seen (C2 d). */
  readonly seen = new Set<Move>();
  lifesteal: Dot[] = [];
  tally: Tally = {
    turns: 0, time: 0, dealt: { hits: 0, bleed: 0, burn: 0, debuff: 0, totem: 0 }, biggestHit: 0, hits: 0, misses: 0, crits: 0, taken: 0, absorbed: 0,
    blocked: 0, evaded: 0, healed: 0, lifeFlasks: 0, manaFlasks: 0, manaSpent: 0, lifeSpent: 0, stuns: 0, timeStunned: 0, normalAttacks: 0, lowestLife: 1,
  };

  /** You can't drink until you've acted once. */
  tangled = false;
  /** The last skill or attack that took a turn, and whether this one repeats it (In triplicate). */
  private lastUsed: SkillId | 'attack' | null = null;
  private repeats = false;

  private moltenAbsorbed = 0;
  /** You can't be stunned again until this many of your actions have passed. */
  private stunImmune = 0;
  /** A Mountain Flask lets one stun through, then none while it lasts. */
  private stunnedOnce = false;
  private idleTurns = 0;
  private attackCount = 0;
  private offhandNext = false;
  private quietTurns = 0;
  private hurtSinceTurn = false;
  private ids = 0;
  private summons = 0;
  /** Mana spent on the spell with Support: Arcane Surge since the last surge. */
  private surgeSpent = 0;
  private teacupUsed = false;

  constructor(readonly setup: Setup, readonly seed: number) {
    this.rng = new Rng(seed);
    this.stats = makeStats(setup);
    this.life = this.stats.maxLife;
    this.mana = this.stats.maxMana;
    this.ward = this.stats.maxWard;
    this.flasks = this.stats.flasks.map((x) => ({ ...x }));
    // Auras stay on between fights, so a fight starts with every aura that fits.
    for (const s of this.slots) if (this.isAura(s.skill) && !setup.aurasOff?.includes(s.skill) && this.canReserve(s)) this.auras[s.skill] = true;
    this.life = Math.min(this.lifeCap, setup.life ?? this.lifeCap);
    this.mana = this.manaCap;
    this.rage = Math.min(RAGE.max, setup.rage ?? 0);
    this.spawn();
    this.startTurn();
  }

  static replay(r: Replay): Fight {
    const f = new Fight(r.setup, r.seed);
    for (const a of r.actions) if (!f.outcome) f.act(a);
    return f;
  }
  private readonly working = new Map<string, number>();
  /** The level of one skill or support. With real gear, a skill you're short of attributes for works at a lower one (AD2 a). */
  level(id: SkillId | SupportId): number {
    let level = this.working.get(id);
    if (level === undefined) {
      level = this.setup.levels?.[id] ?? this.setup.skillLevel;
      if (this.setup.worn && !(id in SUPPORTS)) level = workingLevel(id as SkillId, level, this.stats) + extraLevels(this.stats, id as SkillId);
      this.working.set(id, level);
    }
    return level;
  }
  toReplay(): Replay {
    return { v: REPLAY_VERSION, seed: this.seed, setup: this.setup, actions: this.actions };
  }

  /** The level of a support on one skill: two skills can carry copies of different levels. */
  private supportLevel(by: Supported, id: SupportId): number {
    return by.levels?.[id] ?? this.level(id);
  }
  /** Your skills, in the order of their places. Any skill fits any place. */
  get slots(): Slot[] {
    return [...(this.setup.main ? [this.setup.main] : []), ...this.setup.secondary];
  }

  /** How many phases of the heart's guardian you've met in this fight. */
  phasesMet = 0;

  // ---------- Setting up ----------
  private id(prefix: string) {
    return `${prefix}${this.ids++}`;
  }

  private get region() {
    return REGIONS[this.setup.region ?? 'kiln'];
  }

  private spawn() {
    const { floor, fight } = this.setup;
    const size = ENEMY.packSize(floor);
    const foe = this.setup.foe ?? 0;
    const { normal, rare, elites, bosses, guardian } = this.region;
    const pick = (ranged: boolean) => {
      const list = normal.filter((e) => !!e.ranged === ranged);
      return list[this.rng.int(0, list.length - 1)]!;
    };
    const { trial, invader } = this.setup;
    if (trial) this.packs.push(this.makePack('boss', TRIALS[trial], 1, 1));
    else if (invader) this.packs.push(this.makePack('rare', INVADERS[invader], 1, 3), this.makePack('normal', RETINUE[this.rng.int(0, RETINUE.length - 1)]!, 0, size));
    if (this.packs.length) {
      for (const p of this.packs) this.spoils.push({ rank: p.rank, level: this.enemyLevel(p) });
      return;
    }
    const pack = (lane: number, n = size) => this.makePack('normal', pick(false), lane, n);
    if (fight === 'normal') {
      const n = ENEMY.packs(floor) - (floor >= 10 && this.rng.chance(0.4) ? 1 : 0);
      const lanes = n === 2 ? [0, 1] : [1, 0, 2];
      for (let i = 0; i < n; i++) {
        // About 2 in 5 normal fights bring one ranged pack, from floor 10 (when Meat Hook unlocks).
        const ranged = i === n - 1 && floor >= 10 && this.rng.chance(0.4);
        this.packs.push(this.makePack('normal', pick(ranged), lanes[i]!, size - (this.rng.chance(0.4) && size > 3 ? 1 : 0)));
      }
    } else if (fight === 'rare') this.packs.push(this.makePack('rare', rare, 1, 3), pack(0));
    else if (fight === 'elite') this.packs.push(this.makePack('elite', elites[foe % elites.length]!, 1, 1), pack(0, this.rng.int(3, 4)));
    else if (this.setup.boss) this.packs.push(this.makePack('boss', deepBoss(this.setup.boss), 1, 1));
    else this.packs.push(this.makePack('boss', foe < 0 ? guardian : bosses[foe % bosses.length]!, 1, 1));
    for (const p of this.packs) this.spoils.push({ rank: p.rank, level: this.enemyLevel(p) });
  }

  /** A boss's own rule. */
  private rule(p: Pack): RuleId | undefined {
    return p.rank === 'boss' ? (p.enemy as Boss).rule : undefined;
  }
  /** The boss, while its rule is this one. */
  private ruled(rule: RuleId): Pack | undefined {
    return this.packs.find((p) => this.rule(p) === rule);
  }
  /** Where the heart's guardian stops for its next phase, and what it can heal back to. */
  private phaseRange(p: Pack, m: Member): [number, number] {
    return p.heart ? [(m.maxLife * (2 - p.phase)) / 3, (m.maxLife * (3 - p.phase)) / 3] : [0, m.maxLife];
  }
  /** Its moves start over; burns, bleeds, poison, its guard and called packs end with the phase. */
  private nextPhase(p: Pack) {
    p.phase++;
    this.phasesMet = p.phase + 1;
    p.enemy = HEART[p.phase]!;
    p.type = p.enemy.type;
    Object.assign(p, { actions: 0, guarding: false, fury: 0 });
    for (const m of p.members) Object.assign(m, { ward: 0, bleeds: [], burns: [], debuffs: [] });
    for (const x of this.packs) if (x.summoned) for (const m of x.members) m.life = 0;
    this.summons = 0;
    this.event(p.id, 'changes', 'info', `${p.name}: “${(p.enemy as Boss).line}”`);
    this.chooseIntent(p);
  }

  private makePack(rank: EnemyRank, enemy: Enemy | Elite | Boss, lane: number, n: number, summoned = false): Pack {
    const { tuning, floor } = this.setup;
    let life = ENEMY.life[rank](floor) * tuning.life * enemy.life;
    if (tuning.buildTest) life *= rank === 'boss' ? BUILD_TEST.bossLife(floor) : BUILD_TEST.life[rank];
    life = Math.max(1, Math.round(life));
    const members = Array.from({ length: n }, (): Member => ({ id: this.id('m'), life, maxLife: life, ward: 0, bleeds: [], burns: [], debuffs: [], chill: 0, stunned: false, shock: null }));
    const ranged = !!enemy.ranged;
    const pack: Pack = {
      id: this.id('p'), rank, name: enemy.name, icon: enemy.icon, lane, ranged, reached: false, distance: ranged ? 2 : this.setup.start, members, size: n,
      nextAt: this.now + this.rng.range(20, 100), actions: 0, stunImmune: 0, intent: { kind: 'attack', target: 'you', hidden: false }, type: enemy.type, enemy, guarding: false, summoned, fury: 0,
      bigs: 0, rewound: false, flasks: RULE.packedFlasks, drawn: null, hurtBy: {}, phase: 0, heart: rank === 'boss' && !this.setup.trial && this.setup.boss === 'heart',
    };
    if (pack.heart) this.phasesMet = 1;
    if (this.rule(pack) === 'glaze') members[0]!.ward = RULE.glaze * (pack.heart ? life / 3 : life);
    this.chooseIntent(pack);
    return pack;
  }

  // ---------- Your numbers right now ----------
  private isAura(id: SkillId) {
    return skillInfo(id).tags.includes('aura');
  }
  get lifeCap() {
    return Math.max(1, this.stats.maxLife - this.reserved().life);
  }
  get manaCap() {
    return Math.max(0, this.stats.maxMana - this.reserved().mana);
  }
  private reserveOf(slot: Slot): { life: number; mana: number } {
    const useLife = this.stats.has('bloodPact') || slot.supports.includes('bloodMagic');
    const pool = useLife ? this.stats.maxLife : this.stats.maxMana;
    const mult = slot.supports.reduce((m, s) => m * SUPPORTS[s].mana, 1);
    const flat = slot.skill === 'vitality' || slot.skill === 'clarity' ? SKILL[slot.skill].reserve(this.level(slot.skill)) : pool * SKILL.auraReserve;
    const amount = (mult * flat) / (1 + this.stats.mods.reserveLess);
    return useLife ? { life: amount, mana: 0 } : { life: 0, mana: amount };
  }
  private reserved() {
    const on = this.slots.filter((s) => this.auras[s.skill]).map((s) => this.reserveOf(s));
    return { life: sum(on.map((r) => r.life)), mana: sum(on.map((r) => r.mana)) };
  }
  private canReserve(slot: Slot) {
    const r = this.reserveOf(slot);
    const now = this.reserved();
    return now.mana + r.mana <= this.stats.maxMana && now.life + r.life < this.stats.maxLife;
  }
  private get auraPower() {
    return 1 + this.stats.mods.auraEffect;
  }
  private get cryPower() {
    return 1 + this.stats.mods.cryEffect;
  }
  get armour() {
    const { armour, armourInc } = this.stats.base;
    const flasks = this.bonus('armour') || this.bonus('armourInc') ? (armour + this.bonus('armour')) * (1 + armourInc + this.bonus('armourInc') / 100) : this.stats.armour;
    let a = flasks + (this.molten > 0 ? SKILL.moltenShell.armour(this.level('moltenShell')) : 0);
    if (this.auras.determination) a *= 1 + SKILL.determination.armour(this.level('determination')) * this.auraPower;
    if (this.buffs.enduringCry) a *= 1 + SKILL.enduringCry.armour(this.level('enduringCry')) * this.cryPower;
    return a * (1 + this.bonus('armourMore') / 100);
  }
  get evasion() {
    const { evasion, evasionInc } = this.stats.base;
    const e = this.bonus('evasion') || this.bonus('evasionInc') ? (evasion + this.bonus('evasion')) * (1 + evasionInc + this.bonus('evasionInc') / 100) : this.stats.evasion;
    return e * (1 + this.bonus('evasionMore') / 100);
  }
  get maxWard() {
    return this.stats.maxWard + Math.round(this.bonus('ward') * (1 + this.stats.base.wardInc));
  }
  /** What your running flask bonuses add up to. */
  bonus(stat: BonusStat) {
    return this.bonuses.length ? bonusTotal(this.bonuses, stat) : 0;
  }
  private get shrine() {
    return this.setup.shrine ? SHRINES[this.setup.shrine].gives : {};
  }
  /** Attack and cast speed from flasks and a Shrine. */
  private get extraSpeed() {
    return (this.bonus('speed') + (this.shrine.speed ?? 0)) / 100;
  }
  private get castSpeed() {
    return this.stats.castSpeedInc + this.stats.mods.castSpeed + this.extraSpeed + (this.surge > 0 ? ARCANE_SURGE.castSpeed : 0);
  }
  resistance(type: DamageType) {
    if (type === 'physical') return 0;
    const cap = type === 'primal' ? this.bonus('capPrimal') : type === 'devotion' ? this.bonus('capDevotion') : type === 'machina' ? this.bonus('capMachina') : 0;
    return Math.min(RULES.resistanceCapLimit, this.stats.resistCap[type] + cap / 100, this.uncapped(type));
  }
  private uncapped(type: Exclude<DamageType, 'physical'>) {
    const cry = this.buffs.ancestralCry ? SKILL.ancestralCry.resistance(this.level('ancestralCry')) * this.cryPower : 0;
    const three = type === 'umbra' ? 0 : this.bonus('resThree');
    const own = type === 'primal' ? this.bonus('resPrimal') : type === 'devotion' ? this.bonus('resDevotion') : type === 'machina' ? this.bonus('resMachina') : this.bonus('resUmbra');
    // Fireproof counts what a flask gives to Primal alone, at half value.
    const shared = this.stats.has('fireproof') && (type === 'devotion' || type === 'machina') ? this.bonus('resPrimal') / 2 : 0;
    return this.stats.base.resist[type] + cry + (three + own + shared) / 100;
  }
  private get stale() {
    return this.ruled('stale') ? RULE.stale : 1;
  }
  get regenPerTurn() {
    const share = this.stats.lifeRegenShare + (this.buffs.enduringCry ? SKILL.enduringCry.regen(this.level('enduringCry')) * this.cryPower : 0) + (this.shrine.lifePerTurn ?? 0) / 100 + this.ring * 0.01;
    return (this.stats.lifeRegen + (this.auras.vitality ? SKILL.vitality.regen(this.level('vitality')) * this.auraPower : 0) + share * this.stats.maxLife) * (1 + this.stats.regenInc) * this.stale;
  }
  get manaPerTurn() {
    const share = RULES.manaRefill * this.stats.maxMana + (this.auras.clarity ? SKILL.clarity.mana(this.level('clarity')) * this.auraPower : 0);
    return share * Math.max(0, 1 + this.stats.manaRegenInc + (this.surge > 0 ? ARCANE_SURGE.manaRegen : 0)) + this.ring * 0.005 * this.stats.maxMana;
  }
  /** Ring of Idols counts your active totems. */
  private get ring() {
    return this.stats.has('ringOfIdols') ? this.totems.length : 0;
  }
  private get rageEffect() {
    return this.rage * RAGE.perPoint * (this.stats.has('lastOneStanding') ? 1.5 : 1);
  }
  private get lifestealCap() {
    return this.stats.has('goreDrinker') ? 0.2 : this.stats.has('bloodthirst') ? 0.15 : RULES.lifestealCap;
  }

  /** What using a skill costs, after supports. */
  cost(slot: Slot): { mana: number; life: number } {
    const l = this.level(slot.skill);
    const spell = skillInfo(slot.skill).tags.includes('spell');
    const flood = spell && this.stats.unique('highWater') && this.mana <= this.stats.maxMana / 2 ? 0.5 : 1;
    const mult = (slot.supports.reduce((m, s) => m * SUPPORTS[s].mana, 1) * flood) / (1 + this.stats.mods.cheaper);
    const archmage = slot.supports.includes('archmage') ? SUPPORT.archmage.cost * this.manaCap * flood : 0;
    const mana = skillInfo(slot.skill).mana(l) * mult + archmage;
    const life = slot.skill === 'exsanguinate' ? SKILL.exsanguinate.life(l) * mult : 0;
    if (slot.supports.includes('bloodMagic')) return { mana: 0, life: life + mana * SUPPORT.bloodMagic.cost(this.supportLevel(slot, 'bloodMagic')) };
    if (this.stats.has('bloodPact')) return { mana: 0, life: life + mana };
    // Borrowed Breath: life pays what your mana can't.
    const short = spell && this.stats.unique('borrowedBreath') ? Math.max(0, mana - this.mana) : 0;
    return { mana: mana - short, life: life + short };
  }

  /** Time an action takes on the timeline. */
  time(skill: SkillId | 'attack', supports: readonly SupportId[] = this.supportsOf(skill)): number {
    return this.plainTime(skill, supports) / (this.stats.unique('longWayDown') && this.tally.turns < 3 ? 1.25 : 1);
  }
  private supportsOf(skill: SkillId | 'attack'): readonly SupportId[] {
    return this.slots.find((s) => s.skill === skill)?.supports ?? [];
  }
  private plainTime(skill: SkillId | 'attack', supports: readonly SupportId[]): number {
    const tags: readonly Tag[] = skill === 'attack' ? ['attack', 'melee', 'physical'] : tagsOf(skill, supports);
    if (skill !== 'attack' && skillInfo(skill).instant) return 0;
    let base: number = RULES.actionTime;
    if (tags.includes('totem')) base = (this.stats.has('secondIdol') ? RULES.actionTime / 2 : RULES.actionTime) / (1 + this.stats.mods.totemPlacement);
    if (skill === 'crushingBlow') base /= SKILL.crushingBlow.speed;
    if (skill === 'infernalBlow') base = SKILL.infernalBlow.time;
    if (skill === 'iceCrash') base = SKILL.iceCrash.time;
    if (skill === 'crushingFist') base = SKILL.crushingFist.time;
    if (skill === 'meatHook') base = SKILL.meatHook.time;
    if (tags.includes('totem') && tags.includes('attack')) return base;
    if (!tags.includes('attack')) return base / (1 + this.castSpeed);
    const usesWeapon = skill !== 'shieldBash' && skill !== 'meatHook';
    const m = this.stats.mods;
    let inc = this.stats.attackSpeedInc + this.extraSpeed + (this.stats.has('bloodshotFocus') ? this.rageEffect : 0);
    if (tags.includes('melee')) inc += m.meleeSpeed;
    if (tags.includes('primal')) inc += m.primalSpeed;
    if (usesWeapon) inc += this.weaponSpeedInc;
    const speeds = this.stats.weapons.map((w) => w.speed);
    const weapon = usesWeapon ? (sum(speeds) / speeds.length / 100) * (speeds.length > 1 ? RULES.dualWieldSpeed : 1) : 1;
    return base / (weapon * (1 + inc));
  }
  /** Attack speed from passives for the weapons in your hands. Two different ones each count half. */
  private get weaponSpeedInc() {
    const m = this.stats.mods;
    const { weapons } = this.stats;
    return (this.twoHanded ? m.twoHandSpeed : m.oneHandSpeed) + sum(weapons.map((w) => m[`${w.type}Speed`])) / weapons.length + (weapons.length > 1 ? m.dualSpeed : 0);
  }
  private get twoHanded() {
    return ['sword', 'axe', 'hammer', 'spear', 'staff'].includes(this.stats.weapons[0]!.type);
  }

  // ---------- What you can do ----------
  reachable(pack: Pack) {
    return pack.ranged ? pack.reached : pack.distance === 0;
  }
  private canHit(skill: SkillId | 'attack', pack: Pack) {
    const melee = skill === 'attack' || skillInfo(skill).tags.includes('melee');
    if (skill === 'meatHook') return pack.ranged && this.hookLane(pack) !== null;
    return melee ? this.reachable(pack) : true;
  }
  targets(skill: SkillId | 'attack') {
    return this.packs.filter((p) => this.canHit(skill, p));
  }
  /** Ranged packs you haven't advanced to yet (RP1). */
  advanceTargets() {
    return this.packs.filter((p) => p.ranged && !p.reached);
  }
  /** Why an action can't be used now, or null when it can. */
  blockedReason(action: FightAction): string | null {
    if (this.outcome) return 'The fight is over';
    if (action.kind === 'flee') return this.canFlee || this.setup.trial ? null : 'You can’t flee elites or bosses';
    if (action.kind === 'flask') {
      const f = this.flasks[action.slot];
      if (!f) return 'Empty slot';
      if (this.tangled) return 'Tangled';
      if (f.charges < chargesPerUse(f) && !this.freeCup(f)) return 'No charges';
      if (f.flask === 'cleanse' ? this.ailing : f.flask === 'life' ? this.life < this.lifeCap : f.flask === 'mana' && this.mana < this.manaCap) return null;
      // A flask with a bonus is worth drinking for that alone, but not twice in one turn.
      if (bonusesOf(f).length) return this.bonuses.some((b) => b.flask === f.id && b.fresh) ? 'Just drunk' : null;
      return f.flask === 'cleanse' ? 'Nothing to cleanse' : 'Already full';
    }
    if (action.kind === 'advance') return this.advanceTargets().length ? null : 'No ranged pack out of reach';
    if (action.kind === 'wait') return this.targets('attack').length ? 'Enemies are in reach' : null;
    if (action.kind === 'attack') return this.targets('attack').length ? null : 'No enemy in reach';
    const slot = action.kind === 'main' ? this.setup.main : this.setup.secondary[action.index];
    if (!slot) return 'Empty slot';
    const info = skillInfo(slot.skill);
    if (this.isAura(slot.skill)) return this.auras[slot.skill] || this.canReserve(slot) ? null : 'Not enough mana to reserve';
    if (info.tags.includes('guard') && this.stats.unique('redWeather')) return 'Red Weather allows no guards';
    if ((this.cooldowns[slot.skill] ?? 0) > 0) return `Ready in ${this.cooldowns[slot.skill]} turns`;
    if (slot.skill === 'steelskin' && this.steelskin > 0) return 'Still active';
    if (slot.skill === 'moltenShell' && this.molten > 0) return 'Still active';
    if (info.needsShield && !this.stats.hasShield) return 'Needs a shield';
    if (info.weapons && !this.stats.weapons.every((w) => info.weapons!.includes(w.type))) return 'Your weapon doesn’t fit';
    if (slot.skill === 'crushingFist' && this.fistWindow <= 0) return 'Block a hit first';
    const c = this.cost(slot);
    if (c.mana > this.mana + 1e-9) return 'Not enough mana';
    if (c.life > 0 && c.life >= this.life) return 'Not enough life';
    if (!info.instant && !tagsOf(slot.skill, slot.supports).includes('totem') && !this.targets(slot.skill).length) return slot.skill === 'meatHook' ? 'No ranged pack to pull' : 'No enemy in reach';
    return null;
  }

  /** Bottomless Teacup: once per fight, at half life or less, a drink costs no charges. */
  private freeCup(f: Flask) {
    return f.unique === 'bottomlessTeacup' && !this.teacupUsed && this.life <= LOW_LIFE * this.stats.maxLife;
  }
  /** Never elites or bosses (C6 d). */
  get canFlee() {
    return this.setup.fight === 'normal' || this.setup.fight === 'rare';
  }
  get ailing() {
    const a = this.ailments;
    return a.burns.length + a.bleeds.length + a.poisons.length + a.dread.length + a.chill > 0 || !!a.shock;
  }

  // ---------- Taking an action ----------
  act(action: FightAction): boolean {
    if (this.blockedReason(action)) return false;
    this.actions.push(action);
    this.events = [];
    this.steps = [];
    this.take(action);
    this.closeStep();
    return true;
  }

  /** The state a screen draws, copied so it stays as it is now. */
  look(): Look {
    return {
      now: this.now,
      packs: this.packs.map((p) => ({ ...p, intent: { ...p.intent }, members: p.members.map((m) => ({ ...m, shock: m.shock && { ...m.shock }, bleeds: [...m.bleeds], burns: [...m.burns], debuffs: [...m.debuffs] })) })),
      totems: this.totems.map((t) => ({ ...t })), life: this.life, ward: this.ward + this.spare, maxWard: this.maxWard + this.spare, mana: this.mana,
    };
  }
  private step(who: string, what: Doing) {
    if (!this.recording) return;
    this.closeStep();
    this.open = { who, what, from: this.events.length };
  }
  private closeStep() {
    if (!this.open) return;
    const { who, what, from } = this.open;
    this.steps.push({ who, what, events: this.events.slice(from), after: this.look() });
    this.open = null;
  }

  private take(action: FightAction) {
    if (action.kind === 'flask') {
      this.step('you', this.flasks[action.slot]!.flask);
      this.drink(this.flasks[action.slot]!, action.slot);
      return;
    }
    if (action.kind === 'flee') {
      this.outcome = 'fled';
      return;
    }
    this.step('you', action.kind === 'main' ? this.setup.main!.skill : action.kind === 'secondary' ? this.setup.secondary[action.index]!.skill : action.kind);
    let time = RULES.actionTime;
    let attacked = false;
    if (action.kind === 'attack') {
      this.use('attack');
      time = this.time('attack');
      attacked = true;
      this.tally.normalAttacks++;
      this.useAttack('attack', { skill: 'cleave', supports: [] }, action.target);
    } else if (action.kind === 'advance') {
      const options = this.advanceTargets();
      const pack = options.find((p) => p.id === action.target) ?? options[0]!;
      pack.reached = true;
      this.event(pack.id, 'reached', 'info', `You advance to the ${pack.name}.`);
    } else if (action.kind !== 'wait') {
      const slot = action.kind === 'main' ? this.setup.main! : this.setup.secondary[action.index]!;
      const info = skillInfo(slot.skill);
      if (info.instant) {
        this.useInstant(slot);
        return;
      }
      this.use(slot.skill);
      const totem = tagsOf(slot.skill, slot.supports).includes('totem');
      time = this.time(slot.skill, slot.supports);
      const flood = this.mana > this.stats.maxMana / 2;
      this.pay(slot);
      attacked = info.tags.includes('attack') && !totem;
      if (totem) this.summon(slot, action);
      else if (attacked) this.useAttack(slot.skill, slot, action.target);
      else this.useSpell(slot, action.target, flood);
    }
    this.endTurn(time, attacked);
  }

  private use(skill: SkillId | 'attack') {
    this.repeats = skill === this.lastUsed;
    this.lastUsed = skill;
  }
  private pay(slot: Slot) {
    const c = this.cost(slot);
    this.mana = Math.max(0, this.mana - c.mana);
    this.life -= c.life;
    this.tally.manaSpent += c.mana;
    this.tally.lifeSpent += c.life;
    if (slot.supports.includes('arcaneSurge')) {
      this.surgeSpent += c.mana;
      if (this.surgeSpent >= SUPPORT.arcaneSurge.after(this.supportLevel(slot, 'arcaneSurge'))) {
        this.surgeSpent = 0;
        this.gainSurge();
      }
    }
  }
  private gainSurge() {
    if (this.surge <= 0) this.event('you', 'Arcane Surge', 'info', 'Arcane Surge: faster casting and more mana per turn.');
    // The turn you gain it doesn't count.
    this.surge = ARCANE_SURGE.turns + 1;
  }

  private drink(f: Flask, slot: number) {
    const name = flaskName(f);
    const from = { from: 'flask', slot } as const;
    if (this.freeCup(f)) this.teacupUsed = true;
    else f.charges -= chargesPerUse(f);
    const amount = restores(f, this.life <= LOW_LIFE * this.stats.maxLife);
    const gone = removes(f);
    if (gone.length) {
      const a = this.ailments;
      if (gone.includes('burn')) a.burns = [];
      if (gone.includes('bleed')) a.bleeds = [];
      if (gone.includes('poison')) a.poisons = [];
      if (gone.includes('chill')) a.chill = 0;
      if (gone.includes('shock')) a.shock = null;
      if (gone.includes('dread')) a.dread = [];
    }
    if (f.flask === 'life') {
      this.tally.lifeFlasks++;
      this.mana = Math.max(0, this.mana - (amount * flaskStat(f, 'fromMana')) / 100);
      this.heal(amount, 'flask', name, slot);
    } else if (f.flask === 'mana') {
      this.tally.manaFlasks++;
      const got = Math.min(amount, this.manaCap - this.mana);
      this.mana += got;
      this.event('you', `+${Math.round(got)} mana`, 'info', `${name}: ${Math.round(got)} mana.`, from);
      const price = Math.min(this.life - 1, (amount * flaskStat(f, 'fromLife')) / 100);
      if (price > 0) {
        this.life -= price;
        this.tally.lifeSpent += price;
      }
    } else this.event('you', f.flask === 'cleanse' ? 'cleansed' : FLASKS[f.flask].name.replace(' Flask', ''), 'info', `You drink a ${name}.`, from);
    this.bonuses = [...this.bonuses.filter((b) => b.flask !== f.id), ...bonusesOf(f, amount).map((b) => ({ ...b, slot }))];
    if (f.flask === 'glass') this.ward = this.maxWard;
    const host = this.ruled('seconds');
    if (host) {
      const m = host.members[0]!;
      m.life = Math.min(m.maxLife, m.life + RULE.seconds * m.maxLife);
      this.event(host.id, 'has seconds', 'info', `${host.name} has some too.`);
    }
  }

  /** A turn of every flask bonus has passed. */
  private ageBonuses() {
    if (!this.bonuses.length) return;
    for (const id of new Set(this.bonuses.filter((b) => b.heals).map((b) => b.id))) {
      const best = this.bonuses.filter((b) => b.id === id).sort((a, b) => b.heals! - a.heals!)[0]!;
      this.heal(best.heals!, 'flask', undefined, best.slot);
    }
    this.bonuses = this.bonuses.map((b) => ({ ...b, turns: b.turns - 1, fresh: false })).filter((b) => b.turns > 0);
    if (!this.bonus('stunHarder')) this.stunnedOnce = false;
    this.ward = Math.min(this.ward, this.maxWard);
  }

  private useInstant(slot: Slot) {
    const { skill } = slot;
    const l = this.level(skill);
    const name = skillInfo(skill).name;
    if (this.isAura(skill)) {
      this.auras[skill] = !this.auras[skill];
      this.life = Math.min(this.life, this.lifeCap);
      this.mana = Math.min(this.mana, this.manaCap);
      this.event('you', name, 'info', `${name} ${this.auras[skill] ? 'on' : 'off'}.`);
      return;
    }
    this.pay(slot);
    if (skill === 'steelskin') this.steelskin = SKILL.steelskin.absorb(l);
    else if (skill === 'moltenShell') {
      this.molten = 1; // its armour counts toward its own pool
      this.molten = this.armour * SKILL.moltenShell.pool;
      this.moltenAbsorbed = 0;
    } else if (skill === 'berserk') {
      const turns = Math.round(SKILL.berserk.turns(l));
      this.buffs.berserk = this.stats.unique('redWeather') ? Infinity : turns;
      this.cooldowns.berserk = 2 * turns;
    } else {
      const near = sum(this.packs.filter((p) => this.reachable(p)).map((p) => SKILL.battlecry.perRank[p.rank]));
      this.buffs[skill] = SKILL.battlecry.turns + near + (this.stats.has('primalRoar') ? 2 : 0);
      const cd = skill === 'enduringCry' ? SKILL.enduringCry.cooldown : SKILL.ancestralCry.cooldown;
      this.cooldowns[skill] = Math.max(1, Math.round(cd / (1 + this.stats.mods.cryCooldown)));
    }
    this.event('you', name, 'info', `You use ${name}.`);
  }

  private pickTarget(skill: SkillId | 'attack', id?: string): Pack | undefined {
    const options = this.targets(skill);
    return options.find((p) => p.id === id) ?? options.sort((a, b) => b.members.length - a.members.length)[0];
  }
  private lanesFor(target: Pack, area: number, pool: Pack[]): Pack[] {
    if (area >= 3) return [target, ...pool.filter((p) => p !== target)];
    const out = [target];
    if (area === 2) {
      const next = pool.filter((p) => p !== target && Math.abs(p.lane - target.lane) === 1).sort((a, b) => b.members.length - a.members.length)[0];
      if (next) out.push(next);
    }
    return out;
  }
  private anger(share: number): Part[] {
    if (!this.auras.anger) return [];
    const l = this.level('anger');
    return [{ type: 'primal', tag: 'fire', min: SKILL.anger.min(l) * share, max: SKILL.anger.max(l) * share }].map((a) => ({ ...a, min: a.min * this.auraPower, max: a.max * this.auraPower })) as Part[];
  }

  /** Flat damage your gear adds to attacks, scaled by the skill's share. Physical is added to the hit's own physical damage. */
  private addedParts(list: readonly Added[], share: number): Part[] {
    return list.filter((a) => a.type !== 'physical').map((a) => ({ type: a.type, tag: a.tag, min: a.min * share, max: a.max * share }));
  }

  private useAttack(skill: SkillId | 'attack', slot: Slot, targetId?: string) {
    const target = this.pickTarget(skill, targetId);
    if (!target) return;
    const l = skill === 'attack' ? 1 : this.level(skill);
    const tags: readonly Tag[] = skill === 'attack' ? ['attack', 'melee', 'physical'] : skillInfo(skill).tags;
    const has = (s: SupportId) => slot.supports.includes(s);
    this.attackCount++;
    // Twin of Nobody hits twice while your offhand is empty.
    const twin = this.stats.unique('twinOfNobody') && this.stats.weapons.length === 1 && !this.stats.hasShield;
    let more = 1;
    if (has('ruthless') && this.attackCount % SUPPORT.ruthless.every === 0) more *= 1 + SUPPORT.ruthless.damage(this.supportLevel(slot, 'ruthless'));
    if (skill === 'crushingBlow' && this.rng.chance(SKILL.crushingBlow.double(l))) more *= 2;

    const both = skill === 'cleave' && this.stats.weapons.length > 1;
    const usesWeapon = skill !== 'shieldBash' && skill !== 'meatHook';
    let weapons: (Weapon | undefined)[] = [undefined];
    if (usesWeapon) {
      weapons = both ? this.stats.weapons : [this.stats.weapons[this.offhandNext && this.stats.weapons.length > 1 ? 1 : 0]!];
      if (!both) this.offhandNext = !this.offhandNext;
      if (twin) {
        weapons = [...weapons, ...weapons];
        more *= 0.6;
      }
    }
    const share = skill === 'attack' ? RULES.normalAttackShare
      : skill === 'cleave' ? attackShare(l) * (both ? RULES.dualCleaveShare : 1)
      : skill === 'smite' ? SKILL.smite.share(l) : skill === 'crushingBlow' ? SKILL.crushingBlow.share(l) : skill === 'infernalBlow' ? SKILL.infernalBlow.share(l)
      : skill === 'iceCrash' ? SKILL.iceCrash.share(l) : skill === 'crushingFist' ? SKILL.crushingFist.share(l) : 1;

    if (skill === 'meatHook') {
      target.ranged = false;
      target.distance = 0;
      target.lane = this.hookLane(target)!;
      this.chooseIntent(target);
    }
    const area = skill === 'cleave' ? (l >= SKILL.cleave.area2At ? 2 : 1) : skill === 'iceCrash' ? 3 : skill === 'meatHook' ? 2
      : skill === 'shieldBash' ? (l >= SKILL.shieldBash.area2At ? 2 : 1) : skill === 'crushingFist' ? (l >= SKILL.crushingFist.area2At ? 2 : 1) : 0;
    const pool = skill === 'meatHook' ? this.packs : this.packs.filter((p) => this.reachable(p));
    let list: { pack: Pack; member: Member; scale: number }[] = [];
    if (area > 0) {
      for (const p of this.lanesFor(target, area, pool)) {
        const scale = skill === 'iceCrash' ? SKILL.iceCrash.falloff[Math.abs(p.lane - target.lane)]! : 1;
        for (const member of p.members) list.push({ pack: p, member, scale });
      }
    } else {
      let extra = 0;
      if (tags.includes('strike')) extra = (this.stats.has('savageStrike') ? 1 : 0) + (this.buffs.ancestralCry ? 1 : 0);
      const others = pool.filter((p) => p !== target).sort((a, b) => Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane));
      const order = [target, ...others].flatMap((p) => [...p.members].sort((a, b) => a.life - b.life).map((member) => ({ pack: p, member, scale: 1 })));
      const main = order.slice(0, 1 + extra);
      list = [...main];
      if (has('meleeSplash')) for (const m of main) for (const member of m.pack.members) if (member !== m.member) list.push({ pack: m.pack, member, scale: SUPPORT.meleeSplash.share(this.supportLevel(slot, 'meleeSplash')) });
    }

    const struck = new Set<string>();
    for (const weapon of weapons) {
      let parts: Part[];
      const flat = this.stats.added.find((a) => a.type === 'physical') ?? { min: 0, max: 0 };
      if (skill === 'shieldBash') {
        const per = this.stats.shieldDefence / 15;
        const min = SKILL.shieldBash.min(l) + SKILL.shieldBash.per15Min(l) * per + flat.min;
        const max = SKILL.shieldBash.max(l) + SKILL.shieldBash.per15Max(l) * per + flat.max;
        const d = SKILL.shieldBash.devotion;
        parts = [{ type: 'physical', min: min * (1 - d), max: max * (1 - d) }, { type: 'devotion', min: min * d, max: max * d, fromPhysical: true }];
      } else if (skill === 'meatHook') parts = [{ type: 'physical', min: SKILL.meatHook.min(l) + flat.min, max: SKILL.meatHook.max(l) + flat.max }];
      else {
        const base = { min: (weapon!.min + flat.min) * share, max: (weapon!.max + flat.max) * share };
        if (skill === 'smite') parts = [{ type: 'devotion', ...base, fromPhysical: true }];
        else if (skill === 'infernalBlow') parts = [{ type: 'primal', ...base, fromPhysical: true }];
        else if (skill === 'iceCrash') parts = [{ type: 'primal', tag: 'cold', ...base, fromPhysical: true }];
        else parts = [{ type: 'physical', ...base }];
      }
      if (has('addedFire')) {
        const s = SUPPORT.addedFire.share(this.supportLevel(slot, 'addedFire'));
        const phys = parts.filter((p) => p.type === 'physical' || p.fromPhysical);
        parts.push({ type: 'primal', tag: 'fire', min: sum(phys.map((p) => p.min)) * s, max: sum(phys.map((p) => p.max)) * s, fromPhysical: true });
      }
      parts.push(...this.anger(usesWeapon ? share : 1), ...this.addedParts(this.stats.added, usesWeapon ? share : 1), ...this.addedParts(weapon?.added ?? [], share));
      const strike: Strike = {
        source: 'hits', name: skill === 'attack' ? 'Attack' : skillInfo(skill).name, parts, tags, weapon, more, supports: slot.supports, levels: slot.levels,
        crit: weapon ? weapon.crit : NO_WEAPON_CRIT, bleed: weapon?.bleed ?? 0, sureHit: skill === 'crushingFist',
        chill: skill === 'iceCrash' ? SKILL.iceCrash.chill(l) : 0, stun: (skill === 'shieldBash' ? SKILL.shieldBash.stun(l) : 0) + (weapon?.stun ?? 0),
      };
      for (const t of list) {
        if (t.member.life <= 0) continue;
        if (this.hit(t.pack, t.member, strike, t.scale)) {
          struck.add(t.member.id);
          if (skill === 'infernalBlow' && t.member.life <= 0) this.explode(t.member);
        }
      }
    }
    if (skill === 'crushingFist') {
      this.fistWindow = 0;
      this.cooldowns.crushingFist = Math.max(1, Math.round(SKILL.crushingFist.cooldown / (1 + this.stats.mods.retaliateCooldown)));
    }
    if (struck.size) {
      if (this.buffs.berserk) this.rage = Math.min(RAGE.max, this.rage + 1);
      if (skill === 'smite') this.zeal = Math.min(SKILL.smite.zealMax, this.zeal + 1);
      if (has('lifeGainOnHit')) this.heal(SUPPORT.lifeGainOnHit.life(this.supportLevel(slot, 'lifeGainOnHit')) * Math.min(SUPPORT.lifeGainOnHit.maxEnemies, struck.size), 'hit', 'Life on hit');
    }
    this.sweep();
  }

  /** Infernal Blow: a killed enemy blows up and hurts every other enemy. */
  private explode(dead: Member) {
    const damage = dead.maxLife * SKILL.infernalBlow.explosion;
    for (const p of this.packs) for (const m of p.members) if (m !== dead && m.life > 0) this.damage(p, m, damage * (1 - this.enemyResist(p, 'primal')) * this.redrawn(p, 'primal'), 'hits', 'hit', 'the explosion', 'primal', true);
  }

  /** The nearest lane without a melee pack; a ranged pack's own lane counts as free. */
  private hookLane(pack: Pack): number | null {
    const free = LANES.filter((lane) => !this.packs.some((p) => p !== pack && !p.ranged && p.lane === lane));
    return free.sort((a, b) => Math.abs(a - pack.lane) - Math.abs(b - pack.lane))[0] ?? null;
  }

  /** Casts a spell yourself. `flood`: your mana was above half when you started (High Water). */
  private useSpell(slot: Slot, targetId?: string, flood = false) {
    const target = this.pickTarget(slot.skill, targetId);
    if (!target) return;
    let more = flood && this.stats.unique('highWater') ? 1.25 : 1;
    if (slot.supports.includes('arcaneSurge') && this.surge > 0) more *= 1 + SUPPORT.arcaneSurge.damage(this.supportLevel(slot, 'arcaneSurge'));
    this.castSpell(slot, target, 'hits', more);
    this.sweep();
  }
  private spellParts(l: number, share: number, type: 'physical' | 'fire' | 'lightning'): Part[] {
    const b = spellBenchmark(l) * share;
    const range = { min: b * (1 - spellSpread), max: b * (1 + spellSpread) };
    return [type === 'physical' ? { type, ...range } : { type: 'primal', tag: type, ...range }];
  }
  /** Flat damage a spell gains from Anger, gear and Archmage, scaled by its share of a normal spell. */
  private spellExtras(share: number, slot: Supported): Part[] {
    const parts = [...this.anger(share), ...this.addedParts(this.stats.spellAdded, share)];
    if (slot.supports.includes('archmage')) {
      const d = this.manaCap * SUPPORT.archmage.share(this.supportLevel(slot, 'archmage'));
      parts.push({ type: 'primal', tag: 'lightning', min: d, max: d });
    }
    return parts;
  }
  /** What a spell does to the enemies, whether you or a totem casts it. */
  private castSpell(slot: Supported & { skill: SkillId }, target: Pack, source: 'hits' | 'totem', more: number) {
    const l = this.level(slot.skill);
    const info = skillInfo(slot.skill);
    const strike: Strike = { source, name: info.name, parts: [], tags: tagsOf(slot.skill, slot.supports), crit: NO_WEAPON_CRIT, more, supports: slot.supports, levels: slot.levels };
    if (slot.skill === 'chainLightning') {
      const c = SKILL.chainLightning;
      Object.assign(strike, { parts: [...this.spellParts(l, c.share, 'lightning'), ...this.spellExtras(c.share, slot)], crit: c.crit, shock: c.shock });
      let at = target.members.find((m) => m.life > 0);
      for (let scale = 1, pack = target; at && scale >= c.until; scale *= c.jump) {
        const last = at;
        this.hit(pack, at, strike, scale);
        const others = this.packs.flatMap((p) => p.members.filter((m) => m !== last && m.life > 0).map((m) => ({ p, m })));
        const next = others[Math.floor(this.rng.next() * others.length)];
        if (!next) return;
        at = next.m;
        pack = next.p;
      }
      return;
    }
    let area = 1;
    if (slot.skill === 'fireball') Object.assign(strike, { parts: [...this.spellParts(l, 1, 'fire'), ...this.spellExtras(1, slot)], crit: SKILL.fireball.crit, burn: SKILL.fireball.burn });
    else if (slot.skill === 'rageVortex') {
      const spend = Math.floor(this.rage / 2);
      this.rage -= spend;
      const power = SKILL.rageVortex.share * (1 + SKILL.rageVortex.perRage * Math.min(SKILL.rageVortex.maxRage, spend));
      strike.parts = [...this.spellParts(l, power, 'physical'), ...this.spellExtras(SKILL.rageVortex.share, slot)];
      area = spend >= SKILL.rageVortex.maxRage ? 2 : 1;
    } else {
      const paid = SKILL.exsanguinate.life(l);
      const b = paid * SKILL.exsanguinate.hit(l);
      strike.parts = [{ type: 'physical', min: b * (1 - spellSpread), max: b * (1 + spellSpread) }, ...this.spellExtras(1, slot)];
      strike.debuff = (paid * SKILL.exsanguinate.debuff(l)) / SKILL.exsanguinate.turns;
      strike.crit = SKILL.exsanguinate.crit;
      area = 2;
    }
    for (const p of this.lanesFor(target, area, this.packs)) for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
  }

  /** The most totems you can have of a skill: 1, and up to 5 more from an aspect, a keystone, a Unique and a support. */
  totemLimit(supports: readonly SupportId[]) {
    const { has, unique } = this.stats;
    return 1 + (has('secondIdol') ? 1 : 0) + (has('ancestralHost') ? 1 : 0) + (unique('apron') ? 1 : 0) + (supports.includes('multipleTotems') ? SUPPORT.multipleTotems.totems : 0);
  }
  /** The nearest lane with room for a totem. */
  private totemLane(wanted: number, avoid?: number) {
    const room = LANES.filter((lane) => lane !== avoid && this.totems.filter((t) => t.lane === lane).length < TOTEMS_PER_LANE);
    return room.sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0] ?? wanted;
  }
  private summon(slot: Slot, where: { front?: boolean; lane?: number }) {
    const { has, unique, mods } = this.stats;
    const max = this.totemLimit(slot.supports);
    const count = slot.supports.includes('multipleTotems') ? 2 : 1;
    while (this.totems.length > max - count) this.totems.shift();
    const l = this.level(slot.skill);
    const life = spellBenchmark(l) * SKILL.totem.life * (1 + mods.totemLife) * (unique('splinter') ? 1.5 : 1);
    const turns = Math.round(SKILL.totem.turns * (has('secondIdol') ? 2 : 1) * (1 + mods.totemDuration));
    let first: number | undefined;
    for (let i = 0; i < count; i++) {
      const lane = this.totemLane(first ?? where.lane ?? 1, first);
      first = lane;
      this.totems.push({
        id: this.id('t'), skill: slot.skill, lane, front: where.front ?? true, life, maxLife: life, nextAt: this.now + RULES.actionTime, turns, supports: slot.supports, levels: slot.levels, flamewoodReady: true, strikes: 0,
      });
    }
    // Splinter of the First Idol: whoever faces a totem turns to it at once.
    if (unique('splinter')) for (const p of this.packs) if (p.intent.kind !== 'approach' && this.totems.some((t) => t.front && t.lane === p.lane)) p.intent.target = 'totem';
    const name = slot.supports.includes('spellTotem') ? `${skillInfo(slot.skill).name} totem` : skillInfo(slot.skill).name;
    this.event('you', name, 'info', `You place ${count === 1 ? `a ${name}` : `2 totems: ${name}`}.`);
  }

  // ---------- Your damage ----------
  private increases(strike: Strike, part: Part): number {
    const m = this.stats.mods;
    const { tags, weapon } = strike;
    const attack = tags.includes('attack');
    const melee = tags.includes('melee');
    const maul = this.stats.has('thunderMaul') && ['sceptre', 'hammer'].includes(this.stats.weapons[0]!.type);
    /** What belongs to one damage type. */
    const ofType = (type: DamageType): number => this.stats.typeInc[type] + (type === 'primal' ? m.primalDamage + (maul ? 0.3 : 0) : type === 'devotion' ? m.devotionDamage : type === 'machina' ? m.machinaDamage : type === 'umbra' ? m.umbraDamage
      : m.physicalDamage + (attack && melee ? m.meleePhysical + this.stats.strengthDamage : 0) + (attack && this.stats.has('hewer') && weapon?.type === 'axe' ? 0.3 : 0));
    let inc = this.genericIncrease();
    // Melting Point: increases to other damage types also apply to Primal.
    const all = part.type === 'primal' && this.stats.has('meltingPoint');
    for (const type of ['physical', 'primal', 'devotion', 'machina', 'umbra'] as const) if (all || type === part.type || (type === 'physical' && part.fromPhysical)) inc += ofType(type);
    if (part.tag) inc += m[`${part.tag}Damage`];
    if (attack) {
      if (part.type === 'primal') inc += this.stats.primalAttackInc;
      if (weapon) inc += (this.twoHanded ? m.twoHandDamage : m.oneHandDamage) + m[`${weapon.type}Damage`] + (this.stats.weapons.length > 1 ? m.dualDamage : 0);
      if (tags.includes('strike')) inc += m.strikeDamage;
      if (tags.includes('area')) inc += m.areaAttackDamage;
      if (tags.includes('retaliate')) inc += m.retaliateDamage;
    } else inc += this.stats.spellInc + m.spellDamage + (tags.includes('area') ? m.areaSpellDamage : 0) + (this.stats.has('bruteForce') ? this.stats.strengthDamage : 0);
    if (strike.source === 'totem') inc += m.totemDamage;
    return inc;
  }
  private genericIncrease() {
    let inc = (this.bonus('damage') + (this.shrine.damage ?? 0)) / 100;
    if (this.stats.has('shieldbearer') && this.stats.hasShield) inc += 0.3;
    if (this.stats.has('bloodthirst') && this.lifesteal.length) inc += 0.3;
    if (this.stats.has('warChant')) inc += 0.15 * ((this.buffs.enduringCry ? 1 : 0) + (this.buffs.ancestralCry ? 1 : 0));
    return inc;
  }
  critChance(tags: readonly Tag[], base: number, by: Supported = { supports: [] }): number {
    if (this.stats.has('trueAim') || this.stats.unique('nothingPersonal')) return 0;
    const m = this.stats.mods;
    const s = by.supports.includes('increasedCrit') ? { base: SUPPORT.increasedCrit.base, chance: SUPPORT.increasedCrit.chance(this.supportLevel(by, 'increasedCrit')) } : { base: 0, chance: 0 };
    const inc = this.stats.critInc + this.bonus('critChance') / 100 + m.critChance + (tags.includes('attack') ? m.attackCrit : m.spellCrit + this.stats.spellCritInc) + s.chance;
    return base > 0 ? Math.min(1, (base + s.base) * (1 + inc)) : 0;
  }
  private critDamage(tags: readonly Tag[], by: Supported, weapon?: Weapon) {
    const m = this.stats.mods;
    return RULES.critDamage + this.stats.critDamage + (weapon?.critDamage ?? 0) + m.critDamage + (tags.includes('attack') ? m.attackCritDamage : m.spellCritDamage)
      + (by.supports.includes('increasedCritDamage') ? SUPPORT.increasedCritDamage.damage(this.supportLevel(by, 'increasedCritDamage')) : 0);
  }
  private enemyLevel(p: Pack) {
    return this.setup.floor + ENEMY.levelsAbove[p.rank];
  }
  enemyArmour(p: Pack) {
    return p.rank === 'boss' ? ENEMY.bossArmour(this.setup.floor) : ENEMY.armour(this.enemyLevel(p));
  }
  enemyResist(p: Pack, type: DamageType) {
    // Melting Point: your Primal resistance above the cap melts whoever stands next to you, below 0 if it has to.
    const melted = type === 'primal' && this.stats.has('meltingPoint') && !p.ranged && p.distance === 0 ? Math.max(0, this.uncapped('primal') - this.stats.resistCap.primal - this.bonus('capPrimal') / 100) / 2 : 0;
    return this.fullResist(p, type) - melted;
  }
  private fullResist(p: Pack, type: DamageType) {
    const base = ENEMY.resistance(this.enemyLevel(p));
    if (p.rank !== 'boss') return base;
    return Math.min(RULES.resistanceCap, base + (type === (p.enemy as Boss).signature ? ENEMY.bossSignature : ENEMY.bossResistance) * ENEMY.bossBonusShare(this.setup.floor));
  }

  /** One hit on one enemy. Returns false on a miss. */
  private hit(pack: Pack, member: Member, strike: Strike, scale: number): boolean {
    const attack = strike.tags.includes('attack');
    const totem = strike.source === 'totem';
    if (attack && !strike.sureHit && !this.stats.has('trueAim') && !this.rng.chance(hitChance((this.stats.accuracy + (strike.weapon?.accuracy ?? 0)) * (1 + (strike.weapon ? this.stats.mods[`${strike.weapon.type}Accuracy`] : 0)), ENEMY.evasion(this.enemyLevel(pack))))) {
      this.tally.misses++;
      this.event(member.id, 'miss', 'info', `${strike.name} misses.`);
      return false;
    }
    const { phase, rewound } = pack;
    const has = (s: SupportId) => strike.supports.includes(s);
    const crit = this.rng.chance(this.critChance(strike.tags, strike.crit, strike));
    const everyMore = this.everyMore(totem);
    let more = strike.more * scale * everyMore;
    if (attack) more *= (1 + this.rageEffect) * (this.stats.unique('nothingPersonal') ? 1.3 : 1);
    if (!attack && this.surge > 0 && this.stats.has('whiteHeat')) more *= 1.2;
    if (!totem && strike.tags.includes('melee') && this.totems.some((t) => t.skill === 'ancestralWarchief')) more *= 1 + SKILL.ancestralWarchief.melee(this.level('ancestralWarchief'));
    if (totem && has('multipleTotems')) more *= 1 - SUPPORT.multipleTotems.less(this.supportLevel(strike, 'multipleTotems'));
    if (totem && has('spellTotem')) more *= 1 - SUPPORT.spellTotem.less(this.supportLevel(strike, 'spellTotem'));
    if (has('cruelty')) more *= 1 + SUPPORT.cruelty.hit(this.supportLevel(strike, 'cruelty'));
    if (has('bloodlust') && member.bleeds.length) more *= 1 + SUPPORT.bloodlust.damage(this.supportLevel(strike, 'bloodlust'));
    if (crit) more *= this.critDamage(strike.tags, strike, strike.weapon);
    if (this.stats.has('ancestralHost') && !totem) more = 0;
    if (this.repeats && !totem && this.ruled('triplicate')) more *= 1 - RULE.triplicate;

    let physical = 0;
    let rest = 0;
    const byType: Partial<Record<DamageType, number>> = {};
    let basePhysical = 0;
    let baseFire = 0;
    let lightning = 0;
    let cold = 0;
    for (const part of strike.parts) {
      const base = this.rng.range(part.min, part.max);
      let d = base * (1 + this.increases(strike, part)) * more;
      if (part.type === 'primal' && attack && has('primalAttacks')) d *= 1 + SUPPORT.primalAttacks.damage(this.supportLevel(strike, 'primalAttacks'));
      if (part.type === 'devotion') d *= 1 + SKILL.smite.zeal * (1 + this.stats.mods.zeal) * this.zeal;
      if (part.type === 'physical') {
        physical += d;
        basePhysical += base * scale;
      } else {
        const landed = d * (1 - this.enemyResist(pack, part.type)) * this.redrawn(pack, part.type);
        rest += landed;
        byType[part.type] = (byType[part.type] ?? 0) + landed;
      }
      if (part.tag === 'fire') baseFire += base * scale;
      if (part.tag === 'lightning') lightning += d;
      if (part.tag === 'cold') cold += d;
    }
    const landedPhysical = physical * (1 - armourReduction(this.enemyArmour(pack), physical)) * this.redrawn(pack, 'physical');
    const total = landedPhysical + rest;
    byType.physical = landedPhysical;
    const dealt = this.damage(pack, member, total, strike.source, crit ? 'crit' : 'hit', strike.name, byType);
    this.tally.hits++;
    if (crit) this.tally.crits++;
    if (crit && !totem) for (const f of this.flasks) if (this.rng.chance(flaskStat(f, 'critCharge') / 100)) this.charge(f, 1);
    this.tally.biggestHit = Math.max(this.tally.biggestHit, total);
    if (!totem) {
      const physicalShare = attack && total > 0 ? dealt * (landedPhysical / total) : 0;
      this.leech(dealt, physicalShare);
      if (attack) this.leechOver(dealt * (this.bonus('leech') / 100 + this.stats.mods.lifesteal));
      if (strike.weapon?.leech) this.leechOver(physicalShare * strike.weapon.leech);
      if (strike.weapon?.lifeOnHit && more > 0) this.heal(strike.weapon.lifeOnHit, 'hit');
    }
    if (!attack && this.stats.has('whiteHeat')) this.gainSurge();
    // A new phase, or a rewind, keeps nothing of the hit that caused it.
    if (member.life <= 0 || more === 0 || pack.phase !== phase || pack.rewound !== rewound) return true;

    const dotMore = everyMore * (has('cruelty') ? 1 + SUPPORT.cruelty.dot(this.supportLevel(strike, 'cruelty')) : 1) * (this.stats.has('hewer') && strike.weapon?.type === 'axe' ? 1.3 : 1);
    const critDot = crit ? RULES.dotCritBonus : 1;
    const m = this.stats.mods;
    const st = this.stats;
    const bleedChance = (has('chanceToBleed') ? SUPPORT.chanceToBleed.chance : 0) + (strike.bleed ?? 0) + (attack ? m.bleedChance : 0);
    if (!has('bloodlust') && basePhysical > 0 && this.rng.chance(bleedChance)) {
      const inc = this.genericIncrease() + m.physicalDamage + m.bleedDamage;
      const d = basePhysical * RULES.bleed.perTurn * critDot * dotMore * (1 + inc) * (1 + st.dotMulti + st.bleedMulti) * (1 + (has('chanceToBleed') ? 1 : 0) * SUPPORT.chanceToBleed.damage(this.supportLevel(strike, 'chanceToBleed')));
      member.bleeds.push({ damage: d, turns: RULES.bleed.turns + m.bleedTurns });
    }
    if (baseFire > 0 && (crit || this.rng.chance((strike.burn ?? 0) + m.burnChance + st.burnChance))) {
      const inc = this.genericIncrease() + m.primalDamage + m.fireDamage + m.burnDamage + st.typeInc.primal;
      const d = baseFire * RULES.burn.perTurn * critDot * dotMore * (1 + inc) * (1 + st.dotMulti + st.burnMulti) * (attack && has('primalAttacks') ? 1 + SUPPORT.primalAttacks.damage(this.supportLevel(strike, 'primalAttacks')) : 1);
      member.burns.push({ damage: d, turns: RULES.burn.turns + m.burnTurns });
    }
    if (strike.debuff) {
      member.debuffs.push({ damage: strike.debuff * dotMore * (1 + st.dotMulti) * (1 + this.increases(strike, { type: 'physical', min: 0, max: 0 })), turns: SKILL.exsanguinate.turns });
      if (member.debuffs.length > SKILL.exsanguinate.stacks) member.debuffs.shift();
    }
    if (this.rng.chance(strike.chill ?? 0) || (cold > 0 && (crit || this.rng.chance(m.chillChance + st.chillChance)))) this.chill(pack, member);
    if (lightning > 0 && (crit || this.rng.chance((strike.shock ?? 0) + m.shockChance + st.shockChance))) {
      const size = Math.min(0.5, shockSize(lightning / member.maxLife) * (1 + m.shockEffect));
      if (size > 0 && size >= (member.shock?.size ?? 0)) member.shock = { size, turns: RULES.shockTurns };
    }
    if (strike.stun) {
      const boss = pack.rank === 'boss';
      if (!(boss && pack.stunImmune > 0) && !member.stunned && this.rng.chance(strike.stun * (1 + this.stats.mods.stunChance) * (boss ? RULES.bossStunFactor : 1))) {
        member.stunned = true;
        this.event(member.id, 'stunned', 'info', `${pack.name}: stunned.`);
      }
    }
    return true;
  }

  /** "More" that touches everything you deal, damage over time included. */
  private everyMore(totem: boolean) {
    return (this.stats.has('oneAfterAnother') ? 1.4 : 1) * (1 + 0.03 * this.ring) * (!totem && this.stats.unique('apron') ? 0.7 : 1);
  }
  private leech(all: number, physicalAttack: number) {
    let amount = this.stats.has('bloodthirst') ? physicalAttack * 0.03 : 0;
    if (this.stats.has('goreDrinker')) {
      amount += all * 0.03 * 0.75;
      this.heal(all * 0.03 * 0.25, 'steal');
    }
    this.leechOver(amount);
  }
  private leechOver(amount: number) {
    if (amount > 0) this.lifesteal.push({ damage: amount / RULES.lifestealTurns, turns: RULES.lifestealTurns });
  }

  /** What the Mapmaker's map leaves of one damage type. */
  private redrawn(pack: Pack, type: DamageType) {
    return pack.drawn === type ? 1 - RULE.redrawn : 1;
  }
  /** Above 1 for whichever side has the smaller share of life left. */
  private balance(p: Pack, side: 'you' | 'it') {
    if (this.rule(p) !== 'balance') return 1;
    const m = p.members[0]!;
    const gap = this.life / this.stats.maxLife - m.life / m.maxLife;
    return (side === 'you' ? gap < 0 : gap > 0) ? RULE.balance : 1;
  }
  /** `of`: the damage by type, or the one type it all is. */
  private damage(pack: Pack, member: Member, amount: number, source: DamageSource, tone: 'hit' | 'crit' | 'dot', name: string, of: DamageType | Partial<Record<DamageType, number>>, splash = false): number {
    amount *= (1 + (member.shock?.size ?? 0)) * (pack.guarding ? 1 - MOVE.guard : 1) * (this.rule(pack) === 'idols' && this.packs.some((p) => p.summoned && p.members.some((m) => m.life > 0)) ? 1 - TRIAL.idols : 1) * this.balance(pack, 'you');
    if (this.rule(pack) === 'redrawn') for (const [type, x] of typeof of === 'string' ? [[of, amount] as const] : (Object.entries(of) as [DamageType, number][])) pack.hurtBy[type] = (pack.hurtBy[type] ?? 0) + x;
    // Ward soaks damage before life; it still counts toward stuns and what you leech.
    const soaked = Math.min(member.ward, amount);
    member.ward -= soaked;
    // The heart's guardian stops at the end of a phase: nothing carries over.
    const [stop] = this.phaseRange(pack, member);
    const dealt = Math.min(member.life - stop + soaked, amount);
    member.life = Math.max(stop, member.life - (amount - soaked));
    this.tally.dealt[source] += dealt;
    this.event(member.id, `${Math.round(amount)}`, tone, `${name} deals ${Math.round(amount)} to ${pack.name}${tone === 'crit' ? ' (crit)' : ''}.`, splash ? { splash } : undefined);
    if (pack.heart && pack.phase < 2 && member.life <= stop) {
      this.nextPhase(pack);
      return dealt;
    }
    if (member.life <= 0 && this.rule(pack) === 'rewind' && !pack.rewound) {
      pack.rewound = true;
      Object.assign(member, { life: member.maxLife * RULE.rewind, bleeds: [], burns: [], debuffs: [] });
      this.event(pack.id, 'rewinds', 'info', `${pack.name} rewinds.`);
      return dealt;
    }
    if (member.life <= 0) {
      member.life = 0;
      this.corpses[pack.lane]!++;
      for (const f of this.flasks) this.charge(f, FLASK.chargesPerKill[pack.rank]);
      if (source !== 'totem') {
        this.heal(this.stats.lifeOnKill, 'kill');
        this.mana = Math.min(this.manaCap, this.mana + this.stats.manaOnKill);
      }
      if (this.stats.has('funeralPyre') && this.rng.chance(0.1)) {
        const blast = member.maxLife * 2.5 * (1 - this.enemyResist(pack, 'primal')) * this.redrawn(pack, 'primal');
        for (const m of pack.members) if (m.life > 0) this.damage(pack, m, blast, source, 'hit', 'the pyre', 'primal', true);
      }
    }
    return dealt;
  }

  private charge(f: Flask, amount: number) {
    gainCharges(f, amount * (1 + this.stats.chargeInc) * (1 + (this.shrine.charges ?? 0) / 100));
  }

  /** Clears the dead away and ends the fight when nobody is left. */
  private sweep() {
    for (const p of this.packs) p.members = p.members.filter((m) => m.life > 0);
    this.packs = this.packs.filter((p) => p.members.length);
    if (!this.packs.length && !this.outcome) {
      this.outcome = 'won';
      this.life = Math.min(this.lifeCap, this.life + this.regenPerTurn * RULES.regenTurnsAfterFight);
    }
  }

  private slow(p: Pack) {
    const share = p.members.filter((m) => m.chill > 0).length / p.members.length;
    return 1 - share * (p.rank === 'boss' ? RULES.chillSlowBoss : RULES.chillSlow) * (1 + this.stats.mods.chillEffect);
  }
  private chill(pack: Pack, member: Member) {
    const before = this.slow(pack);
    member.chill = RULES.chillActions;
    pack.nextAt = this.now + (pack.nextAt - this.now) * (before / this.slow(pack));
  }

  // ---------- Healing and hurting you ----------
  private heal(amount: number, from: HealSource, label?: string, slot?: number) {
    const got = Math.min(amount, this.lifeCap - this.life);
    if (got <= 0) return;
    this.life += got;
    this.tally.healed += got;
    // Small heals every turn show on the life bar but would fill the log.
    if (label || Math.round(got) > 0) this.event('you', `+${Math.round(got)}`, 'heal', label ? `${label}: ${Math.round(got)} life.` : '', { from, ...(slot === undefined ? {} : { slot }) });
  }

  /** Armour's share and gear's flat reduction add up, under one cap. */
  private physicalStopped(hit: number) {
    return Math.min(RULES.armourCap, armourReduction(this.armour, hit) + this.stats.physicalLess);
  }

  /** Average damage of a pack's next attack after your armour and resistances. */
  estimate(p: Pack): number {
    if (p.intent.kind === 'approach') return 0;
    const base = this.enemyDamage(p) * this.moveScale(p, p.intent.kind);
    const type = this.damageType(p, p.intent.kind);
    const after = type === 'physical' ? base * (1 - this.physicalStopped(base)) : base * (1 - this.resistance(type));
    return after * this.takenFactor(type) * MOVES[p.intent.kind].hits * p.members.filter((m) => !m.stunned).length;
  }
  /** A guardian's Attack and Flurry are physical (EB2 a); everything else deals the enemy's own type. */
  damageType(p: Pack, move: Move): DamageType {
    return (p.enemy as Partial<Boss>).guardian && (move === 'attack' || move === 'flurry') ? 'physical' : p.type;
  }
  private moveScale(p: Pack, move: Move) {
    if (move === 'big') return p.rank === 'boss' ? (ENEMY.bossBigHit / ENEMY.damage.boss) * (this.rule(p) === 'pressure' ? 1 + RULE.pressure * Math.min(RULE.pressureMax, p.bigs) : 1) : MOVE.eliteBig;
    return MOVES[move].damage;
  }
  private enemyDamage(p: Pack) {
    const { tuning, floor } = this.setup;
    const level = p.rank === 'boss' && tuning.buildTest ? floor : this.enemyLevel(p);
    const pack = tuning.buildTest && (p.rank === 'normal' || p.rank === 'rare') ? BUILD_TEST.packDamage : 1;
    return ENEMY.damage[p.rank] * p.enemy.damage * expectedLife(level) * tuning.damage * pack * (1 + p.fury) * this.balance(p, 'it') * (this.rule(p) === 'deepCold' && this.ailments.chill > 0 ? RULE.deepCold : 1);
  }
  private takenFactor(type: DamageType) {
    let f = 1 + (this.stats.has('oneAfterAnother') ? 0.1 : 0) + (this.ailments.shock?.size ?? 0) + (type === 'umbra' ? RULES.dread * this.ailments.dread.length : 0);
    f *= 1 - (this.shrine.lessTaken ?? 0) / 100;
    if (this.stats.has('makeshiftArmour')) f *= 1 - Math.min(0.2, Math.floor(((1 - this.life / this.stats.maxLife) * 100) / 5) / 100);
    return f;
  }

  private guardCooldown(turns: number) {
    return Math.max(1, Math.round(turns / (1 + this.stats.mods.guardCooldown)));
  }
  /** Ward, then what Appetite saved up, then a tenth from mana with Deep Well. Returns what's left for your life. */
  private soak(d: number): number {
    for (const pool of ['ward', 'spare'] as const) {
      const a = Math.min(this[pool], d);
      this[pool] -= a;
      d -= a;
    }
    if (this.stats.has('deepWell')) {
      const a = Math.min(this.mana, d * 0.1);
      this.mana -= a;
      d -= a;
    }
    return d;
  }
  private hurtYou(p: Pack, raw: number, name: string, move: Move) {
    const type = this.damageType(p, move);
    const spell = !!p.enemy.spell;
    if (!spell && this.rng.chance(evadeChance(ENEMY.accuracy(this.enemyLevel(p)), this.evasion))) {
      this.tally.evaded++;
      this.event('you', 'evaded', 'info', `You evade ${name}.`);
      return;
    }
    let d = raw * (this.rng.chance(ENEMY.crit) ? RULES.critDamage : 1);
    if (this.rng.chance(spell ? this.stats.spellBlock : this.stats.block)) {
      this.tally.blocked++;
      if (!(this.cooldowns.crushingFist! > 0)) this.fistWindow = SKILL.crushingFist.window;
      if (!this.stats.has('ironWall')) {
        this.event('you', 'blocked', 'info', `You block ${name}.`);
        return;
      }
      d *= 0.5;
    }
    const landed = d;
    d *= type === 'physical' ? 1 - this.physicalStopped(d) : 1 - this.resistance(type);
    d *= this.takenFactor(type);
    const full = d;
    if (this.steelskin > 0) {
      const a = Math.min(this.steelskin, d * SKILL.steelskin.share);
      this.steelskin -= a;
      d -= a;
      if (this.steelskin <= 0) this.cooldowns.steelskin = this.guardCooldown(SKILL.steelskin.cooldown);
    }
    let burst = 0;
    if (this.molten > 0) {
      const a = Math.min(this.molten, d * SKILL.moltenShell.share);
      this.molten -= a;
      this.moltenAbsorbed += a;
      d -= a;
      if (this.molten <= 0) {
        this.cooldowns.moltenShell = this.guardCooldown(SKILL.moltenShell.cooldown);
        burst = this.moltenAbsorbed * SKILL.moltenShell.explosion(this.level('moltenShell'));
      }
    }
    d = this.soak(d);
    this.tally.absorbed += full - d;
    this.life -= d;
    this.tally.taken += d;
    this.hurtSinceTurn = true;
    if (move === 'big' && this.rule(p) === 'tangled') this.tangled = true;
    this.tally.lowestLife = Math.max(0, Math.min(this.tally.lowestLife, this.life / this.stats.maxLife));
    this.event('you', `-${Math.round(d)}`, 'hurt', `${name} hits you for ${Math.round(d)}${full - d >= 1 ? ` (${Math.round(full - d)} absorbed)` : ''}.`);
    if (burst > 0) {
      const strike: Strike = { source: 'hits', name: 'Molten Shell', parts: [{ type: 'primal', min: burst, max: burst }], tags: ['spell', 'area', 'primal'], crit: NO_WEAPON_CRIT, more: 1, supports: [] };
      for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
    }
    if (this.life <= 0) {
      this.life = 0;
      this.outcome = 'lost';
      return;
    }
    for (const f of this.flasks) if (flaskStat(f, 'hitCharge')) this.charge(f, flaskStat(f, 'hitCharge'));
    // Burn is based on fire damage, so a guardian's physical hits can't cause it.
    const effect = p.enemy.effect === 'burn' && type === 'physical' ? undefined : p.enemy.effect;
    if (effect && (move === 'inflict' || this.rng.chance(p.enemy.chance ?? 0))) this.afflict(effect, landed, full);
    const harder = this.bonus('stunHarder');
    if (this.stunImmune === 0 && !(harder && this.stunnedOnce) && this.rng.chance(stunChance(full / this.stats.maxLife / (1 + harder / 100), !p.ranged)) && !this.rng.chance(this.bonus('avoidStun') / 100)) {
      if (this.stats.unique('secondOpinion')) {
        // Second Opinion: a chill in place of the stun.
        this.afflict('chill', landed, full);
        return;
      }
      if (harder) this.stunnedOnce = true;
      const time = RULES.stunTime / (1 + this.stats.stunRecovery + this.bonus('stunRecovery') / 100);
      this.nextAt += time;
      this.stunImmune = p.rank === 'boss' ? RULES.stunImmunityFromBoss : 1;
      this.tally.stuns++;
      this.tally.timeStunned += time;
      this.event('you', 'stunned', 'info', `${name} stuns you: your next action comes ${Math.round(time)} later.`);
    }
  }

  /** An enemy's hit leaves its effect on you. `base` is the hit before your defences, `full` after them. */
  private afflict(effect: Ailment, base: number, full: number) {
    if (effect !== 'dread' && this.bonus(effect)) {
      this.event('you', 'immune', 'info', '');
      return;
    }
    const a = this.ailments;
    if (effect === 'burn' && this.stats.has('fireproof')) return;
    if (effect === 'burn') a.burns.push({ damage: base * RULES.burn.perTurn * RULES.enemyDots.burn, turns: RULES.burn.turns });
    else if (effect === 'bleed') a.bleeds.push({ damage: base * RULES.bleed.perTurn * RULES.enemyDots.bleed, turns: RULES.bleed.turns });
    else if (effect === 'poison') a.poisons.push({ damage: base * RULES.poison.perTurn * RULES.enemyDots.poison, turns: RULES.poison.turns });
    else if (effect === 'chill') a.chill = RULES.chillActions;
    else if (effect === 'dread') {
      a.dread.push(RULES.dreadTurns);
      if (a.dread.length > RULES.dreadStacks) a.dread.shift();
    } else {
      const size = shockSize(full / this.stats.maxLife);
      if (size === 0) return;
      if (size >= (a.shock?.size ?? 0)) a.shock = { size, turns: RULES.shockTurns };
    }
    const words: Record<Ailment, string> = { burn: 'burning', bleed: 'bleeding', poison: 'poisoned', chill: 'chilled', dread: 'dread', shock: 'shocked' };
    this.event('you', words[effect], 'info', effect === 'dread' ? 'Dread settles on you.' : `You are ${words[effect]}.`);
  }

  /** Damage over time on you, at the start of your turn. Ward absorbs it before life. */
  private sufferDots() {
    const a = this.ailments;
    const strongest = (list: Dot[]) => Math.max(0, ...list.map((d) => d.damage));
    const parts: [number, DamageType, string][] = [
      [strongest(a.bleeds), 'physical', 'Bleeding'], [strongest(a.burns) * (1 - this.resistance('primal')), 'primal', 'Burning'],
      [sum(a.poisons.map((d) => d.damage)) * (1 - this.resistance('umbra')), 'umbra', 'Poison'],
    ];
    for (const [amount, type, name] of parts) {
      if (amount <= 0) continue;
      let d = amount * this.takenFactor(type);
      const left = this.soak(d);
      this.tally.absorbed += d - left;
      d = left;
      this.life -= d;
      this.tally.taken += d;
      this.hurtSinceTurn = true;
      this.event('you', `-${Math.round(d)}`, 'hurt', `${name} deals ${Math.round(d)} to you.`);
    }
    this.tally.lowestLife = Math.max(0, Math.min(this.tally.lowestLife, this.life / this.stats.maxLife));
    const age = (list: Dot[]) => list.map((d) => ({ ...d, turns: d.turns - 1 })).filter((d) => d.turns > 0);
    a.bleeds = age(a.bleeds);
    a.burns = age(a.burns);
    a.poisons = age(a.poisons);
    a.dread = a.dread.map((t) => t - 1).filter((t) => t > 0);
    if (a.shock && --a.shock.turns <= 0) a.shock = null;
    if (this.life <= 0) {
      this.life = 0;
      this.outcome = 'lost';
    }
  }

  // ---------- The timeline ----------
  private endTurn(time: number, attacked: boolean) {
    this.tally.turns++;
    this.repeats = this.tangled = false;
    this.idleTurns = attacked ? 0 : this.idleTurns + 1;
    if (this.idleTurns >= RAGE.turnsWithoutAttack && !this.stats.unique('longGrudge')) this.rage = 0;
    if (this.surge > 0) this.surge--;
    for (const k of Object.keys(this.buffs) as SkillId[]) if (--this.buffs[k]! <= 0) delete this.buffs[k];
    if (this.fistWindow > 0) this.fistWindow--;
    if (this.ailments.chill > 0) {
      this.ailments.chill--;
      time /= 1 - RULES.chillSlow;
    }
    this.nextAt = this.now + time;
    this.advance();
  }

  private advance() {
    for (let guard = 0; guard < 5000 && !this.outcome; guard++) {
      const pack = this.packs.reduce<Pack | null>((b, p) => (!b || p.nextAt < b.nextAt ? p : b), null);
      const totem = this.totems.reduce<Totem | null>((b, t) => (!b || t.nextAt < b.nextAt ? t : b), null);
      const first = Math.min(pack?.nextAt ?? Infinity, totem?.nextAt ?? Infinity);
      if (this.nextAt <= first) {
        this.now = this.nextAt;
        this.startTurn();
        return;
      }
      this.now = first;
      if (totem && totem.nextAt === first) this.totemTurn(totem);
      else if (pack) this.packTurn(pack);
    }
    this.tally.time = this.now;
  }

  private startTurn() {
    this.tally.time = this.now;
    if (this.tally.turns > 0) this.step('you', 'turn');
    if (this.stunImmune > 0) this.stunImmune--;
    for (const k of Object.keys(this.cooldowns) as SkillId[]) if (--this.cooldowns[k]! <= 0) delete this.cooldowns[k];
    if (this.tally.turns === 0) return;
    if (this.rage > 0 && this.stats.has('lastOneStanding')) this.life = Math.max(1, this.life - this.rage * 0.001 * this.stats.maxLife);
    this.mana = Math.min(this.manaCap, this.mana + this.manaPerTurn);
    if (this.ring) for (const t of this.totems) t.life = Math.min(t.maxLife, t.life + t.maxLife * 0.01 * this.ring);
    this.heal(this.regenPerTurn, 'regen');
    const stolen = Math.min(this.lifestealCap * this.stats.maxLife, sum(this.lifesteal.map((x) => x.damage))) * this.stale;
    const room = this.lifeCap - this.life;
    this.heal(stolen, 'steal');
    if (stolen > room && this.stats.unique('appetite')) this.spare = Math.min(0.15 * this.stats.maxLife, this.spare + stolen - room);
    this.lifesteal = this.lifesteal.map((x) => ({ ...x, turns: x.turns - 1 })).filter((x) => x.turns > 0);
    this.ageBonuses();
    this.quietTurns = this.hurtSinceTurn ? 0 : this.quietTurns + 1;
    this.hurtSinceTurn = false;
    if (this.quietTurns >= RULES.wardRechargeDelay) this.ward = Math.min(this.maxWard, this.ward + this.maxWard * RULES.wardRecharge * (1 + this.stats.mods.wardRecharge));
    this.sufferDots();
    if (this.outcome) return;
    for (const t of this.totems) {
      t.turns--;
      t.flamewoodReady = true;
    }
    this.totems = this.totems.filter((t) => t.turns > 0);
  }

  private chooseIntent(p: Pack) {
    const target = this.totems.some((t) => t.front && t.lane === p.lane) && (this.stats.unique('splinter') || this.rng.chance(RULES.totemTauntChance)) ? 'totem' : 'you';
    if (!p.ranged && p.distance > 0) {
      p.intent = { kind: 'approach', target: 'you', hidden: false };
      return;
    }
    const { pattern } = p.enemy;
    let kind: Move = pattern ? pattern[p.actions % pattern.length]! : 'attack';
    if (kind === 'summon' && !this.canSummon()) kind = 'attack';
    if (kind === 'mend') {
      const [low, high] = this.phaseRange(p, p.members[0]!);
      if (p.members[0]!.life - low > MOVE.mendBelow * (high - low)) kind = 'attack';
    }
    p.intent = { kind, target, hidden: !!(p.enemy as Partial<Boss>).hidden?.includes(kind) && !this.seen.has(kind) };
  }
  private freeLane() {
    return LANES.find((lane) => !this.packs.some((p) => !p.ranged && p.lane === lane));
  }
  private canSummon() {
    const recruiting = !!this.ruled('recruiting');
    return this.summons < (recruiting ? RULE.recruitLimit : MOVE.summonLimit) && this.packs.filter((p) => p.summoned).length < (recruiting ? RULE.recruits : 1) && this.freeLane() !== undefined;
  }

  /** A boss or elite move that isn't a hit. */
  private special(p: Pack, kind: Move) {
    if (kind === 'guard') {
      p.guarding = true;
      this.event(p.id, 'guards', 'info', `${p.name} guards: ${Math.round(MOVE.guard * 100)}% less damage until its next action.`);
    } else if (kind === 'ward') {
      for (const x of this.packs) for (const m of x.members) m.ward = Math.max(m.ward, m.maxLife * MOVE.ward);
      this.event(p.id, 'gives ward', 'info', `${p.name}: ward for everyone on their side.`);
    } else if (kind === 'heal') {
      for (const x of this.packs) for (const m of x.members) m.life = Math.min(m.maxLife, m.life + m.maxLife * MOVE.heal);
      this.event(p.id, 'heals its side', 'info', `${p.name} heals everyone on their side by ${Math.round(MOVE.heal * 100)}%.`);
    } else if (kind === 'mend') {
      const m = p.members[0]!;
      const [low, high] = this.phaseRange(p, m);
      m.life = Math.min(high, m.life + (high - low) * MOVE.mend);
      this.event(p.id, 'mends', 'info', `${p.name} mends ${Math.round(MOVE.mend * 100)}% of its life.`);
    } else if (kind === 'summon') {
      const lane = this.freeLane();
      if (lane === undefined) return;
      this.summons++;
      const list = this.region.normal.filter((e) => !e.ranged);
      const pack = this.makePack('normal', list[this.rng.int(0, list.length - 1)]!, lane, MOVE.summonSize, true);
      this.packs.push(pack);
      this.event(p.id, 'calls', 'info', `${p.name} calls ${pack.name}.`);
    }
  }

  private packTurn(p: Pack) {
    this.step(p.id, p.intent.kind);
    const approaching = !p.ranged && p.distance > 0;
    for (const m of p.members) this.tickDots(p, m, approaching);
    this.sweep();
    if (this.outcome || !p.members.length) return;
    if (this.rule(p) === 'packed' && p.flasks > 0 && p.members[0]!.life < RULE.packedBelow * p.members[0]!.maxLife) {
      const m = p.members[0]!;
      p.flasks--;
      m.life = Math.min(m.maxLife, m.life + RULE.packedHeal * m.maxLife);
      this.event(p.id, 'drinks', 'info', `${p.name} drinks a flask. ${p.flasks} left.`);
    }
    const { phase } = p;
    const ready = p.members.filter((m) => !m.stunned);
    p.guarding = false;
    const kind = p.intent.kind;
    if (approaching || kind === 'approach') {
      if (ready.length && p.distance > 0) p.distance--;
    } else if (!ready.length) {
      // Everyone is stunned: the action is lost.
    } else if (MOVES[kind].hits === 0) {
      this.seen.add(kind);
      this.special(p, kind);
    } else {
      this.seen.add(kind);
      const totem = p.intent.target === 'totem' ? this.totems.find((t) => t.front && t.lane === p.lane) : undefined;
      const scale = this.moveScale(p, kind);
      const label = kind === 'attack' ? p.name : `${p.name}’s ${kind === 'big' ? 'big hit' : MOVES[kind].label.toLowerCase()}`;
      for (const m of ready) for (let i = 0; i < MOVES[kind].hits; i++) {
        if (this.outcome) return;
        if (m.life <= 0 || p.phase !== phase) break;
        const raw = this.enemyDamage(p) * scale * this.rng.range(1 - ENEMY.damageSpread, 1 + ENEMY.damageSpread);
        if (totem && totem.life > 0) this.hurtTotem(totem, p, raw, this.damageType(p, kind));
        else this.hurtYou(p, raw, label, kind);
      }
      if (kind === 'big') {
        p.bigs++;
        if (this.rule(p) === 'redrawn') {
          const most = (Object.entries(p.hurtBy) as [DamageType, number][]).sort((a, b) => b[1] - a[1])[0];
          if (most && most[1] > 0 && p.drawn !== most[0]) {
            p.drawn = most[0];
            this.event(p.id, 'redraws', 'info', `${p.name} redraws the map: 15% less ${most[0]} damage.`);
          }
          p.hurtBy = {};
        }
      }
      if (kind === 'drain' && !totem && !this.outcome) {
        const lost = this.mana * MOVE.drain;
        this.mana -= lost;
        if (lost >= 1) this.event('you', `-${Math.round(lost)} mana`, 'info', `${p.name} drains ${Math.round(lost)} mana.`);
      }
    }
    if (p.phase === phase) p.actions++;
    if (this.rule(p) === 'fury' && p.phase === phase) p.fury = Math.min(TRIAL.furyMax, p.fury + TRIAL.fury);
    if (p.stunImmune > 0) p.stunImmune--;
    if (p.rank === 'boss' && p.members.some((m) => m.stunned)) p.stunImmune = RULES.bossStunImmunity;
    for (const m of p.members) m.stunned = false;
    const angry = this.rule(p) === 'sentence' && p.members[0]!.life < RULE.sentenceBelow * p.members[0]!.maxLife;
    p.nextAt = this.now + RULES.actionTime / this.slow(p) / (angry ? RULE.sentence : 1);
    for (const m of p.members) {
      if (m.chill > 0) m.chill--;
      if (m.shock && --m.shock.turns <= 0) m.shock = null;
    }
    this.sweep();
    if (this.outcome || !p.members.length) return; // Flamewood can kill it during its own attack
    this.chooseIntent(p);
  }

  private tickDots(p: Pack, m: Member, approaching: boolean) {
    const strongest = (list: Dot[]) => Math.max(0, ...list.map((d) => d.damage));
    const bleed = strongest(m.bleeds) * (approaching ? RULES.bleed.approaching : 1);
    const burn = strongest(m.burns) * (1 - this.enemyResist(p, 'primal'));
    const debuff = sum(m.debuffs.map((d) => d.damage));
    // Whatever ends with a phase or a rewind ends at once.
    const { phase, rewound } = p;
    for (const [amount, source, name, type] of [[bleed, 'bleed', 'Bleeding', 'physical'], [burn, 'burn', 'Burning', 'primal'], [debuff, 'debuff', 'Exsanguinate', 'physical']] as const) {
      if (amount > 0 && m.life > 0 && p.phase === phase && !(p.rewound && !rewound)) this.leech(this.damage(p, m, amount * this.redrawn(p, type), source, 'dot', name, type), 0);
    }
    const age = (list: Dot[]) => list.map((d) => ({ ...d, turns: d.turns - 1 })).filter((d) => d.turns > 0);
    m.bleeds = age(m.bleeds);
    m.burns = age(m.burns);
    m.debuffs = age(m.debuffs);
  }

  private totemStrike(name: string, parts: Part[], by: Supported = { supports: [] }): Strike {
    return { source: 'totem', name, parts, tags: ['spell', 'totem', 'area'], crit: NO_WEAPON_CRIT, more: 1, supports: by.supports, levels: by.levels };
  }
  private hurtTotem(t: Totem, p: Pack, raw: number, type: DamageType) {
    t.life -= raw * SKILL.totem.damageTaken * (type === 'physical' ? 1 : 1 - SKILL.totem.resistance);
    this.event(t.id, 'hit', 'info', `${p.name} hits your totem.`);
    if (t.flamewoodReady && t.supports.includes('flamewood')) {
      t.flamewoodReady = false;
      const d = t.maxLife * SUPPORT.flamewood.share(this.supportLevel(t, 'flamewood'));
      const strike = this.totemStrike('Flamewood', [{ type: 'primal', tag: 'fire', min: d, max: d }, ...this.anger(0.5)]);
      for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
    }
    if (t.life <= 0) {
      this.totems = this.totems.filter((x) => x !== t);
      this.event('you', 'totem lost', 'info', 'Your totem is destroyed.');
    }
  }
  /** Time between a totem's actions. */
  private totemTime(t: Totem): number {
    const m = this.stats.mods;
    if (t.skill === 'ancestralWarchief') {
      const w = this.stats.weapons[0]!;
      return RULES.actionTime / (((SKILL.ancestralWarchief.speed * w.speed) / 100) * (1 + this.stats.attackSpeedInc + this.extraSpeed + m.meleeSpeed + this.weaponSpeedInc + m.attackTotemSpeed));
    }
    const cast = 1 + this.castSpeed + m.spellTotemSpeed;
    if (t.skill === 'shockWaveTotem') return SKILL.shockWave.every / cast;
    return RULES.actionTime / cast / (t.supports.includes('spellTotem') ? 1 - SUPPORT.spellTotem.slower : 1);
  }
  /** The packs a totem can hit in one lane: its own while anyone is there, then the nearest. */
  private totemFoes(t: Totem, pool: Pack[]): Pack[] {
    const lane = [...LANES].sort((a, b) => Math.abs(a - t.lane) - Math.abs(b - t.lane)).find((l) => pool.some((p) => p.lane === l));
    return pool.filter((p) => p.lane === lane);
  }
  private totemTurn(t: Totem) {
    this.step(t.id, t.skill === 'devouringTotem' ? 'devour' : t.skill === 'shockWaveTotem' ? 'pound' : t.skill === 'ancestralWarchief' ? 'slam' : t.skill);
    const l = this.level(t.skill);
    t.nextAt = this.now + this.totemTime(t);
    if (t.skill === 'devouringTotem') {
      const lane = [t.lane, 0, 1, 2].find((x) => this.corpses[x]! > 0);
      if (lane === undefined) return;
      this.corpses[lane]!--;
      this.lifesteal.push({ damage: SKILL.devouring.heal(l) / RULES.lifestealTurns, turns: RULES.lifestealTurns });
      this.event(t.id, 'devours', 'heal', 'Your totem devours a corpse.');
      return;
    }
    if (t.skill === 'holyFlameTotem') {
      const h = SKILL.holyFlameTotem;
      const [whole] = this.spellParts(l, h.share, 'physical') as [Part];
      const part = (share: number) => ({ min: whole.min * share, max: whole.max * share });
      const parts: Part[] = [{ type: 'physical', ...part(1 - h.converted) }, { type: 'primal', tag: 'fire', fromPhysical: true, ...part(h.converted) }];
      // Added Fire counts the whole hit from before the conversion (FS2 c).
      if (t.supports.includes('addedFire')) parts.push({ type: 'primal', tag: 'fire', fromPhysical: true, ...part(SUPPORT.addedFire.share(this.supportLevel(t, 'addedFire'))) });
      parts.push(...this.spellExtras(h.share, t));
      const strike: Strike = { ...this.totemStrike('Holy Flame Totem', parts, t), tags: skillInfo(t.skill).tags, crit: h.crit };
      for (const p of this.totemFoes(t, this.packs)) for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
      this.sweep();
      return;
    }
    if (t.skill === 'ancestralWarchief') {
      const [target] = this.totemFoes(t, this.packs.filter((p) => !p.ranged && p.distance === 0));
      if (!target) return;
      this.slam(t, target, l);
      this.sweep();
      return;
    }
    if (t.skill !== 'shockWaveTotem') {
      const target = this.totemFoes(t, this.packs)[0];
      if (target) this.castSpell(t, target, 'totem', 1);
      this.sweep();
      return;
    }
    const target = [...this.packs].sort((a, b) => b.members.length - a.members.length)[0];
    if (!target) return;
    const strike = this.totemStrike('Shock Wave Totem', [...this.spellParts(l, SKILL.shockWave.share, 'physical'), ...this.spellExtras(SKILL.shockWave.share, t)], t);
    for (const p of this.lanesFor(target, 2, this.packs)) {
      for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
      if (p.rank !== 'boss' && !p.ranged && p.distance < 2 && this.rng.chance(SKILL.shockWave.knockback)) {
        p.distance++;
        this.chooseIntent(p);
        this.event(p.id, 'knocked back', 'info', `${p.name} are knocked back.`);
      }
    }
    this.sweep();
  }
  /** An Ancestral Warchief hits a whole pack with your main weapon. */
  private slam(t: Totem, target: Pack, l: number) {
    const has = (s: SupportId) => t.supports.includes(s);
    const weapon = this.stats.weapons[0]!;
    const share = SKILL.ancestralWarchief.share(l);
    const flat = this.stats.added.find((a) => a.type === 'physical') ?? { min: 0, max: 0 };
    const base = { min: (weapon.min + flat.min) * share, max: (weapon.max + flat.max) * share };
    const parts: Part[] = [{ type: 'physical', ...base }];
    if (has('addedFire')) {
      const s = SUPPORT.addedFire.share(this.supportLevel(t, 'addedFire'));
      parts.push({ type: 'primal', tag: 'fire', min: base.min * s, max: base.max * s, fromPhysical: true });
    }
    parts.push(...this.anger(share), ...this.addedParts(this.stats.added, share), ...this.addedParts(weapon.added, share));
    const ruthless = has('ruthless') && ++t.strikes % SUPPORT.ruthless.every === 0 ? 1 + SUPPORT.ruthless.damage(this.supportLevel(t, 'ruthless')) : 1;
    const strike: Strike = { source: 'totem', name: 'Ancestral Warchief', parts, tags: skillInfo(t.skill).tags, weapon, crit: weapon.crit, more: ruthless, supports: t.supports, levels: t.levels, bleed: weapon.bleed, stun: weapon.stun };
    for (const m of target.members) if (m.life > 0) this.hit(target, m, strike, 1);
  }

  /** The next few actions on the timeline, assuming you keep using your main skill. */
  forecast(count = 7): { id: string; at: number; icon: string; name: string; who: 'you' | 'enemy' | 'totem' }[] {
    const out: ReturnType<Fight['forecast']> = [];
    const mine = Math.max(1, this.time(this.slots.find((s) => !skillInfo(s.skill).instant)?.skill ?? 'attack'));
    for (let i = 0; i < count; i++) {
      out.push({ id: 'you', at: this.now + i * mine, icon: 'you', name: 'You', who: 'you' });
      for (const p of this.packs) out.push({ id: p.id, at: p.nextAt + (i * RULES.actionTime) / this.slow(p), icon: p.icon, name: p.name, who: 'enemy' });
      for (const t of this.totems) out.push({ id: t.id, at: t.nextAt + i * this.totemTime(t), icon: 'totem', name: 'Totem', who: 'totem' });
    }
    return out.sort((a, b) => a.at - b.at).slice(0, count);
  }

  private event(target: string, text: string, tone: FightEvent['tone'], log: string, more?: Pick<FightEvent, 'from' | 'slot' | 'splash'>) {
    this.events.push({ turn: this.tally.turns, target, text, tone, log, ...more });
  }
}
