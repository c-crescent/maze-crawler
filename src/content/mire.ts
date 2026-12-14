// The Mire (regions.md: 1. Mire) and enemy base stats (combat.md: Base stats, tier 1).
import type { Battle, Unit } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import { depthFactor } from '../sim/formulas';
import type { Rng } from '../sim/rng';

export type Role = 'bruiser' | 'tank' | 'caster' | 'archer' | 'special';

interface RoleStats { hp: number; atk: number; interval: number; armor: number; evasion: number; mr: number; magic?: boolean; ranged?: boolean }
export const ROLE_STATS: Record<Role, RoleStats> = {
  bruiser: { hp: 300, atk: 8, interval: 2, armor: 20, evasion: 10, mr: 0 },
  tank: { hp: 500, atk: 5, interval: 2, armor: 60, evasion: 5, mr: 0 },
  caster: { hp: 180, atk: 10, interval: 3, armor: 10, evasion: 0, mr: 20, magic: true, ranged: true },
  archer: { hp: 200, atk: 7, interval: 2, armor: 10, evasion: 20, mr: 0, ranged: true },
  special: { hp: 250, atk: 7, interval: 2, armor: 15, evasion: 10, mr: 0 },
};

export const MULT = {
  elite: { hp: 2.5, dmg: 1.5 },
  boss: { hp: 6, dmg: 1.5 },
  warden: { hp: 15, dmg: 2.5 },
};

/** Enemy crit chance (not set in the GDD; placeholder). */
const ENEMY_CRIT = 0.05;

export interface EnemyOpts { tier: number; hpMult?: number; dmgMult?: number }

function enemy(name: string, role: Role, row: 'front' | 'back', o: EnemyOpts, over: Partial<RoleStats> = {}): Unit {
  const s = { ...ROLE_STATS[role], ...over };
  const f = depthFactor(o.tier);
  const base = zeroStats();
  base.maxHp = Math.round(s.hp * f * (o.hpMult ?? 1));
  base.armor = s.armor * f;
  base.evasion = s.evasion * f;
  base.mr = s.mr * f;
  base.crit = ENEMY_CRIT;
  const u = makeUnit({
    name, side: 1, row, kind: 'enemy', role, base,
    weapon: { dmg: s.atk * f * (o.dmgMult ?? 1), offDmg: 0, interval: s.interval, ranged: !!s.ranged, magic: !!s.magic },
  });
  u.hp = base.maxHp;
  return u;
}

const atk = (u: Unit) => u.weapon.dmg;

// ---------------- the family ----------------
export function bogBrute(o: EnemyOpts): Unit {
  const u = enemy('Bog Brute', 'bruiser', 'front', o);
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive && r.dmg) b.addDot(me, t, { id: 'brute-bleed', total: atk(me) * 0.2, seconds: 4, type: 'phys', label: 'Bleed' }); },
  });
  return u;
}
export function mudback(o: EnemyOpts): Unit {
  const u = enemy('Mudback', 'tank', 'front', o);
  u.hooks.push({
    onHitTaken: (b, me) => { if (me.alive && b.rng.chance(0.2)) b.addBuff(me, { id: 'mud', mods: [{ stat: 'armor', pct: 0.3 }], t: 3, power: 0.3, label: 'Caked in mud' }); },
  });
  return u;
}
export function fenWitch(o: EnemyOpts): Unit {
  const u = enemy('Fen Witch', 'caster', 'back', o);
  u.hooks.push({
    basicAttack: (b, me) => {
      for (const t of b.frontRow(0)) b.addDot(me, t, { id: 'poison-cloud', total: atk(me), seconds: 4, type: 'magic', label: 'Poison cloud' });
      return true;
    },
  });
  return u;
}
export function thornArcher(o: EnemyOpts): Unit {
  const u = enemy('Thorn Archer', 'archer', 'back', o);
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'thorn-poison', total: atk(me) * 0.3, seconds: 4, type: 'magic', label: 'Poison' }); },
  });
  return u;
}
export function leechSwarm(o: EnemyOpts): Unit {
  const u = enemy('Leech Swarm', 'special', 'front', o, { hp: 120, atk: 4, interval: 1.5, armor: 0, evasion: 15 });
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'leech', total: atk(me), seconds: 4, type: 'phys', label: 'Leeches' }); },
    onDotTick: (b, me, _t, dmg) => { b.heal(me, me, dmg); },
  });
  return u;
}
export function bloater(o: EnemyOpts): Unit {
  const u = enemy('Bloater', 'special', 'front', o, { hp: 250, atk: 6, armor: 5, evasion: 0 });
  u.hooks.push({
    onDeath: (b, me) => {
      b.log('The Bloater bursts!', 'warn');
      for (const t of b.frontRow(0)) b.addDot(me, t, { id: 'bloater', total: atk(me) * 3, seconds: 6, type: 'magic', label: 'Burst poison' });
    },
  });
  return u;
}

const FAMILY: { make: (o: EnemyOpts) => Unit; w: number }[] = [
  { make: bogBrute, w: 3 }, { make: mudback, w: 2 }, { make: fenWitch, w: 2 },
  { make: thornArcher, w: 2 }, { make: leechSwarm, w: 1 }, { make: bloater, w: 1 },
];

// ---------------- elites ----------------
type EliteMod = 'hasted' | 'armored' | 'vampiric';
const ELITE_MODS: EliteMod[] = ['hasted', 'armored', 'vampiric'];

function makeElite(rng: Rng, o: EnemyOpts): Unit {
  const make = rng.weighted(FAMILY.map((f) => ({ item: f.make, w: f.w })));
  const u = make({ ...o, hpMult: MULT.elite.hp, dmgMult: MULT.elite.dmg });
  u.flags.add('elite');
  // Toxic: the Mire's elite modifier. Every hit adds a poison.
  u.hooks.push({ onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'toxic', total: atk(me) * 0.3, seconds: 4, type: 'magic', label: 'Toxic' }); } });
  const mod = rng.pick(ELITE_MODS);
  if (mod === 'hasted') u.base.haste = 0.25;
  if (mod === 'armored') u.base.armor *= 1.5;
  if (mod === 'vampiric') u.hooks.push({ onHit: (b, me, _t, r) => { if (r.dmg) b.heal(me, me, r.dmg * 0.2); } });
  u.name = `${cap(mod)} Toxic ${u.name}`;
  return u;
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------------- boss and Warden ----------------
/** Mire Mother (EI b): Flood damage per second per stack × depth factor; Leech calls stop at this many enemies. */
const FLOOD_PER_STACK = 1.0;
const MOTHER_ENEMY_CAP = 6;
/** Flood starts below this HP fraction (EJ d). */
const FLOOD_AT = 0.3;
export function mireMother(o: EnemyOpts): Unit {
  const u = enemy('Mire Mother', 'bruiser', 'front', { ...o, hpMult: MULT.boss.hp, dmgMult: MULT.boss.dmg });
  u.boss = true;
  // A skill (EM a): silence and stun pause it, slow stretches it, Toll of Silence delays it.
  u.skills.push({
    cd: 12,
    def: {
      id: 'leech-call', name: 'Leech Call', kind: 'active', cd: 12,
      desc: 'Calls in 2 Leech Swarms, unless 6 enemies are already up.',
      use: (b, me) => {
        if (b.side(1).length < MOTHER_ENEMY_CAP) {
          for (let i = 0; i < 2; i++) b.add(leechSwarm({ tier: o.tier }));
          b.log('The Mire Mother calls in Leech Swarms.', 'warn');
        }
        void me;
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      if (!me.res.flood && b.hpFrac(me) < FLOOD_AT) {
        me.res.flood = 1;
        me.res.floodT = 0;
        b.log('The Mire Mother floods the field!', 'warn');
      }
      if (me.res.flood) {
        me.res.floodT -= dt;
        if (me.res.floodT <= 0) {
          me.res.floodT = 5;
          me.res.floodN = (me.res.floodN ?? 0) + 1;
          for (const t of b.side(0)) {
            t.dots = t.dots.filter((d) => d.id !== 'flood');
            b.addDot(me, t, { id: 'flood', total: FLOOD_PER_STACK * depthFactor(o.tier) * me.res.floodN * 999, seconds: 999, type: 'magic', label: `Flood ×${me.res.floodN}` });
          }
        }
      }
    },
  });
  return u;
}

export function drownedTitan(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = MULT.warden.hp * (o.firstRun ? 3 : 1);
  const u = enemy('The Drowned Titan', 'bruiser', 'front', { ...o, hpMult, dmgMult: MULT.warden.dmg });
  u.boss = true;
  u.flags.add('warden');
  u.res.riseT = o.firstRun ? 0 : 30;
  const toxinPerStack = 1.5 * depthFactor(o.tier);
  const setToxin = (b: Battle, me: Unit, t: Unit, n: number) => {
    t.res.toxin = Math.min(10, n);
    t.dots = t.dots.filter((d) => d.id !== 'toxin');
    if (t.res.toxin > 0) b.addDot(me, t, { id: 'toxin', total: toxinPerStack * t.res.toxin * 999, seconds: 999, type: 'magic', label: `Toxin ×${t.res.toxin}` });
  };
  // A skill (EM a): silence and stun pause it, slow stretches it, Toll of Silence delays it.
  u.skills.push({
    cd: 12,
    def: {
      id: 'engulf', name: 'Engulf', kind: 'active', cd: 12,
      desc: 'Drags the front-row member with the most HP under: stunned 2 s and +3 Toxin.',
      use: (b, me) => {
        const t = b.highestHp(b.frontRow(0));
        if (!t) return false;
        b.stunUnit(t, 2, undefined);
        setToxin(b, me, t, (t.res.toxin ?? 0) + 3);
        b.log(`The Titan engulfs ${t.name}!`, 'warn');
      },
    },
  });
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive) setToxin(b, me, t, (t.res.toxin ?? 0) + 1); },
    onTick: (b, me, dt) => {
      // Cleansed targets lose their Toxin count too.
      for (const t of b.side(0)) if ((t.res.toxin ?? 0) > 0 && !t.dots.some((d) => d.id === 'toxin')) t.res.toxin = 0;
      for (const thr of [0.66, 0.33]) {
        const key = `bloat${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < 2; i++) b.add(bloater({ tier: o.tier }));
          b.log('The Titan spits out Bloaters.', 'warn');
        }
      }
      me.res.riseT -= dt;
      if (me.res.riseT <= 0) {
        me.res.riseT = 30;
        me.res.rise = (me.res.rise ?? 0) + 1;
        for (const t of b.side(0)) b.addBuff(t, { id: 'rising-water', mods: [{ stat: 'dotTaken', flat: 0.1 * me.res.rise }], t: Infinity, power: me.res.rise, debuff: true, label: `Rising Water ×${me.res.rise}` });
        b.log('The water rises.', 'warn');
      }
    },
  });
  return u;
}

// ---------------- encounters ----------------
export type EncounterKind = 'fight' | 'elite' | 'boss' | 'warden';

export function mireEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false): Unit[] {
  const o = { tier };
  const pickNormal = () => rng.weighted(FAMILY.map((f) => ({ item: f.make, w: f.w })))(o);
  let list: Unit[] = [];
  if (kind === 'fight') {
    const n = rng.int(3, 5);
    for (let i = 0; i < n; i++) {
      const u = pickNormal();
      list.push(u);
      if (u.name === 'Leech Swarm' && i + 1 < n) { list.push(leechSwarm(o)); i++; } // swarms come in pairs
    }
    if (!list.some((u) => u.row === 'front')) list[0] = bogBrute(o);
  } else if (kind === 'elite') {
    list = [makeElite(rng, o), pickNormal(), pickNormal()];
  } else if (kind === 'boss') {
    list = [mireMother(o), pickNormal(), pickNormal()];
  } else {
    list = [drownedTitan({ ...o, firstRun }), bogBrute(o), bogBrute(o)];
  }
  return list;
}

export const MIRE = {
  id: 'mire',
  name: 'Mire',
  rule: 'Damage over time +25%, for both sides.',
  dotMult: 1.25,
  boss: 'Mire Mother',
  warden: 'The Drowned Titan',
};
