// The Crypt (regions.md: 3. Crypt). Numbers are 0.3 placeholders in tuning.ts (T.crypt).
import type { Battle, Unit } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';
import { enemy, makeElite, normalFight, pickFamily, type EncounterKind, type EnemyOpts, type FamilyEntry } from './enemies';

const C = () => T.crypt;

/**
 * Raise a fallen enemy as a weak zombie: a new front-row unit with a share of its max HP and its
 * attack, but none of its twists. The corpse can't be raised again, and neither can the zombie.
 */
export function raiseZombie(b: Battle, corpse: Unit): Unit | undefined {
  if (!b.raisable(corpse)) return undefined;
  corpse.flags.add('raised');
  const base = zeroStats();
  base.maxHp = Math.max(1, Math.round(b.maxHp(corpse) * C().zombieHp));
  base.armor = corpse.base.armor;
  base.evasion = corpse.base.evasion * 0.5;
  base.mr = corpse.base.mr;
  base.crit = T.enemies.crit;
  const z = makeUnit({
    name: `Risen ${corpse.name.replace(/^Risen /, '')}`, side: 1, row: 'front', kind: 'enemy', role: 'bruiser', base,
    weapon: { dmg: corpse.weapon.dmg, offDmg: 0, interval: Math.max(2, corpse.weapon.interval), ranged: false, magic: false },
  });
  z.hp = base.maxHp;
  z.flags.add('raised');
  z.flags.add('zombie');
  z.atkTimer = z.weapon.interval;
  b.add(z);
  return z;
}

// ---------------- the family ----------------
export function ghoul(o: EnemyOpts): Unit {
  const u = enemy('Ghoul', 'bruiser', 'front', o);
  u.hooks.push({
    onHit: (b, _me, t, r) => {
      if (!r.evaded && t.alive) b.addBuff(t, { id: 'gnaw', mods: [{ stat: 'healRecv', flat: C().gnaw }], t: C().gnawSeconds, power: -C().gnaw, debuff: true, label: 'Gnawed' });
    },
  });
  return u;
}

export function boneKnight(o: EnemyOpts): Unit {
  const u = enemy('Bone Knight', 'tank', 'front', o);
  u.blocks = [{ every: C().boneShieldEvery, cd: 0 }];
  return u;
}

export function lichAcolyte(o: EnemyOpts): Unit {
  const u = enemy('Lich Acolyte', 'caster', 'back', o);
  u.hooks.push({ onHit: (b, me, _t, r) => { if (r.dmg) b.heal(me, me, r.dmg * C().drain); } });
  return u;
}

export function graveArcher(o: EnemyOpts): Unit {
  const u = enemy('Grave Archer', 'archer', 'back', o);
  u.flags.add('ownAim');
  u.hooks.push({
    basicAttack: (b, me) => {
      // Already aims at the lowest HP %, so Marksman would do nothing (B9 a).
      const foes = b.enemies(me).filter((x) => b.targetable(x));
      const t = b.tauntTarget(me, foes) ?? b.lowestHp(foes);
      if (t) b.hit(me, t, { pct: 1, tag: 'basic' });
      return true;
    },
  });
  return u;
}

export function wailingSpirit(o: EnemyOpts): Unit {
  const u = enemy('Wailing Spirit', 'special', 'back', o, { ...C().wailingSpirit });
  u.skills.push({
    cd: C().fadeEvery,
    def: {
      id: 'fade', name: 'Fade', kind: 'active', cd: C().fadeEvery,
      desc: "Can't be targeted for 2 s.",
      use: (_b, me) => { me.untargetable = C().fadeSeconds; },
    },
  });
  u.hooks.push({
    // Its wail: a magic hit on one target, and the whole party is slowed.
    basicAttack: (b, me) => {
      const t = b.pickTarget(me);
      if (t) b.hit(me, t, { pct: 1, type: 'magic', tag: 'basic' });
      for (const x of b.enemies(me)) b.slow(x, C().wailSlow, C().wailSeconds, undefined, 'wail');
      return true;
    },
  });
  return u;
}

export function gravedigger(o: EnemyOpts): Unit {
  const u = enemy('Gravedigger', 'special', 'back', o, { ...C().gravedigger });
  u.skills.push({
    cd: C().raiseEvery,
    def: {
      id: 'raise-dead', name: 'Raise Dead', kind: 'active', cd: C().raiseEvery,
      desc: 'Raises a fallen enemy as a weak zombie (50% HP). With no corpse to raise, it waits.',
      canUse: (b) => b.units.some((x) => b.raisable(x)),
      use: (b) => {
        const corpse = b.units.find((x) => b.raisable(x));
        const z = corpse && raiseZombie(b, corpse);
        if (!z) return false;
        b.log(`The Gravedigger raises ${z.name}.`, 'warn');
      },
    },
  });
  return u;
}

const FAMILY = (): FamilyEntry[] => {
  const w = C().familyWeights;
  return [
    { make: ghoul, w: w.ghoul }, { make: boneKnight, w: w.boneKnight }, { make: lichAcolyte, w: w.lichAcolyte },
    { make: graveArcher, w: w.graveArcher }, { make: wailingSpirit, w: w.wailingSpirit }, { make: gravedigger, w: w.gravedigger },
  ];
};

// Withering: the Crypt's elite modifier. Each hit takes 2% of the target's max HP until the fight ends (up to 10).
const withering = (u: Unit) => {
  u.hooks.push({
    onHit: (b, _me, t, r) => {
      if (r.evaded || !t.alive) return;
      t.res.wither = Math.min(C().witheringMax, (t.res.wither ?? 0) + 1);
      b.removeBuff(t, 'withering');
      b.addBuff(t, { id: 'withering', mods: [{ stat: 'maxHp', pct: -C().withering * t.res.wither }], t: Infinity, power: t.res.wither, debuff: true, label: `Withering ×${t.res.wither}` });
    },
  });
};

// ---------------- boss and Warden ----------------
export function hollowKing(o: EnemyOpts): Unit {
  const u = enemy('The Hollow King', 'bruiser', 'front', { ...o, hpMult: T.enemies.mult.boss.hp, dmgMult: T.enemies.mult.boss.dmg });
  u.boss = true;
  u.skills.push({
    cd: C().kingMarkCd,
    def: {
      id: 'mark-of-the-grave', name: 'Mark of the Grave', kind: 'active', cd: C().kingMarkCd,
      desc: 'The party member with the highest HP loses 5% of max HP per second for 5 s. Ward absorbs it.',
      use: (b, me) => {
        const t = b.highestHp(b.enemies(me).filter((x) => x.kind === 'hero'));
        if (!t) return false;
        t.res.markT = C().kingMarkSeconds;
        t.res.markTick = 1;
        t.res.markBy = me.uid;
        b.addBuff(t, { id: 'grave-mark', mods: [], t: C().kingMarkSeconds, power: 1, debuff: true, label: 'Mark of the Grave' });
        b.log(`The Hollow King marks ${t.name} for the grave.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      for (const t of b.enemies(me)) {
        if ((t.res.markT ?? 0) <= 0 || t.res.markBy !== me.uid) continue;
        t.res.markT -= dt;
        t.res.markTick -= dt;
        if (t.res.markTick <= 0) {
          t.res.markTick += 1;
          // Straight HP loss: no armor or resistance, but ward takes it first.
          b.loseHp(t, b.maxHp(t) * C().kingMarkPerSec, me, 'grave-mark');
        }
      }
      if (!me.res.raised && b.hpFrac(me) < C().kingRaiseAt) {
        me.res.raised = 1;
        let n = 0;
        for (const c of [...b.units]) if (raiseZombie(b, c)) n++;
        b.log(n ? `The Hollow King raises the fallen (${n}).` : 'The Hollow King calls, but no one answers.', 'warn');
      }
    },
  });
  return u;
}

/**
 * The Pale Sovereign (Warden; Claude's draft, Q1 b): front row, with 2 Ghouls.
 * Death Grip (a skill: silences and drains the lowest-HP member), Grave Tide (2 Ghouls at 66% and 33%),
 * Encroaching Dark (the soft time limit: the party's healing received −10% more every 30 s).
 */
export function paleSovereign(o: EnemyOpts & { firstRun?: boolean }): Unit {
  const hpMult = T.enemies.mult.warden.hp * (o.firstRun ? T.enemies.firstRunWardenHp : 1);
  const u = enemy('The Pale Sovereign', 'caster', 'front', { ...o, hpMult, dmgMult: T.enemies.mult.warden.dmg });
  u.boss = true;
  u.flags.add('warden');
  u.res.darkT = o.firstRun ? 0 : C().sovereignDarkEvery;
  u.skills.push({
    cd: C().sovereignGripCd,
    def: {
      id: 'death-grip', name: 'Death Grip', kind: 'active', cd: C().sovereignGripCd,
      desc: 'Silences the party member with the lowest HP % for 3 s and drains them (magic), healing for half.',
      use: (b, me) => {
        const t = b.lowestHp(b.enemies(me).filter((x) => x.kind === 'hero' && b.targetable(x)));
        if (!t) return false;
        b.silenceUnit(t, C().sovereignGripSilence);
        const r = b.hit(me, t, { pct: C().sovereignGrip, type: 'magic', isSkill: true });
        if (r.dmg) b.heal(me, me, r.dmg * C().sovereignGripDrain);
        b.log(`The Sovereign grips ${t.name}.`, 'warn');
      },
    },
  });
  u.hooks.push({
    onTick: (b, me, dt) => {
      for (const thr of [0.66, 0.33]) {
        const key = `tide${thr}`;
        if (!me.res[key] && b.hpFrac(me) < thr) {
          me.res[key] = 1;
          for (let i = 0; i < C().sovereignTideGhouls; i++) b.add(ghoul({ tier: o.tier, step: o.step }));
          b.log('The grave tide rises: Ghouls claw their way up.', 'warn');
        }
      }
      me.res.darkT -= dt;
      if (me.res.darkT <= 0) {
        me.res.darkT = C().sovereignDarkEvery;
        me.res.dark = (me.res.dark ?? 0) + 1;
        for (const t of b.enemies(me)) b.addBuff(t, { id: 'encroaching-dark', mods: [{ stat: 'healRecv', flat: -C().sovereignDarkStep * me.res.dark }], t: Infinity, power: me.res.dark, debuff: true, label: `Encroaching Dark ×${me.res.dark}` });
        b.log('The dark encroaches.', 'warn');
      }
    },
  });
  return u;
}

// ---------------- encounters ----------------
export function cryptEncounter(rng: Rng, kind: EncounterKind, tier: number, firstRun = false, step = 0): Unit[] {
  const o: EnemyOpts = { tier, step };
  const pickNormal = () => pickFamily(rng, FAMILY())(o);
  if (kind === 'fight') return normalFight(rng, o, FAMILY(), ghoul);
  if (kind === 'elite') return [makeElite(rng, o, FAMILY(), 'Withering', withering), pickNormal(), pickNormal()];
  if (kind === 'boss') return [hollowKing(o), pickNormal(), pickNormal()];
  return [paleSovereign({ ...o, firstRun }), ghoul(o), ghoul(o)];
}

