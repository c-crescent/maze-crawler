// Real-time cooldown combat (combat.md). One Battle runs a single fight in fixed steps.
import { Rng } from './rng';
import { aim, cooldownRate, mitigation, rollCrit } from './formulas';
import { TUNING as T } from './tuning';

export type StatKey =
  | 'maxHp' | 'physPower' | 'magicPower' | 'armor' | 'mr' | 'evasion' | 'accuracy'
  | 'crit' | 'critDmg' | 'haste' | 'slow' | 'dmgPct' | 'takenPct' | 'dmgReduce' | 'dealLess'
  | 'healRecv' | 'healDone' | 'wardMax' | 'regen' | 'mrPierce' | 'buffDuration' | 'dotDuration' | 'critTaken' | 'critResist' | 'dotTaken';

export const STAT_KEYS: StatKey[] = [
  'maxHp', 'physPower', 'magicPower', 'armor', 'mr', 'evasion', 'accuracy', 'crit', 'critDmg', 'haste',
  'slow', 'dmgPct', 'takenPct', 'dmgReduce', 'dealLess', 'healRecv', 'healDone', 'wardMax', 'regen',
  'mrPierce', 'buffDuration', 'dotDuration', 'critTaken', 'critResist', 'dotTaken',
];

export type Stats = Record<StatKey, number>;
export const zeroStats = (): Stats => Object.fromEntries(STAT_KEYS.map((k) => [k, 0])) as Stats;

/** flat adds to the base; pct multiplies (1 + sum). */
export interface Mod { stat: StatKey; flat?: number; pct?: number }

export type Side = 0 | 1; // 0 = party, 1 = enemies
export type Row = 'front' | 'back';
export type DmgType = 'phys' | 'magic';

export interface Buff {
  id: string; // same id refreshes; the stronger one wins
  mods: Mod[];
  t: number; // seconds left (Infinity = whole fight)
  power: number; // compared on refresh
  label?: string;
  debuff?: boolean;
  status?: 'slow' | 'dread'; // cleansable control
}

export interface Dot {
  id: string;
  src: number;
  perSec: number; // fixed when applied, before the target's mitigation
  type: DmgType;
  t: number;
  tick: number;
  label: string;
}

export interface HitOpts {
  pct: number;
  type?: DmgType;
  base?: number; // override the base (weapon + power, or magic power)
  canEvade?: boolean;
  isSkill?: boolean;
  aoe?: boolean;
  ranged?: boolean;
  critBonus?: number;
  critDmgBonus?: number;
  forceCrit?: boolean;
  noCrit?: boolean;
  tag?: string; // e.g. 'shot', 'basic'
  noHooks?: boolean;
  /** Share of the target's armor a physical hit ignores (Rivetgun). */
  armorPierce?: number;
}

export interface HitResult { dmg: number; /** Crit tier: 1 crit, 2 overcrit, 3 and up red crit. */ crit: number; evaded: boolean; killed: boolean; blocked?: boolean }

export interface Hooks {
  mods?: (b: Battle, u: Unit) => Mod[] | undefined;
  onFightStart?: (b: Battle, u: Unit) => void;
  onTick?: (b: Battle, u: Unit, dt: number) => void;
  /** Return true if this hook performed the unit's basic attack itself. */
  basicAttack?: (b: Battle, u: Unit) => boolean;
  onHit?: (b: Battle, u: Unit, tgt: Unit, r: HitResult, o: HitOpts) => void;
  onHitTaken?: (b: Battle, u: Unit, src: Unit, r: HitResult, o: HitOpts) => void;
  onEvade?: (b: Battle, u: Unit, attacker: Unit) => void;
  onKill?: (b: Battle, u: Unit, victim: Unit) => void;
  onAnyDeath?: (b: Battle, u: Unit, victim: Unit) => void;
  onDeath?: (b: Battle, u: Unit) => void;
  onSkill?: (b: Battle, u: Unit, skill: SkillDef) => void;
  onDotTick?: (b: Battle, u: Unit, tgt: Unit, dmg: number, dot: Dot) => void;
  /** Modify an outgoing hit before it resolves. */
  beforeHit?: (b: Battle, u: Unit, tgt: Unit, o: HitOpts) => void;
  /** Any damage this unit takes (hits, damage over time, procs), before death is resolved. absorbed = the part ward took. */
  onDamageTaken?: (b: Battle, u: Unit, dmg: number, src: Unit | undefined, absorbed: number) => void;
  /** Any damage any unit takes (seen by every unit's hooks). */
  onAnyDamage?: (b: Battle, u: Unit, tgt: Unit, dmg: number, src: Unit | undefined, absorbed: number) => void;
}

export interface SkillDef {
  id: string;
  name: string;
  kind: 'active' | 'passive';
  cd?: number;
  /** Souls (Marrow) or Parts (Rustmancer) a summon skill costs. */
  cost?: number;
  desc: string;
  strand?: string;
  map?: boolean; // enemy-map skill
  canUse?: (b: Battle, u: Unit) => boolean;
  /** Return false if the skill did not fire (no cooldown is spent). */
  use?: (b: Battle, u: Unit) => boolean | void;
  hooks?: Hooks;
}

export interface SkillSlot {
  def: SkillDef;
  cd: number;
  builtIn?: boolean;
  /** A cut on this slot's current cooldown (Fervor, beast forms). Counts as haste, so it shares the cap. */
  cut?: number;
}

/** A block: one hit does nothing, then `every` seconds until the next. Each source has its own timer. */
export interface Block { every: number; cd: number }

/** What damage over time is made of. */
export interface DotSpec {
  id: string; total: number; seconds: number; type: DmgType; label: string;
  /** `total` already includes the source's damage bonuses (it was measured from a hit that landed). */
  fixed?: boolean;
  /** `seconds` already includes the source's damage-over-time duration (brands, Rot: they keep their own timers). */
  exact?: boolean;
}

export interface Weapon { dmg: number; offDmg: number; interval: number; ranged: boolean; magic: boolean }

export interface Unit {
  uid: number;
  name: string;
  side: Side;
  row: Row;
  kind: 'hero' | 'enemy' | 'summon';
  heroId?: string;
  role?: string;
  base: Stats;
  hp: number;
  ward: number;
  alive: boolean;
  weapon: Weapon;
  atkTimer: number;
  skills: SkillSlot[];
  hooks: Hooks[];
  buffs: Buff[];
  dots: Dot[];
  stun: number;
  silence: number;
  /** Basic attacks stopped (the Arbiter's Stillness verdict). Skills still work. */
  disarm: number;
  stunImmune: number;
  untargetable: number;
  boss: boolean;
  targetWeight: number; // ×2 for "targeted more often"
  res: Record<string, number>;
  flags: Set<string>;
  dmgDealt: number;
  recentDmg: number; // damage dealt in the current Judgment-style window (unused in Lowmere)
  lifetime?: number; // summons that expire
  owner?: number;
  canBeHealed: boolean;
  blocks?: Block[];
  /** An enemy's name without an elite's theme modifier: its Codex entry. Raised zombies have none. */
  species?: string;
  /** An elite's random modifiers (combat.md → Elite modifiers), shown as chips. */
  eliteMods?: string[];
  lastHit?: { dmg: number; crit: number; t: number; heal?: boolean; evaded?: boolean };
  /** Heroes carry HP between fights as a share of max HP, so in-fight max HP bonuses (Thick Hide) count. */
  startHpFrac?: number;
}

/**
 * Optional listener, for the defeat summary and balance statistics. `label` names what did it: a skill id, 'basic',
 * 'shot', 'dot:<id>' for damage over time, or 'proc' for gimmick and passive effects.
 */
export interface BattleObserver {
  damage?(src: Unit | undefined, tgt: Unit, amount: number, label: string): void;
  heal?(src: Unit | undefined, tgt: Unit, amount: number, label: string): void;
  ward?(src: Unit | undefined, tgt: Unit, amount: number, label: string): void;
  skill?(u: Unit, id: string): void;
  death?(victim: Unit, killer: Unit | undefined, label: string): void;
}

export interface LogLine { t: number; text: string; kind?: 'skill' | 'kill' | 'loss' | 'info' | 'warn' }

interface Taunt { side: Side; target: number; t: number; seq: number; attacker?: number }

export interface BattleOptions {
  tier: number;
  rng: Rng;
  dotMult?: number; // region rule (Lowmere: +25% damage over time)
  armorMult?: number; // region rule (Cinderhall: +20% armor)
  healMult?: number; // region rule (Hollowmarch: −30% healing)
  hasteAdd?: number; // region rule (Greenmaw: +15% haste)
  critAdd?: number; // region rule (Nightwell: +15% crit chance)
  judgmentEvery?: number; // region rule (Vesperhold: Judgment every 10 s)
  judgmentStun?: number; // and the stun it gives
  log?: (l: LogLine) => void;
}

/** Slack for timers built from 0.1 s steps, so rounding can't swallow a damage-over-time effect's last tick. */
export const EPS = 1e-6;

let uidSeq = 1;
export function nextUid(): number { return uidSeq++; }

export function makeUnit(p: Partial<Unit> & Pick<Unit, 'name' | 'side' | 'row' | 'kind' | 'base' | 'weapon'>): Unit {
  const u: Unit = {
    uid: nextUid(), hp: 0, ward: 0, alive: true, atkTimer: 0, skills: [], hooks: [], buffs: [], dots: [],
    stun: 0, silence: 0, disarm: 0, stunImmune: 0, untargetable: 0, boss: false, targetWeight: 1, res: {}, flags: new Set(),
    dmgDealt: 0, recentDmg: 0, canBeHealed: true,
    ...p,
  } as Unit;
  return u;
}

/** A basic attack. The Pistoleer's twin guns fire tagged shots; skill shots aren't basic attacks. */
export const isBasic = (o: HitOpts): boolean => o.tag === 'basic' || (o.tag === 'shot' && !o.isSkill);

export class Battle {
  units: Unit[] = [];
  time = 0;
  tier: number;
  rng: Rng;
  dotMult: number;
  armorMult: number;
  healMult: number;
  hasteAdd: number;
  critAdd: number;
  /** Vesperhold's Judgment: seconds between judgments (0 = off), time to the next one, and the stun it gives. */
  judgmentEvery: number;
  judgmentT: number;
  judgmentStun = 1;
  /** The Lightless One's Darkness: attackers on this side miss single-target physical attacks this often. */
  blind: Record<Side, { t: number; chance: number }> = { 0: { t: 0, chance: 0 }, 1: { t: 0, chance: 0 } };
  over: false | 'won' | 'lost' = false;
  taunts: Taunt[] = [];
  private tauntSeq = 0;
  private logFn?: (l: LogLine) => void;
  /** The defeat summary's listener; the headless balance runner puts its own in its place. */
  observer?: BattleObserver;
  /** The unit acting right now and what it's using, so damage and healing can be credited. */
  private acting: { uid: number; label: string } | null = null;
  /** Goes up with every skill use and basic attack, so a gimmick can tell one attack from the next. */
  action = 0;
  private labelFor(src: Unit | undefined, fallback: string): string {
    return src && this.acting && this.acting.uid === src.uid ? this.acting.label : fallback;
  }
  /** Fight-wide hooks (region rules, boss phases). */
  globalHooks: { onTick?: (b: Battle, dt: number) => void }[] = [];

  constructor(o: BattleOptions) {
    this.tier = o.tier;
    this.rng = o.rng;
    this.dotMult = o.dotMult ?? 1;
    this.armorMult = o.armorMult ?? 1;
    this.healMult = o.healMult ?? 1;
    this.hasteAdd = o.hasteAdd ?? 0;
    this.critAdd = o.critAdd ?? 0;
    this.judgmentEvery = o.judgmentEvery ?? 0;
    this.judgmentT = this.judgmentEvery;
    this.judgmentStun = o.judgmentStun ?? 1;
    this.logFn = o.log;
  }

  log(text: string, kind?: LogLine['kind']): void { this.logFn?.({ t: this.time, text, kind }); }

  add(u: Unit): Unit {
    this.units.push(u);
    return u;
  }

  // ---------- stats ----------
  stat(u: Unit, k: StatKey): number {
    let flat = u.base[k];
    // Region rules that add to a stat for both sides (Greenmaw haste, Nightwell crit).
    if (k === 'haste') flat += this.hasteAdd;
    else if (k === 'crit') flat += this.critAdd;
    let pct = 0;
    // Slows from different sources don't add up: the strongest one counts (combat.md: Statuses).
    let slow = 0;
    for (const b of u.buffs) for (const m of b.mods) {
      if (m.stat !== k) continue;
      if (k === 'slow' && b.status === 'slow') { slow = Math.max(slow, m.flat ?? 0); continue; }
      flat += m.flat ?? 0; pct += m.pct ?? 0;
    }
    flat += slow;
    // A hook's mods may read stats themselves (e.g. "below 50% HP" reads max HP). Nested reads
    // skip hook mods, so a condition never depends on its own bonus.
    if (!this.inMods.includes(u.uid)) {
      this.inMods.push(u.uid);
      try {
        for (const h of u.hooks) {
          const ms = h.mods?.(this, u);
          if (ms) for (const m of ms) if (m.stat === k) { flat += m.flat ?? 0; pct += m.pct ?? 0; }
        }
      } finally { this.inMods.pop(); }
    }
    const v = flat * (1 + pct);
    return k === 'crit' ? Math.max(0, v) : v; // Unlucky can't push crit chance below 0
  }
  /** Units whose hook mods are being read right now, innermost last. A few at most, so an array beats a Set on this hot path. */
  private inMods: number[] = [];

  maxHp(u: Unit): number { return Math.max(1, this.stat(u, 'maxHp')); }
  hpFrac(u: Unit): number { return u.hp / this.maxHp(u); }
  cdRate(u: Unit): number { return cooldownRate(this.stat(u, 'haste'), this.stat(u, 'slow')); }

  // ---------- queries ----------
  allies(u: Unit): Unit[] { return this.units.filter((x) => x.alive && x.side === u.side); }
  enemies(u: Unit): Unit[] { return this.units.filter((x) => x.alive && x.side !== u.side); }
  side(s: Side): Unit[] { return this.units.filter((x) => x.alive && x.side === s); }
  /** Party members only (summons and constructs aren't "allies" for party effects). */
  partyOf(u: Unit): Unit[] { return this.units.filter((x) => x.alive && x.side === u.side && (x.kind !== 'summon')); }
  effectiveRow(x: Unit): Row {
    if (x.row === 'front') return 'front';
    const frontAlive = this.units.some((y) => y.alive && y.side === x.side && y.row === 'front');
    return frontAlive ? 'back' : 'front';
  }
  frontRow(s: Side): Unit[] { return this.side(s).filter((x) => this.effectiveRow(x) === 'front'); }
  backRow(s: Side): Unit[] { return this.side(s).filter((x) => x.row === 'back'); }
  targetable(x: Unit, by?: Unit): boolean {
    // Tracer Rounds: the Pistoleer's attacks reach untargetable enemies (faded Wailing Spirits, Flickers).
    // Blur (the Stalker) also hides a unit from targeting; area attacks that sweep a row still hit it.
    if (!x.alive || (x.res.blurT ?? 0) > 0) return false;
    return x.untargetable <= 0 || !!by?.flags.has('p:tracer-rounds');
  }
  /** Armor after the region rule (both sides). */
  armorOf(u: Unit): number { return this.stat(u, 'armor') * this.armorMult; }
  lowestHp(list: Unit[]): Unit | undefined {
    return list.reduce<Unit | undefined>((a, x) => (!a || this.hpFrac(x) < this.hpFrac(a) ? x : a), undefined);
  }
  highestHp(list: Unit[]): Unit | undefined {
    return list.reduce<Unit | undefined>((a, x) => (!a || x.hp > a.hp ? x : a), undefined);
  }

  /** Weighted target pick (combat.md: Targeting). Taunts override, newest wins. */
  pickTarget(attacker: Unit, pool?: Unit[]): Unit | undefined {
    const foes = (pool ?? this.enemies(attacker)).filter((x) => this.targetable(x, attacker));
    if (!foes.length) return undefined;
    const taunted = this.tauntTarget(attacker, foes);
    if (taunted) return taunted;
    const marked = this.marksmanTarget(attacker, foes);
    if (marked) return marked;
    return this.rng.weighted(
      foes.map((f) => ({ item: f, w: (this.effectiveRow(f) === 'front' ? T.combat.frontWeight : T.combat.backWeight) * f.targetWeight })),
    );
  }

  /** The unit a taunt forces this attacker to hit, if any (newest taunt wins). */
  tauntTarget(attacker: Unit, foes = this.enemies(attacker).filter((x) => this.targetable(x, attacker))): Unit | undefined {
    const taunt = this.taunts
      .filter((t) => t.side !== attacker.side && t.t > 0 && (t.attacker === undefined || t.attacker === attacker.uid))
      .sort((a, b) => b.seq - a.seq)
      .find((t) => foes.some((f) => f.uid === t.target));
    return taunt ? foes.find((f) => f.uid === taunt.target) : undefined;
  }

  /** Marksman (elite modifier): its basic attacks go for the hero with the lowest HP %. A taunt still comes first. */
  marksmanTarget(attacker: Unit, foes: Unit[]): Unit | undefined {
    if (!attacker.flags.has('marksman') || this.acting?.uid !== attacker.uid || this.acting.label !== 'basic') return undefined;
    const heroes = foes.filter((x) => x.kind === 'hero');
    return this.lowestHp(heroes.length ? heroes : foes);
  }

  addTaunt(target: Unit, seconds: number, attacker?: Unit): void {
    this.taunts.push({ side: target.side, target: target.uid, t: seconds, seq: ++this.tauntSeq, attacker: attacker?.uid });
  }

  // ---------- buffs and statuses ----------
  /** Immune to control: stun, silence, slow and Stillness (Graven Saint, a Martyr's blessing). */
  controlImmune(u: Unit): boolean { return u.flags.has('controlImmune') || (u.res.ccImmuneT ?? 0) > 0; }

  /** Pilgrim's Charm: the first control effect of the fight does nothing. */
  private shrugOff(u: Unit): boolean {
    if (!u.flags.has('firstControl')) return false;
    u.flags.delete('firstControl');
    this.log(`${u.name} shrugs off a control effect.`, 'info');
    return true;
  }

  addBuff(u: Unit, b: Buff, src?: Unit): void {
    if (!u.alive) return;
    if (b.status === 'slow' && (this.controlImmune(u) || this.shrugOff(u))) return;
    let t = b.t;
    if (src && Number.isFinite(t)) t *= 1 + this.stat(src, 'buffDuration');
    if (b.status === 'slow' && u.flags.has('controlHalf')) t /= 2;
    const ex = u.buffs.find((x) => x.id === b.id);
    if (ex) {
      if (b.power >= ex.power) { ex.mods = b.mods; ex.power = b.power; }
      ex.t = Math.max(ex.t, t);
      return;
    }
    u.buffs.push({ ...b, t });
  }
  removeBuff(u: Unit, id: string): void { u.buffs = u.buffs.filter((b) => b.id !== id); }
  hasBuff(u: Unit, id: string): boolean { return u.buffs.some((b) => b.id === id); }

  slow(u: Unit, amount: number, seconds: number, src?: Unit, id = 'slow'): void {
    this.addBuff(u, { id, mods: [{ stat: 'slow', flat: amount }], t: seconds, power: amount, status: 'slow', debuff: true, label: 'Slow' }, src);
  }
  dread(u: Unit, amount: number, seconds: number, src?: Unit): void {
    this.addBuff(u, { id: 'dread', mods: [{ stat: 'dealLess', flat: amount }], t: seconds, power: amount, status: 'dread', debuff: true, label: 'Dread' }, src);
  }

  stunUnit(u: Unit, seconds: number, src?: Unit): boolean {
    if (!u.alive) return false;
    if (this.controlImmune(u)) return false;
    if (u.boss && u.stunImmune > 0) return false;
    if (this.shrugOff(u)) return false;
    let t = seconds;
    if (src) t *= 1 + this.stat(src, 'buffDuration');
    if (u.flags.has('controlHalf')) t /= 2;
    u.stun = Math.max(u.stun, t);
    if (u.boss) u.stunImmune = t + T.combat.bossStunImmunity;
    return true;
  }
  silenceUnit(u: Unit, seconds: number, src?: Unit): boolean {
    if (!u.alive || this.controlImmune(u) || this.shrugOff(u)) return false;
    let t = seconds;
    if (src) t *= 1 + this.stat(src, 'buffDuration');
    if (u.flags.has('controlHalf')) t /= 2;
    u.silence = Math.max(u.silence, t);
    return true;
  }
  /** Stops basic attacks for a while (Stillness). Control: cleansable, halved and blocked like a stun. */
  disarmUnit(u: Unit, seconds: number): boolean {
    if (!u.alive || this.controlImmune(u) || this.shrugOff(u)) return false;
    u.disarm = Math.max(u.disarm, u.flags.has('controlHalf') ? seconds / 2 : seconds);
    return true;
  }
  cleanse(u: Unit): void {
    u.dots = [];
    u.stun = 0;
    u.silence = 0;
    u.disarm = 0;
    // Mark of the Grave: straight HP loss over time, and Purity is its answer (skills.md: Enemy map).
    u.res.markT = 0;
    u.buffs = u.buffs.filter((b) => !b.status && b.id !== 'grave-mark');
  }
  /** Anything a cleanse would remove: damage over time, control, or the Hollow King's mark. */
  afflicted(u: Unit): boolean {
    return u.dots.length > 0 || u.stun > 0 || u.silence > 0 || u.disarm > 0 || (u.res.markT ?? 0) > 0 || u.buffs.some((b) => !!b.status);
  }

  addDot(src: Unit, tgt: Unit, d: DotSpec): void {
    if (!tgt.alive) return;
    if (tgt.flags.has('dotImmune') || this.hasBuff(tgt, 'purity')) return;
    // Strength is fixed when applied: the attacker's bonuses now, the target's mitigation at each tick.
    const srcMult = d.fixed ? 1 : (1 + this.stat(src, 'dmgPct')) * (1 - Math.min(T.combat.dealLessCap, this.stat(src, 'dealLess')));
    const perSec = (d.total / d.seconds) * srcMult;
    // Longer damage over time (Witchbloom Staff) keeps its strength per second, so it deals more in total.
    const seconds = d.exact ? d.seconds : d.seconds * (1 + this.stat(src, 'dotDuration'));
    const ex = tgt.dots.find((x) => x.id === d.id && x.src === src.uid);
    if (ex) {
      ex.perSec = Math.max(ex.perSec, perSec);
      ex.t = Math.max(ex.t, seconds);
      return;
    }
    tgt.dots.push({ id: d.id, src: src.uid, perSec, type: d.type, t: seconds, tick: 1, label: d.label });
  }

  /**
   * Replace a stacking effect's damage over time (Rot, brands, Toxin) with its new strength.
   * The once-per-second beat carries on, so frequent restacking doesn't put the next tick off.
   */
  setDot(src: Unit, tgt: Unit, d: DotSpec): void {
    const old = tgt.dots.find((x) => x.id === d.id && x.src === src.uid);
    this.removeDot(src, tgt, d.id);
    this.addDot(src, tgt, d);
    const now = tgt.dots.find((x) => x.id === d.id && x.src === src.uid);
    if (old && now) now.tick = old.tick;
  }
  removeDot(src: Unit, tgt: Unit, id: string): void { tgt.dots = tgt.dots.filter((x) => !(x.id === id && x.src === src.uid)); }

  // ---------- damage and healing ----------
  baseFor(u: Unit, type: DmgType): number {
    if (type === 'magic') return this.stat(u, 'magicPower') + (u.weapon.magic ? u.weapon.dmg + u.weapon.offDmg : 0);
    return u.weapon.dmg + u.weapon.offDmg + this.stat(u, 'physPower');
  }

  hit(src: Unit, tgt: Unit, o: HitOpts): HitResult {
    const res: HitResult = { dmg: 0, crit: 0, evaded: false, killed: false };
    if (!tgt.alive || !src.alive) return res;
    // Cover (Intervene): hits aimed at a covered ally land on the protector instead.
    if (src.side !== tgt.side && (tgt.res.coverT ?? 0) > 0) {
      const by = this.units.find((x) => x.uid === tgt.res.coverBy);
      if (by && by.alive) tgt = by;
    }
    // Blocks (Bone Knight's bone shield, Aegis, Ironhide Shield): the first hit every few seconds does nothing.
    // One hit uses up one block; a second source keeps its own.
    const block = src.side !== tgt.side ? tgt.blocks?.find((x) => x.cd <= EPS) : undefined;
    if (block) {
      block.cd = block.every;
      res.blocked = true;
      res.evaded = true; // counts as a miss for "if it lands" effects
      tgt.lastHit = { dmg: 0, crit: 0, t: this.time, evaded: true };
      return res;
    }
    if (!o.noHooks) for (const h of src.hooks) h.beforeHit?.(this, src, tgt, o);
    const type = o.type ?? 'phys'; // after the hooks, so one can change it (Arcane)
    // Darkness: single-target physical attacks miss on their own roll (area attacks and spells aren't affected).
    const dark = this.blind[src.side];
    if (src.side !== tgt.side && dark.t > 0 && type === 'phys' && !o.aoe && this.rng.chance(dark.chance)) {
      res.evaded = true;
      tgt.lastHit = { dmg: 0, crit: 0, t: this.time, evaded: true };
      return res;
    }
    const canEvade = o.canEvade ?? (type === 'phys' && !o.aoe);
    // Magic and area hits can't be evaded, except that the party keeps a share of its evade chance (Q2 a).
    // An attack that says it can't be evaded (canEvade: false) always lands.
    const partly = o.canEvade === undefined && src.side === 1 && tgt.side === 0;
    const shot = aim(this.stat(tgt, 'evasion'), this.stat(src, 'accuracy'), this.tier, canEvade ? 1 : partly ? T.combat.evadeMagicArea : 0);
    if (shot.miss > 0 && this.rng.chance(shot.miss)) {
      res.evaded = true;
      tgt.lastHit = { dmg: 0, crit: 0, t: this.time, evaded: true };
      if (!o.noHooks) for (const h of tgt.hooks) h.onEvade?.(this, tgt, src);
      return res;
    }
    let dmg = (o.base ?? this.baseFor(src, type)) * o.pct;
    // EZ a (testing): scales party skill hits (not basic attacks, DoTs or procs). 1 = off.
    if (src.side === 0 && this.acting?.uid === src.uid && this.acting.label !== 'basic') dmg *= T.combat.partySkillMult;
    const ranged = o.ranged ?? (src.weapon.ranged || type === 'magic');
    if (type === 'phys' && !ranged && src.row === 'back' && this.effectiveRow(src) === 'back') dmg *= T.combat.backRowMeleeMult;
    dmg *= 1 + this.stat(src, 'dmgPct');
    dmg *= 1 + this.stat(tgt, 'takenPct');
    dmg *= 1 - Math.min(T.combat.dealLessCap, Math.max(0, this.stat(src, 'dealLess')));
    dmg *= 1 - Math.min(T.combat.takeLessCap, Math.max(0, this.stat(tgt, 'dmgReduce')));
    if (!o.noCrit) {
      const chance = this.stat(src, 'crit') + (o.critBonus ?? 0);
      const c = rollCrit(o.forceCrit ? Math.max(1, chance) : chance, this.stat(src, 'critDmg') + (o.critDmgBonus ?? 0) + shot.over * T.combat.overHitCritDmg + this.stat(tgt, 'critTaken'), this.rng.next(), Math.min(1, this.stat(tgt, 'critResist')));
      dmg *= c.mult;
      res.crit = c.level;
    }
    if (type === 'phys') dmg *= 1 - mitigation(this.armorOf(tgt) * (1 - (o.armorPierce ?? 0)), this.tier);
    else dmg *= 1 - mitigation(this.stat(tgt, 'mr') * (1 - this.stat(src, 'mrPierce')), this.tier);
    dmg *= 1 - T.combat.variance + 2 * T.combat.variance * this.rng.next();
    dmg = Math.max(1, Math.round(dmg));
    res.dmg = dmg;
    res.killed = this.applyDamage(tgt, dmg, src, res.crit, this.labelFor(src, o.tag ?? 'proc'));
    if (!o.noHooks) {
      for (const h of src.hooks) h.onHit?.(this, src, tgt, res, o);
      if (tgt.alive || res.killed) for (const h of tgt.hooks) h.onHitTaken?.(this, tgt, src, res, o);
    }
    if (res.killed) this.onKilled(tgt, src, this.labelFor(src, o.tag ?? 'proc'));
    return res;
  }

  /** Raw damage (after all multipliers). Ward absorbs first. Returns true if it killed. */
  applyDamage(tgt: Unit, dmg: number, src: Unit | undefined, crit = 0, label?: string): boolean {
    if (!tgt.alive) return false;
    this.observer?.damage?.(src, tgt, dmg, label ?? this.labelFor(src, 'proc'));
    let rest = dmg;
    let absorbed = 0;
    if (tgt.ward > 0) {
      const a = Math.min(tgt.ward, rest);
      tgt.ward -= a;
      rest -= a;
      absorbed = a;
      if (tgt.ward <= 0 && a > 0) tgt.flags.add('wardBroke');
    }
    tgt.hp -= rest;
    if (src) { src.dmgDealt += dmg; src.recentDmg += dmg; }
    tgt.lastHit = { dmg, crit, t: this.time };
    for (const h of tgt.hooks) h.onDamageTaken?.(this, tgt, dmg, src, absorbed);
    for (const u of this.units) if (u.alive) for (const h of u.hooks) h.onAnyDamage?.(this, u, tgt, dmg, src, absorbed);
    if (tgt.hp <= 0) {
      tgt.hp = 0;
      tgt.alive = false;
      return true;
    }
    return false;
  }

  private onKilled(victim: Unit, killer: Unit | undefined, label = 'proc'): void {
    victim.alive = false;
    // Final Rot: enemies that die with Rot on them can't be raised or reassemble.
    if ((victim.res.rot ?? 0) > 0 && this.units.some((x) => x.alive && x.side !== victim.side && x.flags.has('p:final-rot'))) victim.flags.add('noRaise');
    this.observer?.death?.(victim, killer, label);
    victim.dots = [];
    victim.buffs = [];
    // Green for an enemy, red for a party member; the party's summons come and go, so theirs stays plain.
    this.log(`${victim.name} falls.`, victim.side === 1 ? 'kill' : victim.kind === 'hero' ? 'loss' : undefined);
    if (killer) for (const h of killer.hooks) h.onKill?.(this, killer, victim);
    for (const h of victim.hooks) h.onDeath?.(this, victim);
    for (const u of this.units) if (u.alive || u === victim) for (const h of u.hooks) h.onAnyDeath?.(this, u, victim);
  }

  heal(src: Unit | undefined, tgt: Unit, amount: number): number {
    // A unit on 0 HP is already dying: an effect set off by the killing blow (Mercy) can't save it.
    if (!tgt.alive || !tgt.canBeHealed || tgt.hp <= 0) return 0;
    let a = amount * (1 + (src ? this.stat(src, 'healDone') : 0)) * Math.max(0, 1 + this.stat(tgt, 'healRecv')) * this.healMult;
    const room = this.maxHp(tgt) - tgt.hp;
    if (a > room && src?.flags.has('overhealWard')) this.overhealWard(tgt, a - Math.max(0, room));
    a = Math.min(a, room);
    if (a <= 0) return 0;
    this.observer?.heal?.(src, tgt, a, this.labelFor(src, 'proc'));
    tgt.hp += a;
    // Per-step trickles (Rejuvenate, Moss Shambler) don't pop a number, or they'd hide every other one.
    if (a >= this.maxHp(tgt) * 0.005) tgt.lastHit = { dmg: Math.round(a), crit: 0, t: this.time, heal: true };
    return a;
  }

  /**
   * Thornspeaker's Staff (B11 a): healing past full HP becomes ward on whoever was healed, up to 20% of their
   * max HP. Not on the Penitent, whose ward turns back into healing.
   */
  private overhealWard(tgt: Unit, over: number): void {
    if (tgt.flags.has('noWard')) return;
    const have = Math.min(tgt.res.overWard ?? 0, tgt.ward);
    const add = Math.min(over, this.maxHp(tgt) * 0.2 - have);
    if (add <= 0) return;
    this.addWard(tgt, add);
    tgt.res.overWard = have + add;
  }

  addWard(tgt: Unit, amount: number): void {
    if (!tgt.alive || amount <= 0) return;
    const by = this.acting ? this.units.find((x) => x.uid === this.acting!.uid) : undefined;
    // Mortification (the Penitent): ward given to him becomes healing, 1 to 1.
    if (tgt.flags.has('noWard')) { this.heal(by, tgt, amount); return; }
    this.observer?.ward?.(by, tgt, amount, this.acting?.label ?? 'proc');
    tgt.ward += amount;
    tgt.flags.delete('wardBroke');
  }

  /** Ward that comes back (Clarity, Gravewarden's Shroud): fills up to max ward, unlike a shield, which goes on top. */
  restoreWard(tgt: Unit, share: number): void {
    const max = this.stat(tgt, 'wardMax');
    this.addWard(tgt, Math.min(max * share, max - tgt.ward));
  }

  /** Self-repair (Vent): restores HP without counting as healing, so healing modifiers don't apply. */
  repair(tgt: Unit, amount: number): number {
    if (!tgt.alive) return 0;
    const a = Math.min(amount, this.maxHp(tgt) - tgt.hp);
    if (a <= 0) return 0;
    this.observer?.heal?.(tgt, tgt, a, 'proc');
    tgt.hp += a;
    tgt.lastHit = { dmg: Math.round(a), crit: 0, t: this.time, heal: true };
    return a;
  }

  /** Magic damage from something that may already be dead (Volatile): magic resistance and damage cuts count; no crit, no evasion. */
  burst(src: Unit, tgt: Unit, amount: number, label: string): boolean {
    let dmg = amount * (1 + this.stat(tgt, 'takenPct'));
    dmg *= 1 - Math.min(T.combat.takeLessCap, Math.max(0, this.stat(tgt, 'dmgReduce')));
    dmg *= 1 - mitigation(this.stat(tgt, 'mr'), this.tier);
    return this.loseHp(tgt, dmg, src, label);
  }

  /** Straight damage (no armor, evasion or crits; ward still absorbs) that resolves a death properly. */
  loseHp(tgt: Unit, dmg: number, src: Unit | undefined, label: string): boolean {
    const killed = this.applyDamage(tgt, Math.max(1, Math.round(dmg)), src, 0, label);
    if (killed) this.onKilled(tgt, src, label);
    return killed;
  }

  /**
   * A unit leaves the fight without being killed (a construct's time running out, Overload).
   * Death hooks still fire, so Salvage sees it; nothing gets credit for a kill.
   */
  dissolve(u: Unit, text?: string): void {
    if (!u.alive) return;
    u.alive = false;
    u.hp = 0;
    u.dots = [];
    u.buffs = [];
    u.flags.add('dissolved');
    if (text) this.log(text);
    for (const h of u.hooks) h.onDeath?.(this, u);
    for (const x of this.units) if (x.alive || x === u) for (const h of x.hooks) h.onAnyDeath?.(this, x, u);
  }

  /** Bring a fallen unit back at a share of its max HP (Slag Golem, Self-Assembly). */
  revive(u: Unit, frac: number): void {
    u.alive = true;
    u.dots = [];
    u.buffs = [];
    u.stun = 0;
    u.silence = 0;
    u.disarm = 0;
    u.hp = Math.max(1, Math.round(this.maxHp(u) * frac));
    u.atkTimer = u.weapon.interval;
  }

  /** A fallen enemy that can still be raised (not a boss, not already raised, not Final Rot). */
  raisable(u: Unit): boolean {
    return !u.alive && u.side === 1 && !u.boss && !u.flags.has('noRaise') && !u.flags.has('raised') && !u.flags.has('dissolved');
  }

  // ---------- lifecycle ----------
  start(): void {
    for (const u of this.units) {
      if (u.startHpFrac !== undefined) u.hp = u.startHpFrac * this.maxHp(u);
      // Ward refills at the start of each fight, including % bonuses (Deep Ward).
      u.ward = Math.max(u.ward, this.stat(u, 'wardMax'));
      u.atkTimer = u.weapon.interval * (0.3 + 0.7 * this.rng.next());
      for (const h of u.hooks) h.onFightStart?.(this, u);
    }
  }

  /** Advance one fixed step. */
  step(dt: number): void {
    if (this.over) return;
    this.time += dt;
    for (const g of this.globalHooks) g.onTick?.(this, dt);
    for (const s of [0, 1] as Side[]) this.blind[s].t = Math.max(0, this.blind[s].t - dt);
    if (this.judgmentEvery > 0) {
      this.judgmentT -= dt;
      if (this.judgmentT <= 0) { this.judgmentT = this.judgmentEvery; this.judge(); }
    }
    for (const t of this.taunts) t.t -= dt;
    if (this.taunts.some((t) => t.t <= 0)) this.taunts = this.taunts.filter((t) => t.t > 0);

    // Units summoned during this step are added at the end and act from the next one.
    for (let i = 0, n = this.units.length; i < n; i++) {
      const u = this.units[i];
      if (!u.alive) continue;
      this.tickStatuses(u, dt);
      if (!u.alive) continue;
      for (const h of u.hooks) h.onTick?.(this, u, dt);
      if (!u.alive) continue;
      if (u.lifetime !== undefined) {
        u.lifetime -= dt;
        if (u.lifetime <= 0) { this.dissolve(u, `${u.name} fades.`); continue; }
      }
      const haste = this.stat(u, 'haste');
      const slow = this.stat(u, 'slow');
      const rate = cooldownRate(haste, slow);
      for (const s of u.skills) s.cd = Math.max(0, s.cd - dt * (s.cut ? cooldownRate(haste + s.cut, slow) : rate));
      if (u.stun > 0) continue;
      // Skills: at most one per step, in slot order.
      if (u.silence <= 0) {
        for (const s of u.skills) {
          if (s.cd > 0 || !s.def.use) continue;
          if (s.def.canUse && !s.def.canUse(this, u)) continue;
          this.action++;
          this.acting = { uid: u.uid, label: s.def.id };
          const fired = s.def.use(this, u);
          this.acting = null;
          if (fired === false) continue;
          this.observer?.skill?.(u, s.def.id);
          s.cd = s.def.cd ?? 0;
          s.cut = 0;
          if (u.kind === 'hero' && !s.builtIn) this.log(`${u.name}: ${s.def.name}`, 'skill');
          for (const h of u.hooks) h.onSkill?.(this, u, s.def);
          break;
        }
      }
      if (!u.alive) continue;
      u.atkTimer -= dt * rate;
      if (u.atkTimer <= 0 && !u.flags.has('noBasic') && u.disarm > 0) u.atkTimer = 0; // Stillness: the swing waits
      else if (u.atkTimer <= 0 && !u.flags.has('noBasic')) {
        u.atkTimer += u.weapon.interval;
        this.action++;
        this.acting = { uid: u.uid, label: 'basic' };
        this.basicAttack(u);
        this.acting = null;
      }
    }
    this.checkEnd();
    // Hard limit (EA c): a fight still going at 300 s is a loss, and the party falls.
    if (!this.over && this.time >= T.combat.timeLimit) {
      this.over = 'lost';
      this.log('The fight has dragged on too long. The party is overwhelmed.', 'warn');
    }
  }

  /**
   * Judgment (Vesperhold): the unit on each side that dealt the most damage since the last judgment is
   * stunned. Then every unit's count starts again.
   */
  judge(): void {
    for (const s of [0, 1] as Side[]) {
      const top = this.side(s).reduce<Unit | undefined>((a, x) => (x.recentDmg > 0 && (!a || x.recentDmg > a.recentDmg) ? x : a), undefined);
      if (top && this.stunUnit(top, this.judgmentStun)) this.log(`Judgment falls on ${top.name}.`, s === 0 ? 'warn' : 'info');
    }
    for (const u of this.units) u.recentDmg = 0;
  }

  basicAttack(u: Unit): void {
    for (const h of u.hooks) if (h.basicAttack?.(this, u)) return;
    const tgt = this.pickTarget(u);
    if (!tgt) return;
    // Party wand and staff basic attacks are magic but can still be evaded (DY b); only skills count as spells.
    // Enemy Caster attacks stay unevadable (combat.md: Base stats).
    this.hit(u, tgt, { pct: 1, type: u.weapon.magic ? 'magic' : 'phys', tag: 'basic', canEvade: u.side === 0 ? true : undefined });
  }

  private tickStatuses(u: Unit, dt: number): void {
    u.stun = Math.max(0, u.stun - dt);
    u.silence = Math.max(0, u.silence - dt);
    u.disarm = Math.max(0, u.disarm - dt);
    if ((u.res.ccImmuneT ?? 0) > 0) u.res.ccImmuneT -= dt;
    u.stunImmune = Math.max(0, u.stunImmune - dt);
    u.untargetable = Math.max(0, u.untargetable - dt);
    for (const b of u.buffs) b.t -= dt;
    if (u.buffs.some((b) => b.t <= 0)) u.buffs = u.buffs.filter((b) => b.t > 0);
    // Regen trickle: a tenth of the regen % per second (heroes only).
    const regen = this.stat(u, 'regen');
    const max = this.maxHp(u);
    if (regen > 0 && u.hp < max && !u.flags.has('noRegen')) {
      u.hp = Math.min(max, u.hp + (max * regen * (u.res.regenMult ?? 1) * T.recovery.inFightRegenShare * dt * this.healMult));
    }
    // Max HP can drop mid-fight (Withering, Blight): HP never sits above it.
    if (u.hp > max) u.hp = max;
    if (u.blocks) for (const bl of u.blocks) bl.cd = Math.max(0, bl.cd - dt);
    if ((u.res.coverT ?? 0) > 0) u.res.coverT -= dt;
    for (const d of u.dots) {
      d.t -= dt;
      d.tick -= dt;
      if (d.tick <= EPS) {
        d.tick += 1;
        const src = this.units.find((x) => x.uid === d.src);
        let dmg = d.perSec * this.dotMult * (1 + this.stat(u, 'dotTaken'));
        dmg *= 1 + this.stat(u, 'takenPct');
        dmg *= 1 - Math.min(T.combat.takeLessCap, Math.max(0, this.stat(u, 'dmgReduce')));
        dmg *= 1 - mitigation(d.type === 'phys' ? this.armorOf(u) : this.stat(u, 'mr'), this.tier);
        dmg = Math.max(1, Math.round(dmg));
        const killed = this.applyDamage(u, dmg, src, 0, `dot:${d.id}`);
        if (src) for (const h of src.hooks) h.onDotTick?.(this, src, u, dmg, d);
        if (killed) { this.onKilled(u, src, `dot:${d.id}`); return; }
      }
    }
    if (u.dots.some((d) => d.t <= EPS)) u.dots = u.dots.filter((d) => d.t > EPS);
  }

  checkEnd(): void {
    if (this.over) return;
    const partyAlive = this.units.some((u) => u.alive && u.side === 0 && u.kind === 'hero');
    const enemiesAlive = this.units.some((u) => u.alive && u.side === 1);
    if (!partyAlive) this.over = 'lost';
    else if (!enemiesAlive) this.over = 'won';
  }

  /** Run until over (headless). Returns the outcome and duration. */
  runToEnd(maxSeconds = 900): { result: 'won' | 'lost'; time: number } {
    this.start();
    while (!this.over && this.time < maxSeconds) this.step(0.1);
    if (!this.over) this.over = 'lost';
    return { result: this.over, time: this.time };
  }
}
