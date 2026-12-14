// The Sanctum (regions.md: 5. Sanctum). Numbers are 0.4 placeholders in tuning.ts (T.sanctum).
// The region rule, Judgment, runs inside the battle (BattleOptions.judgmentEvery).
import type { Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { enemy, makeElite, normalFight, pickFamily, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

const S = () => T.sanctum;

const controlled = (u: Unit) => u.stun > 0 || u.silence > 0 || u.disarm > 0 || u.buffs.some((b) => b.status === 'slow');

// ---------------- the family ----------------
export function templeGuard(o: EnemyOpts): Unit {
  const u = enemy('Temple Guard', 'bruiser', 'front', o);
  // Wrath: while stunned, slowed or silenced, and for 4 s afterwards, +30% damage.
  u.hooks.push({
    onTick: (b, me) => {
      if (controlled(me)) b.addBuff(me, { id: 'temple-wrath', mods: [{ stat: 'dmgPct', flat: S().wrath }], t: S().wrathSeconds, power: S().wrath, label: 'Wrath' });
    },
  });
  return u;
}

export function ironSaint(o: EnemyOpts): Unit {
  const u = enemy('Iron Saint', 'tank', 'front', o);
  u.flags.add('controlImmune');
  u.skills.push({
    cd: S().rebukeCd,
    def: {
      id: 'rebuke', name: 'Rebuke', kind: 'active', cd: S().rebukeCd,
      desc: "The party's front row must target it for 3 s.",
      use: (b, me) => {
        const row = b.frontRow(0);
        if (!row.length) return false;
        for (const a of row) b.addTaunt(me, S().rebukeSeconds, a);
        b.log('The Iron Saint rebukes the front row.');
      },
    },
  });
  return u;
}

/** The party member whose skills come back fastest (the average cooldown of their skills). */
function quickestCaster(list: Unit[]): Unit | undefined {
  let best: Unit | undefined;
  let bestCd = Infinity;
  for (const x of list) {
    const cds = x.skills.filter((s) => !s.builtIn && s.def.cd).map((s) => s.def.cd!);
    if (!cds.length) continue;
    const avg = cds.reduce((a, c) => a + c, 0) / cds.length;
    if (avg < bestCd) { bestCd = avg; best = x; }
  }
  return best;
}

export function silencer(o: EnemyOpts): Unit {
  const u = enemy('Silencer', 'caster', 'back', o);
  u.skills.push({
    cd: S().silencerCd * 0.5,
    def: {
      id: 'silence', name: 'Silence', kind: 'active', cd: S().silencerCd,
      desc: 'Silences the party member whose skills have the shortest cooldowns for 2 s.',
      use: (b, me) => {
        const t = quickestCaster(b.enemies(me).filter((x) => x.kind === 'hero' && x.silence <= 0 && b.targetable(x, me)));
        if (!t) return false;
        if (b.silenceUnit(t, S().silencerSeconds)) b.log(`The Silencer silences ${t.name}.`);
      },
    },
  });
  return u;
}

export function chainbow(o: EnemyOpts): Unit {
  const u = enemy('Chainbow', 'archer', 'back', o);
  u.hooks.push({
    onHit: (b, _me, t, r) => {
      if (r.evaded || !t.alive) return;
      t.res.chainN = Math.min(S().chainStacks, (b.hasBuff(t, 'chainbow') ? t.res.chainN ?? 0 : 0) + 1);
      b.removeBuff(t, 'chainbow');
      b.slow(t, S().chainSlow * t.res.chainN, S().chainSeconds, undefined, 'chainbow');
    },
  });
  return u;
}

export function bellRinger(o: EnemyOpts): Unit {
  const u = enemy('Bell-Ringer', 'special', 'back', o);
  u.skills.push({
    cd: S().bellCd,
    def: {
      id: 'toll', name: 'Toll', kind: 'active', cd: S().bellCd,
      desc: '+2 s to every party skill on cooldown.',
      use: (b, me) => {
        const foes = b.enemies(me);
        if (!foes.some((x) => x.skills.some((s) => s.cd > 0))) return false;
        for (const x of foes) for (const s of x.skills) if (s.cd > 0) s.cd += S().bellAdd;
        b.log('The bell tolls. The party\'s skills slow.');
      },
    },
  });
  return u;
}

export function martyr(o: EnemyOpts): Unit {
  const u = enemy('Martyr', 'special', 'front', o);
  u.hooks.push({
    onDeath: (b, me) => {
      for (const a of b.side(me.side)) {
        b.heal(undefined, a, b.maxHp(a) * S().martyrHeal);
        a.res.ccImmuneT = S().martyrImmune;
        b.addBuff(a, { id: 'martyr-blessing', mods: [], t: S().martyrImmune, power: 1, label: "Martyr's blessing: immune to control" });
      }
      b.log('The Martyr falls, and the faithful are blessed.', 'warn');
    },
  });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = S().familyWeights;
  return [
    { make: templeGuard, w: w.templeGuard }, { make: ironSaint, w: w.ironSaint }, { make: silencer, w: w.silencer },
    { make: chainbow, w: w.chainbow }, { make: bellRinger, w: w.bellRinger }, { make: martyr, w: w.martyr },
  ];
};

// Unyielding: the Sanctum's elite modifier. Control on it lasts half as long.
const unyielding = (u: Unit) => { u.flags.add('controlHalf'); };

// ---------------- boss and Warden ----------------
export type VerdictKind = 'silence' | 'stillness';
export const VERDICTS: VerdictKind[] = ['silence', 'stillness'];

export function arbiter(o: EnemyOpts): Unit {
  const u = enemy('The Arbiter', 'tank', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg });
  u.boss = true;
  u.skills.push({
    cd: S().verdictCd,
    def: {
      id: 'verdict', name: 'Verdict', kind: 'active', cd: S().verdictCd,
      desc: "Announces a Verdict 3 s ahead. Silence: the party can't use skills for 3 s. Stillness: the party's basic attacks stop for 3 s.",
      use: (b, me) => {
        const k = b.rng.int(0, 1);
        me.res.verdict = k + 1;
        me.res.verdictT = S().verdictWarn;
        b.log(`The Arbiter announces a Verdict: ${k === 0 ? 'Silence' : 'Stillness'}, in ${S().verdictWarn} s.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      if ((me.res.verdictT ?? 0) > 0) {
        me.res.verdictT -= dt;
        if (me.res.verdictT <= 0) {
          const kind = VERDICTS[(me.res.verdict ?? 1) - 1];
          me.res.verdict = 0;
          for (const x of b.side(0)) {
            if (kind === 'silence') b.silenceUnit(x, S().verdictSeconds);
            else b.disarmUnit(x, S().verdictSeconds);
          }
          b.log(kind === 'silence' ? 'Verdict: Silence. The party cannot use skills.' : 'Verdict: Stillness. The party cannot attack.', 'warn');
        }
      }
      if (!me.res.fast && b.hpFrac(me) < S().arbiterFastAt) {
        me.res.fast = 1;
        b.judgmentEvery = S().arbiterFastEvery;
        b.judgmentT = Math.min(b.judgmentT, S().arbiterFastEvery);
        b.log('The Arbiter quickens Judgment.', 'warn');
      }
    },
  });
  return u;
}

/**
 * The High Inquisitor (Warden; Claude's draft, Q1 a): front row, with 2 Temple Guards.
 * Sentence (a skill: stuns the top damage dealer, who then takes more damage), Choir (2 Martyrs at
 * 66% and 33%), Inquisition (the soft time limit: Judgment stuns 0.5 s longer every 30 s).
 */
export function highInquisitor(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = enemy('The High Inquisitor', 'bruiser', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg });
  u.boss = true;
  u.flags.add('warden');
  u.res.inqT = o.firstRun ? 0 : S().inquisitionEvery;
  u.skills.push({
    cd: S().inquisitorSentenceCd,
    def: {
      id: 'sentence', name: 'Sentence', kind: 'active', cd: S().inquisitorSentenceCd,
      desc: 'The party member who has dealt the most damage is stunned for 2 s, then takes +25% damage for 5 s.',
      use: (b, me) => {
        const t = b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x, me)).sort((a, c) => c.dmgDealt - a.dmgDealt)[0];
        if (!t) return false;
        b.stunUnit(t, S().inquisitorSentenceStun);
        b.addBuff(t, { id: 'sentenced', mods: [{ stat: 'takenPct', flat: S().inquisitorSentenceTaken }], t: S().inquisitorSentenceStun + S().inquisitorSentenceSeconds, power: 1, debuff: true, label: 'Sentenced' });
        b.log(`The Inquisitor sentences ${t.name}.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      for (const thr of [0.66, 0.33]) {
        const key = `choir${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < S().inquisitorMartyrs; i++) b.add(martyr({ tier: o.tier, step: o.step }));
          b.log('A choir of Martyrs steps forward.', 'warn');
        }
      }
      if (me.res.inqT > 0) {
        me.res.inqT -= dt;
        if (me.res.inqT <= 0) {
          me.res.inqT = S().inquisitionEvery;
          b.judgmentStun += S().inquisitionStep;
          b.log(`The Inquisition tightens: Judgment now stuns for ${b.judgmentStun.toFixed(1)} s.`, 'warn');
        }
      }
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function sanctumEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => pickFamily(rng, FAMILY())(o);
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), templeGuard);
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Unyielding', unyielding), pickNormal(), pickNormal()];
  if (kind === 'boss') return [arbiter(o), pickNormal(), pickNormal()];
  return [highInquisitor({ ...o, firstRun }), templeGuard(o), templeGuard(o)];
}
