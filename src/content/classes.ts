// Class skills (skills.md: Class skills). 6 actives + 6 passives per class.
import type { SkillDef } from '../sim/battle';
import { TUNING as T } from '../sim/tuning';
import { active, anyEnemy, asPct, hasEnemies, passive, pct, strike } from './util';

export type ClassId = 'str' | 'agi' | 'int';

// ---------------- Str ----------------
const strActives: SkillDef[] = [
  active('cleave', 'Cleave', 6, 'Hits every enemy in the front row for 120%.', (b, u) => {
    const row = b.frontRow(1 - u.side as 0 | 1).filter((x) => b.targetable(x));
    if (!row.length) return false;
    for (const t of row) b.hit(u, t, { pct: 1.2, isSkill: true, aoe: true });
  }, { canUse: hasEnemies }),
  active('challenge', 'Challenge', 12, 'Every enemy must target the user for 4 s. Meanwhile the user takes −25% damage and has +30% armor.', (b, u) => {
    b.addTaunt(u, 4);
    b.addBuff(u, { id: 'challenge', mods: [{ stat: 'armor', pct: 0.3 }, { stat: 'dmgReduce', flat: 0.25 }], t: 4, power: 0.25, label: 'Challenge' }, u);
  }, { canUse: hasEnemies }),
  active('crushing-blow', 'Crushing Blow', 10, 'Hits one enemy for 250% and stuns it for 1 s.', (b, u) => {
    const t = b.pickTarget(u);
    if (!t) return false;
    const r = b.hit(u, t, { pct: 2.5, isSkill: true });
    if (!r.evaded && t.alive) b.stunUnit(t, 1, u);
  }),
  active('leap', 'Leap', 8, 'Jumps to an enemy in either row for 150% and slows it by 30% for 3 s.', (b, u) => {
    const back = b.backRow(1 - u.side as 0 | 1).filter((x) => b.targetable(x));
    const t = back.length ? b.rng.pick(back) : anyEnemy(b, u);
    if (!t) return false;
    const r = b.hit(u, t, { pct: 1.5, isSkill: true, ranged: true });
    if (!r.evaded && t.alive) b.slow(t, 0.3, 3, u);
  }),
  active('shield-wall', 'Shield Wall', 15, 'The whole party gets +20% armor for 5 s.', (b, u) => {
    for (const a of b.partyOf(u)) b.addBuff(a, { id: 'shield-wall', mods: [{ stat: 'armor', pct: 0.2 }], t: 5, power: 0.2, label: 'Shield Wall' }, u);
  }, { canUse: hasEnemies }),
  active('rend', 'Rend', 8, 'Hits for 100%, and the target bleeds for 200% over 6 s.', (b, u) => {
    const t = b.pickTarget(u);
    if (!t) return false;
    const r = b.hit(u, t, { pct: 1, isSkill: true });
    if (!r.evaded && t.alive) b.addDot(u, t, { id: 'rend', total: b.baseFor(u, 'phys') * 2, seconds: 6, type: 'phys', label: 'Bleed' });
  }),
];

const strPassives: SkillDef[] = [
  passive('thick-hide', 'Thick Hide', '+15% max HP.', { mods: () => [{ stat: 'maxHp', pct: 0.15 }] }),
  passive('retaliate', 'Retaliate', 'When hit, a 15% chance to strike back for 60%.', {
    onHitTaken: (b, u, src, r) => {
      if (!r.evaded && u.alive && src.alive && src.side !== u.side && b.rng.chance(0.15)) b.hit(u, src, { pct: 0.6, noHooks: true });
    },
  }),
  passive('bloodied-resolve', 'Bloodied Resolve', 'Below 50% HP, +20% physical power.', {
    mods: (b, u) => (b.hpFrac(u) < 0.5 ? [{ stat: 'physPower', pct: 0.2 }] : undefined),
  }),
  passive('iron-skin', 'Iron Skin', '+15% armor.', { mods: () => [{ stat: 'armor', pct: 0.15 }] }),
  passive('momentum', 'Momentum', 'Each hit gives +2% haste for 4 s, stacking up to 5 times.', {
    onHit: (b, u, _t, r) => {
      if (r.evaded) return;
      u.res.momentum = Math.min(5, (u.res.momentum ?? 0) + 1);
      u.res.momentumT = 4;
    },
    onTick: (_b, u, dt) => {
      if ((u.res.momentumT ?? 0) > 0) { u.res.momentumT -= dt; if (u.res.momentumT <= 0) u.res.momentum = 0; }
    },
    mods: (_b, u) => (u.res.momentum ? [{ stat: 'haste', flat: 0.02 * u.res.momentum }] : undefined),
  }),
  passive('second-wind', 'Second Wind', 'Once per fight, below 30% HP, heal 25% of max HP.', {
    onFightStart: (_b, u) => { u.res.secondWind = 1; },
    onTick: (b, u) => {
      if (u.res.secondWind && b.hpFrac(u) < 0.3) { u.res.secondWind = 0; b.heal(u, u, b.maxHp(u) * 0.25); b.log(`${u.name}: Second Wind`, 'skill'); }
    },
  }),
];

// ---------------- Agi ----------------
const agiActives: SkillDef[] = [
  active('flurry', 'Flurry', 8, '4 quick strikes on one enemy for 40% each; each rolls crit on its own.', (b, u) => {
    const t = b.pickTarget(u);
    if (!t) return false;
    for (let i = 0; i < 4 && t.alive; i++) b.hit(u, t, { pct: 0.4, isSkill: true });
  }),
  active('fan-of-blades', 'Fan of Blades', 10, 'Hits every enemy in both rows for 60%.', (b, u) => {
    for (const t of b.enemies(u).filter((x) => b.targetable(x))) b.hit(u, t, { pct: 0.6, isSkill: true, aoe: true, ranged: true });
  }, { canUse: hasEnemies }),
  active('smoke-bomb', 'Smoke Bomb', 14, 'The whole party gets +30% evasion rating for 4 s.', (b, u) => {
    for (const a of b.partyOf(u)) b.addBuff(a, { id: 'smoke-bomb', mods: [{ stat: 'evasion', pct: 0.3 }], t: 4, power: 0.3, label: 'Smoke Bomb' }, u);
  }, { canUse: hasEnemies }),
  active('expose', 'Expose', 12, 'One enemy takes +25% crit damage from the whole party for 6 s.', (b, u) => {
    const t = b.highestHp(b.enemies(u).filter((x) => b.targetable(x)));
    if (!t) return false;
    b.addBuff(t, { id: 'expose', mods: [{ stat: 'critTaken', flat: 0.25 }], t: 6, power: 0.25, debuff: true, label: 'Exposed' }, u);
  }),
  active('crippling-strike', 'Crippling Strike', 9, 'Hits for 120% and slows the target by 20% for 4 s.', (b, u) => {
    const t = b.pickTarget(u);
    if (!t) return false;
    const r = b.hit(u, t, { pct: 1.2, isSkill: true });
    if (!r.evaded && t.alive) b.slow(t, 0.2, 4, u);
  }),
  active('quick-shot', 'Quick Shot', 5, '3 shots at random enemies in either row, for 45% each. No gun needed.', (b, u) => {
    if (!hasEnemies(b, u)) return false;
    for (let i = 0; i < 3; i++) { const t = anyEnemy(b, u); if (t) b.hit(u, t, { pct: 0.45, isSkill: true, ranged: true, tag: 'shot' }); }
  }),
];

const agiPassives: SkillDef[] = [
  passive('keen-edge', 'Keen Edge', '+15% crit damage.', { mods: () => [{ stat: 'critDmg', flat: 0.15 }] }),
  passive('fleet-footed', 'Fleet-Footed', '+15% evasion rating.', { mods: () => [{ stat: 'evasion', pct: 0.15 }] }),
  passive('opportunist', 'Opportunist', '+25% damage against stunned or slowed enemies.', {
    beforeHit: (b, _u, t, o) => { if (t.stun > 0 || b.stat(t, 'slow') > 0) o.pct *= 1.25; },
  }),
  passive('deadly-rhythm', 'Deadly Rhythm', 'Each crit gives +1.5% haste for 4 s, stacking up to 10 times (+15%). Counts toward the haste cap.', {
    onHit: (_b, u, _t, r) => {
      if (!r.crit) return;
      u.res.rhythm = Math.min(10, (u.res.rhythm ?? 0) + 1);
      u.res.rhythmT = 4;
    },
    onTick: (_b, u, dt) => {
      if ((u.res.rhythmT ?? 0) > 0) { u.res.rhythmT -= dt; if (u.res.rhythmT <= 0) u.res.rhythm = 0; }
    },
    mods: (_b, u) => (u.res.rhythm ? [{ stat: 'haste', flat: 0.015 * u.res.rhythm }] : undefined),
  }),
  passive('riposte', 'Riposte', 'After evading an attack, the next attack deals +30% damage.', {
    onEvade: (_b, u) => { u.res.riposte = 1; },
    beforeHit: (_b, u, _t, o) => { if (u.res.riposte) { o.pct *= 1.3; u.res.riposte = 0; } },
  }),
  passive('swift', 'Swift', '+6% haste.', { mods: () => [{ stat: 'haste', flat: 0.06 }] }),
];

// ---------------- Int ----------------
/** Mend's heal, as a share of magic power. The Inquisitor's and the Rustmancer's are weaker still (`heal` in tuning.hero.characters). */
export const MEND = 0.85;
const magic = { type: 'magic' as const, isSkill: true, canEvade: false };
const intActives: SkillDef[] = [
  active('hex-bolt', 'Hex Bolt', 5, 'Hits one enemy for 200% magic damage.', (b, u) => strike(b, u, 2, magic) ? undefined : false),
  active('arc', 'Arc', 8, 'Lightning jumps between up to 3 enemies in either row, for 100% / 80% / 60%.', (b, u) => {
    const foes = b.rng.shuffle(b.enemies(u).filter((x) => b.targetable(x))).slice(0, 3);
    if (!foes.length) return false;
    foes.forEach((t, i) => b.hit(u, t, { ...magic, pct: [1, 0.8, 0.6][i] }));
  }),
  active('mend', 'Mend', 8, `Heals the ally with the lowest HP % for ${asPct(MEND)}.`, (b, u) => {
    const t = b.lowestHp(b.partyOf(u));
    if (!t) return false;
    b.heal(u, t, b.stat(u, 'magicPower') * MEND * ((T.hero.characters as Record<string, { heal?: number }>)[u.heroId ?? '']?.heal ?? 1));
  }, { canUse: (b, u) => b.partyOf(u).some((a) => b.hpFrac(a) < 0.8) }),
  active('barrier', 'Barrier', 16, 'Every ally gets a ward shield worth 20%.', (b, u) => {
    for (const a of b.partyOf(u)) b.addWard(a, b.stat(u, 'magicPower') * 0.2);
  }, { canUse: hasEnemies }),
  active('hush', 'Hush', 14, 'Silences one enemy for 3 s: no skills, but it still makes basic attacks.', (b, u) => {
    const foes = b.enemies(u).filter((x) => b.targetable(x));
    const withSkills = foes.filter((x) => x.skills.length);
    const t = withSkills.length ? b.rng.pick(withSkills) : b.pickTarget(u);
    if (!t) return false;
    b.silenceUnit(t, 3, u);
  }),
  active('enfeeble', 'Enfeeble', 15, 'Every enemy deals −15% damage for 5 s.', (b, u) => {
    for (const t of b.enemies(u)) b.addBuff(t, { id: 'enfeeble', mods: [{ stat: 'dealLess', flat: 0.15 }], t: 5, power: 0.15, debuff: true, label: 'Enfeebled' }, u);
  }, { canUse: hasEnemies }),
];

const intPassives: SkillDef[] = [
  passive('arcane-focus', 'Arcane Focus', '+12% magic power.', { mods: () => [{ stat: 'magicPower', pct: 0.12 }] }),
  passive('deep-ward', 'Deep Ward', '+25% ward.', { mods: () => [{ stat: 'wardMax', pct: 0.25 }] }),
  passive('dominion', 'Dominion', 'Rustmancer and Marrow: constructs and summons +15% HP and damage. Inquisitor and Augur: every enemy −15% armor.', {
    // Checked every step, so enemies that join mid-fight (Leech Swarms, Bloaters) get it too.
    // The Rustmancer (and later the Marrow) reads it when building constructs instead.
    onTick: (b, u) => {
      if (u.heroId === 'rustmancer' || u.heroId === 'marrow') return;
      for (const t of b.enemies(u)) if (!b.hasBuff(t, 'dominion')) b.addBuff(t, { id: 'dominion', mods: [{ stat: 'armor', pct: -0.15 }], t: Infinity, power: 0.15, debuff: true, label: 'Dominion' });
    },
  }),
  passive('clarity', 'Clarity', "Each skill cast restores 10% of the user's max ward, up to the maximum.", {
    onSkill: (b, u) => b.restoreWard(u, 0.1),
  }),
  passive('lingering-magic', 'Lingering Magic', "The user's buffs and debuffs last +25% longer.", { mods: () => [{ stat: 'buffDuration', flat: 0.25 }] }),
  passive('spellpierce', 'Spellpierce', "The user's spells ignore 20% of magic resistance.", { mods: () => [{ stat: 'mrPierce', flat: 0.2 }] }),
];

export const CLASSES: Record<ClassId, { id: ClassId; name: string; main: 'str' | 'agi' | 'int'; actives: SkillDef[]; passives: SkillDef[] }> = {
  str: { id: 'str', name: 'Vanguard', main: 'str', actives: strActives, passives: strPassives },
  agi: { id: 'agi', name: 'Skirmisher', main: 'agi', actives: agiActives, passives: agiPassives },
  int: { id: 'int', name: 'Adept', main: 'int', actives: intActives, passives: intPassives },
};

export { pct };
