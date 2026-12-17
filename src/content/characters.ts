// The 0.1 characters: gimmicks (characters.md: Gimmicks) and domain skills (skills.md: Domain skills).
// Ravager, Pistoleer and Inquisitor are the starters; the Obsidian is the Umbra shrine's first follower.
import type { Battle, Hooks, Mod, SkillDef, Unit, Side } from '../sim/battle';
import { EPS, makeUnit, zeroStats } from '../sim/battle';
import { MEND, type ClassId } from './classes';
import { active, agiSteps, anyEnemy, hasEnemies, hasPassive, intOf, passive, strOf, asPct } from './util';
import { TUNING as T } from '../sim/tuning';
import { ROSTER1 } from './roster1';
import { ROSTER2 } from './roster2';

export type GodId = 'primal' | 'machina' | 'devotion' | 'umbra';

export interface CharacterDef {
  id: string;
  name: string;
  cls: ClassId;
  /** The domain (P9 c); the id keeps its old name. */
  god: GodId;
  /** The character's own god within the domain (narrative.md → The gods). */
  patron: string;
  /** characters.md → Personal names: shown in the sheet's title. */
  given?: string;
  /** characters.md → Pronouns. Not read by the game yet; for text written about the character. */
  pronoun?: 'he' | 'she' | 'they' | 'it';
  defaultRow: 'front' | 'back';
  /** Flags every combat unit of this character carries (e.g. noWard, noRegen). */
  flags?: string[];
  /** Adjusts the combat unit's base stats before the fight starts (the Penitent's ward → max HP). */
  onBuild?: (u: Unit) => void;
  gimmick: { name: string; desc: string[]; hooks: Hooks };
  builtIns: SkillDef[];
  actives: SkillDef[];
  passives: SkillDef[];
  startGear: { main: string; off?: string; armor: string };
}

const foesOf = (u: Unit): Side => (1 - u.side) as Side;

// =====================================================================
// 1. Ravager (Primal × Str): Hunger
// =====================================================================
function hungerMax(u: Unit): number { return 10 + (hasPassive(u, 'insatiable') ? 5 : 0); }
function hungerReady(_b: Battle, u: Unit): boolean { return (u.res.hunger ?? 0) >= hungerMax(u) * 0.8; }
function spendHunger(b: Battle, u: Unit): { n: number; crit: boolean } {
  const n = u.res.hunger ?? 0;
  u.res.hunger = 0;
  if (hasPassive(u, 'regenerative-hide')) b.heal(u, u, b.maxHp(u) * 0.01 * n);
  return { n, crit: hasPassive(u, 'fated-hunt') && n >= 10 };
}
const gainHunger = (u: Unit, n: number) => { u.res.hunger = Math.min(hungerMax(u), (u.res.hunger ?? 0) + n); };

const ravager: CharacterDef = {
  id: 'ravager', name: 'Ravager', given: 'Batu', cls: 'str', god: 'primal', patron: 'Artio', pronoun: 'he', defaultRow: 'front',
  gimmick: {
    name: 'Hunger',
    desc: [
      'Gains 1 Hunger each time he deals a hit.',
      'Each stack gives +3% physical power, up to 10 stacks.',
      'Certain skills spend it. Stacks reset at the start of every fight.',
      'Every 20 Str adds +0.5% to the bonus per stack.',
      'All his damage is 15% lower.',
    ],
    hooks: {
      onFightStart: (_b, u) => { u.res.hunger = 0; },
      onHit: (_b, u, _t, r) => { if (!r.evaded) gainHunger(u, 1); },
      mods: (_b, u) => [{ stat: 'physPower', pct: (u.res.hunger ?? 0) * (0.03 + 0.005 * Math.floor(strOf(u) / 20)) }],
    },
  },
  builtIns: [],
  actives: [
    active('devour', 'Devour', 10, 'Spends all Hunger. Hits one enemy for 100% + 30% per Hunger spent and heals for 20% of the damage.', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      const s = spendHunger(b, u);
      const r = b.hit(u, t, { pct: 1 + 0.3 * s.n, isSkill: true, forceCrit: s.crit });
      if (r.dmg) b.heal(u, u, r.dmg * 0.2);
    }, { canUse: hungerReady, strand: 'Hunger' }),
    active('rampage', 'Rampage', 14, 'Spends all Hunger. For 6 s, +5% haste per Hunger spent.', (b, u) => {
      const s = spendHunger(b, u);
      b.addBuff(u, { id: 'rampage', mods: [{ stat: 'haste', flat: 0.05 * s.n }], t: 6, power: s.n, label: 'Rampage' });
    }, { canUse: (b, u) => hungerReady(b, u) && hasEnemies(b, u), strand: 'Hunger' }),
    active('primal-roar', 'Primal Roar', 12, 'Slows every enemy in the front row by 25% for 4 s, and gains 3 Hunger.', (b, u) => {
      for (const t of b.frontRow(foesOf(u))) b.slow(t, 0.25, 4, u);
      gainHunger(u, 3);
    }, { canUse: hasEnemies, strand: 'Beasts' }),
    active('gnash', 'Gnash', 6, '3 quick bites on one enemy for 50% each. Each bite that lands gives 1 Hunger (up to +3).', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      for (let i = 0; i < 3 && t.alive; i++) b.hit(u, t, { pct: 0.5, isSkill: true });
    }, { strand: 'Hunger' }),
    active('thrash', 'Thrash', 12, 'Spends all Hunger. Hits every enemy in the front row for 40% per Hunger spent.', (b, u) => {
      const row = b.frontRow(foesOf(u)).filter((x) => b.targetable(x));
      if (!row.length) return false;
      const s = spendHunger(b, u);
      for (const t of row) b.hit(u, t, { pct: 0.4 * s.n, isSkill: true, aoe: true, forceCrit: s.crit });
    }, { canUse: hungerReady, strand: 'Hunger' }),
    active('omen-of-the-kill', 'Omen of the Kill', 15, 'Marks the lowest-HP enemy. If it dies within 6 s, Hunger fills to the maximum.', (b, u) => {
      const t = b.lowestHp(b.enemies(u));
      if (!t) return false;
      u.res.omenTarget = t.uid;
      u.res.omenT = 6;
    }, {
      strand: 'Fate',
      hooks: {},
    }),
  ],
  passives: [
    passive('wild-blood', 'Wild Blood', 'Below 50% HP, regenerates 1% of max HP per second.', {
      onTick: (b, u, dt) => { if (b.hpFrac(u) < 0.5) b.heal(u, u, b.maxHp(u) * 0.01 * dt); },
    }, { strand: 'Wild regen' }),
    passive('gorge', 'Gorge', 'Each kill gives +2 Hunger.', { onKill: (_b, u) => gainHunger(u, 2) }, { strand: 'Hunger' }),
    passive('insatiable', 'Insatiable', 'Maximum Hunger +5 (10 → 15).', {}, { strand: 'Hunger' }),
    passive('alpha', 'Alpha', 'Allies get +5% damage while the Ravager is above 50% HP.', {
      onTick: (b, u) => {
        if (b.hpFrac(u) <= 0.5) return;
        for (const a of b.partyOf(u)) if (a !== u) b.addBuff(a, { id: 'alpha', mods: [{ stat: 'dmgPct', flat: 0.05 }], t: 0.25, power: 0.05 });
      },
    }, { strand: 'Beasts', map: true }),
    passive('regenerative-hide', 'Regenerative Hide', 'Each Hunger spent heals 1% of max HP.', {}, { strand: 'Wild regen' }),
    passive('fated-hunt', 'Fated Hunt', 'Spenders that spend 10 or more Hunger are guaranteed crits.', {}, { strand: 'Fate' }),
  ],
  startGear: { main: 'sword', armor: 'plate' },
};
// Omen of the Kill needs a fight-wide watcher; it lives on the gimmick so it works whenever the skill is equipped.
ravager.gimmick.hooks.onTick = (_b, u, dt) => { if ((u.res.omenT ?? 0) > 0) u.res.omenT -= dt; };
ravager.gimmick.hooks.onAnyDeath = (_b, u, victim) => {
  if ((u.res.omenT ?? 0) > 0 && victim.uid === u.res.omenTarget) { u.res.hunger = hungerMax(u); u.res.omenT = 0; }
};

// =====================================================================
// 2. Pistoleer (Machina × Agi): Twin Barrels
// =====================================================================
function jam(b: Battle, u: Unit): void {
  u.res.jam = hasPassive(u, 'hair-trigger') ? 2 : 3;
  u.res.heat = 0;
  u.res.steady = hasPassive(u, 'steel-nerves') ? Math.round((u.res.steady ?? 0) * 0.75) : 0;
  b.log(`${u.name}'s guns jam.`, 'info');
}
function fireShot(b: Battle, u: Unit, t: Unit, p: number, o: { heat?: number; steadyDouble?: boolean; forceCrit?: boolean; isSkill?: boolean } = {}): void {
  const extra = o.steadyDouble ? 0.04 * (u.res.steady ?? 0) : 0;
  const r = b.hit(u, t, { pct: p, ranged: true, tag: 'shot', critBonus: extra, forceCrit: o.forceCrit, isSkill: o.isSkill });
  if (!r.evaded) u.res.steady = (u.res.steady ?? 0) + 1;
  u.res.heat = (u.res.heat ?? 0) + (o.heat ?? 1);
  if (u.res.heat >= 10) jam(b, u);
}
/** Each shot uses one gun's damage plus physical power. */
function gunBase(b: Battle, u: Unit, second: boolean): number {
  const off = u.res.offGun ?? 0;
  return (second && off ? off : u.weapon.dmg) + b.stat(u, 'physPower');
}

const pistoleer: CharacterDef = {
  id: 'pistoleer', name: 'Pistoleer', given: 'Kiriko', cls: 'agi', god: 'machina', patron: 'Ptah', pronoun: 'she', defaultRow: 'back',
  gimmick: {
    name: 'Twin Barrels',
    desc: [
      'With a gun in each hand, the basic attack fires both guns: 2 shots of 60% each, each rolling crit on its own. Otherwise it is a normal basic attack.',
      'Each shot adds 1 Heat. At 10 Heat the guns jam for 3 s: no basic attack, but skills keep working. A jam resets Heat.',
      'Steady Aim: each shot that hits adds +4% crit chance until the next jam.',
      'Covering Fire: enemies she hits deal −3% damage for 3 s, for every 20 Agi.',
      'All her damage is 10% higher.',
    ],
    hooks: {
      onFightStart: (_b, u) => { u.res.heat = 0; u.res.steady = 0; u.res.jam = 0; u.res.firstVolley = 1; },
      onTick: (_b, u, dt) => { if ((u.res.jam ?? 0) > 0) u.res.jam = Math.max(0, u.res.jam - dt); },
      onHit: (b, u, t, r) => {
        const v = T.hero.agiBonus.coverDealLess * agiSteps(u);
        if (v > 0 && !r.evaded && t.alive && t.side !== u.side) b.addBuff(t, { id: 'covering-fire', mods: [{ stat: 'dealLess', flat: v }], t: T.hero.agiBonus.coverTime, power: v, debuff: true, label: 'Covering Fire' }, u);
      },
      mods: (_b, u) => [
        { stat: 'crit', flat: 0.04 * (u.res.steady ?? 0) },
        ...(hasPassive(u, 'overpressure') && (u.res.heat ?? 0) >= 7 ? [{ stat: 'dmgPct' as const, flat: 0.2 }] : []),
        ...(hasPassive(u, 'lockdown') && (u.res.jam ?? 0) > 0 ? [{ stat: 'armor' as const, pct: 0.4 }] : []),
      ],
      basicAttack: (b, u) => {
        if ((u.res.jam ?? 0) > 0) return true;
        // Without a gun in each hand, a normal basic attack (EN a). Heat then comes only from skill shots.
        if (!u.res.twinGuns) return false;
        const crit = hasPassive(u, 'quickdraw') && u.res.firstVolley === 1;
        u.res.firstVolley = 0;
        for (const second of [false, true]) {
          const t = b.pickTarget(u);
          if (!t || (u.res.jam ?? 0) > 0) break;
          const base = gunBase(b, u, second);
          const r = b.hit(u, t, { pct: T.hero.twinBarrelShot, base, ranged: true, tag: 'shot', forceCrit: crit });
          if (!r.evaded) u.res.steady = (u.res.steady ?? 0) + 1;
          u.res.heat = (u.res.heat ?? 0) + 1;
          if (u.res.heat >= 10) jam(b, u);
        }
        return true;
      },
    },
  },
  builtIns: [],
  actives: [
    active('cooldown-cycle', 'Cooldown Cycle', 12, 'Clears all Heat without jamming, so Steady Aim is kept.', (_b, u) => { u.res.heat = 0; },
      { canUse: (_b, u) => (u.res.heat ?? 0) >= 6, strand: 'Guns' }),
    active('hail-of-lead', 'Hail of Lead', 10, 'Fires 6 shots at random enemies in either row, for 60% each. Each shot adds Heat and can build Steady Aim.', (b, u) => {
      if (!hasEnemies(b, u)) return false;
      for (let i = 0; i < 6; i++) { const t = anyEnemy(b, u); if (t) fireShot(b, u, t, 0.6, { isSkill: true }); }
    }, { strand: 'Guns' }),
    active('long-shot', 'Long Shot', 12, 'One shot at the enemy with the highest HP for 600%. Counts Steady Aim double; adds 3 Heat.', (b, u) => {
      const t = b.highestHp(b.enemies(u).filter((x) => b.targetable(x)));
      if (!t) return false;
      fireShot(b, u, t, 6, { heat: 3, steadyDouble: true, isSkill: true });
    }, { strand: 'Guns' }),
    active('hunters-eye', "Hunter's Eye", 10, 'The target loses 30% evasion rating for 5 s, for the whole party.', (b, u) => {
      const foes = b.enemies(u).filter((x) => b.targetable(x));
      const t = foes.reduce<Unit | undefined>((a, x) => (!a || b.stat(x, 'evasion') > b.stat(a, 'evasion') ? x : a), undefined);
      if (!t) return false;
      b.addBuff(t, { id: 'hunters-eye', mods: [{ stat: 'evasion', pct: -0.3 }], t: 5, power: 0.3, debuff: true, label: "Hunter's Eye" }, u);
    }, { strand: 'Guns', map: true }),
    active('ricochet', 'Ricochet', 9, 'One shot that bounces between up to 4 enemies in either row, for 70% each. Adds only 1 Heat.', (b, u) => {
      const foes = b.rng.shuffle(b.enemies(u).filter((x) => b.targetable(x))).slice(0, 4);
      if (!foes.length) return false;
      for (const t of foes) {
        const r = b.hit(u, t, { pct: 0.7, ranged: true, tag: 'shot', isSkill: true });
        if (!r.evaded) u.res.steady = (u.res.steady ?? 0) + 1;
      }
      u.res.heat = (u.res.heat ?? 0) + 1;
      if (u.res.heat >= 10) jam(b, u);
    }, { strand: 'Guns' }),
    active('scrap-grenade', 'Scrap Grenade', 12, 'Hits every enemy in the back row for 90%. Adds no Heat.', (b, u) => {
      const row = b.backRow(foesOf(u)).filter((x) => b.targetable(x));
      if (!row.length) return false;
      for (const t of row) b.hit(u, t, { pct: 0.9, aoe: true, ranged: true, isSkill: true });
    }, { strand: 'Machines instead of flesh' }),
  ],
  passives: [
    passive('hair-trigger', 'Hair Trigger', 'Jams last 2 s instead of 3.', {}, { strand: 'Guns' }),
    passive('overpressure', 'Overpressure', 'At 7 Heat or more, shots deal +20% damage.', {}, { strand: 'Guns' }),
    passive('steel-nerves', 'Steel Nerves', 'A jam keeps 75% of Steady Aim instead of resetting it.', {}, { strand: 'Machines instead of flesh' }),
    passive('tracer-rounds', 'Tracer Rounds', "Shots can hit untargetable enemies, such as a faded Wailing Spirit (not the Lightless One's Darkness).", {}, { strand: 'Guns', map: true }),
    passive('lockdown', 'Lockdown', 'During a jam, +40% armor.', {}, { strand: 'Machines instead of flesh' }),
    passive('quickdraw', 'Quickdraw', 'The first volley of each fight is a guaranteed crit on both shots.', {}, { strand: 'Guns' }),
  ],
  startGear: { main: 'gun', off: 'gun', armor: 'leather' },
};

// =====================================================================
// 3. Inquisitor (Devotion × Int): Brands
// =====================================================================
type EnemyBrand = 'wrath' | 'chains';
type AllyBrand = 'valor' | 'purity';
/** Lingering Magic counts here (V7 b), so a brand's timer, its fire and its slow all agree. */
const brandDur = (b: Battle, z: Unit, dot = false) => (hasPassive(z, 'everburning') ? 14 : 10) * (1 + b.stat(z, 'buffDuration') + (dot ? b.stat(z, 'dotDuration') : 0));
const brandPow = (u: Unit) => 1 + 0.1 * Math.floor(intOf(u) / 20);
const mp = (b: Battle, u: Unit) => b.stat(u, 'magicPower');

function refreshEnemyBrandEffects(b: Battle, z: Unit, t: Unit, type: EnemyBrand): void {
  const n = t.res[type] ?? 0;
  if (type === 'wrath') {
    if (n <= 0) b.removeDot(z, t, 'brand-wrath');
    else {
      const sec = Math.max(0.1, t.res.wrathT ?? brandDur(b, z, true));
      b.setDot(z, t, { id: 'brand-wrath', total: 0.2 * mp(b, z) * n * brandPow(z) * sec, seconds: sec, type: 'magic', label: 'Holy fire', exact: true });
    }
  } else {
    b.removeBuff(t, 'brand-chains');
    if (n > 0) b.slow(t, 0.1 * n * brandPow(z), t.res.chainsT ?? brandDur(b, z), undefined, 'brand-chains');
  }
}
function addEnemyBrand(b: Battle, z: Unit, t: Unit, type: EnemyBrand, n = 1): void {
  if (!t.alive) return;
  t.res[type] = Math.min(3, (t.res[type] ?? 0) + n);
  t.res[`${type}T`] = brandDur(b, z, type === 'wrath'); // Wrath is damage over time (Witchbloom Staff)
  refreshEnemyBrandEffects(b, z, t, type);
}
function brandTarget(b: Battle, z: Unit, type: EnemyBrand): Unit | undefined {
  const foes = b.enemies(z).filter((x) => b.targetable(x));
  const best = foes.filter((x) => (x.res[type] ?? 0) > 0 && (x.res[type] ?? 0) < 3)
    .sort((a, c) => (c.res[type] ?? 0) - (a.res[type] ?? 0))[0];
  return best ?? b.pickTarget(z, foes);
}
function castEnemyBrand(b: Battle, z: Unit, type: EnemyBrand): boolean {
  const t = brandTarget(b, z, type);
  if (!t) return false;
  addEnemyBrand(b, z, t, type);
  if (hasPassive(z, 'wide-brand')) {
    const others = b.enemies(z).filter((x) => x !== t && b.targetable(x));
    if (others.length) addEnemyBrand(b, z, b.rng.pick(others), type);
  }
  return true;
}
function setAllyBrand(b: Battle, z: Unit, a: Unit, type: AllyBrand): void {
  a.res[type] = 1;
  a.res[`${type}T`] = brandDur(b, z);
  if (type === 'valor') b.addBuff(a, { id: 'brand-valor', mods: [{ stat: 'dmgPct', flat: 0.1 * brandPow(z) }], t: brandDur(b, z), power: 0.1, label: 'Brand of Valor' });
  if (type === 'purity') b.addBuff(a, { id: 'purity', mods: [], t: brandDur(b, z), power: 1, label: 'Brand of Purity' });
}
function clearAllyBrand(b: Battle, a: Unit, type: AllyBrand): void {
  a.res[type] = 0;
  b.removeBuff(a, type === 'valor' ? 'brand-valor' : 'purity');
}
const ignitePow = (z: Unit) => (hasPassive(z, 'searing-faith') ? 1.2 : 1) * brandPow(z);

/** The Inquisitor's own heals: the share of magic power an ignited Valor gives back; Purity gives 80% of that. */
const ZHEAL = T.hero.characters.zealot.heal;

function ignite(b: Battle, z: Unit): boolean {
  const party = b.partyOf(z);
  const hurt = party.find((a) => b.hpFrac(a) < 0.5 && ((a.res.valor ?? 0) > 0 || (a.res.purity ?? 0) > 0));
  if (hurt) {
    if (hurt.res.valor) { b.heal(z, hurt, mp(b, z) * ZHEAL * ignitePow(z)); clearAllyBrand(b, hurt, 'valor'); }
    if (hurt.res.purity) { b.heal(z, hurt, mp(b, z) * 0.8 * ZHEAL * ignitePow(z)); clearAllyBrand(b, hurt, 'purity'); }
    if (hasPassive(z, 'sheltering-oath')) b.addWard(hurt, mp(b, z) * 0.5);
    b.log(`${z.name} ignites a brand on ${hurt.name}.`, 'skill');
    return true;
  }
  const foes = b.enemies(z);
  const t = foes.filter((x) => (x.res.wrath ?? 0) + (x.res.chains ?? 0) > 0)
    .sort((a, c) => ((c.res.wrath ?? 0) + (c.res.chains ?? 0)) - ((a.res.wrath ?? 0) + (a.res.chains ?? 0)))[0];
  if (!t) return false;
  const w = t.res.wrath ?? 0;
  const c = t.res.chains ?? 0;
  const keep = hasPassive(z, 'kindling') ? 1 : 0;
  t.res.wrath = w ? keep : 0;
  t.res.chains = c ? keep : 0;
  refreshEnemyBrandEffects(b, z, t, 'wrath');
  refreshEnemyBrandEffects(b, z, t, 'chains');
  if (c) b.stunUnit(t, 0.5 * c * ignitePow(z), z);
  if (w) b.hit(z, t, { pct: 1, base: mp(b, z) * w * ignitePow(z), type: 'magic', canEvade: false, isSkill: true, noCrit: false });
  b.log(`${z.name} ignites ${w + c} brand stack${w + c > 1 ? 's' : ''} on ${t.name}.`, 'skill');
  return true;
}

const zealotIgnite: SkillDef = {
  id: 'ignite', name: 'Ignite', kind: 'active', cd: 6, desc: 'Built-in. Spends the brands on the enemy with the most stacks, or on an ally below 50% HP with a support brand.',
  canUse: (b, z) => b.partyOf(z).some((a) => b.hpFrac(a) < 0.5 && ((a.res.valor ?? 0) > 0 || (a.res.purity ?? 0) > 0))
    || b.enemies(z).some((x) => (x.res.wrath ?? 0) + (x.res.chains ?? 0) >= 2),
  use: (b, z) => ignite(b, z),
};

const zealot: CharacterDef = {
  id: 'zealot', name: 'Inquisitor', given: 'Tarnished', cls: 'int', god: 'devotion', patron: 'Amaterasu', pronoun: 'he', defaultRow: 'back',
  gimmick: {
    name: 'Sacred Brand',
    desc: [
      'Brands are skills. Damage and control brands go on enemies and stack up to 3 times; support brands go on allies and don\'t stack.',
      'Brands have an ongoing effect and last 10 s. They never ignite on their own.',
      'Built-in Ignite (6 s): spends the brands on the enemy with the most stacks, or on an ally below 50% HP with a support brand.',
      'Every 20 Int makes brand effects +10% stronger.',
      `His own heals are weak: Mend heals for only ${asPct(MEND * ZHEAL)} when he casts it.`,
    ],
    hooks: {
      onTick: (b, z, dt) => {
        for (const x of b.units) {
          if (!x.alive) continue;
          for (const type of ['wrath', 'chains'] as const) {
            if ((x.res[type] ?? 0) > 0) {
              x.res[`${type}T`] = (x.res[`${type}T`] ?? 0) - dt;
              if (x.res[`${type}T`] < -EPS) { x.res[type] = 0; refreshEnemyBrandEffects(b, z, x, type); }
            }
          }
          for (const type of ['valor', 'purity'] as const) {
            if ((x.res[type] ?? 0) > 0) {
              x.res[`${type}T`] = (x.res[`${type}T`] ?? 0) - dt;
              if (x.res[`${type}T`] <= 0) clearAllyBrand(b, x, type);
            }
          }
        }
      },
      onSkill: (b, z, s) => {
        if (s.id === 'ignite' && hasPassive(z, 'martyrs-zeal') && b.hpFrac(z) < 0.5) {
          const slot = z.skills.find((x) => x.def.id === 'ignite');
          if (slot) slot.cd = 4;
        }
      },
    },
  },
  builtIns: [zealotIgnite],
  actives: [
    active('brand-of-wrath', 'Brand of Wrath', 4, 'Damage brand (enemy): holy fire, 20% magic damage per second per stack. Ignited: 100% magic damage per stack.', (b, z) => castEnemyBrand(b, z, 'wrath'), { strand: 'Brands' }),
    active('brand-of-chains', 'Brand of Chains', 5, 'Control brand (enemy): slowed by 10% per stack. Ignited: stuns for 0.5 s per stack.', (b, z) => castEnemyBrand(b, z, 'chains'), { strand: 'Brands' }),
    active('brand-of-valor', 'Brand of Valor', 6, `Support brand (ally): +10% damage. Ignited: heals the ally for ${asPct(ZHEAL)} of magic power.`, (b, z) => {
      const party = b.partyOf(z).filter((a) => !(a.res.valor ?? 0));
      const t = party.sort((a, c) => c.dmgDealt - a.dmgDealt)[0];
      if (!t) return false;
      setAllyBrand(b, z, t, 'valor');
    }, { canUse: hasEnemies, strand: 'Brands' }),
    active('brand-of-purity', 'Brand of Purity', 12, `Support brand (ally). On cast: removes damage over time and control. Ongoing: immune to new damage over time. Ignited: heals for ${asPct(0.8 * ZHEAL)}.`, (b, z) => {
      const party = b.partyOf(z);
      const afflicted = party.filter((a) => b.afflicted(a));
      const t = afflicted.length ? afflicted.sort((a, c) => c.dots.length - a.dots.length)[0] : b.lowestHp(party);
      if (!t) return false;
      b.cleanse(t);
      setAllyBrand(b, z, t, 'purity');
    }, { canUse: (b, z) => hasEnemies(b, z) && b.partyOf(z).some((a) => b.afflicted(a) || b.hpFrac(a) < 0.7), strand: 'Brands', map: true }),
    active('toll-of-silence', 'Toll of Silence', 14, 'A bell toll adds +2 s to every enemy skill on cooldown.', (b, z) => {
      for (const e of b.enemies(z)) for (const s of e.skills) if (s.cd > 0) s.cd += 2;
    }, { canUse: (b, z) => b.enemies(z).some((e) => e.skills.some((s) => s.cd > 0)), strand: 'Devotion', map: true }),
    active('zealous-offering', 'Zealous Offering', 14, 'Spends 15% of current HP. Every enemy brand gains 1 stack, and every Brand resets its timer.', (b, z) => {
      z.hp = Math.max(1, z.hp - Math.round(z.hp * 0.15)); // spent, not taken: ward doesn't pay for it
      for (const x of b.units) {
        if (!x.alive) continue;
        for (const type of ['wrath', 'chains'] as const) if ((x.res[type] ?? 0) > 0) addEnemyBrand(b, z, x, type);
        for (const type of ['valor', 'purity'] as const) if ((x.res[type] ?? 0) > 0) setAllyBrand(b, z, x, type);
      }
    }, { canUse: (b, z) => b.enemies(z).some((x) => (x.res.wrath ?? 0) + (x.res.chains ?? 0) > 0) && b.hpFrac(z) > 0.4, strand: 'Sacrifice' }),
  ],
  passives: [
    passive('searing-faith', 'Searing Faith', 'Ignitions are +20% stronger.', {}, { strand: 'Brands' }),
    passive('wide-brand', 'Wide Brand', 'Enemy brand skills also put 1 stack on a second enemy.', {}, { strand: 'Brands' }),
    passive('sheltering-oath', 'Sheltering Oath', 'Igniting a support brand also gives that ally a ward worth 50% of magic power.', {}, { strand: 'Protection' }),
    passive('everburning', 'Everburning', 'Brands last 14 s instead of 10.', {}, { strand: 'Brands' }),
    passive('kindling', 'Kindling', 'An ignition leaves 1 stack of that brand behind on the enemy.', {}, { strand: 'Brands' }),
    passive('martyrs-zeal', "Martyr's Zeal", "Below 50% HP, the ignite's cooldown is 2 s shorter (6 → 4 s).", {}, { strand: 'Sacrifice' }),
  ],
  startGear: { main: 'staff', armor: 'robes' },
};

// =====================================================================
// 4. Obsidian (Umbra × Str): Black Rot
// =====================================================================
const rotMax = (o: Unit) => (hasPassive(o, 'festering') ? 8 : 5);
/** The Rot curse per stack, and with Deep Curse (0.7 balance: was 3% and 4%). */
const CURSE = 0.015, DEEP_CURSE = 0.02;
const curseStep = (o: Unit) => (hasPassive(o, 'deep-curse') ? DEEP_CURSE : CURSE);
function syncRot(b: Battle, o: Unit, t: Unit): void {
  const n = t.res.rot ?? 0;
  b.removeBuff(t, 'rot-curse');
  if (n <= 0) { b.removeDot(o, t, 'rot'); return; }
  const sec = Math.max(0.1, t.res.rotT ?? 8);
  b.setDot(o, t, { id: 'rot', total: 0.06 * b.stat(o, 'physPower') * n * sec, seconds: sec, type: 'magic', label: 'Rot', exact: true });
  const mods: Mod[] = [{ stat: 'dealLess', flat: curseStep(o) * n }];
  if (hasPassive(o, 'blight')) mods.push({ stat: 'maxHp', pct: -0.01 * n });
  b.addBuff(t, { id: 'rot-curse', mods, t: sec, power: n, debuff: true, label: `Rot ×${n}` });
}
export function addRot(b: Battle, o: Unit, t: Unit, n: number): void {
  if (!t.alive || t.side === o.side) return;
  t.res.rot = Math.min(rotMax(o), (t.res.rot ?? 0) + n);
  t.res.rotT = 8 * (1 + b.stat(o, 'dotDuration'));
  syncRot(b, o, t);
}
function rotting(b: Battle, o: Unit): number { return b.enemies(o).filter((x) => (x.res.rot ?? 0) > 0).length; }

const obsidian: CharacterDef = {
  id: 'obsidian', name: 'Obsidian', given: 'Morrigan', cls: 'str', god: 'umbra', patron: 'Chernobog', pronoun: 'she', defaultRow: 'front',
  gimmick: {
    name: 'Black Rot',
    desc: [
      'Each of her hits puts 1 Rot on the target, up to 5 stacks.',
      'Rot is a magic curse: each stack deals 6% of her physical power per second and lasts 8 s.',
      `A rotting enemy deals −${asPct(CURSE)} damage per stack.`,
      'Every 5th hit on the same enemy spreads 1 Rot to every other enemy.',
      'For every 20 Str, +2% armor per rotting enemy.',
    ],
    hooks: {
      onHit: (b, o, t, r) => {
        if (r.evaded || !t.alive) return;
        addRot(b, o, t, 1);
        t.res.obsHits = (t.res.obsHits ?? 0) + 1;
        if (t.res.obsHits % 5 === 0) {
          for (const x of b.enemies(o)) if (x !== t) addRot(b, o, x, 1);
          if (hasPassive(o, 'carrion-aegis')) b.addWard(o, b.stat(o, 'physPower') * 0.2);
        }
      },
      onTick: (b, o, dt) => {
        for (const x of b.enemies(o)) {
          if ((x.res.rot ?? 0) > 0) {
            x.res.rotT = (x.res.rotT ?? 0) - dt;
            if (x.res.rotT < -EPS) { x.res.rot = 0; syncRot(b, o, x); }
          }
        }
        // Obsidian Shell: explodes when its ward is gone or after 6 s.
        if ((o.res.shell ?? 0) > 0) {
          o.res.shell -= dt;
          if (o.res.shell <= 0 || o.ward <= (o.res.shellBase ?? 0)) {
            o.res.shell = 0;
            for (const x of b.enemies(o)) addRot(b, o, x, 2);
            b.log(`${o.name}'s shell explodes.`, 'skill');
          }
        }
        if ((o.res.embrace ?? 0) > 0) o.res.embrace -= dt;
      },
      onEvade: (b, o, attacker) => { if ((o.res.embrace ?? 0) > 0) addRot(b, o, attacker, 1); },
      onDotTick: (b, o, _t, dmg, d) => { if (d.id === 'rot' && hasPassive(o, 'black-blood')) b.heal(o, o, dmg * 0.15); },
      mods: (b, o) => [{ stat: 'armor', pct: 0.02 * Math.floor(strOf(o) / 20) * rotting(b, o) }],
    },
  },
  builtIns: [],
  actives: [
    active('wither', 'Wither', 10, 'Hits for 100% and adds a damage over time: 10% of physical power per second for each Rot stack on the target, for 6 s (magic).', (b, o) => {
      const t = b.pickTarget(o);
      if (!t) return false;
      const stacks = t.res.rot ?? 0;
      const r = b.hit(o, t, { pct: 1, isSkill: true });
      if (!r.evaded && t.alive && stacks > 0) b.addDot(o, t, { id: 'wither', total: 0.1 * b.stat(o, 'physPower') * stacks * 6, seconds: 6, type: 'magic', label: 'Wither' });
    }, { strand: 'Rot' }),
    active('plague-strike', 'Plague Strike', 10, 'Hits for 120%, puts 2 Rot on the target and 1 Rot on every other enemy.', (b, o) => {
      const t = b.pickTarget(o);
      if (!t) return false;
      const r = b.hit(o, t, { pct: 1.2, isSkill: true });
      if (!r.evaded) addRot(b, o, t, 2);
      for (const x of b.enemies(o)) if (x !== t) addRot(b, o, x, 1);
    }, { strand: 'Rot' }),
    active('obsidian-shell', 'Obsidian Shell', 16, 'Wards herself for 100% of physical power. When the ward breaks or 6 s are up, it explodes and puts 2 Rot on every enemy.', (b, o) => {
      o.res.shellBase = o.ward;
      b.addWard(o, b.stat(o, 'physPower'));
      o.res.shell = 6;
    }, { canUse: hasEnemies, strand: 'Rot' }),
    active('reap', 'Reap', 12, 'Deals everything the Rot on one enemy (3 stacks or more) has left to deal, at once, ×1.5. The Rot stays.', (b, o) => {
      const t = b.enemies(o).filter((x) => (x.res.rot ?? 0) >= 3).sort((a, c) => (c.res.rot ?? 0) - (a.res.rot ?? 0))[0];
      if (!t) return false;
      const d = t.dots.find((x) => x.id === 'rot' && x.src === o.uid);
      const left = d ? d.perSec * Math.max(0, d.t) : 0;
      if (left > 0) b.hit(o, t, { pct: 1, base: left * 1.5, type: 'magic', canEvade: false, noCrit: true, isSkill: true, noHooks: true });
    }, { canUse: (b, o) => b.enemies(o).some((x) => (x.res.rot ?? 0) >= 3), strand: 'Rot' }),
    active('nights-embrace', "Night's Embrace", 15, 'For 4 s, +30% evasion rating; each attack she evades puts 1 Rot on the attacker.', (b, o) => {
      b.addBuff(o, { id: 'nights-embrace', mods: [{ stat: 'evasion', pct: 0.3 }], t: 4, power: 0.3, label: "Night's Embrace" }, o);
      o.res.embrace = 4;
    }, { canUse: hasEnemies, strand: 'Shadow' }),
    active('nightmare-steed', 'Nightmare Steed', 20, 'Her horse becomes its own unit in the back row for 10 s (40% of her max HP). Every 2 s it curses a random enemy: Rot ×2 → Dread (−15%) → Mire Hex (slow 20%).', (b, o) => {
      const steed = makeUnit({
        name: 'Nightmare Steed', side: o.side, row: 'back', kind: 'summon',
        base: { ...zeroStats(), maxHp: b.maxHp(o) * 0.4, armor: b.stat(o, 'armor') * 0.5 },
        weapon: { dmg: 0, offDmg: 0, interval: 99, ranged: true, magic: false },
        lifetime: 10, owner: o.uid,
      });
      steed.hp = steed.base.maxHp;
      steed.flags.add('noBasic');
      steed.res.curseT = 2;
      steed.res.curseN = 0;
      steed.hooks.push({
        onTick: (bb, s, dt) => {
          s.res.curseT -= dt;
          if (s.res.curseT > 0) return;
          s.res.curseT = 2;
          const owner = bb.units.find((x) => x.uid === s.owner);
          const t = anyEnemy(bb, s);
          if (!t || !owner) return;
          const k = s.res.curseN++ % 3;
          if (k === 0) addRot(bb, owner, t, 2);
          else if (k === 1) bb.dread(t, 0.15, 4, owner);
          else bb.slow(t, 0.2, 4, owner, 'mire-hex');
        },
      });
      b.add(steed);
    }, { canUse: hasEnemies, strand: 'Rot' }),
  ],
  passives: [
    passive('festering', 'Festering', 'Maximum Rot +3 (5 → 8).', {}, { strand: 'Rot' }),
    passive('black-blood', 'Black Blood', 'Heals for 15% of the Rot damage she deals.', {}, { strand: 'Rot' }),
    passive('deep-curse', 'Deep Curse', `The curse becomes −${asPct(DEEP_CURSE)} enemy damage per stack (instead of −${asPct(CURSE)}).`, {}, { strand: 'Rot' }),
    passive('final-rot', 'Final Rot', "Enemies that die with Rot on them can't be raised or reassemble (Gravediggers, the Hollow King, Slag Golems).", {}, { strand: 'Rot', map: true }),
    passive('blight', 'Blight', "Rot also lowers the enemy's max HP by 1% per stack while it lasts.", {}, { strand: 'Rot', map: true }),
    passive('carrion-aegis', 'Carrion Aegis', 'Each Rot spread (every 5th hit) also gives her a ward worth 20% of physical power.', {}, { strand: 'Rot' }),
  ],
  startGear: { main: 'mace', off: 'shield', armor: 'plate' },
};

export const CHARACTERS: Record<string, CharacterDef> = {
  ravager, pistoleer, zealot, obsidian,
  ...Object.fromEntries(ROSTER1.map((d) => [d.id, d])),
  ...Object.fromEntries(ROSTER2.map((d) => [d.id, d])),
};
export const CHARACTER_ORDER = ['ravager', 'pistoleer', 'zealot', 'obsidian', 'wildwalker', 'rustmancer', 'justiciar', 'stalker', 'augur', 'ironclad', 'penitent', 'marrow'];

/** The four gods: theme and name (characters.md → God names). */
/** The 4 domains. `theme` is the domain's name; its gods are each follower's `patron`. */
export const GODS: Record<string, { theme: string }> = {
  primal: { theme: 'Primal' },
  machina: { theme: 'Machina' },
  devotion: { theme: 'Devotion' },
  umbra: { theme: 'Umbra' },
};

/** The 3 gods who share a domain, in the order their followers join. */
export const domainGods = (god: string): string[] => CHARACTER_ORDER.map((id) => CHARACTERS[id]).filter((d) => d.god === god).map((d) => d.patron);

export const PRONOUNS = { he: 'he/him', she: 'she/her', they: 'they/them', it: 'it/its' } as const;
