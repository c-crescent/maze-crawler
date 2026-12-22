import { BUILD_TEST, ENEMY, FLASK, NO_WEAPON_CRIT, RAGE, RULES, SKILL, SUPPORT, attackShare, expectedLife, spellBenchmark, spellSpread, type EnemyRank } from '../data/numbers';
import type { Setup, Slot } from '../data/builds';
import { skillInfo, SUPPORTS, type SecondarySkillId, type SkillId, type SupportId, type Tag } from '../data/skills';
import { makeStats, type DamageType, type Stats, type Weapon } from './character';
import { armourReduction, evadeChance, hitChance, stunChance } from './formulas';
import { Rng } from './rng';

export interface Dot { damage: number; turns: number }
export interface Member { id: string; life: number; maxLife: number; bleeds: Dot[]; burns: Dot[]; debuffs: Dot[]; chill: number; stunned: boolean }
export interface Intent { kind: 'attack' | 'big' | 'approach'; target: 'you' | 'totem' }
export interface Pack {
  id: string; rank: EnemyRank; name: string; icon: string; lane: number; ranged: boolean; distance: number;
  /** A ranged pack you've advanced to: your melee reaches it until it dies (RP3). */
  reached: boolean;
  members: Member[]; size: number; nextAt: number; actions: number; stunImmune: number; intent: Intent; type: DamageType;
}
export interface Totem { id: string; skill: 'devouringTotem' | 'shockWaveTotem'; lane: number; front: boolean; life: number; maxLife: number; nextAt: number; turns: number; supports: readonly SupportId[]; flamewoodReady: boolean }
export type FightAction =
  | { kind: 'main'; target?: string; front?: boolean; lane?: number }
  | { kind: 'secondary'; index: number; target?: string }
  | { kind: 'attack'; target?: string }
  | { kind: 'flask'; which: 'life' | 'mana' }
  | { kind: 'advance'; target?: string }
  | { kind: 'wait' }
  | { kind: 'flee' };
export type Outcome = 'won' | 'lost' | 'fled';
export interface FightEvent { turn: number; target: string; text: string; tone: 'hit' | 'crit' | 'dot' | 'hurt' | 'heal' | 'info'; log: string }
export type DamageSource = 'hits' | 'bleed' | 'burn' | 'debuff' | 'totem';
export interface Tally {
  turns: number; time: number; dealt: Record<DamageSource, number>; biggestHit: number; hits: number; misses: number; crits: number;
  taken: number; absorbed: number; blocked: number; evaded: number; healed: number; lifeFlasks: number; manaFlasks: number; manaSpent: number;
  lifeSpent: number; stuns: number; timeStunned: number; normalAttacks: number; lowestLife: number;
}
export interface Replay { v: 3; seed: number; setup: Setup; actions: FightAction[] }

interface Part { type: DamageType; min: number; max: number; tag?: 'fire' | 'cold'; fromPhysical?: boolean }
interface Strike {
  source: DamageSource; name: string; parts: Part[]; tags: readonly Tag[]; weapon?: Weapon; crit: number; more: number;
  supports: readonly SupportId[]; sureHit?: boolean; chill?: number; stun?: number; debuff?: number;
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
  lifeFlasks: number[];
  manaFlasks: number[];
  lifesteal: Dot[] = [];
  tally: Tally = {
    turns: 0, time: 0, dealt: { hits: 0, bleed: 0, burn: 0, debuff: 0, totem: 0 }, biggestHit: 0, hits: 0, misses: 0, crits: 0, taken: 0, absorbed: 0,
    blocked: 0, evaded: 0, healed: 0, lifeFlasks: 0, manaFlasks: 0, manaSpent: 0, lifeSpent: 0, stuns: 0, timeStunned: 0, normalAttacks: 0, lowestLife: 1,
  };

  private moltenAbsorbed = 0;
  private stunImmune = false;
  private idleTurns = 0;
  private attackCount = 0;
  private offhandNext = false;
  private quietTurns = 0;
  private hurtSinceTurn = false;
  private ids = 0;

  constructor(readonly setup: Setup, readonly seed: number) {
    this.rng = new Rng(seed);
    this.stats = makeStats(setup);
    this.life = this.stats.maxLife;
    this.mana = this.stats.maxMana;
    this.ward = this.stats.maxWard;
    this.lifeFlasks = Array<number>(this.stats.flasks.life).fill(FLASK.charges);
    this.manaFlasks = Array<number>(this.stats.has('bloodPact') ? 0 : this.stats.flasks.mana).fill(FLASK.charges);
    // Auras stay on between fights, so a fight starts with every aura that fits.
    for (const s of setup.secondary) if (this.isAura(s.skill) && this.canReserve(s)) this.auras[s.skill] = true;
    this.life = this.lifeCap;
    this.mana = this.manaCap;
    this.spawn();
    this.startTurn();
  }

  static replay(r: Replay): Fight {
    const f = new Fight(r.setup, r.seed);
    for (const a of r.actions) if (!f.outcome) f.act(a);
    return f;
  }
  toReplay(): Replay {
    return { v: 3, seed: this.seed, setup: this.setup, actions: this.actions };
  }

  // ---------- Setting up ----------
  private id(prefix: string) {
    return `${prefix}${this.ids++}`;
  }

  private spawn() {
    const { floor, fight } = this.setup;
    const size = ENEMY.packSize(floor);
    const pack = (lane: number, n = size) => this.makePack('normal', lane, n, false);
    if (fight === 'normal') {
      const n = ENEMY.packs(floor) - (floor >= 10 && this.rng.chance(0.4) ? 1 : 0);
      const lanes = n === 2 ? [0, 1] : [1, 0, 2];
      for (let i = 0; i < n; i++) {
        // GAP: about 2 in 5 normal fights bring one ranged pack, from floor 10 (when Meat Hook unlocks).
        const ranged = i === n - 1 && floor >= 10 && this.rng.chance(0.4);
        this.packs.push(this.makePack('normal', lanes[i]!, size - (this.rng.chance(0.4) && size > 3 ? 1 : 0), ranged));
      }
    } else if (fight === 'rare') this.packs.push(this.makePack('rare', 1, 3, false), pack(0));
    else if (fight === 'elite') this.packs.push(this.makePack('elite', 1, 1, false), pack(0, this.rng.int(3, 4)));
    else this.packs.push(this.makePack('boss', 1, 1, false));
  }

  private makePack(rank: EnemyRank, lane: number, n: number, ranged: boolean): Pack {
    const names: Record<EnemyRank, [string, string]> = { normal: ranged ? ['Archers', 'bow'] : ['Raiders', 'fang'], rare: ['Champions', 'claw'], elite: ['Warden', 'horns'], boss: ['Floor boss', 'crown'] };
    const { tuning, floor } = this.setup;
    let life = ENEMY.life[rank](floor) * tuning.life;
    if (tuning.buildTest) life *= rank === 'boss' ? BUILD_TEST.bossLife(floor) : BUILD_TEST.life[rank];
    const members = Array.from({ length: n }, (): Member => ({ id: this.id('m'), life: Math.round(life), maxLife: Math.round(life), bleeds: [], burns: [], debuffs: [], chill: 0, stunned: false }));
    const pack: Pack = {
      id: this.id('p'), rank, name: names[rank][0], icon: names[rank][1], lane, ranged, reached: false, distance: ranged ? 2 : this.setup.start, members, size: n,
      nextAt: this.rng.range(20, 100), actions: 0, stunImmune: 0, intent: { kind: 'attack', target: 'you' }, type: ranged ? 'primal' : 'physical',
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
    const amount = mult * (slot.skill === 'vitality' ? SKILL.vitality.reserve(this.stats.skillLevel) : pool * SKILL.auraReserve);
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
    const l = this.stats.skillLevel;
    let a = this.stats.armour + (this.molten > 0 ? SKILL.moltenShell.armour(l) : 0);
    if (this.auras.determination) a *= 1 + SKILL.determination.armour(l);
    if (this.buffs.enduringCry) a *= 1 + SKILL.enduringCry.armour(l) * this.cryPower;
    return a;
  }
  resistance(type: DamageType) {
    if (type === 'physical') return 0;
    const cry = this.buffs.ancestralCry ? SKILL.ancestralCry.resistance(this.stats.skillLevel) * this.cryPower : 0;
    return Math.min(RULES.resistanceCap, this.stats.resist[type] + cry);
  }
  get regenPerTurn() {
    const l = this.stats.skillLevel;
    const share = this.stats.lifeRegenShare + (this.buffs.enduringCry ? SKILL.enduringCry.regen(l) * this.cryPower : 0);
    return this.stats.lifeRegen + (this.auras.vitality ? SKILL.vitality.regen(l) : 0) + share * this.stats.maxLife;
  }
  private get rageEffect() {
    return this.rage * RAGE.perPoint * (this.stats.has('lastOneStanding') ? 1.5 : 1);
  }
  private get lifestealCap() {
    return this.stats.has('goreDrinker') ? 0.2 : this.stats.has('bloodthirst') ? 0.15 : RULES.lifestealCap;
  }

  /** What using a skill costs, after supports. */
  cost(slot: Slot<SkillId>): { mana: number; life: number } {
    const l = this.stats.skillLevel;
    const mult = slot.supports.reduce((m, s) => m * SUPPORTS[s].mana, 1);
    const mana = skillInfo(slot.skill).mana(l) * mult;
    const life = slot.skill === 'exsanguinate' ? SKILL.exsanguinate.life(l) * mult : 0;
    if (slot.supports.includes('bloodMagic')) return { mana: 0, life: life + mana * SUPPORT.bloodMagic.cost(l) };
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
    if (!tags.includes('attack')) return base;
    const usesWeapon = skill !== 'shieldBash' && skill !== 'meatHook';
    const m = this.stats.mods;
    let inc = this.stats.attackSpeedInc + (this.stats.has('bloodshotFocus') ? this.rageEffect : 0);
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
    if (action.kind === 'flee') return this.setup.fight === 'normal' ? null : 'You can only flee normal fights';
    if (action.kind === 'flask') {
      const list = action.which === 'life' ? this.lifeFlasks : this.manaFlasks;
      if (!list.some((c) => c >= FLASK.perUse)) return 'No charges';
      if (action.which === 'life' ? this.life >= this.lifeCap : this.mana >= this.manaCap) return 'Already full';
      return null;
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

  // ---------- Taking an action ----------
  act(action: FightAction): boolean {
    if (this.blockedReason(action)) return false;
    this.actions.push(action);
    this.events = [];
    if (action.kind === 'flask') {
      this.drink(action.which);
      return true;
    }
    if (action.kind === 'flee') {
      this.outcome = 'fled';
      return true;
    }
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
      const slot = action.kind === 'main' ? this.setup.main : this.setup.secondary[action.index]!;
      const info = skillInfo(slot.skill);
      if (info.instant) {
        this.useInstant(slot as Slot<SecondarySkillId>);
        return true;
      }
      time = this.time(slot.skill);
      this.pay(slot);
      attacked = info.tags.includes('attack');
      if (attacked) this.useAttack(slot.skill, slot, action.target);
      else if (info.tags.includes('totem')) this.summon(slot, action.kind === 'main' ? action : {});
      else this.useSpell(slot, action.target);
    }
    this.endTurn(time, attacked);
    return true;
  }

  private pay(slot: Slot<SkillId>) {
    const c = this.cost(slot);
    this.mana = Math.max(0, this.mana - c.mana);
    this.life -= c.life;
    this.tally.manaSpent += c.mana;
    this.tally.lifeSpent += c.life;
  }

  private drink(which: 'life' | 'mana') {
    const list = which === 'life' ? this.lifeFlasks : this.manaFlasks;
    const i = list.reduce((best, c, j) => (c > list[best]! ? j : best), 0);
    list[i]! -= FLASK.perUse;
    if (which === 'life') {
      this.tally.lifeFlasks++;
      this.heal(this.stats.flasks.lifeValue, 'Life flask');
    } else {
      this.tally.manaFlasks++;
      this.mana = Math.min(this.manaCap, this.mana + this.stats.flasks.manaValue);
      this.event('you', `+${this.stats.flasks.manaValue} mana`, 'info', 'You drink a mana flask.');
    }
  }

  private useInstant(slot: Slot<SecondarySkillId>) {
    const { skill } = slot;
    const l = this.stats.skillLevel;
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
    const l = this.stats.skillLevel;
    return [{ type: 'primal', tag: 'fire', min: SKILL.anger.min(l) * share, max: SKILL.anger.max(l) * share }];
  }

  private useAttack(skill: SkillId | 'attack', slot: Slot<SkillId>, targetId?: string) {
    const target = this.pickTarget(skill, targetId);
    if (!target) return;
    const l = this.stats.skillLevel;
    const tags: readonly Tag[] = skill === 'attack' ? ['attack', 'melee', 'physical'] : skillInfo(skill).tags;
    const has = (s: SupportId) => slot.supports.includes(s);
    this.attackCount++;
    let more = 1;
    if (has('ruthless') && this.attackCount % SUPPORT.ruthless.every === 0) more *= 1 + SUPPORT.ruthless.damage(l);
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
      if (has('meleeSplash')) for (const m of main) for (const member of m.pack.members) if (member !== m.member) list.push({ pack: m.pack, member, scale: SUPPORT.meleeSplash.share(l) });
    }

    const struck = new Set<string>();
    for (const weapon of weapons) {
      let parts: Part[];
      if (skill === 'shieldBash') {
        const per = this.stats.shieldDefence / 15;
        const min = SKILL.shieldBash.min(l) + SKILL.shieldBash.per15Min(l) * per;
        const max = SKILL.shieldBash.max(l) + SKILL.shieldBash.per15Max(l) * per;
        const d = SKILL.shieldBash.devotion;
        parts = [{ type: 'physical', min: min * (1 - d), max: max * (1 - d) }, { type: 'devotion', min: min * d, max: max * d, fromPhysical: true }];
      } else if (skill === 'meatHook') parts = [{ type: 'physical', min: SKILL.meatHook.min(l), max: SKILL.meatHook.max(l) }];
      else {
        const base = { min: weapon!.min * share, max: weapon!.max * share };
        if (skill === 'smite') parts = [{ type: 'devotion', ...base, fromPhysical: true }];
        else if (skill === 'infernalBlow') parts = [{ type: 'primal', ...base, fromPhysical: true }];
        else if (skill === 'iceCrash') parts = [{ type: 'primal', tag: 'cold', ...base, fromPhysical: true }];
        else parts = [{ type: 'physical', ...base }];
      }
      if (has('addedFire')) {
        const s = SUPPORT.addedFire.share(l);
        const phys = parts.filter((p) => p.type === 'physical' || p.fromPhysical);
        parts.push({ type: 'primal', tag: 'fire', min: sum(phys.map((p) => p.min)) * s, max: sum(phys.map((p) => p.max)) * s, fromPhysical: true });
      }
      parts.push(...this.anger(usesWeapon ? share : 1));
      const strike: Strike = {
        source: 'hits', name: skill === 'attack' ? 'Attack' : skillInfo(skill).name, parts, tags, weapon, more, supports: slot.supports,
        crit: weapon ? weapon.crit : NO_WEAPON_CRIT, sureHit: skill === 'crushingFist',
        chill: skill === 'iceCrash' ? SKILL.iceCrash.chill(l) : 0, stun: skill === 'shieldBash' ? SKILL.shieldBash.stun(l) : 0,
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
      if (has('lifeGainOnHit')) this.heal(SUPPORT.lifeGainOnHit.life(l) * Math.min(SUPPORT.lifeGainOnHit.maxEnemies, struck.size), 'Life on hit');
    }
    this.sweep();
  }

  /** Infernal Blow: a killed enemy blows up and hurts every other enemy. */
  private explode(dead: Member) {
    const damage = dead.maxLife * SKILL.infernalBlow.explosion;
    for (const p of this.packs) for (const m of p.members) if (m !== dead && m.life > 0) this.damage(p, m, damage * (1 - this.enemyResist(p, 'primal')), 'hits', 'hit', 'the explosion');
  }

  /** The nearest lane without a melee pack; a ranged pack's own lane counts as free. */
  private hookLane(pack: Pack): number | null {
    const free = LANES.filter((lane) => !this.packs.some((p) => p !== pack && !p.ranged && p.lane === lane));
    return free.sort((a, b) => Math.abs(a - pack.lane) - Math.abs(b - pack.lane))[0] ?? null;
  }

  private useSpell(slot: Slot<SkillId>, targetId?: string) {
    const target = this.pickTarget(slot.skill, targetId);
    if (!target) return;
    const l = this.stats.skillLevel;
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
    const l = this.stats.skillLevel;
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
    if (part.type === 'primal') inc += m.primalDamage + (maul ? 0.3 : 0);
    if (attack) {
      if (strike.weapon) inc += this.twoHanded ? m.twoHandDamage : m.oneHandDamage;
      if (part.type === 'physical' || part.fromPhysical) {
        if (strike.tags.includes('melee')) inc += m.meleePhysical + this.stats.strengthDamage;
        if (this.stats.has('hewer') && strike.weapon?.type === 'axe') inc += 0.3;
      }
    } else if (this.stats.has('bruteForce')) inc += this.stats.strengthDamage;
    return inc;
  }
  private genericIncrease() {
    let inc = 0;
    if (this.stats.has('shieldbearer') && this.stats.hasShield) inc += 0.3;
    if (this.stats.has('bloodthirst') && this.lifesteal.length) inc += 0.3;
    if (this.stats.has('warChant')) inc += 0.15 * ((this.buffs.enduringCry ? 1 : 0) + (this.buffs.ancestralCry ? 1 : 0));
    return inc;
  }
  critChance(tags: readonly Tag[], base: number, weapon: boolean): number {
    if (this.stats.has('trueAim')) return 0;
    const m = this.stats.mods;
    let inc = 0;
    if (tags.includes('melee')) inc += m.meleeCrit;
    if (tags.includes('primal')) inc += m.primalCrit;
    if (weapon) inc += this.twoHanded ? m.twoHandCrit : m.oneHandCrit;
    return Math.min(1, base * (1 + inc));
  }
  private critDamage(tags: readonly Tag[], weapon: boolean) {
    const m = this.stats.mods;
    let d = RULES.critDamage;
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
    return Math.min(RULES.resistanceCap, base + (type === 'primal' ? ENEMY.bossSignature : ENEMY.bossResistance) * ENEMY.bossBonusShare(this.setup.floor));
  }

  /** One hit on one enemy. Returns false on a miss. */
  private hit(pack: Pack, member: Member, strike: Strike, scale: number): boolean {
    const attack = strike.tags.includes('attack');
    const totem = strike.source === 'totem';
    if (attack && !strike.sureHit && !this.stats.has('trueAim') && !this.rng.chance(hitChance(this.stats.accuracy, ENEMY.evasion(this.enemyLevel(pack))))) {
      this.tally.misses++;
      this.event(member.id, 'miss', 'info', `${strike.name} misses.`);
      return false;
    }
    const l = this.stats.skillLevel;
    const has = (s: SupportId) => strike.supports.includes(s);
    const crit = this.rng.chance(this.critChance(strike.tags, strike.crit, !!strike.weapon));
    const everyMore = this.stats.has('oneAfterAnother') ? 1.4 : 1;
    let more = strike.more * scale * everyMore;
    if (attack) more *= 1 + this.rageEffect;
    if (has('cruelty')) more *= 1 + SUPPORT.cruelty.hit(l);
    if (has('bloodlust') && member.bleeds.length) more *= 1 + SUPPORT.bloodlust.damage(l);
    if (crit) more *= this.critDamage(strike.tags, !!strike.weapon);
    if (this.stats.has('ancestralHost') && !totem) more = 0;

    let physical = 0;
    let rest = 0;
    let basePhysical = 0;
    let baseFire = 0;
    for (const part of strike.parts) {
      const base = this.rng.range(part.min, part.max);
      let d = base * (1 + this.increases(strike, part)) * more;
      if (part.type === 'primal' && attack && has('primalAttacks')) d *= 1 + SUPPORT.primalAttacks.damage(l);
      if (part.type === 'devotion') d *= 1 + SKILL.smite.zeal * this.zeal;
      if (part.type === 'physical') {
        physical += d;
        basePhysical += base * scale;
      } else rest += d * (1 - this.enemyResist(pack, part.type));
      if (part.tag === 'fire') baseFire += base * scale;
    }
    const landedPhysical = physical * (1 - armourReduction(this.enemyArmour(pack), physical));
    const total = landedPhysical + rest;
    const dealt = this.damage(pack, member, total, strike.source, crit ? 'crit' : 'hit', strike.name);
    this.tally.hits++;
    if (crit) this.tally.crits++;
    this.tally.biggestHit = Math.max(this.tally.biggestHit, total);
    if (!totem) this.leech(dealt, attack && total > 0 ? dealt * (landedPhysical / total) : 0);
    if (member.life <= 0 || more === 0) return true;

    const dotMore = everyMore * (has('cruelty') ? 1 + SUPPORT.cruelty.dot(l) : 1) * (this.stats.has('hewer') && strike.weapon?.type === 'axe' ? 1.3 : 1);
    const critDot = crit ? RULES.dotCritBonus : 1;
    if (has('chanceToBleed') && !has('bloodlust') && basePhysical > 0 && this.rng.chance(SUPPORT.chanceToBleed.chance)) {
      const d = basePhysical * RULES.bleed.perTurn * critDot * dotMore * (1 + this.genericIncrease()) * (1 + SUPPORT.chanceToBleed.damage(l));
      member.bleeds.push({ damage: d, turns: RULES.bleed.turns });
    }
    if (crit && baseFire > 0) {
      const inc = this.genericIncrease() + this.stats.mods.primalDamage;
      const d = baseFire * RULES.burn.perTurn * critDot * dotMore * (1 + inc) * (attack && has('primalAttacks') ? 1 + SUPPORT.primalAttacks.damage(l) : 1);
      member.burns.push({ damage: d, turns: RULES.burn.turns });
    }
    if (strike.debuff) {
      member.debuffs.push({ damage: strike.debuff * dotMore * (1 + this.increases(strike, { type: 'physical', min: 0, max: 0 })), turns: SKILL.exsanguinate.turns });
      if (member.debuffs.length > SKILL.exsanguinate.stacks) member.debuffs.shift();
    }
    if (strike.tags.includes('cold') && (crit || this.rng.chance(strike.chill ?? 0))) this.chill(pack, member);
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
      this.heal(all * 0.03 * 0.25);
    }
    if (amount > 0) this.lifesteal.push({ damage: amount / RULES.lifestealTurns, turns: RULES.lifestealTurns });
  }

  private damage(pack: Pack, member: Member, amount: number, source: DamageSource, tone: 'hit' | 'crit' | 'dot', name: string): number {
    const dealt = Math.min(member.life, amount);
    member.life -= amount;
    this.tally.dealt[source] += dealt;
    this.event(member.id, `${Math.round(amount)}`, tone, `${name} deals ${Math.round(amount)} to ${pack.name}${tone === 'crit' ? ' (crit)' : ''}.`);
    if (member.life <= 0) {
      member.life = 0;
      this.corpses[pack.lane]!++;
      const charges = FLASK.chargesPerKill[pack.rank];
      for (const list of [this.lifeFlasks, this.manaFlasks]) list.forEach((c, i) => (list[i] = Math.min(FLASK.charges, c + charges)));
    }
    return dealt;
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
  private heal(amount: number, label?: string) {
    const got = Math.min(amount, this.lifeCap - this.life);
    if (got <= 0) return;
    this.life += got;
    this.tally.healed += got;
    if (label) this.event('you', `+${Math.round(got)}`, 'heal', `${label}: ${Math.round(got)} life.`);
  }

  /** Average damage of a pack's next attack after your armour and resistances. */
  estimate(p: Pack): number {
    const base = this.enemyDamage(p) * (p.intent.kind === 'big' ? ENEMY.bossBigHit / ENEMY.damage.boss : 1);
    const after = p.type === 'physical' ? base * (1 - armourReduction(this.armour, base)) : base * (1 - this.resistance(p.type));
    return after * this.takenFactor() * p.members.filter((m) => !m.stunned).length;
  }
  private enemyDamage(p: Pack) {
    const { tuning, floor } = this.setup;
    const level = p.rank === 'boss' && tuning.buildTest ? floor : this.enemyLevel(p);
    const pack = tuning.buildTest && (p.rank === 'normal' || p.rank === 'rare') ? BUILD_TEST.packDamage : 1;
    return ENEMY.damage[p.rank] * expectedLife(level) * tuning.damage * pack;
  }
  private takenFactor() {
    let f = this.stats.has('oneAfterAnother') ? 1.1 : 1;
    if (this.stats.has('makeshiftArmour')) f *= 1 - Math.min(0.2, Math.floor(((1 - this.life / this.stats.maxLife) * 100) / 5) / 100);
    return f;
  }

  private hurtYou(p: Pack, raw: number, name: string) {
    if (this.rng.chance(evadeChance(ENEMY.accuracy(this.enemyLevel(p)), this.stats.evasion))) {
      this.tally.evaded++;
      this.event('you', 'evaded', 'info', `You evade ${name}.`);
      return;
    }
    let d = raw * (this.rng.chance(ENEMY.crit) ? RULES.critDamage : 1);
    if (this.rng.chance(this.stats.block)) {
      this.tally.blocked++;
      if (!(this.cooldowns.crushingFist! > 0)) this.fistWindow = SKILL.crushingFist.window;
      if (!this.stats.has('ironWall')) {
        this.event('you', 'blocked', 'info', `You block ${name}.`);
        return;
      }
      d *= 0.5;
    }
    d *= p.type === 'physical' ? 1 - armourReduction(this.armour, d) : 1 - this.resistance(p.type);
    d *= this.takenFactor();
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
        burst = this.moltenAbsorbed * SKILL.moltenShell.explosion(this.stats.skillLevel);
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
    if (!this.stunImmune && this.rng.chance(stunChance(full / this.stats.maxLife, !p.ranged))) {
      const time = RULES.stunTime / (1 + this.stats.stunRecovery);
      this.nextAt += time;
      this.stunImmune = true;
      this.tally.stuns++;
      this.tally.timeStunned += time;
      this.event('you', 'stunned', 'info', `${name} stuns you: your next action comes ${Math.round(time)} later.`);
    }
  }

  // ---------- The timeline ----------
  private endTurn(time: number, attacked: boolean) {
    this.tally.turns++;
    this.idleTurns = attacked ? 0 : this.idleTurns + 1;
    if (this.idleTurns >= RAGE.turnsWithoutAttack) this.rage = 0;
    for (const k of Object.keys(this.buffs) as SkillId[]) if (--this.buffs[k]! <= 0) delete this.buffs[k];
    if (this.fistWindow > 0) this.fistWindow--;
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
    this.stunImmune = false;
    for (const k of Object.keys(this.cooldowns) as SkillId[]) if (--this.cooldowns[k]! <= 0) delete this.cooldowns[k];
    if (this.tally.turns === 0) return;
    if (this.rage > 0 && this.stats.has('lastOneStanding')) this.life = Math.max(1, this.life - this.rage * 0.001 * this.stats.maxLife);
    this.mana = Math.min(this.manaCap, this.mana + this.stats.maxMana * RULES.manaRefill);
    this.heal(this.regenPerTurn);
    this.heal(Math.min(this.lifestealCap * this.stats.maxLife, sum(this.lifesteal.map((x) => x.damage))));
    this.lifesteal = this.lifesteal.map((x) => ({ ...x, turns: x.turns - 1 })).filter((x) => x.turns > 0);
    this.quietTurns = this.hurtSinceTurn ? 0 : this.quietTurns + 1;
    this.hurtSinceTurn = false;
    if (this.quietTurns >= RULES.wardRechargeDelay) this.ward = Math.min(this.stats.maxWard, this.ward + this.stats.maxWard * RULES.wardRecharge);
    for (const t of this.totems) {
      t.turns--;
      t.flamewoodReady = true;
    }
    this.totems = this.totems.filter((t) => t.turns > 0);
  }

  private chooseIntent(p: Pack) {
    const target = this.totems.some((t) => t.front && t.lane === p.lane) && this.rng.chance(RULES.totemTauntChance) ? 'totem' : 'you';
    if (!p.ranged && p.distance > 0) p.intent = { kind: 'approach', target: 'you' };
    else if (p.rank === 'boss' && (p.actions + 1) % ENEMY.bossBigHitEvery === 0) p.intent = { kind: 'big', target };
    else p.intent = { kind: 'attack', target };
  }

  private packTurn(p: Pack) {
    const approaching = !p.ranged && p.distance > 0;
    for (const m of p.members) this.tickDots(p, m, approaching);
    this.sweep();
    if (this.outcome || !p.members.length) return;
    const ready = p.members.filter((m) => !m.stunned);
    if (approaching) {
      if (ready.length) p.distance--;
    } else {
      const totem = p.intent.target === 'totem' ? this.totems.find((t) => t.front && t.lane === p.lane) : undefined;
      const scale = p.intent.kind === 'big' ? ENEMY.bossBigHit / ENEMY.damage.boss : 1;
      for (const m of ready) {
        if (this.outcome) return;
        if (m.life <= 0) continue;
        const raw = this.enemyDamage(p) * scale * this.rng.range(1 - ENEMY.damageSpread, 1 + ENEMY.damageSpread);
        if (totem && totem.life > 0) this.hurtTotem(totem, p, raw);
        else this.hurtYou(p, raw, p.intent.kind === 'big' ? `${p.name}’s big hit` : p.name);
      }
    }
    p.actions++;
    if (p.stunImmune > 0) p.stunImmune--;
    if (p.rank === 'boss' && p.members.some((m) => m.stunned)) p.stunImmune = RULES.bossStunImmunity;
    for (const m of p.members) m.stunned = false;
    p.nextAt = this.now + RULES.actionTime / this.slow(p);
    for (const m of p.members) if (m.chill > 0) m.chill--;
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
  private hurtTotem(t: Totem, p: Pack, raw: number) {
    t.life -= raw * SKILL.totem.damageTaken * (p.type === 'physical' ? 1 : 1 - SKILL.totem.resistance);
    this.event(t.id, 'hit', 'info', `${p.name} hits your totem.`);
    if (t.flamewoodReady && t.supports.includes('flamewood')) {
      t.flamewoodReady = false;
      const d = t.maxLife * SUPPORT.flamewood.share(this.stats.skillLevel);
      const strike = this.totemStrike('Flamewood', [{ type: 'primal', tag: 'fire', min: d, max: d }, ...this.anger(0.5)]);
      for (const m of p.members) if (m.life > 0) this.hit(p, m, strike, 1);
    }
    if (t.life <= 0) {
      this.totems = this.totems.filter((x) => x !== t);
      this.event('you', 'totem lost', 'info', 'Your totem is destroyed.');
    }
  }
  private totemTurn(t: Totem) {
    const l = this.stats.skillLevel;
    if (t.skill === 'devouringTotem') {
      t.nextAt = this.now + RULES.actionTime;
      const lane = [t.lane, 0, 1, 2].find((x) => this.corpses[x]! > 0);
      if (lane === undefined) return;
      this.corpses[lane]!--;
      this.lifesteal.push({ damage: SKILL.devouring.heal(l) / RULES.lifestealTurns, turns: RULES.lifestealTurns });
      this.event(t.id, 'devours', 'heal', 'Your totem devours a corpse.');
      return;
    }
    t.nextAt = this.now + SKILL.shockWave.every;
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
    const mine = Math.max(1, this.time(this.setup.main.skill));
    for (let i = 0; i < count; i++) {
      out.push({ id: 'you', at: this.now + i * mine, icon: 'you', name: 'You', who: 'you' });
      for (const p of this.packs) out.push({ id: p.id, at: p.nextAt + (i * RULES.actionTime) / this.slow(p), icon: p.icon, name: p.name, who: 'enemy' });
      for (const t of this.totems) out.push({ id: t.id, at: t.nextAt + i * (t.skill === 'shockWaveTotem' ? SKILL.shockWave.every : RULES.actionTime), icon: 'totem', name: 'Totem', who: 'totem' });
    }
    return out.sort((a, b) => a.at - b.at).slice(0, count);
  }

  private event(target: string, text: string, tone: FightEvent['tone'], log: string) {
    this.events.push({ turn: this.tally.turns, target, text, tone, log });
  }
}
