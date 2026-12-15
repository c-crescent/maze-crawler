// The Foundry (regions.md: 2. Foundry). Numbers are 0.3 placeholders in tuning.ts (T.foundry).
import type { Battle, Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { AURA_T, enemy, makeElite, normalFight, pickFamily, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

const F = () => T.foundry;

/** Every Foundry enemy is a machine, so Repair Bots can fix it. */
const machine = (u: Unit) => { u.flags.add('machine'); return u; };

// ---------------- the family ----------------
export function hammerDrone(o: EnemyOpts): Unit {
  const u = machine(enemy('Hammer Drone', 'bruiser', 'front', o));
  u.hooks.push({
    basicAttack: (b, me) => {
      const t = b.pickTarget(me);
      if (!t) return true;
      me.res.hammer = (me.res.hammer ?? 0) + 1;
      const slam = me.res.hammer % F().hammerEvery === 0;
      b.hit(me, t, { pct: slam ? F().hammerSlam : 1, canEvade: !slam, tag: 'basic' });
      if (slam) b.log(`The Hammer Drone slams ${t.name}.`);
      return true;
    },
  });
  return u;
}

export function bulwarkEngine(o: EnemyOpts): Unit {
  const u = machine(enemy('Bulwark Engine', 'tank', 'front', o));
  u.hooks.push({
    onTick: (b, me) => {
      for (const a of b.backRow(me.side)) b.addBuff(a, { id: 'bulwark', mods: [{ stat: 'armor', pct: F().bulwarkArmor }], t: AURA_T, power: F().bulwarkArmor, label: 'Bulwark' });
    },
  });
  return u;
}

export function arcCoil(o: EnemyOpts): Unit {
  const u = machine(enemy('Arc Coil', 'caster', 'back', o));
  u.hooks.push({
    basicAttack: (b, me) => {
      const first = b.pickTarget(me);
      if (!first) return true;
      const rest = b.rng.shuffle(b.enemies(me).filter((x) => x !== first && b.targetable(x)));
      let p = 1;
      for (const t of [first, ...rest].slice(0, F().arcTargets)) {
        b.hit(me, t, { pct: p, type: 'magic', tag: 'basic' });
        p *= F().arcFalloff;
      }
      return true;
    },
  });
  return u;
}

export function rivetGunner(o: EnemyOpts): Unit {
  const u = machine(enemy('Rivet Gunner', 'archer', 'back', o, { ...F().rivet, ranged: true }));
  u.hooks.push({
    onHit: (b, _me, t, r) => {
      if (r.evaded || !t.alive) return;
      t.res.rivet = Math.min(F().rivetStacks, (b.hasBuff(t, 'rivet') ? t.res.rivet ?? 0 : 0) + 1);
      b.removeBuff(t, 'rivet');
      b.addBuff(t, { id: 'rivet', mods: [{ stat: 'armor', pct: -F().rivetShred * t.res.rivet }], t: F().rivetSeconds, power: t.res.rivet, debuff: true, label: `Rivets ×${t.res.rivet}` });
    },
  });
  return u;
}

export function repairBot(o: EnemyOpts): Unit {
  const u = machine(enemy('Repair Bot', 'special', 'back', o, { ...F().repairBot, ranged: true }));
  const mostDamaged = (b: Battle, me: Unit) => b.lowestHp(b.side(me.side).filter((x) => x.flags.has('machine') && x.hp < b.maxHp(x)));
  u.skills.push({
    cd: F().repairEvery,
    def: {
      id: 'repair', name: 'Repair', kind: 'active', cd: F().repairEvery,
      desc: 'Repairs the most damaged machine for 10% of max HP.',
      canUse: (b, me) => !!mostDamaged(b, me),
      use: (b, me) => {
        const t = mostDamaged(b, me);
        if (!t) return false;
        b.heal(me, t, b.maxHp(t) * F().repairShare);
      },
    },
  });
  return u;
}

export function scrapGolem(o: EnemyOpts): Unit {
  const u = machine(enemy('Scrap Golem', 'special', 'front', o, { ...F().scrapGolem }));
  u.hooks.push({
    onDeath: (b, me) => {
      // The first time it's killed, it pulls itself back together (not after Final Rot).
      if (me.res.reassembled || me.flags.has('noRaise') || me.flags.has('dissolved')) return;
      me.res.reassembled = 1;
      b.revive(me, F().golemReassemble);
      b.log('The Scrap Golem pulls itself back together.', 'warn');
    },
  });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = F().familyWeights;
  return [
    { make: hammerDrone, w: w.hammerDrone }, { make: bulwarkEngine, w: w.bulwarkEngine }, { make: arcCoil, w: w.arcCoil },
    { make: rivetGunner, w: w.rivetGunner }, { make: repairBot, w: w.repairBot }, { make: scrapGolem, w: w.scrapGolem },
  ];
};

// Overclocked: the Foundry's elite modifier.
const overclocked = (u: Unit) => { u.base.haste += F().overclockedHaste; };

// ---------------- boss and Warden ----------------
export function greatFurnace(o: EnemyOpts): Unit {
  const u = machine(enemy('The Great Furnace', 'tank', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg }));
  u.boss = true;
  // A skill: stun and silence hold the heat, slow stretches it.
  u.skills.push({
    cd: F().furnaceWaveCd,
    def: {
      id: 'heat-wave', name: 'Heat Wave', kind: 'active', cd: F().furnaceWaveCd,
      desc: 'A heat wave hits the whole party (magic). Then it vents for 3 s and takes +50% damage.',
      use: (b, me) => {
        for (const t of b.enemies(me)) b.hit(me, t, { pct: F().furnaceWave, type: 'magic', aoe: true, isSkill: true });
        b.addBuff(me, { id: 'vent', mods: [{ stat: 'takenPct', flat: F().furnaceVentTaken }], t: F().furnaceVentSeconds, power: 1, debuff: true, label: 'Venting' });
        b.log('The Furnace vents. Strike now!', 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me) => {
      if (!me.res.bots && b.hpFrac(me) < F().furnaceBotsAt) {
        me.res.bots = 1;
        for (let i = 0; i < 2; i++) b.add(repairBot({ tier: o.tier, step: o.step }));
        b.log('The Furnace calls in Repair Bots.', 'warn');
      }
    },
  });
  return u;
}

/**
 * The Iron Colossus (Warden; Claude's draft, Q1 b): front row, with 2 Hammer Drones.
 * Plating (+60% armor, stripped 5% per crit taken), Piston Slam (a skill on the front row),
 * Assembly Line (2 Scrap Golems at 66% and 33%), Overheat (the soft time limit: +15% haste every 30 s).
 */
export function ironColossus(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = machine(enemy('The Iron Colossus', 'tank', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg }));
  u.boss = true;
  u.flags.add('warden');
  u.res.plating = F().colossusPlating;
  u.res.heatT = o.firstRun ? 0 : F().colossusOverheatEvery;
  u.skills.push({
    cd: F().colossusSlamCd,
    def: {
      id: 'piston-slam', name: 'Piston Slam', kind: 'active', cd: F().colossusSlamCd,
      desc: "Hits every party member in the front row for 150%; it can't be evaded.",
      use: (b, me) => {
        const row = b.frontRow(0);
        if (!row.length) return false;
        for (const t of row) b.hit(me, t, { pct: F().colossusSlam, aoe: true, canEvade: false, isSkill: true });
        b.log('The Colossus slams the front row.', 'warn');
      },
    },
  });
  u.hooks.push({
    mods: (_b, me) => [{ stat: 'armor', pct: me.res.plating ?? 0 }],
    onHitTaken: (_b, me, _s, r) => { if (r.crit && me.res.plating > 0) me.res.plating = Math.max(0, me.res.plating - F().colossusPlatingPerCrit); },
    onTick: (b, me, dt) => {
      for (const thr of [0.66, 0.33]) {
        const key = `golems${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < 2; i++) b.add(scrapGolem({ tier: o.tier, step: o.step }));
          b.log('The Colossus assembles Scrap Golems.', 'warn');
        }
      }
      me.res.heatT -= dt;
      if (me.res.heatT <= 0) {
        me.res.heatT = F().colossusOverheatEvery;
        me.res.heat = (me.res.heat ?? 0) + 1;
        b.removeBuff(me, 'overheat');
        b.addBuff(me, { id: 'overheat', mods: [{ stat: 'haste', flat: F().colossusOverheatHaste * me.res.heat }], t: Infinity, power: me.res.heat, label: `Overheat ×${me.res.heat}` });
        b.log('The Colossus runs hotter.', 'warn');
      }
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function foundryEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => pickFamily(rng, FAMILY())(o);
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), hammerDrone);
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Overclocked', (u) => { machine(u); overclocked(u); }, ['hasted']), pickNormal(), pickNormal()];
  if (kind === 'boss') return [greatFurnace(o), pickNormal(), pickNormal()];
  return [ironColossus({ ...o, firstRun }), hammerDrone(o), hammerDrone(o)];
}

