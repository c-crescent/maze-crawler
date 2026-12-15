// The Wildwood (regions.md: 4. Wildwood). Numbers are 0.4 placeholders in tuning.ts (T.wildwood).
import type { Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { AURA_T, atk, enemy, makeElite, normalFight, pickFamily, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

const W = () => T.wildwood;

/** Every Wildwood enemy is a beast (the Hunt-Marker's mark and the Thornspeaker's heal read it). */
const beast = (u: Unit) => { u.flags.add('beast'); return u; };

// ---------------- the family ----------------
export function direWolf(o: EnemyOpts): Unit {
  const u = beast(enemy('Dire Wolf', 'bruiser', 'front', o));
  u.flags.add('dire-wolf');
  // Pack: +10% damage for each other Dire Wolf still standing.
  u.hooks.push({
    mods: (b, me) => {
      const n = b.side(me.side).filter((x) => x !== me && x.flags.has('dire-wolf')).length;
      return n ? [{ stat: 'dmgPct', flat: W().pack * n }] : undefined;
    },
  });
  return u;
}

export function ironhideBoar(o: EnemyOpts): Unit {
  const u = beast(enemy('Ironhide Boar', 'tank', 'front', o));
  // A skill: stun and silence hold the charge, slow stretches it.
  u.skills.push({
    cd: W().boarChargeCd,
    def: {
      id: 'boar-charge', name: 'Charge', kind: 'active', cd: W().boarChargeCd,
      desc: 'Charges the party member in front of it: a hit, and a 1 s stun.',
      use: (b, me) => {
        const front = b.frontRow(0).filter((x) => b.targetable(x, me));
        const t = b.tauntTarget(me, front) ?? (front.length ? b.rng.pick(front) : undefined);
        if (!t) return false;
        const r = b.hit(me, t, { pct: W().boarCharge, isSkill: true });
        if (!r.evaded && t.alive) b.stunUnit(t, W().boarStun);
        b.log(`The Ironhide Boar charges ${t.name}.`);
      },
    },
  });
  return u;
}

export function thornspeaker(o: EnemyOpts): Unit {
  const u = beast(enemy('Thornspeaker', 'caster', 'back', o));
  u.flags.add('ownAim').add('noHits'); // only damage over time, on random members
  // Brambles replace its basic attack: a damage over time on 2 party members, and the beasts heal a little.
  u.hooks.push({
    basicAttack: (b, me) => {
      const foes = b.rng.shuffle(b.enemies(me).filter((x) => b.targetable(x, me))).slice(0, W().brambleTargets);
      for (const t of foes) b.addDot(me, t, { id: 'brambles', total: atk(me) * W().bramble, seconds: W().brambleSeconds, type: 'magic', label: 'Brambles' });
      for (const a of b.side(me.side)) if (a.flags.has('beast') && a !== me) b.heal(me, a, atk(me) * W().brambleHeal);
      return true;
    },
  });
  return u;
}

export function huntMarker(o: EnemyOpts): Unit {
  const u = beast(enemy('Hunt-Marker', 'archer', 'back', o));
  u.skills.push({
    cd: W().markCd * 0.5,
    def: {
      id: 'hunters-mark', name: "Hunter's Mark", kind: 'active', cd: W().markCd,
      desc: 'Marks the party member dealing the most damage: every beast deals +20% damage to them for 5 s.',
      use: (b, me) => {
        const t = b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x, me)).sort((a, c) => c.dmgDealt - a.dmgDealt)[0];
        if (!t) return false;
        b.addBuff(t, { id: 'hunted', mods: [{ stat: 'takenPct', flat: W().markTaken }], t: W().markSeconds, power: W().markTaken, debuff: true, label: 'Hunted' });
        b.log(`The Hunt-Marker marks ${t.name}.`);
      },
    },
  });
  return u;
}

export function shadowPanther(o: EnemyOpts): Unit {
  const u = beast(enemy('Shadow Panther', 'special', 'front', o, { ...W().shadowPanther }));
  // Its attacks reach the party's back row.
  u.hooks.push({
    basicAttack: (b, me) => {
      const foes = b.enemies(me).filter((x) => b.targetable(x, me));
      const back = foes.filter((x) => x.row === 'back');
      const t = b.tauntTarget(me, foes) ?? b.marksmanTarget(me, foes) ?? (back.length ? b.rng.pick(back) : b.pickTarget(me));
      if (t) b.hit(me, t, { pct: 1, tag: 'basic' });
      return true;
    },
  });
  return u;
}

export function mossShambler(o: EnemyOpts): Unit {
  const u = beast(enemy('Moss Shambler', 'special', 'front', o, { ...W().mossShambler }));
  u.hooks.push({ onTick: (b, me, dt) => { if (me.hp < b.maxHp(me)) b.heal(me, me, b.maxHp(me) * W().shamblerRegen * dt); } });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = W().familyWeights;
  return [
    { make: direWolf, w: w.direWolf }, { make: ironhideBoar, w: w.ironhideBoar }, { make: thornspeaker, w: w.thornspeaker },
    { make: huntMarker, w: w.huntMarker }, { make: shadowPanther, w: w.shadowPanther }, { make: mossShambler, w: w.mossShambler },
  ];
};

// Alpha: the Wildwood's elite modifier. While it stands, every other enemy deals +10% damage.
const alpha = (u: Unit) => {
  u.hooks.push({
    onTick: (b, me) => {
      for (const a of b.side(me.side)) if (a !== me) b.addBuff(a, { id: 'alpha-howl', mods: [{ stat: 'dmgPct', flat: W().alpha }], t: AURA_T, power: W().alpha, label: 'Alpha' });
    },
  });
};

// ---------------- boss and Warden ----------------
export function huntLord(o: EnemyOpts): Unit {
  const u = beast(enemy('The Hunt-Lord', 'bruiser', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg }));
  u.boss = true;
  u.skills.push({
    cd: W().huntCd,
    def: {
      id: 'the-hunt', name: 'The Hunt', kind: 'active', cd: W().huntCd,
      desc: 'Every enemy focuses one party member (the lowest HP %) for 4 s.',
      use: (b, me) => {
        const t = b.lowestHp(b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x, me)));
        if (!t) return false;
        b.addTaunt(t, W().huntSeconds);
        b.addBuff(t, { id: 'the-hunt', mods: [], t: W().huntSeconds, power: 1, debuff: true, label: 'Hunted by the pack' });
        b.log(`The Hunt-Lord calls the hunt on ${t.name}.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me) => {
      if (!me.res.frenzy && b.hpFrac(me) < W().frenzyAt) {
        me.res.frenzy = 1;
        b.addBuff(me, { id: 'frenzy', mods: [{ stat: 'haste', flat: W().frenzyHaste }], t: Infinity, power: 1, label: 'Frenzy' });
        b.log('The Hunt-Lord goes into a frenzy.', 'warn');
      }
    },
  });
  return u;
}

/**
 * The Thorn Matriarch (Warden; Claude's draft, Q1 a): front row, with 2 Dire Wolves.
 * Rending Pounce (a skill: leaps on the back row), Call of the Pack (2 Dire Wolves at 66% and 33%),
 * Overgrowth (the soft time limit: she regenerates a little more every 30 s).
 */
export function thornMatriarch(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = beast(enemy('The Thorn Matriarch', 'bruiser', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg }));
  u.boss = true;
  u.flags.add('warden');
  u.res.growT = o.firstRun ? 0 : W().overgrowthEvery;
  u.skills.push({
    cd: W().matriarchPounceCd,
    def: {
      id: 'rending-pounce', name: 'Rending Pounce', kind: 'active', cd: W().matriarchPounceCd,
      desc: "Leaps at a party member in the back row: 180% that can't be evaded, and a bleed of 100% over 4 s.",
      use: (b, me) => {
        const foes = b.enemies(me).filter((x) => b.targetable(x, me));
        const back = foes.filter((x) => x.row === 'back');
        const t = back.length ? b.rng.pick(back) : b.pickTarget(me);
        if (!t) return false;
        const r = b.hit(me, t, { pct: W().matriarchPounce, canEvade: false, isSkill: true });
        if (r.dmg && t.alive) b.addDot(me, t, { id: 'rending', total: atk(me) * W().matriarchBleed, seconds: 4, type: 'phys', label: 'Bleed' });
        b.log(`The Matriarch pounces on ${t.name}.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      for (const thr of [0.66, 0.33]) {
        const key = `pack${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < W().matriarchWolves; i++) b.add(direWolf({ tier: o.tier, step: o.step }));
          b.log('The Matriarch calls the pack: Dire Wolves join the fight.', 'warn');
        }
      }
      if (me.res.growT > 0) {
        me.res.growT -= dt;
        if (me.res.growT <= 0) {
          me.res.growT = W().overgrowthEvery;
          me.res.grow = (me.res.grow ?? 0) + 1;
          b.log('The Matriarch is overgrown with new thorns.', 'warn');
        }
      }
      if (me.res.grow > 0 && me.hp < b.maxHp(me)) b.heal(me, me, b.maxHp(me) * W().overgrowthStep * me.res.grow * dt);
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function wildwoodEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => pickFamily(rng, FAMILY())(o);
  // Dire Wolves hunt in pairs, so Pack has something to count.
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), direWolf, (u) => (u.flags.has('dire-wolf') && rng.chance(0.5) ? direWolf : undefined));
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Alpha', (u) => { beast(u); alpha(u); }), pickNormal(), pickNormal()];
  if (kind === 'boss') return [huntLord(o), pickNormal(), pickNormal()];
  return [thornMatriarch({ ...o, firstRun }), direWolf(o), direWolf(o)];
}
