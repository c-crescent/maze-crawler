// The Abyss (regions.md: 6. Abyss). Numbers are 0.4 placeholders in tuning.ts (T.abyss).
import type { Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { AURA_T, enemy, makeElite, normalFight, pickFamily, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

const A = () => T.abyss;

// ---------------- the family ----------------
export function gloomfang(o: EnemyOpts): Unit {
  const u = enemy('Gloomfang', 'bruiser', 'front', o);
  // Its crits inflict Dread.
  u.hooks.push({ onHit: (b, _me, t, r) => { if (r.crit && t.alive) b.dread(t, A().dread, A().dreadSeconds); } });
  return u;
}

export function veilHulk(o: EnemyOpts): Unit {
  const u = enemy('Veil Hulk', 'tank', 'front', o);
  // Crits against it do only half their extra damage.
  u.base.critTaken = -A().hulkCritCut * (T.combat.critMult - 1);
  return u;
}

export function voidSeer(o: EnemyOpts): Unit {
  const u = enemy('Void Seer', 'caster', 'back', o);
  u.skills.push({
    cd: A().gazeCd * 0.5,
    def: {
      id: 'gaze', name: 'Gaze', kind: 'active', cd: A().gazeCd,
      desc: 'The party member with the highest evasion loses 30% of their evasion rating for 5 s.',
      use: (b, me) => {
        const foes = b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x, me));
        const t = foes.reduce<Unit | undefined>((a, x) => (!a || b.stat(x, 'evasion') > b.stat(a, 'evasion') ? x : a), undefined);
        if (!t) return false;
        b.addBuff(t, { id: 'void-gaze', mods: [{ stat: 'evasion', pct: -A().gazeCut }], t: A().gazeSeconds, power: A().gazeCut, debuff: true, label: 'Void Gaze' });
        b.log(`The Void Seer fixes its gaze on ${t.name}.`);
      },
    },
  });
  return u;
}

export function shadeArcher(o: EnemyOpts): Unit {
  const u = enemy('Shade Archer', 'archer', 'back', o, { ...A().shadeArcher });
  // Its first shot each fight is a guaranteed crit.
  u.hooks.push({
    basicAttack: (b, me) => {
      const t = b.pickTarget(me);
      if (!t) return true;
      b.hit(me, t, { pct: 1, tag: 'basic', forceCrit: !me.res.fired });
      me.res.fired = 1;
      return true;
    },
  });
  return u;
}

export function flicker(o: EnemyOpts): Unit {
  const u = enemy('Flicker', 'special', 'back', o, { ...A().flicker, ranged: true });
  // After each attack, it can't be targeted for 2 s.
  u.hooks.push({
    basicAttack: (b, me) => {
      const t = b.pickTarget(me);
      if (t) b.hit(me, t, { pct: 1, tag: 'basic' });
      // Attacking faster shortens the hide as much, so it always stays open part of the time: a Hasted and
      // Frenzied elite would otherwise attack again before its 2 s are up and never be hit.
      me.untargetable = Math.max(me.untargetable, A().flickerHide / Math.max(1, b.cdRate(me)));
      return true;
    },
  });
  return u;
}

export function mirrorShade(o: EnemyOpts): Unit {
  const u = enemy('Mirror Shade', 'special', 'front', o);
  // The first time it takes a crit, it splits off a copy with 30% of its max HP. Copies don't split.
  u.hooks.push({
    onHitTaken: (b, me, _src, r) => {
      if (!r.crit || me.res.split || me.flags.has('copy') || !me.alive) return;
      me.res.split = 1;
      const c = mirrorShade(o);
      c.flags.add('copy');
      c.name = 'Mirror Copy';
      c.base.maxHp = Math.max(1, Math.round(b.maxHp(me) * A().mirrorCopy));
      c.hp = c.base.maxHp;
      c.atkTimer = c.weapon.interval;
      b.add(c);
      b.log('The Mirror Shade splits.', 'warn');
    },
  });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = A().familyWeights;
  return [
    { make: gloomfang, w: w.gloomfang }, { make: veilHulk, w: w.veilHulk }, { make: voidSeer, w: w.voidSeer },
    { make: shadeArcher, w: w.shadeArcher }, { make: flicker, w: w.flicker }, { make: mirrorShade, w: w.mirrorShade },
  ];
};

// Umbral: the Abyss's elite modifier. +25% evasion rating.
const umbral = (u: Unit) => { u.base.evasion *= 1 + A().umbral; };

// ---------------- boss and Warden ----------------
export function lightlessOne(o: EnemyOpts): Unit {
  const u = enemy('The Lightless One', 'caster', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg });
  u.boss = true;
  u.skills.push({
    cd: A().darkCd,
    def: {
      id: 'darkness', name: 'Darkness', kind: 'active', cd: A().darkCd,
      desc: "For 5 s, the party's single-target physical attacks miss 30% of the time, and it gets +30% crit chance.",
      use: (b, me) => {
        b.blind[0] = { t: A().darkSeconds, chance: A().darkMiss };
        b.addBuff(me, { id: 'darkness', mods: [{ stat: 'crit', flat: A().darkCrit }], t: A().darkSeconds, power: 1, label: 'Darkness' });
        b.log('Darkness falls.', 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me) => {
      if (!me.res.flickers && b.hpFrac(me) < A().lightlessFlickersAt) {
        me.res.flickers = 1;
        for (let i = 0; i < 2; i++) b.add(flicker({ tier: o.tier, step: o.step }));
        b.log('The Lightless One calls in Flickers.', 'warn');
      }
    },
  });
  return u;
}

/**
 * The Void Maw (Warden; Claude's draft, Q1 a): front row, with 2 Gloomfangs.
 * Umbral Lash (a skill: magic on the 2 lowest-HP members; crits inflict Dread), Shatter (2 Mirror
 * Shades at 66% and 33%), Eclipse (the soft time limit: enemies +10% crit chance every 30 s).
 */
export function voidMaw(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = enemy('The Void Maw', 'caster', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg });
  u.boss = true;
  u.flags.add('warden');
  u.res.eclipseT = o.firstRun ? 0 : A().eclipseEvery;
  u.skills.push({
    cd: A().mawLashCd,
    def: {
      id: 'umbral-lash', name: 'Umbral Lash', kind: 'active', cd: A().mawLashCd,
      desc: 'Lashes the 2 party members with the lowest HP % for 150% magic damage. Crits inflict Dread.',
      use: (b, me) => {
        const ts = b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x, me)).sort((a, c) => b.hpFrac(a) - b.hpFrac(c)).slice(0, A().mawLashTargets);
        if (!ts.length) return false;
        for (const t of ts) {
          const r = b.hit(me, t, { pct: A().mawLash, type: 'magic', isSkill: true });
          if (r.crit && t.alive) b.dread(t, A().dread, A().dreadSeconds);
        }
        b.log('The Void Maw lashes out.', 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      for (const thr of [0.66, 0.33]) {
        const key = `shatter${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < A().mawShades; i++) b.add(mirrorShade({ tier: o.tier, step: o.step }));
          b.log('The Void Maw shatters: Mirror Shades step out.', 'warn');
        }
      }
      if (me.res.eclipseT > 0) {
        me.res.eclipseT -= dt;
        if (me.res.eclipseT <= 0) {
          me.res.eclipseT = A().eclipseEvery;
          me.res.eclipse = (me.res.eclipse ?? 0) + 1;
          b.log('The eclipse deepens.', 'warn');
        }
      }
      const n = me.res.eclipse ?? 0;
      if (n > 0) for (const a of b.side(me.side)) b.addBuff(a, { id: 'eclipse', mods: [{ stat: 'crit', flat: A().eclipseCrit * n }], t: AURA_T, power: n, label: `Eclipse ×${n}` });
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function abyssEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => pickFamily(rng, FAMILY())(o);
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), gloomfang);
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Umbral', umbral), pickNormal(), pickNormal()];
  if (kind === 'boss') return [lightlessOne(o), pickNormal(), pickNormal()];
  return [voidMaw({ ...o, firstRun }), gloomfang(o), gloomfang(o)];
}
