// The Mire (regions.md: 1. Mire) and enemy base stats (combat.md: Base stats, tier 1).
import type { Battle, Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { atk, enemy, makeElite, normalFight, power, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

// Mire numbers live in tuning.ts (T.mire).
const M = () => T.mire;
export type { EncounterKind } from './enemies';

// ---------------- the family ----------------
export function bogBrute(o: EnemyOpts): Unit {
  const u = enemy('Bog Brute', 'bruiser', 'front', o);
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive && r.dmg) b.addDot(me, t, { id: 'brute-bleed', total: atk(me) * M().bruteBleed, seconds: M().dotSeconds, type: 'phys', label: 'Bleed' }); },
  });
  return u;
}
export function mudback(o: EnemyOpts): Unit {
  const u = enemy('Mudback', 'tank', 'front', o);
  u.hooks.push({
    onHitTaken: (b, me) => { if (me.alive && b.rng.chance(M().mudChance)) b.addBuff(me, { id: 'mud', mods: [{ stat: 'armor', pct: M().mudArmor }], t: M().mudSeconds, power: M().mudArmor, label: 'Caked in mud' }); },
  });
  return u;
}
export function fenWitch(o: EnemyOpts): Unit {
  const u = enemy('Fen Witch', 'caster', 'back', o);
  u.hooks.push({
    basicAttack: (b, me) => {
      for (const t of b.frontRow(0)) b.addDot(me, t, { id: 'poison-cloud', total: atk(me), seconds: M().dotSeconds, type: 'magic', label: 'Poison cloud' });
      return true;
    },
  });
  return u;
}
export function thornArcher(o: EnemyOpts): Unit {
  const u = enemy('Thorn Archer', 'archer', 'back', o);
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'thorn-poison', total: atk(me) * M().poison, seconds: M().dotSeconds, type: 'magic', label: 'Poison' }); },
  });
  return u;
}
export function leechSwarm(o: EnemyOpts): Unit {
  const u = enemy('Leech Swarm', 'special', 'front', o, { ...M().leech });
  u.hooks.push({
    onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'leech', total: atk(me), seconds: M().dotSeconds, type: 'phys', label: 'Leeches' }); },
    onDotTick: (b, me, _t, dmg) => { b.heal(me, me, dmg); },
  });
  return u;
}
export function bloater(o: EnemyOpts): Unit {
  const u = enemy('Bloater', 'special', 'front', o, { ...M().bloater });
  u.hooks.push({
    onDeath: (b, me) => {
      b.log('The Bloater bursts!', 'warn');
      for (const t of b.frontRow(0)) b.addDot(me, t, { id: 'bloater', total: atk(me) * M().bloaterBurst, seconds: M().bloaterBurstSeconds, type: 'magic', label: 'Burst poison' });
    },
  });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = M().familyWeights;
  return [
    { make: bogBrute, w: w.bogBrute }, { make: mudback, w: w.mudback }, { make: fenWitch, w: w.fenWitch },
    { make: thornArcher, w: w.thornArcher }, { make: leechSwarm, w: w.leechSwarm }, { make: bloater, w: w.bloater },
  ];
};

// ---------------- elites ----------------
// Toxic: the Mire's elite modifier. Every hit adds a poison.
const toxic = (u: Unit) => {
  u.hooks.push({ onHit: (b, me, t, r) => { if (!r.evaded && t.alive) b.addDot(me, t, { id: 'toxic', total: atk(me) * M().poison, seconds: M().dotSeconds, type: 'magic', label: 'Toxic' }); } });
};

// ---------------- boss and Warden ----------------
export function mireMother(o: EnemyOpts): Unit {
  const u = enemy('Mire Mother', 'bruiser', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg });
  u.boss = true;
  // A skill (EM a): silence and stun pause it, slow stretches it, Toll of Silence delays it.
  u.skills.push({
    cd: M().motherCallCd,
    def: {
      id: 'leech-call', name: 'Leech Call', kind: 'active', cd: M().motherCallCd,
      desc: 'Calls in 2 Leech Swarms, unless 6 enemies are already up.',
      use: (b, me) => {
        if (b.side(1).length < M().motherEnemyCap) {
          for (let i = 0; i < 2; i++) b.add(leechSwarm({ tier: o.tier, step: o.step }));
          b.log('The Mire Mother calls in Leech Swarms.', 'warn');
        }
        void me;
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      if (!me.res.flood && b.hpFrac(me) < M().floodAt) {
        me.res.flood = 1;
        me.res.floodT = 0;
        b.log('The Mire Mother floods the field!', 'warn');
      }
      if (me.res.flood) {
        me.res.floodT -= dt;
        if (me.res.floodT <= 0) {
          me.res.floodT = M().floodEvery;
          me.res.floodN = (me.res.floodN ?? 0) + 1;
          for (const t of b.side(0)) {
            t.dots = t.dots.filter((d) => d.id !== 'flood');
            b.addDot(me, t, { id: 'flood', total: M().floodPerStack * power(o) * me.res.floodN * 999, seconds: 999, type: 'magic', label: `Flood ×${me.res.floodN}` });
          }
        }
      }
    },
  });
  return u;
}

export function drownedTitan(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = enemy('The Drowned Titan', 'bruiser', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg });
  u.boss = true;
  u.flags.add('warden');
  u.res.riseT = o.firstRun ? 0 : M().risingWaterEvery;
  const toxinPerStack = M().toxinPerStack * power(o);
  const setToxin = (b: Battle, me: Unit, t: Unit, n: number) => {
    t.res.toxin = Math.min(M().toxinMax, n);
    t.dots = t.dots.filter((d) => d.id !== 'toxin');
    if (t.res.toxin > 0) b.addDot(me, t, { id: 'toxin', total: toxinPerStack * t.res.toxin * 999, seconds: 999, type: 'magic', label: `Toxin ×${t.res.toxin}` });
  };
  // A skill (EM a): silence and stun pause it, slow stretches it, Toll of Silence delays it.
  u.skills.push({
    cd: M().titanEngulfCd,
    def: {
      id: 'engulf', name: 'Engulf', kind: 'active', cd: M().titanEngulfCd,
      desc: 'Drags the front-row member with the most HP under: stunned 2 s and +3 Toxin.',
      use: (b, me) => {
        const t = b.highestHp(b.frontRow(0));
        if (!t) return false;
        b.stunUnit(t, M().titanEngulfStun, undefined);
        setToxin(b, me, t, (t.res.toxin ?? 0) + M().titanEngulfToxin);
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
          for (let i = 0; i < 2; i++) b.add(bloater({ tier: o.tier, step: o.step }));
          b.log('The Titan spits out Bloaters.', 'warn');
        }
      }
      me.res.riseT -= dt;
      if (me.res.riseT <= 0) {
        me.res.riseT = M().risingWaterEvery;
        me.res.rise = (me.res.rise ?? 0) + 1;
        for (const t of b.side(0)) b.addBuff(t, { id: 'rising-water', mods: [{ stat: 'dotTaken', flat: M().risingWaterStep * me.res.rise }], t: Infinity, power: me.res.rise, debuff: true, label: `Rising Water ×${me.res.rise}` });
        b.log('The water rises.', 'warn');
      }
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function mireEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => rng.weighted(FAMILY().map((f) => ({ item: f.make, w: f.w })))(o);
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), bogBrute, (u) => (u.name === 'Leech Swarm' ? leechSwarm : undefined)); // swarms come in pairs
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Toxic', toxic), pickNormal(), pickNormal()];
  if (kind === 'boss') return [mireMother(o), pickNormal(), pickNormal()];
  return [drownedTitan({ ...o, firstRun }), bogBrute(o), bogBrute(o)];
}
