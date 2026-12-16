// The 0.4 characters (Roster II): the shrine-level-2 followers of Primal, Machina and Devotion, and
// Umbra's levels 2 and 3. Gimmicks: characters.md → Gimmicks 8–12. Skills: skills.md → Domain skills 8–12.
import type { Battle, Mod, SkillDef, Unit, Side } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import { depthFactor } from '../sim/formulas';
import { TUNING as T } from '../sim/tuning';
import type { CharacterDef } from './characters';
import { active, agiOf, agiSteps, anyEnemy, asPct, hasEnemies, hasPassive, passive, strOf, hpText, summonDmg, summonHp, gainPool, summonSkill, tickPool } from './util';

const foesOf = (u: Unit): Side => (1 - u.side) as Side;
const mp = (b: Battle, u: Unit) => b.stat(u, 'magicPower');
const targetableFoes = (b: Battle, u: Unit) => b.enemies(u).filter((x) => b.targetable(x, u));
const isControlled = (u: Unit) => u.stun > 0 || u.silence > 0 || u.disarm > 0 || u.buffs.some((x) => x.status === 'slow');

// =====================================================================
// 8. Stalker (Umbra × Agi): Blur
// =====================================================================
export const inBlur = (u: Unit) => (u.res.blurT ?? 0) > 0;
const BLUR_MAX = 3;
const blurChance = (u: Unit) => 0.15 + 0.02 * Math.floor(agiOf(u) / 20) + (hasPassive(u, 'deep-shadows') ? 0.05 : 0);
function enterBlur(b: Battle, u: Unit): void {
  const v = T.hero.agiBonus.smokeEvasion * agiSteps(u);
  if (!inBlur(u) && v > 0) for (const a of b.partyOf(u)) b.addBuff(a, { id: 'smoke', mods: [{ stat: 'evasion', pct: v }], t: T.hero.agiBonus.smokeTime, power: v, label: 'Smoke' }, u);
  u.res.blurT = BLUR_MAX;
}
/** Out of Blur, the Stalker reaches the enemy back row (a taunt still holds them). */
function blurTarget(b: Battle, u: Unit): Unit | undefined {
  if (!inBlur(u)) return b.pickTarget(u);
  const foes = targetableFoes(b, u);
  const back = foes.filter((x) => x.row === 'back');
  return b.tauntTarget(u, foes) ?? (back.length ? b.rng.pick(back) : b.pickTarget(u));
}

const stalker: CharacterDef = {
  id: 'stalker', name: 'Stalker', given: 'Nyx', cls: 'agi', god: 'umbra', patron: 'Chhaya', pronoun: 'they', defaultRow: 'front',
  gimmick: {
    name: 'Blur',
    desc: [
      'Each attack (basic attack or skill) has a 15% chance to put them in Blur.',
      "In Blur, enemies can't target the Stalker. Area attacks that sweep a row still hit them.",
      "Out of Blur: the next attack leaves Blur, gets +50% crit chance, and can reach the enemy back row at full damage. Blur lasts until that attack, or at most 3 s.",
      'Every 20 Agi adds +2% Blur chance.',
      `Smoke: entering Blur gives the whole party +${asPct(T.hero.agiBonus.smokeEvasion)} evasion rating for ${T.hero.agiBonus.smokeTime} s, for every 20 Agi.`,
    ],
    hooks: {
      onFightStart: (_b, u) => { u.res.blurT = 0; u.res.blurAt = -1; u.res.procAt = -1; },
      onTick: (_b, u, dt) => { if (inBlur(u)) u.res.blurT -= dt; },
      basicAttack: (b, u) => {
        if (!inBlur(u)) return false;
        const t = blurTarget(b, u);
        if (t) b.hit(u, t, { pct: 1, tag: 'basic' });
        return true;
      },
      beforeHit: (b, u, t, o) => {
        if (t.side === u.side) return;
        // The first hit of an attack made in Blur leaves it; every hit of that attack is "out of Blur".
        if (inBlur(u)) { u.res.blurT = 0; u.res.blurAt = b.action; }
        if (u.res.blurAt === b.action) o.critBonus = (o.critBonus ?? 0) + 0.5;
      },
      onHit: (b, u, t, r) => {
        if (t.side === u.side) return;
        if (!r.evaded && t.alive) {
          if (hasPassive(u, 'grievous-wounds')) b.addBuff(t, { id: 'grievous', mods: [{ stat: 'healRecv', flat: -0.3 }], t: 4, power: 0.3, debuff: true, label: 'Grievous Wounds' });
          if (r.crit && hasPassive(u, 'dread-strikes')) b.dread(t, 0.1, 4, u);
        }
        // One Blur roll per attack, not per hit.
        if (u.res.procAt === b.action) return;
        u.res.procAt = b.action;
        if (!inBlur(u) && b.rng.chance(blurChance(u))) enterBlur(b, u);
      },
      onSkill: (b, u) => { if (hasPassive(u, 'cloak-and-dagger')) enterBlur(b, u); },
      onKill: (_b, u) => {
        if (!hasPassive(u, 'killing-rhythm')) return;
        const v = u.skills.find((s) => s.def.id === 'vanish');
        if (v) v.cd = 0;
      },
      mods: (b, u) => (hasPassive(u, 'assassins-mark') && u.res.blurAt === b.action ? [{ stat: 'critDmg', flat: 0.3 }] : undefined),
    },
  },
  builtIns: [],
  actives: [
    active('vanish', 'Vanish', 12, 'Enters Blur right away, so the next attack is guaranteed to come out of Blur.', (b, u) => { enterBlur(b, u); },
      { canUse: (b, u) => hasEnemies(b, u) && !inBlur(u), strand: 'Shadow' }),
    active('backstab', 'Backstab', 8, 'Hits for 200%. Out of Blur, it deals double damage (400%).', (b, u) => {
      const blur = inBlur(u);
      const t = blurTarget(b, u);
      if (!t) return false;
      b.hit(u, t, { pct: blur ? 4 : 2, isSkill: true });
    }, { strand: 'Shadow' }),
    active('venom-blade', 'Venom Blade', 10, 'Hits for 100%, and the target bleeds for 150% over 6 s.', (b, u) => {
      const t = blurTarget(b, u);
      if (!t) return false;
      const r = b.hit(u, t, { pct: 1, isSkill: true });
      if (!r.evaded && t.alive) b.addDot(u, t, { id: 'venom-blade', total: b.baseFor(u, 'phys') * 1.5, seconds: 6, type: 'phys', label: 'Bleed' });
    }, { strand: 'Rot' }),
    active('coup-de-grace', 'Coup de Grâce', 14, 'Strikes the lowest-HP enemy in either row (a boss or Warden in execute range first). Below 20% HP it dies outright (30% out of Blur); bosses and Wardens below 8% (12% out of Blur). Otherwise 300%. A kill puts the Stalker in Blur.', (b, u) => {
      const blur = inBlur(u);
      const foes = targetableFoes(b, u);
      const thrN = blur ? 0.3 : 0.2;
      const thrB = blur ? 0.12 : 0.08;
      const t = foes.find((x) => x.boss && b.hpFrac(x) < thrB) ?? b.lowestHp(foes);
      if (!t) return false;
      if (b.hpFrac(t) < (t.boss ? thrB : thrN)) {
        u.res.blurT = 0;
        b.log(`${u.name} executes ${t.name}.`, 'skill');
        b.loseHp(t, t.hp + t.ward + 1, u, 'coup-de-grace');
      } else b.hit(u, t, { pct: 3, isSkill: true });
      if (!t.alive) enterBlur(b, u);
    }, { canUse: hasEnemies, strand: 'Shadow' }),
    active('garrote', 'Garrote', 12, 'Hits for 100% and silences the target for 2 s (3 s out of Blur).', (b, u) => {
      const blur = inBlur(u);
      const t = blurTarget(b, u);
      if (!t) return false;
      const r = b.hit(u, t, { pct: 1, isSkill: true });
      if (!r.evaded && t.alive) b.silenceUnit(t, blur ? 3 : 2, u);
    }, { strand: 'Shadow' }),
    active('shade-twin', 'Shade Twin', 18, 'A shadow double appears in the front row for 6 s. It deals no damage, and every enemy must target it while it stands. It has 40% of the Stalker\'s max HP.', (b, u) => {
      const twin = makeUnit({
        name: 'Shade Twin', side: u.side, row: 'front', kind: 'summon',
        base: { ...zeroStats(), maxHp: Math.round(b.maxHp(u) * 0.4), armor: b.stat(u, 'armor'), evasion: b.stat(u, 'evasion') },
        weapon: { dmg: 0, offDmg: 0, interval: 99, ranged: false, magic: false },
        lifetime: 6, owner: u.uid,
      });
      twin.hp = twin.base.maxHp;
      twin.res.maxLife = 6;
      twin.flags.add('noBasic');
      b.add(twin);
      b.addTaunt(twin, 6);
    }, { canUse: hasEnemies, strand: 'Summons' }),
  ],
  passives: [
    passive('cloak-and-dagger', 'Cloak and Dagger', 'Every skill use puts the Stalker in Blur when it finishes. The skill itself doesn\'t come out of Blur, but the next attack always does.', {}, { strand: 'Shadow' }),
    passive('assassins-mark', "Assassin's Mark", 'Attacks out of Blur deal +30% crit damage.', {}, { strand: 'Shadow' }),
    passive('deep-shadows', 'Deep Shadows', '+5% Blur chance.', {}, { strand: 'Shadow' }),
    passive('grievous-wounds', 'Grievous Wounds', 'Hits give the target −30% healing received for 4 s.', {}, { strand: 'Rot', map: true }),
    passive('dread-strikes', 'Dread Strikes', 'Crits inflict Dread (−10% damage dealt for 4 s).', {}, { strand: 'Shadow', map: true }),
    passive('killing-rhythm', 'Killing Rhythm', "Each kill resets Vanish's cooldown.", {}, { strand: 'Shadow' }),
  ],
  startGear: { main: 'dagger', off: 'dagger', armor: 'leather' },
};

// =====================================================================
// 9. Augur (Primal × Int): Wheel of Fate
// =====================================================================
export type OmenKind = 'positive' | 'mixed' | 'negative';
export const WHEEL: { name: string; kind: OmenKind }[] = [
  { name: 'Fortune Smiles', kind: 'positive' },
  { name: 'The Wild Blooms', kind: 'positive' },
  { name: 'The Stars Shelter', kind: 'positive' },
  { name: 'Doom Is Spoken', kind: 'positive' },
  { name: 'The Hunt Quickens', kind: 'mixed' },
  { name: 'The Blood Price Is Paid', kind: 'mixed' },
  { name: 'The Crow Calls', kind: 'negative' },
  { name: 'The Omen Devours Itself', kind: 'negative' },
];
/** A result is stored as its 1-based number on the wheel (0 = none yet). */
export const omen = (n: number) => WHEEL[n - 1];
const rollOmen = (b: Battle) => b.rng.int(1, WHEEL.length);
const wheelEvery = (u: Unit) => (hasPassive(u, 'quickened-wheel') ? 6 : 8);

function applyOmen(b: Battle, u: Unit, n: number): void {
  const echo = hasPassive(u, 'echoing-omen');
  const str = echo ? 1.25 : 1;
  const longer = echo ? 2 : 0;
  const tempered = hasPassive(u, 'tempered-blessings');
  const party = b.partyOf(u);
  const m = mp(b, u);
  switch (n) {
    case 1:
      for (const a of party) b.addBuff(a, { id: 'fortune-smiles', mods: [{ stat: 'crit', flat: 0.2 * str }], t: 5 + longer, power: 0.2 * str, label: 'Fortune Smiles' }, u);
      break;
    case 2:
      for (const a of party) b.heal(u, a, m * 0.6 * str);
      break;
    case 3:
      for (const a of party) b.addWard(a, m * 0.8 * str);
      break;
    case 4: {
      const t = b.lowestHp(targetableFoes(b, u));
      if (t) b.hit(u, t, { pct: 2 * str, base: m, type: 'magic', canEvade: false, tag: 'wheel' });
      break;
    }
    case 5:
      for (const a of party) b.addBuff(a, { id: 'hunt-quickens', mods: [{ stat: 'haste', flat: 0.3 }], t: 5, power: 0.3, label: 'The Hunt Quickens' }, u);
      for (const e of b.enemies(u)) b.addBuff(e, { id: 'hunt-quickens', mods: [{ stat: 'haste', flat: tempered ? 0.15 : 0.3 }], t: 5, power: 0.3, label: 'The Hunt Quickens' }, u);
      break;
    case 6:
      for (const a of party) {
        b.addBuff(a, { id: 'blood-price', mods: [{ stat: 'dmgPct', flat: 0.3 }], t: 5, power: 0.3, label: 'The Blood Price' }, u);
        // A price, not damage: it can't kill.
        a.hp = Math.max(1, a.hp - b.maxHp(a) * (tempered ? 0.025 : 0.05));
      }
      break;
    case 7:
      for (const a of party) b.addBuff(a, { id: 'crow-calls', mods: [{ stat: 'crit', flat: -0.15 }], t: 5, power: 0.15, debuff: true, label: 'The Crow Calls' }, u);
      break;
    case 8:
      u.res.skip = 1;
      break;
  }
}

function spin(b: Battle, u: Unit): void {
  const n = u.res.next || rollOmen(b);
  u.res.next = rollOmen(b);
  u.res.seen = 0;
  u.res.last = n;
  b.log(`${u.name} spins the wheel: ${omen(n).name}.`, omen(n).kind === 'negative' ? 'warn' : 'skill');
  applyOmen(b, u, n);
  if (hasPassive(u, 'hungry-stars')) u.res.hungry = Math.min(10, (u.res.hungry ?? 0) + 1);
  if (omen(n).kind === 'positive' && hasPassive(u, 'lucky-streak')) {
    u.res.streak = (u.res.streak ?? 0) + 1;
    if (u.res.streak % 3 === 0) {
      const extra = b.rng.int(1, 4);
      b.log(`Lucky Streak: ${omen(extra).name} as well.`, 'skill');
      applyOmen(b, u, extra);
    }
  }
}

const lastKind = (u: Unit): OmenKind | undefined => (u.res.last ? omen(u.res.last).kind : undefined);

const augur: CharacterDef = {
  id: 'augur', name: 'Augur', given: 'Bhagya', cls: 'int', god: 'primal', patron: 'Vayu', pronoun: 'they', defaultRow: 'back',
  gimmick: {
    name: 'Wheel of Fate',
    desc: [
      'Every 8 s the Augur spins the wheel, and one of 8 results comes up at random. The fight log and the Augur\'s card show which.',
      'Positive: +20% crit chance for the party (5 s); the party heals 60% of magic power; each ally gets a ward worth 80%; the lowest-HP enemy takes 200% as magic damage.',
      'Mixed: everyone (both sides) +30% haste for 5 s; the party +30% damage for 5 s but loses 5% of max HP.',
      'Negative: the party −15% crit chance for 5 s; the next spin is lost.',
      'The effects scale from magic power, which comes from Int.',
    ],
    hooks: {
      onFightStart: (b, u) => {
        u.res.wheelT = wheelEvery(u);
        u.res.next = rollOmen(b);
        u.res.last = 0; u.res.seen = 0; u.res.skip = 0; u.res.streak = 0; u.res.hungry = 0; u.res.rejuvT = 0; u.res.weaving = 0;
      },
      onTick: (b, u, dt) => {
        u.res.wheelT -= dt;
        if (u.res.wheelT <= 0) {
          u.res.wheelT = wheelEvery(u);
          if (u.res.skip) { u.res.skip = 0; b.log('The wheel is silent.', 'info'); } else spin(b, u);
        }
        if ((u.res.rejuvT ?? 0) > 0) {
          u.res.rejuvT -= dt;
          for (const a of b.partyOf(u)) b.heal(u, a, b.maxHp(a) * 0.02 * dt);
        }
        for (const e of b.units) if ((e.res.weaveT ?? 0) > 0 && e.res.weaveBy === u.uid) e.res.weaveT -= dt;
      },
      onAnyDamage: (b, u, tgt, dmg) => {
        // Fateweave: 30% of the damage either linked enemy takes is also dealt to the other.
        if (u.res.weaving || !((tgt.res.weaveT ?? 0) > 0) || tgt.res.weaveBy !== u.uid) return;
        const partner = b.units.find((x) => x.uid === tgt.res.weaveWith && x.alive);
        if (!partner) return;
        u.res.weaving = 1;
        try { b.loseHp(partner, dmg * 0.3, u, 'fateweave'); } finally { u.res.weaving = 0; }
      },
      onAnyDeath: (b, u, victim) => {
        // Last Oath: when an ally falls, the rest of the party heals 15%.
        if (!hasPassive(u, 'last-oath') || victim.side !== u.side || victim.kind !== 'hero' || victim === u || !u.alive) return;
        for (const a of b.partyOf(u)) b.heal(u, a, b.maxHp(a) * 0.15);
      },
      mods: (_b, u) => (u.res.hungry ? [{ stat: 'magicPower', pct: 0.03 * u.res.hungry }] : undefined),
    },
  },
  builtIns: [],
  actives: [
    active('wrath-of-the-wild', 'Wrath of the Wild', 8, 'Hits one enemy for 220% magic damage. After a positive result: +50%. After a negative result: the target is cursed with Ill Omen (+20% damage taken) for 5 s.', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      const k = lastKind(u);
      const r = b.hit(u, t, { pct: 2.2 * (k === 'positive' ? 1.5 : 1), type: 'magic', isSkill: true });
      if (k === 'negative' && r.dmg && t.alive) b.addBuff(t, { id: 'ill-omen', mods: [{ stat: 'takenPct', flat: 0.2 }], t: 5, power: 0.2, debuff: true, label: 'Ill Omen' }, u);
    }, { strand: 'Primal' }),
    active('read-the-omens', 'Read the Omens', 12, 'Shows the next result in advance on the Augur\'s card and in the log. If it\'s negative, rerolls it right away (once per use).', (b, u) => {
      u.res.seen = 1;
      const before = u.res.next;
      if (omen(before).kind === 'negative') {
        u.res.next = rollOmen(b);
        b.log(`${u.name} reads ${omen(before).name} and turns it aside: ${omen(u.res.next).name} comes next.`, 'skill');
      } else b.log(`${u.name} reads the omens: ${omen(before).name} comes next.`, 'skill');
    }, { canUse: (b, u) => hasEnemies(b, u) && !u.res.seen, strand: 'Fate' }),
    active('rejuvenate', 'Rejuvenate', 16, 'The whole party regenerates 2% of max HP per second for 6 s.', (b, u) => {
      u.res.rejuvT = 6 * (1 + b.stat(u, 'buffDuration'));
      for (const a of b.partyOf(u)) b.addBuff(a, { id: 'rejuvenate', mods: [], t: 6, power: 1, label: 'Rejuvenate' }, u);
    }, { canUse: (b, u) => hasEnemies(b, u) && b.partyOf(u).some((a) => b.hpFrac(a) < 0.85), strand: 'Wild regen' }),
    active('spin-again', 'Spin Again', 18, "An extra spin right now. It doesn't change when the regular spin comes.", (b, u) => { spin(b, u); },
      { canUse: hasEnemies, strand: 'Fate' }),
    active('fateweave', 'Fateweave', 14, 'Links two enemies (the highest and the lowest HP) for 6 s: 30% of the damage either one takes is also dealt to the other.', (b, u) => {
      const foes = targetableFoes(b, u);
      const hi = b.highestHp(foes);
      const lo = b.lowestHp(foes.filter((x) => x !== hi));
      if (!hi || !lo) return false;
      for (const [x, y] of [[hi, lo], [lo, hi]] as const) {
        x.res.weaveT = 6 * (1 + b.stat(u, 'buffDuration')); x.res.weaveBy = u.uid; x.res.weaveWith = y.uid;
        b.addBuff(x, { id: 'fateweave', mods: [], t: 6, power: 1, debuff: true, label: `Fateweave: linked to ${y.name}` }, u);
      }
    }, { canUse: (b, u) => targetableFoes(b, u).length >= 2, strand: 'Fate' }),
    active('wild-growth', 'Wild Growth', 10, 'Heals the lowest-HP ally for 120% of magic power. If the last result was positive, they also get a ward worth 50%.', (b, u) => {
      const a = b.lowestHp(b.partyOf(u));
      if (!a) return false;
      b.heal(u, a, mp(b, u) * 1.2);
      if (lastKind(u) === 'positive') b.addWard(a, mp(b, u) * 0.5);
    }, { canUse: (b, u) => b.partyOf(u).some((a) => b.hpFrac(a) < 0.9), strand: 'Wild regen' }),
  ],
  passives: [
    passive('tempered-blessings', 'Tempered Blessings', 'Mixed results lose half their downside: The Hunt Quickens gives enemies only +15% haste, and The Blood Price Is Paid costs only 2.5% of max HP.', {}, { strand: 'Fate' }),
    passive('quickened-wheel', 'Quickened Wheel', 'The wheel spins every 6 s instead of 8.', {}, { strand: 'Fate' }),
    passive('echoing-omen', 'Echoing Omen', 'Positive results are +25% stronger, and timed ones last +2 s.', {}, { strand: 'Fate' }),
    passive('last-oath', 'Last Oath', 'When an ally falls, the rest of the party heals 15%.', {}, { strand: 'Fate', map: true }),
    passive('lucky-streak', 'Lucky Streak', 'Every 3rd positive result also triggers a second random positive result.', {}, { strand: 'Fate' }),
    passive('hungry-stars', 'Hungry Stars', 'Each spin gives +3% magic power, stacking up to 10 times, until the fight ends.', {}, { strand: 'Hunger' }),
  ],
  startGear: { main: 'staff', armor: 'robes' },
};

// =====================================================================
// 10. Ironclad (Machina × Str): Iron Body
// =====================================================================
const pressureMax = (u: Unit) => (hasPassive(u, 'reinforced-frame') ? 15 : 10);
const strStep = (u: Unit) => 0.005 * Math.floor(strOf(u) / 20);

function spendPressure(b: Battle, u: Unit): void {
  const n = u.res.pressure ?? 0;
  if (n <= 0) return;
  u.res.pressure = 0;
  const ventBelow = hasPassive(u, 'emergency-protocol') ? 0.6 : 0.4;
  if (b.hpFrac(u) < ventBelow) {
    b.repair(u, b.maxHp(u) * (0.045 + strStep(u)) * n);
    b.log(`${u.name} vents and repairs itself.`, 'skill');
  } else {
    u.res.ocV = Math.min(0.5, (0.04 + strStep(u)) * n);
    u.res.ocT = hasPassive(u, 'redline') ? 9 : 6;
    b.log(`${u.name} overclocks.`, 'skill');
  }
}
function gainPressure(b: Battle, u: Unit, n: number): void {
  u.res.pressure = Math.min(pressureMax(u), (u.res.pressure ?? 0) + n);
  if (u.res.pressure >= pressureMax(u)) spendPressure(b, u);
}

const coolantPurge: SkillDef = active('coolant-purge', 'Coolant Purge', 14, 'Removes all damage over time and control from the Ironclad and gains 3 Pressure. If it\'s off cooldown, it fires on its own the moment the Ironclad is stunned or silenced.', (b, u) => {
  b.cleanse(u);
  gainPressure(b, u, 3);
}, { canUse: (b, u) => hasEnemies(b, u) && (u.dots.length > 0 || isControlled(u)), strand: 'Machines instead of flesh' });

const ironclad: CharacterDef = {
  id: 'ironclad', name: 'Ironclad', given: '6-0L3M-9', cls: 'str', god: 'machina', patron: 'Tvashtar', pronoun: 'it', defaultRow: 'front',
  flags: ['noRegen'],
  gimmick: {
    name: 'Iron Body',
    desc: [
      'Not flesh: healing on the Ironclad is only 50% effective, and it gets no regen trickle during fights. Iron plating: +20% armor.',
      'Each hit it takes builds 1 Pressure, up to 10. At full Pressure it\'s spent automatically:',
      'Vent, below 40% HP: repairs 4.5% of max HP per Pressure (self-repair, not healing).',
      'Otherwise Overclock: for 6 s, +4% haste and +4% physical power per Pressure (at most +50% each).',
      'Pressure resets every fight. Every 20 Str adds +0.5% per Pressure to both.',
      'Its max HP is 35% higher, and all its damage is 15% higher.',
    ],
    hooks: {
      onFightStart: (_b, u) => {
        u.res.pressure = 0; u.res.ocT = 0; u.res.ocV = 0; u.res.rhythm = 0;
        if (hasPassive(u, 'unshakable')) u.flags.add('controlHalf');
      },
      onTick: (b, u, dt) => {
        if ((u.res.ocT ?? 0) > 0) u.res.ocT -= dt;
        // Coolant Purge fires on its own when the Ironclad is stunned or silenced.
        if (u.stun > 0 || u.silence > 0) {
          const s = u.skills.find((x) => x.def.id === 'coolant-purge');
          if (s && s.cd <= 0) {
            coolantPurge.use!(b, u);
            s.cd = coolantPurge.cd ?? 0;
            b.log(`${u.name}: Coolant Purge`, 'skill');
          }
        }
      },
      onHitTaken: (b, u, src, r) => { if (!r.evaded && src.side !== u.side && u.alive) gainPressure(b, u, 1); },
      beforeHit: (_b, u, _t, o) => {
        if (o.tag !== 'basic' || !hasPassive(u, 'piston-rhythm')) return;
        u.res.rhythm = (u.res.rhythm ?? 0) + 1;
        if (u.res.rhythm % 4 === 0) { o.canEvade = false; o.pct *= 1.5; }
      },
      mods: (_b, u) => {
        const out: Mod[] = [{ stat: 'armor', pct: 0.2 }, { stat: 'healRecv', flat: -0.5 }];
        if ((u.res.ocT ?? 0) > 0) {
          out.push({ stat: 'haste', flat: u.res.ocV }, { stat: 'physPower', pct: u.res.ocV });
          if (hasPassive(u, 'heat-sink')) out.push({ stat: 'armor', pct: 0.2 });
        }
        return out;
      },
    },
  },
  builtIns: [],
  actives: [
    active('magnet-field', 'Magnet Field', 14, 'For 4 s, every enemy must target the Ironclad, and it takes −50% damage.', (b, u) => {
      b.addTaunt(u, 4);
      b.addBuff(u, { id: 'magnet-field', mods: [{ stat: 'dmgReduce', flat: 0.5 }], t: 4, power: 0.5, label: 'Magnet Field' }, u);
    },
      { canUse: hasEnemies, strand: 'Machines instead of flesh' }),
    active('piston-slam', 'Piston Slam', 8, "Hits for 150% + 20% per Pressure held (350% at 10). It doesn't spend Pressure.", (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      b.hit(u, t, { pct: 1.5 + 0.2 * (u.res.pressure ?? 0), isSkill: true });
    }, { strand: 'Machines instead of flesh' }),
    active('steam-burst', 'Steam Burst', 12, 'Hits every enemy in the front row for 100% and gains 3 Pressure.', (b, u) => {
      const row = b.frontRow(foesOf(u)).filter((x) => b.targetable(x, u));
      if (!row.length) return false;
      for (const t of row) b.hit(u, t, { pct: 1, aoe: true, isSkill: true });
      gainPressure(b, u, 3);
    }, { canUse: hasEnemies, strand: 'Machines instead of flesh' }),
    coolantPurge,
    active('arm-cannon', 'Arm Cannon', 10, 'Fires 3 shots at enemies in the back row for 60% each.', (b, u) => {
      for (let i = 0; i < 3; i++) {
        const foes = targetableFoes(b, u);
        const back = foes.filter((x) => x.row === 'back');
        const t = back.length ? b.rng.pick(back) : anyEnemy(b, u);
        if (!t) return i > 0 ? undefined : false;
        b.hit(u, t, { pct: 0.6, ranged: true, tag: 'shot', isSkill: true });
      }
    }, { canUse: hasEnemies, strand: 'Guns' }),
    active('overdrive-core', 'Overdrive Core', 18, 'Doubles current Pressure (up to the maximum). If that fills it, the automatic spend fires right away.', (b, u) => {
      gainPressure(b, u, u.res.pressure ?? 0);
    }, { canUse: (b, u) => hasEnemies(b, u) && (u.res.pressure ?? 0) >= 3, strand: 'Machines instead of flesh' }),
  ],
  passives: [
    passive('reinforced-frame', 'Reinforced Frame', 'Maximum Pressure +5 (10 → 15).', {}, { strand: 'Machines instead of flesh' }),
    passive('redline', 'Redline', 'Overclock lasts 9 s instead of 6.', {}, { strand: 'Machines instead of flesh' }),
    passive('emergency-protocol', 'Emergency Protocol', 'Vent kicks in below 60% HP instead of 40%.', {}, { strand: 'Machines instead of flesh' }),
    passive('piston-rhythm', 'Piston Rhythm', "Every 4th basic attack can't be evaded and deals +50%.", {}, { strand: 'Machines instead of flesh', map: true }),
    passive('unshakable', 'Unshakable', 'Control on the Ironclad lasts half as long.', {}, { strand: 'Machines instead of flesh', map: true }),
    passive('heat-sink', 'Heat Sink', 'Overclock also gives +20% armor while it lasts.', {}, { strand: 'Machines instead of flesh' }),
  ],
  startGear: { main: 'greataxe', armor: 'plate' },
};

// =====================================================================
// 11. Penitent (Devotion × Agi): Mortification
// =====================================================================
/** Missing HP as a share of max HP (0–1). */
export const missing = (b: Battle, u: Unit) => Math.max(0, Math.min(1, 1 - b.hpFrac(u)));
/** What his skills count: missing HP twice over, up to 80% (so the full effect comes at 40% missing). */
export const suffering = (b: Battle, u: Unit) => Math.min(0.8, 2 * missing(b, u));
/** Blood offering and Martyrdom's extra cost: spent, not taken (no hooks, never kills). */
function bleedFor(b: Battle, u: Unit, share: number): void {
  const spent = u.hp * share;
  u.hp = Math.max(1, u.hp - spent);
  u.res.paid = (u.res.paid ?? 0) + spent / b.maxHp(u);
}

const penitent: CharacterDef = {
  id: 'penitent', name: 'Penitent', given: 'Ashur', cls: 'agi', god: 'devotion', patron: 'Pangu', pronoun: 'he', defaultRow: 'front',
  flags: ['noWard'],
  onBuild: (u) => {
    // His own ward from Int becomes max HP instead, point for point.
    u.base.maxHp += u.base.wardMax;
    u.base.wardMax = 0;
    u.ward = 0;
  },
  gimmick: {
    name: 'Mortification',
    desc: [
      'No ward: ward from allies becomes healing, 1 to 1; his own ward from Int becomes max HP (+3 per Int).',
      'Blood offering: each skill costs 10% of his current HP. It can never kill him.',
      'His attacks and skills deal +2% damage for every 1% of HP missing, up to +80% at 40% missing. All his effects from missing HP reach their maximum there.',
      `On top of that, all his damage is ${asPct(Math.abs(T.hero.characters.penitent.dmg - 1))} ${T.hero.characters.penitent.dmg >= 1 ? 'higher' : 'lower'}, and he takes ${asPct(T.hero.characters.penitent.takeLess)} less.`,
      'The passive doesn\'t heal; his skills do (Absolution, Sanguine Grace).',
      'For every 20 Agi, +2% evasion rating and −0.75% damage taken for every 5% of HP missing, up to 40%.',
    ],
    hooks: {
      onFightStart: (_b, u) => { u.ward = 0; u.res.paid = 0; u.res.rose = 0; u.res.linkT = 0; u.res.wasCtl = 0; },
      onTick: (b, u, dt) => {
        if ((u.res.linkT ?? 0) > 0) u.res.linkT -= dt;
        const ctl = isControlled(u);
        if (u.res.wasCtl && !ctl && hasPassive(u, 'defiance')) {
          const v = 0.1 + 0.25 * suffering(b, u);
          b.addBuff(u, { id: 'defiance', mods: [{ stat: 'dmgPct', flat: v }], t: 4, power: v, label: 'Defiance' });
        }
        u.res.wasCtl = ctl ? 1 : 0;
      },
      beforeHit: (b, u, t, o) => { if (t.side !== u.side) o.pct *= 1 + suffering(b, u); },
      onHit: (b, u, t, r, o) => {
        if (o.isSkill && r.dmg > 0 && t.side !== u.side && hasPassive(u, 'sanguine-grace')) b.heal(u, u, r.dmg * suffering(b, u) / 4);
      },
      onSkill: (b, u, s) => {
        bleedFor(b, u, 0.1);
        if (hasPassive(u, 'fervor')) {
          const slot = u.skills.find((x) => x.def.id === s.id);
          if (slot) slot.cut = 0.25 * suffering(b, u);
        }
      },
      onDamageTaken: (b, u, dmg, src) => {
        // Shared Suffering: a share of the damage he takes is dealt to the linked enemy.
        if (!((u.res.linkT ?? 0) > 0) || !src || dmg <= 0) return;
        const t = b.units.find((x) => x.uid === u.res.linkTo && x.alive);
        if (t) b.loseHp(t, dmg * suffering(b, u) / 2, u, 'shared-suffering');
      },
      onDeath: (b, u) => {
        // Resurrection: a chance to rise again at 20% HP, once per fight.
        if (!hasPassive(u, 'resurrection') || u.res.rose) return;
        u.res.rose = 1;
        const chance = Math.min(0.25, 0.05 + 0.01 * Math.floor((u.res.paid ?? 0) * 10));
        if (!b.rng.chance(chance)) return;
        b.revive(u, 0.2);
        b.log(`${u.name} rises again.`, 'skill');
      },
      mods: (b, u) => {
        const miss = suffering(b, u);
        const out: Mod[] = [{ stat: 'evasion', pct: 0.02 * Math.floor(agiOf(u) / 20) * Math.floor(miss * 10) }];
        out.push({ stat: 'dmgReduce', flat: T.hero.characters.penitent.takeLess });
        out.push({ stat: 'dmgReduce', flat: T.hero.agiBonus.penitentTakeLess * agiSteps(u) * Math.floor(miss * 10) });
        if (hasPassive(u, 'last-rites')) out.push({ stat: 'dmgReduce', flat: 0.4 * miss });
        if (hasPassive(u, 'undying-faith')) out.push({ stat: 'healRecv', flat: 0.5 * miss });
        return out;
      },
    },
  },
  builtIns: [],
  actives: [
    active('lash-of-penance', 'Lash of Penance', 6, 'Hits one enemy for 150%. Below 50% HP, it strikes a second time.', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      b.hit(u, t, { pct: 1.5, isSkill: true });
      if (b.hpFrac(u) < 0.5 && t.alive) b.hit(u, t, { pct: 1.5, isSkill: true });
    }, { strand: 'Sacrifice' }),
    active('absolution', 'Absolution', 14, 'Heals him for 10% of max HP, plus 1% for every 1% of HP missing (50% at 40% missing).', (b, u) => {
      b.heal(u, u, b.maxHp(u) * (0.1 + 0.5 * suffering(b, u)));
    }, { canUse: (b, u) => hasEnemies(b, u) && b.hpFrac(u) < 0.6, strand: 'Protection' }),
    active('martyrdom', 'Martyrdom', 14, "Costs an extra 20% of current HP, then stuns every enemy in the front row for 0.5 s, plus 0.05 s for every 1% of HP missing (2.5 s at 40% missing). No damage. A boss or Warden it stuns is immune to Martyrdom's stun for 8 s.", (b, u) => {
      const row = b.frontRow(foesOf(u)).filter((x) => b.targetable(x, u));
      if (!row.length) return false;
      bleedFor(b, u, 0.2);
      const secs = 0.5 + 2.5 * suffering(b, u);
      for (const t of row) {
        if (t.boss && (t.res.martyrImmune ?? -1) > b.time) continue;
        if (b.stunUnit(t, secs, u) && t.boss) t.res.martyrImmune = b.time + 8;
      }
    }, { canUse: (b, u) => hasEnemies(b, u) && b.hpFrac(u) > 0.2, strand: 'Sacrifice' }),
    active('bloodletting', 'Bloodletting', 8, 'Hits for 125%. The target bleeds for 50%, plus 4% for every 1% of his HP missing, over 5 s (210% at 40% missing).', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      const r = b.hit(u, t, { pct: 1.25, isSkill: true });
      if (!r.evaded && t.alive) b.addDot(u, t, { id: 'bloodletting', total: b.baseFor(u, 'phys') * (0.5 + 2 * suffering(b, u)), seconds: 5, type: 'phys', label: 'Bleed' });
    }, { strand: 'Sacrifice' }),
    active('shared-suffering', 'Shared Suffering', 14, 'Links him to one enemy for 6 s: a share of the damage he takes (not his Blood offering) is also dealt to it, equal to his missing HP %, up to 40%.', (b, u) => {
      const t = b.pickTarget(u);
      if (!t) return false;
      u.res.linkT = 6;
      u.res.linkTo = t.uid;
      b.addBuff(t, { id: 'shared-suffering', mods: [], t: 6, power: 1, debuff: true, label: `Shared Suffering with ${u.name}` });
    }, { canUse: (b, u) => hasEnemies(b, u) && b.hpFrac(u) < 0.8, strand: 'Sacrifice' }),
    active('mark-of-contrition', 'Mark of Contrition', 12, 'Marks one enemy for 6 s: it takes +0.5% damage from every source for every 1% of his HP missing (+20% at 40%).', (b, u) => {
      const t = b.highestHp(targetableFoes(b, u));
      if (!t) return false;
      const v = 0.25 * suffering(b, u);
      b.addBuff(t, { id: 'contrition', mods: [{ stat: 'takenPct', flat: v }], t: 6, power: v, debuff: true, label: 'Mark of Contrition' }, u);
    }, { canUse: (b, u) => hasEnemies(b, u) && b.hpFrac(u) < 0.8, strand: 'Brands' }),
  ],
  passives: [
    passive('sanguine-grace', 'Sanguine Grace', 'Skill hits heal him for a share of the damage dealt equal to half his missing HP % (20% at 40% missing).', {}, { strand: 'Sacrifice' }),
    passive('last-rites', 'Last Rites', 'He takes −0.8% damage for every 1% of HP missing (−32% at 40% missing).', {}, { strand: 'Protection' }),
    passive('fervor', 'Fervor', 'Skill cooldowns get 0.5% shorter for every 1% of HP missing (−20% at 40% missing).', {}, { strand: 'Sacrifice' }),
    passive('defiance', 'Defiance', 'After being controlled, +10% damage, plus 0.5% for every 1% of HP missing (+30% at 40%), for 4 s.', {}, { strand: 'Sacrifice', map: true }),
    passive('undying-faith', 'Undying Faith', '+1% healing received for every 1% of HP missing (+40% at 40%).', {}, { strand: 'Protection' }),
    passive('resurrection', 'Resurrection', 'When he falls, a chance to rise again at 20% HP, once per fight: 5%, plus 1% for every 10% of max HP paid in Blood offering this fight, up to 25%.', {}, { strand: 'Sacrifice' }),
  ],
  startGear: { main: 'dagger', armor: 'leather' },
};

// =====================================================================
// 12. Marrow (Umbra × Int): Bone Harvest
// =====================================================================
type SummonKind = 'zombie' | 'wraith' | 'archer' | 'abomination';
const SUMMON: Record<SummonKind, { name: string; hp: number; row: 'front' | 'back'; interval: number; armor: number; spots: number }> = {
  zombie: { name: 'Zombie', hp: 0.8, row: 'front', interval: 2, armor: 30, spots: 1 },
  wraith: { name: 'Wraith', hp: 0.4, row: 'back', interval: 2.5, armor: 10, spots: 1 },
  archer: { name: 'Skeleton Archer', hp: 0.3, row: 'back', interval: 2, armor: 10, spots: 1 },
  abomination: { name: 'Abomination', hp: 2, row: 'front', interval: 2.5, armor: 40, spots: 2 },
};
/** Summon HP also grows with magic power (the Int tie-in, like the Rustmancer's constructs). */
const SUMMON_MP_HP = 2;
/** Her summons are weaker than tuning.summons says (U2, 0.7). */
const OWN = T.hero.characters.marrow;
const boneHp = (share: number) => summonHp(share) * OWN.summonHp;
const boneDmg = (share: number) => summonDmg(share) * OWN.summonDmg;
const harvestMax = (m: Unit) => (hasPassive(m, 'reapers-due') ? 15 : 10);

export function summonsOf(b: Battle, m: Unit): Unit[] {
  return b.units.filter((x) => x.alive && x.owner === m.uid && x.flags.has('undead'));
}
/** Spots used toward the cap (Bone Splinter copies ignore it). */
const spotsUsed = (b: Battle, m: Unit) => summonsOf(b, m).filter((x) => !x.flags.has('splinter')).reduce((a, x) => a + (x.res.spots ?? 1), 0);

function crumble(b: Battle, s: Unit): void {
  s.res.crumbled = 1;
  b.dissolve(s, `${s.name} crumbles.`);
}

function makeSummon(b: Battle, m: Unit, kind: SummonKind, hpOverride?: number): Unit {
  const k = SUMMON[kind];
  const dominion = hasPassive(m, 'dominion') ? 0.15 : 0;
  const f = depthFactor(b.tier);
  const base = zeroStats();
  base.maxHp = Math.round(hpOverride ?? boneHp(b.maxHp(m) * k.hp + SUMMON_MP_HP * mp(b, m)) * (1 + dominion));
  base.magicPower = mp(b, m);
  base.dmgPct = dominion;
  base.armor = k.armor * f;
  base.mr = base.armor;
  base.evasion = 5 * f;
  const s = makeUnit({
    name: k.name, side: m.side, row: k.row, kind: 'summon', base, owner: m.uid,
    weapon: { dmg: 0, offDmg: 0, interval: k.interval, ranged: k.row === 'back', magic: true },
  });
  s.hp = base.maxHp;
  s.canBeHealed = false;
  s.flags.add('undead');
  s.flags.add(kind);
  s.res.spots = k.spots;
  s.res.born = b.time + (m.res.bornSeq = (m.res.bornSeq ?? 0) + 1) * 1e-6;
  s.atkTimer = k.interval * 0.5;
  if (kind === 'zombie') s.targetWeight = 2;
  if (hasPassive(m, 'grave-ward')) s.ward = b.stat(m, 'wardMax') * summonHp(1.5);
  s.hooks.push({
    basicAttack: (bb, me) => {
      // The Wraith's bolt and the Abomination's slam (an area attack) can't be evaded.
      const magic = (t: Unit, p: number, o: { aoe?: boolean } = {}) => bb.hit(me, t, { pct: boneDmg(p), type: 'magic', canEvade: kind !== 'wraith' && !o.aoe, tag: 'basic', ...o });
      if (kind === 'zombie') { const t = bb.pickTarget(me); if (t) magic(t, 0.4); }
      if (kind === 'wraith') {
        const t = bb.pickTarget(me);
        if (t) { const r = magic(t, 0.7); if (r.dmg && t.alive) bb.slow(t, 0.1, 3, m, 'wraith-chill'); }
      }
      if (kind === 'archer') { const t = bb.lowestHp(targetableFoes(bb, me)); if (t) magic(t, 0.6); }
      if (kind === 'abomination') for (const t of bb.frontRow(foesOf(me)).filter((x) => bb.targetable(x, me))) magic(t, 0.6, { aoe: true });
      return true;
    },
    // Harvest: each enemy a summon kills makes the whole group stronger.
    onKill: (bb, _me, victim) => {
      if (victim.side === m.side) return;
      // Summons can't be healed, so each one keeps its HP % as its max HP grows.
      const group = summonsOf(bb, m).map((x) => ({ x, frac: bb.hpFrac(x) }));
      m.res.harvest = Math.min(harvestMax(m), (m.res.harvest ?? 0) + 1);
      for (const { x, frac } of group) x.hp = frac * bb.maxHp(x);
      if (m.res.harvest === harvestMax(m)) bb.log(`${m.name}'s harvest is full.`, 'skill');
    },
    mods: () => {
      const n = m.res.harvest ?? 0;
      const out: Mod[] = [];
      if (n) out.push({ stat: 'dmgPct', flat: 0.05 * n }, { stat: 'maxHp', pct: 0.05 * n });
      if (hasPassive(m, 'shadow-veil')) out.push({ stat: 'evasion', pct: 0.2 });
      return out;
    },
    onHitTaken: (bb, me, _src, r) => {
      // Bone Splinter: a Zombie that takes a crit splits off a small copy, once.
      if (kind !== 'zombie' || !r.crit || me.res.splintered || me.flags.has('splinter') || !hasPassive(m, 'bone-splinter')) return;
      me.res.splintered = 1;
      const c = makeSummon(bb, m, 'zombie', Math.max(1, Math.round(me.base.maxHp * 0.3)));
      c.name = 'Bone Splinter';
      c.flags.add('splinter');
      c.res.splintered = 1;
      bb.add(c);
    },
    onDeath: (bb, me) => {
      // Corpse Explosion: a destroyed summon bursts on the enemy front row. The kills are the Marrow's.
      if (me.res.crumbled || me.flags.has('dissolved') || !hasPassive(m, 'corpse-explosion') || !m.alive) return;
      for (const t of bb.frontRow(foesOf(m)).filter((x) => bb.targetable(x, m))) bb.hit(m, t, { pct: 1, type: 'magic', canEvade: false, aoe: true, tag: 'corpse-explosion' });
    },
  });
  s.hp = b.maxHp(s); // with the Harvest already gathered
  return s;
}

function raise(b: Battle, m: Unit, kind: SummonKind): boolean {
  if (!hasEnemies(b, m)) return false;
  const need = SUMMON[kind].spots;
  const cap = T.summons.cap;
  if (need > cap) return false;
  // Only the Abomination is raised at the cap: the oldest summons crumble to make room (no Corpse Explosion).
  while (spotsUsed(b, m) + need > cap) {
    const oldest = summonsOf(b, m).filter((x) => !x.flags.has('splinter')).sort((a, c) => a.res.born - c.res.born)[0];
    if (!oldest) break;
    crumble(b, oldest);
  }
  b.add(makeSummon(b, m, kind));
  return true;
}

/** At the cap she waits for a summon to fall, so Souls aren't spent on replacing healthy ones. */
const roomFor = (kind: SummonKind) => (b: Battle, m: Unit) => hasEnemies(b, m) && (kind === 'abomination' || spotsUsed(b, m) < T.summons.cap);

const marrow: CharacterDef = {
  id: 'marrow', name: 'Marrow', given: 'Arang', cls: 'int', god: 'umbra', patron: 'Mictecacihuatl', pronoun: 'she', defaultRow: 'back',
  gimmick: {
    name: 'Bone Harvest',
    desc: [
      'Summons are skills: Zombies (front row) tank, Wraiths (back row) cast, Skeleton Archers (back row) snipe and reach the enemy back row.',
      `At most ${T.summons.cap} summons at once. All summons crumble at the end of each fight.`,
      `Souls pay for summons: she starts each fight with ${T.summons.souls.start}, gains ${T.summons.souls.perKill} for every enemy that dies${T.summons.souls.every ? ` and 1 every ${T.summons.souls.every} s` : ''}, and holds up to ${T.summons.souls.max}. If an earlier summon skill is ready but too expensive, later ones wait for it.`,
      "Summons are units enemies can target, and they don't count as party members. Undead: they can't be healed, but ward works.",
      'Harvest: each enemy a summon kills gives the whole group +5% damage and +5% max HP, up to 10 kills. It resets when the fight ends.',
      'Summon HP and damage scale from magic power.',
    ],
    hooks: {
      onFightStart: (_b, m) => { m.res.harvest = 0; m.res.bornSeq = 0; m.res.souls = T.summons.souls.start; },
      onTick: (_b, m, dt) => tickPool(m, 'souls', dt),
      onAnyDeath: (_b, m, victim) => { if (victim.side !== m.side && !victim.alive && m.alive) gainPool(m, 'souls', T.summons.souls.perKill); },
      mods: (b, m) => {
        if (!hasPassive(m, 'necrotic-bond')) return undefined;
        const n = Math.min(3, summonsOf(b, m).length);
        return n ? [{ stat: 'dmgReduce', flat: 0.05 * n }] : undefined;
      },
    },
  },
  builtIns: [],
  actives: [
    summonSkill('souls', 'raise-zombie', 'Raise Zombie', 5, 1, `A Zombie in the front row with ${asPct(boneHp(0.8))} of her max HP. Its slam hits for ${asPct(boneDmg(0.4))} magic damage, and enemies target it more often than the party's front row.`, roomFor('zombie'), (b, m) => raise(b, m, 'zombie'), { strand: 'Summons' }),
    summonSkill('souls', 'summon-wraith', 'Summon Wraith', 6, 1, `A Wraith in the back row with ${asPct(boneHp(0.4))} of her max HP. Its spirit bolt hits for ${asPct(boneDmg(0.7))} magic damage, can't be evaded, and slows the target by 10% for 3 s.`, roomFor('wraith'), (b, m) => raise(b, m, 'wraith'), { strand: 'Summons' }),
    summonSkill('souls', 'raise-skeleton-archer', 'Raise Skeleton Archer', 6, 1, `A Skeleton Archer in the back row with ${asPct(boneHp(0.3))} of her max HP. Its shot hits the lowest-HP enemy in either row for ${asPct(boneDmg(0.6))} magic damage.`, roomFor('archer'), (b, m) => raise(b, m, 'archer'), { strand: 'Summons' }),
    summonSkill('souls', 'raise-abomination', 'Raise Abomination', 15, 2, `A huge summon in the front row that takes 2 summon spots; at the cap it replaces the oldest summons. It has ${asPct(boneHp(2))} of her max HP, and its slam hits every enemy in the front row for ${asPct(boneDmg(0.6))} magic damage that can't be evaded.`, roomFor('abomination'), (b, m) => raise(b, m, 'abomination'), { strand: 'Summons' }),
    active('dark-pact', 'Dark Pact', 16, 'Sacrifices the weakest summon: every ally heals for 30% of its remaining HP. Counts as destroyed (Corpse Explosion triggers).', (b, m) => {
      const s = summonsOf(b, m).sort((a, c) => a.hp - c.hp)[0];
      if (!s) return false;
      const share = s.hp * 0.3;
      for (const a of b.partyOf(m)) b.heal(m, a, share);
      b.log(`${m.name} sacrifices the ${s.name}.`, 'skill');
      b.loseHp(s, s.hp + s.ward + 1, undefined, 'dark-pact');
    }, { canUse: (b, m) => summonsOf(b, m).length > 0 && b.partyOf(m).some((a) => b.hpFrac(a) < 0.7), strand: 'Summons' }),
    active('ossuary-shield', 'Ossuary Shield', 15, 'For 6 s, all her summons take −25% damage, and each gets a ward worth 90% of her magic power.', (b, m) => {
      const ss = summonsOf(b, m);
      if (!ss.length) return false;
      for (const s of ss) {
        b.addBuff(s, { id: 'ossuary', mods: [{ stat: 'dmgReduce', flat: 0.25 }], t: 6, power: 0.25, label: 'Ossuary Shield' }, m);
        b.addWard(s, mp(b, m) * 0.9);
      }
    }, { canUse: (b, m) => hasEnemies(b, m) && summonsOf(b, m).length > 0, strand: 'Summons' }),
  ],
  passives: [
    passive('grave-ward', 'Grave Ward', `Each new summon starts with a ward worth ${hpText(1.5)} of the Marrow's ward.`, {}, { strand: 'Summons' }),
    passive('corpse-explosion', 'Corpse Explosion', "When a summon is destroyed, it bursts for 100% magic damage on every enemy in the front row. These kills are the Marrow's, so they don't feed Harvest.", {}, { strand: 'Summons' }),
    passive('reapers-due', "Reaper's Due", 'The Harvest maximum goes up by 5 (10 → 15 kills, +75%).', {}, { strand: 'Summons' }),
    passive('bone-splinter', 'Bone Splinter', 'When a Zombie takes a crit, it splits off a small copy (30% of its HP, once per Zombie). The copy ignores the cap.', {}, { strand: 'Summons', map: true }),
    passive('shadow-veil', 'Shadow Veil', 'Summons get +20% evasion rating.', {}, { strand: 'Shadow' }),
    passive('necrotic-bond', 'Necrotic Bond', 'The Marrow takes −5% damage for each summon standing, up to −15%.', {}, { strand: 'Summons' }),
  ],
  startGear: { main: 'staff', armor: 'robes' },
};

export const ROSTER2: CharacterDef[] = [stalker, augur, ironclad, penitent, marrow];
