import { BUILD_TEST, ENEMY, FLASK, NO_WEAPON_CRIT, RAGE, RULES, SKILL, SUPPORT, attackShare, expectedLife, spellBenchmark, spellSpread, type EnemyRank } from '../data/numbers';
import type { Setup, Slot } from '../data/builds';
import { MOVE, MOVES, REGIONS, type Ailment, type Boss, type Elite, type Enemy, type Move } from '../data/enemies';
import { skillInfo, SUPPORTS, type SecondarySkillId, type SkillId, type SupportId, type Tag } from '../data/skills';
import { makeStats, type Added, type DamageType, type Stats, type SubTag, type Weapon } from './character';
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
}
/** What a won fight is worth: one entry per pack you started against. */
export interface Spoil { rank: EnemyRank; level: number }
/** Statuses enemies have put on you. */
export interface Ailments { burns: Dot[]; bleeds: Dot[]; poisons: Dot[]; chill: number; shock: Shock | null; dread: number[] }
export interface Totem { id: string; skill: 'devouringTotem' | 'shockWaveTotem'; lane: number; front: boolean; life: number; maxLife: number; nextAt: number; turns: number; supports: readonly SupportId[]; flamewoodReady: boolean }
export type FightAction =
  | { kind: 'main'; target?: string; front?: boolean; lane?: number }
  | { kind: 'secondary'; index: number; target?: string }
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
export type Doing = SkillId | 'attack' | 'advance' | 'wait' | FlaskKind | Intent['kind'] | 'pound' | 'devour' | 'turn';
/** One part of a turn, in the order it happened: your action, one pack's, one totem's, or the start of your next turn. */
export interface Step { who: string; what: Doing; events: FightEvent[]; after: Look }
export type DamageSource = 'hits' | 'bleed' | 'burn' | 'debuff' | 'totem';
export interface Tally {
  turns: number; time: number; dealt: Record<DamageSource, number>; biggestHit: number; hits: number; misses: number; crits: number;
  taken: number; absorbed: number; blocked: number; evaded: number; healed: number; lifeFlasks: number; manaFlasks: number; manaSpent: number;
  lifeSpent: number; stuns: number; timeStunned: number; normalAttacks: number; lowestLife: number;
}
/** Raise this whenever old actions would play out differently: saved fights and replays from before are then dropped. */
export const REPLAY_VERSION = 5;
export interface Replay { v: typeof REPLAY_VERSION; seed: number; setup: Setup; actions: FightAction[] }

interface Part { type: DamageType; min: number; max: number; tag?: SubTag; fromPhysical?: boolean }
interface Strike {
  source: DamageSource; name: string; parts: Part[]; tags: readonly Tag[]; weapon?: Weapon; crit: number; more: number;
  supports: readonly SupportId[]; sureHit?: boolean; chill?: number; stun?: number; debuff?: number; bleed?: number;
}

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

  constructor(readonly setup: Setup, readonly seed: number) {
    this.rng = new Rng(seed);
    this.stats = makeStats(setup);
    this.life = this.stats.maxLife;
    this.mana = this.stats.maxMana;
    this.ward = this.stats.maxWard;
    this.flasks = this.stats.flasks.map((x) => ({ ...x }));
    // Auras stay on between fights, so a fight starts with every aura that fits.
    for (const s of setup.secondary) if (this.isAura(s.skill) && !setup.aurasOff?.includes(s.skill) && this.canReserve(s)) this.auras[s.skill] = true;
    this.life = Math.min(this.lifeCap, setup.life ?? this.lifeCap);
    this.mana = this.manaCap;
    this.spawn();
    this.startTurn();
  }

  static replay(r: Replay): Fight {
    const f = new Fight(r.setup, r.seed);
    for (const a of r.actions) if (!f.outcome) f.act(a);
    return f;
  }
  /** The level of one skill or support. */
  level(id: SkillId | SupportId) {
    return this.setup.levels?.[id] ?? this.setup.skillLevel;
  }
  toReplay(): Replay {
    return { v: REPLAY_VERSION, seed: this.seed, setup: this.setup, actions: this.actions };
  }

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
    else this.packs.push(this.makePack('boss', foe < 0 ? guardian : bosses[foe % bosses.length]!, 1, 1));
    for (const p of this.packs) this.spoils.push({ rank: p.rank, level: this.enemyLevel(p) });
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
      nextAt: this.now + this.rng.range(20, 100), actions: 0, stunImmune: 0, intent: { kind: 'attack', target: 'you', hidden: false }, type: enemy.type, enemy, guarding: false, summoned,
    };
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
  private reserveOf(slot: Slot<SkillId>): { life: number; mana: number } {
    const useLife = this.stats.has('bloodPact') || slot.supports.includes('bloodMagic');
    const pool = useLife ? this.stats.maxLife : this.stats.maxMana;
    const mult = slot.supports.reduce((m, s) => m * SUPPORTS[s].mana, 1);
    const amount = mult * (slot.skill === 'vitality' ? SKILL.vitality.reserve(this.level('vitality')) : pool * SKILL.auraReserve);
    return useLife ? { life: amount, mana: 0 } : { life: 0, mana: amount };
  }
  private reserved() {
    const on = this.setup.secondary.filter((s) => this.auras[s.skill]).map((s) => this.reserveOf(s));
    return { life: sum(on.map((r) => r.life)), mana: sum(on.map((r) => r.mana)) };
  }
  private canReserve(slot: Slot<SkillId>) {
    const r = this.reserveOf(slot);
    const now = this.reserved();
    return now.mana + r.mana <= this.stats.maxMana && now.life + r.life < this.stats.maxLife;
  }
  private get cryPower() {
    return 1 + this.stats.mods.cryEffect;
  }
  get armour() {
    const { armour, armourInc } = this.stats.base;
    const flasks = this.bonus('armour') || this.bonus('armourInc') ? (armour + this.bonus('armour')) * (1 + armourInc + this.bonus('armourInc') / 100) : this.stats.armour;
    let a = flasks + (this.molten > 0 ? SKILL.moltenShell.armour(this.level('moltenShell')) : 0);
    if (this.auras.determination) a *= 1 + SKILL.determination.armour(this.level('determination'));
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
    return this.stats.castSpeedInc + this.extraSpeed;
  }
  resistance(type: DamageType) {
    if (type === 'physical') return 0;
    const cry = this.buffs.ancestralCry ? SKILL.ancestralCry.resistance(this.level('ancestralCry')) * this.cryPower : 0;
    const three = type === 'umbra' ? 0 : this.bonus('resThree');
    const own = type === 'primal' ? this.bonus('resPrimal') : type === 'devotion' ? this.bonus('resDevotion') : type === 'machina' ? this.bonus('resMachina') : this.bonus('resUmbra');
    const cap = type === 'primal' ? this.bonus('capPrimal') : type === 'devotion' ? this.bonus('capDevotion') : type === 'machina' ? this.bonus('capMachina') : 0;
    return Math.min(RULES.resistanceCap + cap / 100, this.stats.base.resist[type] + cry + (three + own) / 100);
  }
  get regenPerTurn() {
    const share = this.stats.lifeRegenShare + (this.buffs.enduringCry ? SKILL.enduringCry.regen(this.level('enduringCry')) * this.cryPower : 0) + (this.shrine.lifePerTurn ?? 0) / 100;
    return this.stats.lifeRegen + (this.auras.vitality ? SKILL.vitality.regen(this.level('vitality')) : 0) + share * this.stats.maxLife;
  }
  private get rageEffect() {
    return this.rage * RAGE.perPoint * (this.stats.has('lastOneStanding') ? 1.5 : 1);
  }
  private get lifestealCap() {
    return this.stats.has('goreDrinker') ? 0.2 : this.stats.has('bloodthirst') ? 0.15 : RULES.lifestealCap;
  }

  /** What using a skill costs, after supports. */
  cost(slot: Slot<SkillId>): { mana: number; life: number } {
    const l = this.level(slot.skill);
    const mult = slot.supports.reduce((m, s) => m * SUPPORTS[s].mana, 1);
    const mana = skillInfo(slot.skill).mana(l) * mult;
    const life = slot.skill === 'exsanguinate' ? SKILL.exsanguinate.life(l) * mult : 0;
    if (slot.supports.includes('bloodMagic')) return { mana: 0, life: life + mana * SUPPORT.bloodMagic.cost(this.level('bloodMagic')) };
    if (this.stats.has('bloodPact')) return { mana: 0, life: life + mana };
    return { mana, life };
  }

  /** Time an action takes on the timeline. */
  time(skill: SkillId | 'attack'): number {
    const tags: readonly Tag[] = skill === 'attack' ? ['attack', 'melee', 'physical'] : skillInfo(skill).tags;
    if (skill !== 'attack' && skillInfo(skill).instant) return 0;
    let base = RULES.actionTime;
    if (skill === 'crushingBlow') base /= SKILL.crushingBlow.speed;
    if (skill === 'infernalBlow') base = SKILL.infernalBlow.time;
    if (skill === 'iceCrash') base = SKILL.iceCrash.time;
    if (skill === 'crushingFist') base = SKILL.crushingFist.time;
    if (skill === 'meatHook') base = SKILL.meatHook.time;
    if (!tags.includes('attack')) return base / (1 + this.castSpeed);
    const usesWeapon = skill !== 'shieldBash' && skill !== 'meatHook';
    const m = this.stats.mods;
    let inc = this.stats.attackSpeedInc + this.extraSpeed + (this.stats.has('bloodshotFocus') ? this.rageEffect : 0);
    if (tags.includes('melee')) inc += m.meleeSpeed;
    if (tags.includes('primal')) inc += m.primalSpeed;
    if (usesWeapon) inc += this.twoHanded ? m.twoHandSpeed : m.oneHandSpeed;
    const speeds = this.stats.weapons.map((w) => w.speed);
    const weapon = usesWeapon ? (sum(speeds) / speeds.length / 100) * (speeds.length > 1 ? RULES.dualWieldSpeed : 1) : 1;
    return base / (weapon * (1 + inc));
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
    if (action.kind === 'flee') return this.canFlee ? null : 'You can’t flee elites or bosses';
    if (action.kind === 'flask') {
      const f = this.flasks[action.slot];
      if (!f) return 'Empty slot';
      if (f.charges < chargesPerUse(f)) return 'No charges';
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
    if ((this.cooldowns[slot.skill] ?? 0) > 0) return `Ready in ${this.cooldowns[slot.skill]} turns`;
    if (slot.skill === 'steelskin' && this.steelskin > 0) return 'Still active';
    if (slot.skill === 'moltenShell' && this.molten > 0) return 'Still active';
    if (info.needsShield && !this.stats.hasShield) return 'Needs a shield';
    if (info.weapons && !this.stats.weapons.every((w) => info.weapons!.includes(w.type))) return 'Your weapon doesn’t fit';
    if (slot.skill === 'crushingFist' && this.fistWindow <= 0) return 'Block a hit first';
    const c = this.cost(slot);
    if (c.mana > this.mana + 1e-9) return 'Not enough mana';
    if (c.life > 0 && c.life >= this.life) return 'Not enough life';
    if (!info.instant && !info.tags.includes('totem') && !this.targets(slot.skill).length) return slot.skill === 'meatHook' ? 'No ranged pack to pull' : 'No enemy in reach';
    return null;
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
      totems: this.totems.map((t) => ({ ...t })), life: this.life, ward: this.ward, maxWard: this.maxWard, mana: this.mana,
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
        this.useInstant(slot as Slot<SecondarySkillId>);
        return;
      }
      time = this.time(slot.skill);
      this.pay(slot);
      attacked = info.tags.includes('attack');
      if (attacked) this.useAttack(slot.skill, slot, action.target);
      else if (info.tags.includes('totem')) this.summon(slot, action.kind === 'main' ? action : {});
      else this.useSpell(slot, action.target);
    }
    this.endTurn(time, attacked);
  }

  private pay(slot: Slot<SkillId>) {
    const c = this.cost(slot);
    this.mana = Math.max(0, this.mana - c.mana);
    this.life -= c.life;
    this.tally.manaSpent += c.mana;
    this.tally.lifeSpent += c.life;
  }

  private drink(f: Flask, slot: number) {
    const name = flaskName(f);
    const from = { from: 'flask', slot } as const;
    f.charges -= chargesPerUse(f);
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

  private useInstant(slot: Slot<SecondarySkillId>) {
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
      this.buffs.berserk = turns;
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
    return [{ type: 'primal', tag: 'fire', min: SKILL.anger.min(l) * share, max: SKILL.anger.max(l) * share }];
  }

  /** Flat damage your gear adds to attacks, scaled by the skill's share. Physical is added to the hit's own physical damage. */
  private addedParts(list: readonly Added[], share: number): Part[] {
    return list.filter((a) => a.type !== 'physical').map((a) => ({ type: a.type, tag: a.tag, min: a.min * share, max: a.max * share }));
  }

  private useAttack(skill: SkillId | 'attack', slot: Slot<SkillId>, targetId?: string) {
    const target = this.pickTarget(skill, targetId);
    if (!target) return;
    const l = skill === 'attack' ? 1 : this.level(skill);
    const tags: readonly Tag[] = skill === 'attack' ? ['attack', 'melee', 'physical'] : skillInfo(skill).tags;
    const has = (s: SupportId) => slot.supports.includes(s);
    this.attackCount++;
    let more = 1;
    if (has('ruthless') && this.attackCount % SUPPORT.ruthless.every === 0) more *= 1 + SUPPORT.ruthless.damage(this.level('ruthless'));
    if (skill === 'crushingBlow' && this.rng.chance(SKILL.crushingBlow.double(l))) more *= 2;

    const both = skill === 'cleave' && this.stats.weapons.length > 1;
    const usesWeapon = skill !== 'shieldBash' && skill !== 'meatHook';
    let weapons: (Weapon | undefined)[] = [undefined];
    if (usesWeapon) {
      weapons = both ? this.stats.weapons : [this.stats.weapons[this.offhandNext && this.stats.weapons.length > 1 ? 1 : 0]!];
      if (!both) this.offhandNext = !this.offhandNext;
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
      if (has('meleeSplash')) for (const m of main) for (const member of m.pack.members) if (member !== m.member) list.push({ pack: m.pack, member, scale: SUPPORT.meleeSplash.share(this.level('meleeSplash')) });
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
        const s = SUPPORT.addedFire.share(this.level('addedFire'));
        const phys = parts.filter((p) => p.type === 'physical' || p.fromPhysical);
        parts.push({ type: 'primal', tag: 'fire', min: sum(phys.map((p) => p.min)) * s, max: sum(phys.map((p) => p.max)) * s, fromPhysical: true });
      }
      parts.push(...this.anger(usesWeapon ? share : 1), ...this.addedParts(this.stats.added, usesWeapon ? share : 1), ...this.addedParts(weapon?.added ?? [], share));
      const strike: Strike = {
        source: 'hits', name: skill === 'attack' ? 'Attack' : skillInfo(skill).name, parts, tags, weapon, more, supports: slot.supports,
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
      this.cooldowns.crushingFist = SKILL.crushingFist.cooldown;
    }
    if (struck.size) {
      if (this.buffs.berserk) this.rage = Math.min(RAGE.max, this.rage + 1);
      if (skill === 'smite') this.zeal = Math.min(SKILL.smite.zealMax, this.zeal + 1);
      if (has('lifeGainOnHit')) this.heal(SUPPORT.lifeGainOnHit.life(this.level('lifeGainOnHit')) * Math.min(SUPPORT.lifeGainOnHit.maxEnemies, struck.size), 'hit', 'Life on hit');
    }
    this.sweep();
  }

  /** Infernal Blow: a killed enemy blows up and hurts every other enemy. */
  private explode(dead: Member) {
    const damage = dead.maxLife * SKILL.infernalBlow.explosion;
    for (const p of this.packs) for (const m of p.members) if (m !== dead && m.life > 0) this.damage(p, m, damage * (1 - this.enemyResist(p, 'primal')), 'hits', 'hit', 'the explosion', true);
  }

  /** The nearest lane without a melee pack; a ranged pack's own lane counts as free. */
  private hookLane(pack: Pack): number | null {
    const free = LANES.filter((lane) => !this.packs.some((p) => p !== pack && !p.ranged && p.lane === lane));
    return free.sort((a, b) => Math.abs(a - pack.lane) - Math.abs(b - pack.lane))[0] ?? null;
  }

  private useSpell(slot: Slot<SkillId>, targetId?: string) {
    const target = this.pickTarget(slot.skill, targetId);
    if (!target) return;
    const l = this.level(slot.skill);
    let parts: Part[] = [];
    let area = 2;
    let crit = NO_WEAPON_CRIT;
    let debuff = 0;
    if (slot.skill === 'rageVortex') {
      const spend = Math.floor(this.rage / 2);
      this.rage -= spend;
      const power = SKILL.rageVortex.share * (1 + SKILL.rageVortex.perRage * Math.min(SKILL.rageVortex.maxRage, spend));
      const b = spellBenchmark(l) * power;
      parts = [{ type: 'physical', min: b * (1 - spellSpread), max: b * (1 + spellSpread) }, ...this.anger(SKILL.rageVortex.share)];
      area = spend >= SKILL.rageVortex.maxRage ? 2 : 1;
    } else {
      const paid = SKILL.exsanguinate.life(l);
      const b = paid * SKILL.exsanguinate.hit(l);
      parts = [{ type: 'physical', min: b * (1 - spellSpread), max: b * (1 + spellSpread) }, ...this.anger(1)];
      debuff = (paid * SKILL.exsanguinate.debuff(l)) / SKILL.exsanguinate.turns;
      crit = SKILL.exsanguinate.crit;
    }
    const info = skillInfo(slot.skill);
    const strike: Strike = { source: 'hits', name: info.name, parts, tags: info.tags, crit, more: 1, supports: slot.supports, debuff };
    for (const p of this.lanesFor(target, area, this.packs)) for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
    this.sweep();
  }

  private summon(slot: Slot<SkillId>, where: { front?: boolean; lane?: number }) {
    const max = this.stats.has('ancestralHost') ? 2 : 1;
    while (this.totems.length >= max) this.totems.shift();
    const l = this.level(slot.skill);
    const life = spellBenchmark(l) * SKILL.totem.life;
    this.totems.push({
      id: this.id('t'), skill: slot.skill as Totem['skill'], lane: where.lane ?? 1, front: where.front ?? true, life, maxLife: life,
      nextAt: this.now + RULES.actionTime, turns: SKILL.totem.turns, supports: slot.supports, flamewoodReady: true,
    });
    this.event('you', skillInfo(slot.skill).name, 'info', `You summon a ${skillInfo(slot.skill).name}.`);
  }

  // ---------- Your damage ----------
  private increases(strike: Strike, part: Part): number {
    const m = this.stats.mods;
    const attack = strike.tags.includes('attack');
    let inc = this.genericIncrease();
    const maul = this.stats.has('thunderMaul') && ['sceptre', 'hammer'].includes(this.stats.weapons[0]!.type);
    inc += this.stats.typeInc[part.type];
    if (part.type === 'primal') inc += m.primalDamage + (maul ? 0.3 : 0);
    if (attack) {
      if (strike.weapon) inc += this.twoHanded ? m.twoHandDamage : m.oneHandDamage;
      if (part.type === 'physical' || part.fromPhysical) {
        if (strike.tags.includes('melee')) inc += m.meleePhysical + this.stats.strengthDamage;
        if (this.stats.has('hewer') && strike.weapon?.type === 'axe') inc += 0.3;
      }
    } else inc += this.stats.spellInc + (this.stats.has('bruteForce') ? this.stats.strengthDamage : 0);
    return inc;
  }
  private genericIncrease() {
    let inc = (this.bonus('damage') + (this.shrine.damage ?? 0)) / 100;
    if (this.stats.has('shieldbearer') && this.stats.hasShield) inc += 0.3;
    if (this.stats.has('bloodthirst') && this.lifesteal.length) inc += 0.3;
    if (this.stats.has('warChant')) inc += 0.15 * ((this.buffs.enduringCry ? 1 : 0) + (this.buffs.ancestralCry ? 1 : 0));
    return inc;
  }
  critChance(tags: readonly Tag[], base: number, weapon: boolean): number {
    if (this.stats.has('trueAim')) return 0;
    const m = this.stats.mods;
    let inc = this.stats.critInc + this.bonus('critChance') / 100;
    if (tags.includes('melee')) inc += m.meleeCrit;
    if (tags.includes('primal')) inc += m.primalCrit;
    if (weapon) inc += this.twoHanded ? m.twoHandCrit : m.oneHandCrit;
    return Math.min(1, base * (1 + inc));
  }
  private critDamage(tags: readonly Tag[], weapon?: Weapon) {
    const m = this.stats.mods;
    let d = RULES.critDamage + this.stats.critDamage + (weapon?.critDamage ?? 0);
    if (tags.includes('melee')) d += m.meleeCritDamage;
    if (tags.includes('primal')) d += m.primalCritDamage;
    if (weapon) d += this.twoHanded ? m.twoHandCritDamage : m.oneHandCritDamage;
    return d;
  }
  private enemyLevel(p: Pack) {
    return this.setup.floor + ENEMY.levelsAbove[p.rank];
  }
  enemyArmour(p: Pack) {
    return p.rank === 'boss' ? ENEMY.bossArmour(this.setup.floor) : ENEMY.armour(this.enemyLevel(p));
  }
  enemyResist(p: Pack, type: DamageType) {
    const base = ENEMY.resistance(this.enemyLevel(p));
    if (p.rank !== 'boss') return base;
    return Math.min(RULES.resistanceCap, base + (type === (p.enemy as Boss).signature ? ENEMY.bossSignature : ENEMY.bossResistance) * ENEMY.bossBonusShare(this.setup.floor));
  }

  /** One hit on one enemy. Returns false on a miss. */
  private hit(pack: Pack, member: Member, strike: Strike, scale: number): boolean {
    const attack = strike.tags.includes('attack');
    const totem = strike.source === 'totem';
    if (attack && !strike.sureHit && !this.stats.has('trueAim') && !this.rng.chance(hitChance(this.stats.accuracy + (strike.weapon?.accuracy ?? 0), ENEMY.evasion(this.enemyLevel(pack))))) {
      this.tally.misses++;
      this.event(member.id, 'miss', 'info', `${strike.name} misses.`);
      return false;
    }
    const has = (s: SupportId) => strike.supports.includes(s);
    const crit = this.rng.chance(this.critChance(strike.tags, strike.crit, !!strike.weapon));
    const everyMore = this.stats.has('oneAfterAnother') ? 1.4 : 1;
    let more = strike.more * scale * everyMore;
    if (attack) more *= 1 + this.rageEffect;
    if (has('cruelty')) more *= 1 + SUPPORT.cruelty.hit(this.level('cruelty'));
    if (has('bloodlust') && member.bleeds.length) more *= 1 + SUPPORT.bloodlust.damage(this.level('bloodlust'));
    if (crit) more *= this.critDamage(strike.tags, strike.weapon);
    if (this.stats.has('ancestralHost') && !totem) more = 0;

    let physical = 0;
    let rest = 0;
    let basePhysical = 0;
    let baseFire = 0;
    let lightning = 0;
    for (const part of strike.parts) {
      const base = this.rng.range(part.min, part.max);
      let d = base * (1 + this.increases(strike, part)) * more;
      if (part.type === 'primal' && attack && has('primalAttacks')) d *= 1 + SUPPORT.primalAttacks.damage(this.level('primalAttacks'));
      if (part.type === 'devotion') d *= 1 + SKILL.smite.zeal * this.zeal;
      if (part.type === 'physical') {
        physical += d;
        basePhysical += base * scale;
      } else rest += d * (1 - this.enemyResist(pack, part.type));
      if (part.tag === 'fire') baseFire += base * scale;
      if (part.tag === 'lightning') lightning += d;
    }
    const landedPhysical = physical * (1 - armourReduction(this.enemyArmour(pack), physical));
    const total = landedPhysical + rest;
    const dealt = this.damage(pack, member, total, strike.source, crit ? 'crit' : 'hit', strike.name);
    this.tally.hits++;
    if (crit) this.tally.crits++;
    if (crit && !totem) for (const f of this.flasks) if (this.rng.chance(flaskStat(f, 'critCharge') / 100)) this.charge(f, 1);
    this.tally.biggestHit = Math.max(this.tally.biggestHit, total);
    if (!totem) {
      const physicalShare = attack && total > 0 ? dealt * (landedPhysical / total) : 0;
      this.leech(dealt, physicalShare);
      if (attack) this.leechOver((dealt * this.bonus('leech')) / 100);
      if (strike.weapon?.leech) this.leechOver(physicalShare * strike.weapon.leech);
      if (strike.weapon?.lifeOnHit && more > 0) this.heal(strike.weapon.lifeOnHit, 'hit');
    }
    if (member.life <= 0 || more === 0) return true;

    const dotMore = everyMore * (has('cruelty') ? 1 + SUPPORT.cruelty.dot(this.level('cruelty')) : 1) * (this.stats.has('hewer') && strike.weapon?.type === 'axe' ? 1.3 : 1);
    const critDot = crit ? RULES.dotCritBonus : 1;
    const bleedChance = (has('chanceToBleed') ? SUPPORT.chanceToBleed.chance : 0) + (strike.bleed ?? 0);
    if (!has('bloodlust') && basePhysical > 0 && this.rng.chance(bleedChance)) {
      const d = basePhysical * RULES.bleed.perTurn * critDot * dotMore * (1 + this.genericIncrease()) * (1 + (has('chanceToBleed') ? 1 : 0) * SUPPORT.chanceToBleed.damage(this.level('chanceToBleed')));
      member.bleeds.push({ damage: d, turns: RULES.bleed.turns });
    }
    if (crit && baseFire > 0) {
      const inc = this.genericIncrease() + this.stats.mods.primalDamage + this.stats.typeInc.primal;
      const d = baseFire * RULES.burn.perTurn * critDot * dotMore * (1 + inc) * (attack && has('primalAttacks') ? 1 + SUPPORT.primalAttacks.damage(this.level('primalAttacks')) : 1);
      member.burns.push({ damage: d, turns: RULES.burn.turns });
    }
    if (strike.debuff) {
      member.debuffs.push({ damage: strike.debuff * dotMore * (1 + this.increases(strike, { type: 'physical', min: 0, max: 0 })), turns: SKILL.exsanguinate.turns });
      if (member.debuffs.length > SKILL.exsanguinate.stacks) member.debuffs.shift();
    }
    if (this.rng.chance(strike.chill ?? 0) || (crit && strike.parts.some((p) => p.tag === 'cold'))) this.chill(pack, member);
    if (crit && lightning > 0) {
      const size = shockSize(lightning / member.maxLife);
      if (size > 0 && size >= (member.shock?.size ?? 0)) member.shock = { size, turns: RULES.shockTurns };
    }
    if (strike.stun) {
      const boss = pack.rank === 'boss';
      if (!(boss && pack.stunImmune > 0) && !member.stunned && this.rng.chance(strike.stun * (boss ? RULES.bossStunFactor : 1))) {
        member.stunned = true;
        this.event(member.id, 'stunned', 'info', `${pack.name}: stunned.`);
      }
    }
    return true;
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

  private damage(pack: Pack, member: Member, amount: number, source: DamageSource, tone: 'hit' | 'crit' | 'dot', name: string, splash = false): number {
    amount *= (1 + (member.shock?.size ?? 0)) * (pack.guarding ? 1 - MOVE.guard : 1);
    // Ward soaks damage before life; it still counts toward stuns and what you leech.
    const soaked = Math.min(member.ward, amount);
    member.ward -= soaked;
    const dealt = Math.min(member.life + soaked, amount);
    member.life -= amount - soaked;
    this.tally.dealt[source] += dealt;
    this.event(member.id, `${Math.round(amount)}`, tone, `${name} deals ${Math.round(amount)} to ${pack.name}${tone === 'crit' ? ' (crit)' : ''}.`, splash ? { splash } : undefined);
    if (member.life <= 0) {
      member.life = 0;
      this.corpses[pack.lane]!++;
      for (const f of this.flasks) this.charge(f, FLASK.chargesPerKill[pack.rank]);
      if (source !== 'totem') {
        this.heal(this.stats.lifeOnKill, 'kill');
        this.mana = Math.min(this.manaCap, this.mana + this.stats.manaOnKill);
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
    return 1 - share * (p.rank === 'boss' ? RULES.chillSlowBoss : RULES.chillSlow);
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

  /** Average damage of a pack's next attack after your armour and resistances. */
  estimate(p: Pack): number {
    if (p.intent.kind === 'approach') return 0;
    const base = this.enemyDamage(p) * this.moveScale(p, p.intent.kind);
    const type = this.damageType(p, p.intent.kind);
    const after = type === 'physical' ? base * (1 - armourReduction(this.armour, base)) : base * (1 - this.resistance(type));
    return after * this.takenFactor(type) * MOVES[p.intent.kind].hits * p.members.filter((m) => !m.stunned).length;
  }
  /** A guardian's Attack and Flurry are physical (EB2 a); everything else deals the enemy's own type. */
  damageType(p: Pack, move: Move): DamageType {
    return (p.enemy as Partial<Boss>).guardian && (move === 'attack' || move === 'flurry') ? 'physical' : p.type;
  }
  private moveScale(p: Pack, move: Move) {
    if (move === 'big') return p.rank === 'boss' ? ENEMY.bossBigHit / ENEMY.damage.boss : MOVE.eliteBig;
    return MOVES[move].damage;
  }
  private enemyDamage(p: Pack) {
    const { tuning, floor } = this.setup;
    const level = p.rank === 'boss' && tuning.buildTest ? floor : this.enemyLevel(p);
    const pack = tuning.buildTest && (p.rank === 'normal' || p.rank === 'rare') ? BUILD_TEST.packDamage : 1;
    return ENEMY.damage[p.rank] * p.enemy.damage * expectedLife(level) * tuning.damage * pack;
  }
  private takenFactor(type: DamageType) {
    let f = 1 + (this.stats.has('oneAfterAnother') ? 0.1 : 0) + (this.ailments.shock?.size ?? 0) + (type === 'umbra' ? RULES.dread * this.ailments.dread.length : 0);
    f *= 1 - (this.shrine.lessTaken ?? 0) / 100;
    if (this.stats.has('makeshiftArmour')) f *= 1 - Math.min(0.2, Math.floor(((1 - this.life / this.stats.maxLife) * 100) / 5) / 100);
    return f;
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
    d *= type === 'physical' ? 1 - armourReduction(this.armour, d) : 1 - this.resistance(type);
    d *= this.takenFactor(type);
    const full = d;
    if (this.steelskin > 0) {
      const a = Math.min(this.steelskin, d * SKILL.steelskin.share);
      this.steelskin -= a;
      d -= a;
      if (this.steelskin <= 0) this.cooldowns.steelskin = SKILL.steelskin.cooldown;
    }
    let burst = 0;
    if (this.molten > 0) {
      const a = Math.min(this.molten, d * SKILL.moltenShell.share);
      this.molten -= a;
      this.moltenAbsorbed += a;
      d -= a;
      if (this.molten <= 0) {
        this.cooldowns.moltenShell = SKILL.moltenShell.cooldown;
        burst = this.moltenAbsorbed * SKILL.moltenShell.explosion(this.level('moltenShell'));
      }
    }
    if (this.ward > 0) {
      const a = Math.min(this.ward, d);
      this.ward -= a;
      d -= a;
    }
    this.tally.absorbed += full - d;
    this.life -= d;
    this.tally.taken += d;
    this.hurtSinceTurn = true;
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
      const soaked = Math.min(this.ward, d);
      this.ward -= soaked;
      this.tally.absorbed += soaked;
      d -= soaked;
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
    this.idleTurns = attacked ? 0 : this.idleTurns + 1;
    if (this.idleTurns >= RAGE.turnsWithoutAttack) this.rage = 0;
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
    this.mana = Math.min(this.manaCap, this.mana + this.stats.maxMana * this.stats.manaRefill);
    this.heal(this.regenPerTurn, 'regen');
    this.heal(Math.min(this.lifestealCap * this.stats.maxLife, sum(this.lifesteal.map((x) => x.damage))), 'steal');
    this.lifesteal = this.lifesteal.map((x) => ({ ...x, turns: x.turns - 1 })).filter((x) => x.turns > 0);
    this.ageBonuses();
    this.quietTurns = this.hurtSinceTurn ? 0 : this.quietTurns + 1;
    this.hurtSinceTurn = false;
    if (this.quietTurns >= RULES.wardRechargeDelay) this.ward = Math.min(this.maxWard, this.ward + this.maxWard * RULES.wardRecharge);
    this.sufferDots();
    if (this.outcome) return;
    for (const t of this.totems) {
      t.turns--;
      t.flamewoodReady = true;
    }
    this.totems = this.totems.filter((t) => t.turns > 0);
  }

  private chooseIntent(p: Pack) {
    const target = this.totems.some((t) => t.front && t.lane === p.lane) && this.rng.chance(RULES.totemTauntChance) ? 'totem' : 'you';
    if (!p.ranged && p.distance > 0) {
      p.intent = { kind: 'approach', target: 'you', hidden: false };
      return;
    }
    const { pattern } = p.enemy;
    let kind: Move = pattern ? pattern[p.actions % pattern.length]! : 'attack';
    if (kind === 'summon' && !this.canSummon()) kind = 'attack';
    if (kind === 'mend' && p.members[0]!.life > MOVE.mendBelow * p.members[0]!.maxLife) kind = 'attack';
    p.intent = { kind, target, hidden: !!(p.enemy as Partial<Boss>).hidden?.includes(kind) && !this.seen.has(kind) };
  }
  private freeLane() {
    return LANES.find((lane) => !this.packs.some((p) => !p.ranged && p.lane === lane));
  }
  private canSummon() {
    return this.summons < MOVE.summonLimit && !this.packs.some((p) => p.summoned) && this.freeLane() !== undefined;
  }

  /** A boss or elite move that isn't a hit. */
  private special(p: Pack, kind: Move) {
    if (kind === 'guard') {
      p.guarding = true;
      this.event(p.id, 'guards', 'info', `${p.name} guards: ${Math.round(MOVE.guard * 100)}% less damage until its next action.`);
    } else if (kind === 'ward') {
      for (const x of this.packs) for (const m of x.members) m.ward = Math.max(m.ward, m.maxLife * MOVE.ward);
      this.event(p.id, 'gives ward', 'info', `${p.name}: ward for everyone on their side.`);
    } else if (kind === 'mend') {
      const m = p.members[0]!;
      m.life = Math.min(m.maxLife, m.life + m.maxLife * MOVE.mend);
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
        if (m.life <= 0) break;
        const raw = this.enemyDamage(p) * scale * this.rng.range(1 - ENEMY.damageSpread, 1 + ENEMY.damageSpread);
        if (totem && totem.life > 0) this.hurtTotem(totem, p, raw, this.damageType(p, kind));
        else this.hurtYou(p, raw, label, kind);
      }
      if (kind === 'drain' && !totem && !this.outcome) {
        const lost = this.mana * MOVE.drain;
        this.mana -= lost;
        if (lost >= 1) this.event('you', `-${Math.round(lost)} mana`, 'info', `${p.name} drains ${Math.round(lost)} mana.`);
      }
    }
    p.actions++;
    if (p.stunImmune > 0) p.stunImmune--;
    if (p.rank === 'boss' && p.members.some((m) => m.stunned)) p.stunImmune = RULES.bossStunImmunity;
    for (const m of p.members) m.stunned = false;
    p.nextAt = this.now + RULES.actionTime / this.slow(p);
    for (const m of p.members) {
      if (m.chill > 0) m.chill--;
      if (m.shock && --m.shock.turns <= 0) m.shock = null;
    }
    this.sweep();
    this.chooseIntent(p);
  }

  private tickDots(p: Pack, m: Member, approaching: boolean) {
    const strongest = (list: Dot[]) => Math.max(0, ...list.map((d) => d.damage));
    const bleed = strongest(m.bleeds) * (approaching ? RULES.bleed.approaching : 1);
    const burn = strongest(m.burns) * (1 - this.enemyResist(p, 'primal'));
    const debuff = sum(m.debuffs.map((d) => d.damage));
    for (const [amount, source, name] of [[bleed, 'bleed', 'Bleeding'], [burn, 'burn', 'Burning'], [debuff, 'debuff', 'Exsanguinate']] as const) {
      if (amount > 0 && m.life > 0) this.leech(this.damage(p, m, amount, source, 'dot', name), 0);
    }
    const age = (list: Dot[]) => list.map((d) => ({ ...d, turns: d.turns - 1 })).filter((d) => d.turns > 0);
    m.bleeds = age(m.bleeds);
    m.burns = age(m.burns);
    m.debuffs = age(m.debuffs);
  }

  private totemStrike(name: string, parts: Part[]): Strike {
    return { source: 'totem', name, parts, tags: ['spell', 'totem', 'area'], crit: NO_WEAPON_CRIT, more: 1, supports: [] };
  }
  private hurtTotem(t: Totem, p: Pack, raw: number, type: DamageType) {
    t.life -= raw * SKILL.totem.damageTaken * (type === 'physical' ? 1 : 1 - SKILL.totem.resistance);
    this.event(t.id, 'hit', 'info', `${p.name} hits your totem.`);
    if (t.flamewoodReady && t.supports.includes('flamewood')) {
      t.flamewoodReady = false;
      const d = t.maxLife * SUPPORT.flamewood.share(this.level('flamewood'));
      const strike = this.totemStrike('Flamewood', [{ type: 'primal', tag: 'fire', min: d, max: d }, ...this.anger(0.5)]);
      for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
    }
    if (t.life <= 0) {
      this.totems = this.totems.filter((x) => x !== t);
      this.event('you', 'totem lost', 'info', 'Your totem is destroyed.');
    }
  }
  private totemTurn(t: Totem) {
    this.step(t.id, t.skill === 'devouringTotem' ? 'devour' : 'pound');
    const l = this.level(t.skill);
    if (t.skill === 'devouringTotem') {
      t.nextAt = this.now + RULES.actionTime / (1 + this.castSpeed);
      const lane = [t.lane, 0, 1, 2].find((x) => this.corpses[x]! > 0);
      if (lane === undefined) return;
      this.corpses[lane]!--;
      this.lifesteal.push({ damage: SKILL.devouring.heal(l) / RULES.lifestealTurns, turns: RULES.lifestealTurns });
      this.event(t.id, 'devours', 'heal', 'Your totem devours a corpse.');
      return;
    }
    t.nextAt = this.now + SKILL.shockWave.every / (1 + this.castSpeed);
    const target = [...this.packs].sort((a, b) => b.members.length - a.members.length)[0];
    if (!target) return;
    const b = spellBenchmark(l) * SKILL.shockWave.share;
    const strike = this.totemStrike('Shock Wave Totem', [{ type: 'physical', min: b * (1 - spellSpread), max: b * (1 + spellSpread) }, ...this.anger(SKILL.shockWave.share)]);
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

  /** The next few actions on the timeline, assuming you keep using your main skill. */
  forecast(count = 7): { id: string; at: number; icon: string; name: string; who: 'you' | 'enemy' | 'totem' }[] {
    const out: ReturnType<Fight['forecast']> = [];
    const mine = Math.max(1, this.time(this.setup.main?.skill ?? 'attack'));
    for (let i = 0; i < count; i++) {
      out.push({ id: 'you', at: this.now + i * mine, icon: 'you', name: 'You', who: 'you' });
      for (const p of this.packs) out.push({ id: p.id, at: p.nextAt + (i * RULES.actionTime) / this.slow(p), icon: p.icon, name: p.name, who: 'enemy' });
      for (const t of this.totems) out.push({ id: t.id, at: t.nextAt + i * (t.skill === 'shockWaveTotem' ? SKILL.shockWave.every : RULES.actionTime), icon: 'totem', name: 'Totem', who: 'totem' });
    }
    return out.sort((a, b) => a.at - b.at).slice(0, count);
  }

  private event(target: string, text: string, tone: FightEvent['tone'], log: string, more?: Pick<FightEvent, 'from' | 'slot' | 'splash'>) {
    this.events.push({ turn: this.tally.turns, target, text, tone, log, ...more });
  }
}
