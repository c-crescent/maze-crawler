// The 0.3 characters (Roster I): the shrine-level-1 followers of Primal, Machina and Devotion.
// Gimmicks: characters.md → Gimmicks 5–7. Skills: skills.md → Domain skills 5–7.
import type { Battle, Mod, SkillDef, Unit, Side } from '../sim/battle';
import { makeUnit, zeroStats } from '../sim/battle';
import { depthFactor } from '../sim/formulas';
import { TUNING as T } from '../sim/tuning';
import type { CharacterDef } from './characters';
import { MEND } from './classes';
import { active, agiOf, agiSteps, anyEnemy, asPct, hasEnemies, hasPassive, passive, dmgText, hpText, summonDmg, summonHp, gainPool, summonSkill, tickPool } from './util';

const foesOf = (u: Unit): Side => (1 - u.side) as Side;
const mp = (b: Battle, u: Unit) => b.stat(u, 'magicPower');
const pp = (b: Battle, u: Unit) => b.stat(u, 'physPower');

// =====================================================================
// 5. Wildwalker (Primal × Agi): Wild Shape
// =====================================================================
export type Form = 'human' | 'bear' | 'wolf' | 'stag';
export const FORMS: Form[] = ['human', 'bear', 'wolf', 'stag'];
export const FORM_NAME: Record<Form, string> = { human: 'Human', bear: 'Bear', wolf: 'Wolf', stag: 'Stag' };
export const formOf = (u: Unit): Form => FORMS[u.res.form ?? 0];
const FORM_SKILLS: Record<string, Form> = { 'bear-form': 'bear', 'wolf-form': 'wolf', 'stag-form': 'stag' };

/** The forms whose bonuses apply now: the current one, plus the previous one for 3 s (Lingering Instinct). */
function activeForms(u: Unit): Form[] {
  const out = [formOf(u)];
  if ((u.res.lingerT ?? 0) > 0) { const p = FORMS[u.res.prevForm ?? 0]; if (!out.includes(p)) out.push(p); }
  return out;
}

function shift(b: Battle, u: Unit, to: Form): boolean {
  const from = formOf(u);
  if (from === to) return false;
  u.res.prevForm = FORMS.indexOf(from);
  u.res.lingerT = hasPassive(u, 'lingering-instinct') ? 3 : 0;
  u.res.form = FORMS.indexOf(to);
  // Bear moves it to the front row, Stag to the back; Wolf and Return keep the current row.
  if (to === 'bear') u.row = 'front';
  if (to === 'stag') u.row = 'back';
  if (to === 'wolf') u.res.pounce = 1;
  if (hasPassive(u, 'regrowth')) b.heal(u, u, b.maxHp(u) * 0.08);
  b.log(`${u.name} shifts into ${to === 'human' ? 'human form' : `${FORM_NAME[to]} form`}.`, 'skill');
  return true;
}

function formSkill(id: string, name: string, cd: number, to: Form, desc: string): SkillDef {
  return active(id, name, cd, desc, (b, u) => shift(b, u, to), {
    canUse: (b, u) => formOf(u) !== to && hasEnemies(b, u), strand: 'Beasts',
  });
}

const allyCount = (b: Battle, u: Unit) => b.partyOf(u).filter((a) => a !== u).length;

const wwReturn: SkillDef = {
  id: 'return', name: 'Return', kind: 'active', cd: 8,
  desc: 'Built-in. Takes it back to human form. Used only with Regrowth, below 50% HP, for the heal.',
  canUse: (b, u) => formOf(u) !== 'human' && hasPassive(u, 'regrowth') && b.hpFrac(u) < 0.5,
  use: (b, u) => shift(b, u, 'human'),
};

const wildwalker: CharacterDef = {
  id: 'wildwalker', name: 'Wildwalker', given: 'Hamr', cls: 'agi', god: 'primal', patron: 'Veles', pronoun: 'it', defaultRow: 'front',
  gimmick: {
    name: 'Wild Shape',
    desc: [
      'Beast forms are skills: Bear, Wolf and Stag. Using one shifts it into that form until the next shift.',
      'Each form changes the basic attack and gives its own bonuses. Every fight starts in human form, where basic attacks hit for 140%.',
      'Built-in Return takes it back to human form.',
      'Pounce: the first hit after shifting into Wolf is a guaranteed crit.',
      'Every 20 Agi gives −3% cooldown on beast-form skills, and a bonus by form: Bear takes −3% damage; Wolf heals itself for 3% of the damage its hits deal; Stag gets +6 magic power.',
    ],
    hooks: {
      onFightStart: (_b, u) => { u.res.form = 0; u.res.lingerT = 0; u.res.pounce = 0; u.res.bolts = 0; u.res.instinct = 1; },
      onTick: (b, u, dt) => {
        if ((u.res.lingerT ?? 0) > 0) u.res.lingerT -= dt;
        if ((u.res.surgeT ?? 0) > 0) { u.res.surgeT -= dt; if (u.res.surgeT <= 0) u.res.surgeN = 0; }
        if ((u.res.bloomT ?? 0) > 0) {
          u.res.bloomT -= dt;
          const share = u.res.bloomForm === 3 ? 0.025 : 0.015;
          if (u.res.bloomForm === 0 || u.res.bloomForm === 3) for (const a of b.partyOf(u)) b.heal(u, a, b.maxHp(a) * share * dt);
        }
        if ((u.res.furT ?? 0) > 0) u.res.furT -= dt;
        // Instinctive Shift: once per fight, below 30% HP.
        if (u.res.instinct && hasPassive(u, 'instinctive-shift') && b.hpFrac(u) < 0.3) {
          u.res.instinct = 0;
          const f = formOf(u);
          b.log(`${u.name}: Instinctive Shift`, 'skill');
          if (f === 'human') {
            shift(b, u, 'bear');
            const slot = u.skills.find((s) => s.def.id === 'bear-form');
            if (slot) slot.cd = 0;
          } else if (f === 'bear') b.heal(u, u, b.maxHp(u) * 0.2);
          else if (f === 'wolf') u.untargetable = Math.max(u.untargetable, 2);
          else for (const a of b.partyOf(u)) b.heal(u, a, b.maxHp(a) * 0.15);
        }
      },
      mods: (b, u) => {
        const out: Mod[] = [];
        for (const f of activeForms(u)) {
          if (f === 'bear') out.push({ stat: 'armor', pct: 0.3 }, { stat: 'maxHp', pct: 0.2 }, { stat: 'dmgReduce', flat: T.hero.agiBonus.bearTakeLess * agiSteps(u) });
          if (f === 'stag') out.push({ stat: 'magicPower', flat: T.hero.agiBonus.stagMagic * agiSteps(u) });
          if (f === 'wolf') out.push({ stat: 'evasion', pct: 0.15 });
        }
        const f = formOf(u);
        if (hasPassive(u, 'pack-tactics')) {
          const n = allyCount(b, u);
          if (n) out.push(f === 'human' ? { stat: 'dmgPct', flat: 0.05 * n } : f === 'bear' ? { stat: 'armor', pct: 0.05 * n } : f === 'wolf' ? { stat: 'crit', flat: 0.2 * n } : { stat: 'healDone', flat: 0.05 * n });
        }
        if (hasPassive(u, 'thick-fur')) {
          if (f === 'human') out.push({ stat: 'critResist', flat: 0.25 });
          if (f === 'bear') out.push({ stat: 'critResist', flat: 0.5 });
          if (f === 'wolf' && (u.res.furT ?? 0) > 0) out.push({ stat: 'evasion', pct: 0.2 });
        }
        if ((u.res.surgeT ?? 0) > 0 && u.res.surgeN) {
          const n = u.res.surgeN;
          const sf = FORMS[u.res.surgeForm ?? 0];
          out.push(sf === 'human' ? { stat: 'dmgPct', flat: 0.03 * n } : sf === 'bear' ? { stat: 'armor', pct: 0.03 * n } : sf === 'wolf' ? { stat: 'haste', flat: 0.03 * n } : { stat: 'magicPower', pct: 0.03 * n });
        }
        return out;
      },
      basicAttack: (b, u) => {
        const f = formOf(u);
        if (f === 'human') return false;
        if (f === 'bear') {
          const t = b.pickTarget(u);
          if (t) b.hit(u, t, { pct: 2.1, ranged: false, tag: 'basic', canEvade: true });
          return true;
        }
        if (f === 'wolf') {
          // Bite reaches the enemy back row (taunts still hold it) and comes 30% sooner.
          const foes = b.enemies(u).filter((x) => b.targetable(x, u));
          const back = foes.filter((x) => x.row === 'back');
          const t = b.tauntTarget(u, foes) ?? (back.length ? b.rng.pick(back) : b.pickTarget(u));
          if (t) b.hit(u, t, { pct: 1.4, ranged: true, tag: 'basic', canEvade: true });
          u.atkTimer -= u.weapon.interval * 0.3;
          return true;
        }
        // Stag: Antler Bolt, magic that can't be evaded. Every 3rd one also heals.
        const t = b.pickTarget(u);
        if (t) b.hit(u, t, { pct: 1.4, type: 'magic', base: mp(b, u), canEvade: false, ranged: true, tag: 'basic' });
        u.res.bolts = (u.res.bolts ?? 0) + 1;
        if (u.res.bolts % 3 === 0) { const a = b.lowestHp(b.partyOf(u)); if (a) b.heal(u, a, mp(b, u) * 0.4); }
        return true;
      },
      beforeHit: (b, u, _t, o) => {
        if (o.tag === 'basic' && formOf(u) === 'human') o.pct *= 1.4;
        if (u.res.pounce && formOf(u) === 'wolf') {
          u.res.pounce = 0;
          o.forceCrit = true;
          if (hasPassive(u, 'savage-pounce')) o.critDmgBonus = (o.critDmgBonus ?? 0) + 0.5;
        }
      },
      onHit: (b, u, t, r, o) => {
        if (r.dmg > 0 && t.side !== u.side && activeForms(u).includes('wolf')) b.heal(u, u, r.dmg * T.hero.agiBonus.wolfHeal * agiSteps(u));
        if ((u.res.surgeT ?? 0) <= 0 || r.evaded) return;
        const sf = FORMS[u.res.surgeForm ?? 0];
        if (sf === 'human' || sf === 'wolf' || (sf === 'stag' && o.type === 'magic')) u.res.surgeN = Math.min(10, (u.res.surgeN ?? 0) + 1);
      },
      onHitTaken: (b, u, _s, r) => {
        if ((u.res.surgeT ?? 0) > 0 && FORMS[u.res.surgeForm ?? 0] === 'bear' && !r.evaded) u.res.surgeN = Math.min(10, (u.res.surgeN ?? 0) + 1);
        if (r.crit && hasPassive(u, 'thick-fur')) {
          if (formOf(u) === 'wolf') u.res.furT = 3;
          if (formOf(u) === 'stag') b.heal(u, u, b.maxHp(u) * 0.05);
        }
      },
      onAnyDamage: (b, u, tgt, dmg, src) => {
        // Thorn Bloom (Bear): the front row reflects 15% of the damage it takes.
        if (src && src.alive && src.side !== tgt.side && tgt.side === u.side && b.hasBuff(tgt, 'thorn-reflect')) b.loseHp(src, dmg * 0.15, u, 'thorn-bloom');
      },
      onSkill: (b, u, s) => {
        if (!FORM_SKILLS[s.id]) return;
        const cut = 0.03 * Math.floor(agiOf(u) / 20);
        const slot = u.skills.find((x) => x.def.id === s.id);
        if (slot && cut > 0) slot.cut = cut;
        void b;
      },
    },
  },
  builtIns: [wwReturn],
  actives: [
    formSkill('bear-form', 'Bear Form', 12, 'bear', 'Shifts into Bear. Maul: 210% physical, melee. +30% armor and +20% max HP. Moves it to the front row.'),
    formSkill('wolf-form', 'Wolf Form', 10, 'wolf', 'Shifts into Wolf. Bite: 140% physical, 30% faster, reaches the back row. +15% evasion rating, and Pounce.'),
    formSkill('stag-form', 'Stag Form', 12, 'stag', "Shifts into Stag. Antler Bolt: 140% magic (Int), can't be evaded; every 3rd also heals the lowest-HP ally for 40%. Moves it to the back row."),
    active('primal-strike', 'Primal Strike', 6, 'Human: hits for 210%. Bear: 280% and taunts the target for 2 s. Wolf: an enemy in either row for 170% plus a bleed of 100% over 4 s. Stag: heals the lowest-HP ally for 100% magic.', (b, u) => {
      const f = formOf(u);
      if (f === 'stag') { const a = b.lowestHp(b.partyOf(u)); if (!a) return false; b.heal(u, a, mp(b, u)); return; }
      const t = f === 'wolf' ? anyEnemy(b, u) : b.pickTarget(u);
      if (!t) return false;
      const r = b.hit(u, t, { pct: f === 'human' ? 2.1 : f === 'bear' ? 2.8 : 1.7, isSkill: true, ranged: f === 'wolf' });
      if (r.evaded || !t.alive) return;
      if (f === 'bear') b.addTaunt(u, 2, t);
      if (f === 'wolf') b.addDot(u, t, { id: 'primal-bleed', total: b.baseFor(u, 'phys'), seconds: 4, type: 'phys', label: 'Bleed' });
    }, { canUse: (b, u) => (formOf(u) === 'stag' ? b.partyOf(u).some((a) => b.hpFrac(a) < 0.9) : hasEnemies(b, u)), strand: 'Beasts' }),
    active('wild-surge', 'Wild Surge', 16, 'For 6 s, by form: Human +3% damage per hit; Bear +3% armor per hit taken; Wolf +3% haste per hit; Stag +3% magic power per spell (up to 10).', (_b, u) => {
      u.res.surgeForm = u.res.form ?? 0;
      u.res.surgeT = 6;
      u.res.surgeN = 0;
    }, { canUse: hasEnemies, strand: 'Hunger' }),
    active('thorn-bloom', 'Thorn Bloom', 16, 'For 5 s, by form: Human, the party regenerates 1.5% of max HP per second; Bear, the front row reflects 15% of damage taken; Wolf, the party gets +15% evasion rating; Stag, the party regenerates 2.5% per second.', (b, u) => {
      const f = formOf(u);
      if (f === 'bear') {
        for (const a of b.partyOf(u).filter((x) => b.effectiveRow(x) === 'front')) b.addBuff(a, { id: 'thorn-reflect', mods: [], t: 5, power: 1, label: 'Thorn Bloom' }, u);
      } else if (f === 'wolf') {
        for (const a of b.partyOf(u)) b.addBuff(a, { id: 'thorn-evasion', mods: [{ stat: 'evasion', pct: 0.15 }], t: 5, power: 0.15, label: 'Thorn Bloom' }, u);
      } else {
        u.res.bloomForm = u.res.form ?? 0;
        u.res.bloomT = 5;
        for (const a of b.partyOf(u)) b.addBuff(a, { id: 'thorn-regen', mods: [], t: 5, power: 1, label: 'Thorn Bloom' }, u);
      }
    }, { canUse: hasEnemies, strand: 'Wild regen' }),
  ],
  passives: [
    passive('regrowth', 'Regrowth', 'Each shift (Return included) heals 8% of max HP.', {}, { strand: 'Wild regen' }),
    passive('savage-pounce', 'Savage Pounce', 'Pounce deals +50% crit damage.', {}, { strand: 'Beasts' }),
    passive('lingering-instinct', 'Lingering Instinct', "After a shift, the previous form's bonuses stay for 3 s.", {}, { strand: 'Beasts' }),
    passive('pack-tactics', 'Pack Tactics', 'Per ally: Human +5% damage; Bear +5% armor; Wolf +20% crit chance; Stag +5% healing done.', {}, { strand: 'Beasts', map: true }),
    passive('thick-fur', 'Thick Fur', 'Human: crits against it do −25% of their extra damage. Bear: half. Wolf: after being crit, +20% evasion rating for 3 s. Stag: after being crit, heals 5% of max HP.', {}, { strand: 'Beasts', map: true }),
    passive('instinctive-shift', 'Instinctive Shift', 'Once per fight, below 30% HP. Human: shifts into Bear and Bear Form is ready again. Bear: heals 20% of max HP. Wolf: can\'t be targeted for 2 s. Stag: the whole party heals 15%.', {}, { strand: 'Fate' }),
  ],
  startGear: { main: 'dagger', armor: 'leather' },
};

// =====================================================================
// 6. Rustmancer (Machina × Int): Scrapcraft
// =====================================================================
/** Construct numbers (gaps filled in 0.3; see characters.md → Scrapcraft). */
const CON = {
  turretLife: 15,
  turretHp: 0.5, // × the Rustmancer's max HP
  automatonHp: 1.5,
  mpHp: 2, // + this × magic power (the Int tie-in)
  wardShare: 0.5,
  turretArmor: 10, // × the depth factor
  automatonArmor: 40,
};

export function constructsOf(b: Battle, r: Unit): Unit[] {
  return b.units.filter((x) => x.alive && x.owner === r.uid && x.flags.has('construct'));
}

function build(b: Battle, r: Unit, kind: 'turret' | 'automaton', name: string, interval: number,
  basic: (b: Battle, c: Unit, r: Unit) => void): Unit {
  const dominion = hasPassive(r, 'dominion') ? 0.15 : 0;
  const f = depthFactor(b.tier);
  const share = kind === 'turret' ? CON.turretHp : CON.automatonHp * (hasPassive(r, 'reinforced-plating') ? 1.3 : 1);
  const base = zeroStats();
  base.maxHp = Math.round(summonHp(b.maxHp(r) * share + CON.mpHp * mp(b, r)) * (1 + dominion));
  base.magicPower = mp(b, r);
  base.dmgPct = dominion;
  base.armor = (kind === 'turret' ? CON.turretArmor : CON.automatonArmor) * f;
  base.mr = base.armor;
  const c = makeUnit({
    name, side: r.side, row: kind === 'turret' ? 'back' : 'front', kind: 'summon', base,
    weapon: { dmg: 0, offDmg: 0, interval, ranged: kind === 'turret', magic: true },
    owner: r.uid,
    lifetime: kind === 'turret' ? (hasPassive(r, 'extended-coils') ? 20 : CON.turretLife) : undefined,
  });
  c.hp = base.maxHp;
  c.ward = b.stat(r, 'wardMax') * summonHp(CON.wardShare);
  c.flags.add('construct');
  c.flags.add(kind);
  c.res.maxLife = c.lifetime ?? 0;
  c.res.cost = kind === 'automaton' ? 2 : 1;
  c.atkTimer = interval * 0.5;
  c.hooks.push({
    basicAttack: (bb, me) => { const owner = bb.units.find((x) => x.uid === me.owner); if (owner) basic(bb, me, owner); return true; },
    onHit: (bb, me, t, res) => {
      // Corrosive Rounds: −3% armor per construct hit, up to −15%, for 5 s.
      const owner = bb.units.find((x) => x.uid === me.owner);
      if (!owner || !hasPassive(owner, 'corrosive-rounds') || res.evaded || !t.alive) return;
      t.res.corrode = Math.min(5, (bb.hasBuff(t, 'corrode') ? t.res.corrode ?? 0 : 0) + 1);
      bb.removeBuff(t, 'corrode');
      bb.addBuff(t, { id: 'corrode', mods: [{ stat: 'armor', pct: -0.03 * t.res.corrode }], t: 5, power: t.res.corrode, debuff: true, label: `Corroded ×${t.res.corrode}` }, owner);
    },
  });
  if (kind === 'automaton') {
    c.targetWeight = 2;
    c.hooks.push({
      onDeath: (bb, me) => {
        // Self-Assembly: reassembles once at 30% HP; Salvage waits until it's destroyed for good.
        const owner = bb.units.find((x) => x.uid === me.owner);
        if (!owner || !hasPassive(owner, 'self-assembly') || me.res.reassembled || me.flags.has('dissolved')) return;
        me.res.reassembled = 1;
        bb.revive(me, 0.3);
        bb.log(`The ${me.name} reassembles.`, 'skill');
      },
    });
  }
  b.add(c);
  return c;
}

const canBuild = (b: Battle, r: Unit) => hasEnemies(b, r) && constructsOf(b, r).length < T.summons.cap;
const magicHit = (b: Battle, c: Unit, t: Unit, p: number) => b.hit(c, t, { pct: summonDmg(p), type: 'magic', canEvade: false, tag: 'basic' });

const rustmancer: CharacterDef = {
  id: 'rustmancer', name: 'Rustmancer', given: 'Hephaion', cls: 'int', god: 'machina', patron: 'Kothar-wa-Khasis', pronoun: 'he', defaultRow: 'back',
  gimmick: {
    name: 'Scrapcraft',
    desc: [
      'Constructs are skills. Turrets stand in the back row and last 15 s; automatons stand in the front row until destroyed. Enemies can target both.',
      `At most ${T.summons.cap} constructs at once. They fall apart at the end of a fight and don't count as party members.`,
      `Parts pay for constructs: he starts each fight with ${T.summons.parts.start}, gains 1 every ${T.summons.parts.every} s, and holds up to ${T.summons.parts.max}. If an earlier construct skill is ready but too expensive, later ones wait for it.`,
      `Salvage: whenever a construct falls apart (destroyed, timed out or detonated), it gives back ${Math.round(T.summons.parts.refund * 100)}% of its cost.`,
      `Machines instead of flesh: Mend heals for only ${asPct(MEND * T.hero.characters.rustmancer.heal)} when he casts it.`,
      `Construct HP and damage scale from his magic power; each starts with a ward worth ${hpText(CON.wardShare)} of his ward.`,
    ],
    hooks: {
      onFightStart: (_b, r) => { r.res.parts = T.summons.parts.start; },
      onAnyDeath: (b, r, victim) => {
        if (victim.owner !== r.uid || !victim.flags.has('construct') || victim.alive) return;
        gainPool(r, 'parts', (victim.res.cost ?? 0) * T.summons.parts.refund);
        if (hasPassive(r, 'spare-parts')) b.heal(r, r, b.maxHp(r) * 0.08);
      },
      onTick: (b, r, dt) => {
        tickPool(r, 'parts', dt);
        // Bulwark Protocol: while an automaton stands, the front row gets +10% armor.
        if (!hasPassive(r, 'bulwark-protocol') || !constructsOf(b, r).some((c) => c.flags.has('automaton'))) return;
        for (const a of b.frontRow(r.side)) b.addBuff(a, { id: 'bulwark-protocol', mods: [{ stat: 'armor', pct: 0.1 }], t: 0.25, power: 0.1, label: 'Bulwark Protocol' });
      },
    },
  },
  builtIns: [],
  actives: [
    summonSkill('parts', 'bolt-turret', 'Bolt Turret', 6, 1, `Builds a turret that fires once per second at a random enemy in either row, for ${dmgText(1.6)} magic damage.`, canBuild, (b, r) => {
      build(b, r, 'turret', 'Bolt Turret', 1, (bb, c) => { const t = anyEnemy(bb, c); if (t) magicHit(bb, c, t, 1.6); });
    }, { strand: 'Constructs' }),
    summonSkill('parts', 'iron-sentinel', 'Iron Sentinel', 9, 2, `Builds an automaton with HP worth ${hpText(CON.automatonHp)} of his max HP. It hits for ${dmgText(0.6)} magic damage, and enemies target it more often than the party's front row.`, canBuild, (b, r) => {
      build(b, r, 'automaton', 'Iron Sentinel', 2, (bb, c) => { const t = bb.pickTarget(c); if (t) magicHit(bb, c, t, 0.6); });
    }, { strand: 'Constructs' }),
    active('overload', 'Overload', 14, 'Detonates one construct (the turret closest to running out, else the automaton with the lowest HP) for 150% magic damage to every enemy in the front row. Salvage triggers.', (b, r) => {
      const cs = constructsOf(b, r);
      const turrets = cs.filter((c) => c.flags.has('turret')).sort((a, c) => (a.lifetime ?? 0) - (c.lifetime ?? 0));
      const c = turrets[0] ?? cs.sort((a, x) => b.hpFrac(a) - b.hpFrac(x))[0];
      const row = b.frontRow(foesOf(r)).filter((x) => b.targetable(x));
      if (!c || !row.length) return false;
      b.dissolve(c, `${r.name} overloads the ${c.name}.`);
      for (const t of row) b.hit(r, t, { pct: 1.5, type: 'magic', canEvade: false, aoe: true, isSkill: true });
    }, { canUse: (b, r) => constructsOf(b, r).length > 0 && hasEnemies(b, r), strand: 'Constructs' }),
    summonSkill('parts', 'flame-turret', 'Flame Turret', 7, 1, `Builds a turret that sprays every enemy in the front row for ${dmgText(0.4)} magic damage every 2 s and sets them burning (${dmgText(0.4)} more over 4 s).`, canBuild, (b, r) => {
      build(b, r, 'turret', 'Flame Turret', 2, (bb, c) => {
        for (const t of bb.frontRow(foesOf(c)).filter((x) => bb.targetable(x))) {
          const res = bb.hit(c, t, { pct: summonDmg(0.4), type: 'magic', canEvade: false, aoe: true, tag: 'basic' });
          if (res.dmg && t.alive) bb.addDot(c, t, { id: 'burning', total: mp(bb, c) * summonDmg(0.4), seconds: 4, type: 'magic', label: 'Burning' });
        }
      });
    }, { strand: 'Constructs' }),
    summonSkill('parts', 'mender-drone', 'Mender Drone', 9, 1, `Builds a turret that heals the lowest-HP ally or construct for ${dmgText(0.4)} of magic power every 3 s.`, canBuild, (b, r) => {
      build(b, r, 'turret', 'Mender Drone', 3, (bb, c, owner) => {
        const t = bb.lowestHp(bb.allies(c).filter((x) => x.canBeHealed && x.hp < bb.maxHp(x)));
        if (t) bb.heal(c, t, mp(bb, owner) * summonDmg(0.4));
      });
    }, { strand: 'Constructs' }),
    active('surge-field', 'Surge Field', 16, 'For 5 s, every construct gets +40% haste and damage.', (b, r) => {
      for (const c of constructsOf(b, r)) b.addBuff(c, { id: 'surge-field', mods: [{ stat: 'haste', flat: 0.4 }, { stat: 'dmgPct', flat: 0.4 }], t: 5, power: 0.4, label: 'Surge Field' }, r);
    }, { canUse: (b, r) => constructsOf(b, r).length > 0 && hasEnemies(b, r), strand: 'Machines instead of flesh' }),
  ],
  passives: [
    passive('reinforced-plating', 'Reinforced Plating', 'Automatons get +30% HP.', {}, { strand: 'Constructs' }),
    passive('extended-coils', 'Extended Coils', 'Turrets last 20 s instead of 15.', {}, { strand: 'Constructs' }),
    passive('corrosive-rounds', 'Corrosive Rounds', "Each construct hit lowers the target's armor by 3%, stacking up to 15%, for 5 s.", {}, { strand: 'Machines instead of flesh' }),
    passive('bulwark-protocol', 'Bulwark Protocol', 'While an automaton stands, the front row gets +10% armor.', {}, { strand: 'Constructs', map: true }),
    passive('self-assembly', 'Self-Assembly', "Each automaton reassembles once at 30% HP after it's destroyed. Salvage triggers only when it's destroyed for good.", {}, { strand: 'Constructs', map: true }),
    passive('spare-parts', 'Spare Parts', 'Each time Salvage triggers, he heals 8% of max HP.', {}, { strand: 'Machines instead of flesh' }),
  ],
  startGear: { main: 'wand', off: 'focus', armor: 'robes' },
};

// =====================================================================
// 7. Justiciar (Devotion × Str): Oath of Guard
// =====================================================================
/** Guard's shield as a share of physical power, and Oath of Blood's ward per HP spent (0.7 balance: were 65% and 150%). */
const GUARD = 0.4, OATH = 1;
const takenLog = new WeakMap<Unit, { t: number; d: number }[]>();

function giveGuard(b: Battle, j: Unit): void {
  const t = b.lowestHp(b.partyOf(j));
  if (!t) return;
  const amount = pp(b, j) * GUARD * (hasPassive(j, 'stalwart') ? 1.3 : 1);
  // The Penitent can't hold ward: the shield becomes healing (Mortification), and there's no Guard to track.
  if (t.flags.has('noWard')) { b.addWard(t, amount); return; }
  // A new shield replaces the ally's old one.
  if ((t.res.guard ?? 0) > 0) t.ward = Math.max(0, t.ward - t.res.guard);
  b.addWard(t, amount);
  t.res.guard = amount;
  t.res.guardBy = j.uid;
}

const justiciar: CharacterDef = {
  id: 'justiciar', name: 'Justiciar', given: 'Mei-Lan', cls: 'str', god: 'devotion', patron: 'Nanshe', pronoun: 'she', defaultRow: 'front',
  gimmick: {
    name: 'Oath of Guard',
    desc: [
      `Guard: every 6 s, the ally with the lowest HP % gets a ward shield worth ${asPct(GUARD)} of her physical power. A new shield replaces the old one.`,
      'Mercy: 15% of the damage she takes becomes healing for the ally with the lowest HP %.',
      'Shields scale from physical power, which comes from Str.',
    ],
    hooks: {
      onFightStart: (_b, j) => { j.res.guardT = 1; takenLog.set(j, []); if (hasPassive(j, 'aegis')) { (j.blocks ??= []).push({ every: 6, cd: 0 }); } },
      onTick: (b, j, dt) => {
        j.res.guardT -= dt;
        if (j.res.guardT <= 0) { j.res.guardT = hasPassive(j, 'vigilance') ? 4 : 6; giveGuard(b, j); }
      },
      onDamageTaken: (b, j, dmg) => {
        const log = takenLog.get(j);
        if (log) { log.push({ t: b.time, d: dmg }); while (log.length && log[0].t < b.time - 5) log.shift(); }
        // On a killing blow she's already at 0 HP, so Mercy goes to someone who still stands.
        const a = b.lowestHp(b.partyOf(j).filter((x) => x.hp > 0));
        if (a) b.heal(j, a, dmg * (hasPassive(j, 'shared-burden') ? 0.25 : 0.15));
      },
      onAnyDamage: (b, j, tgt, _dmg, src, absorbed) => {
        if (tgt.res.guardBy !== j.uid || !(tgt.res.guard > 0) || absorbed <= 0) return;
        tgt.res.guard -= absorbed;
        if (tgt.res.guard > 0) return;
        tgt.res.guard = 0;
        // Retribution: a broken Guard shield strikes back at the attacker.
        if (hasPassive(j, 'retribution') && src && src.alive && src.side !== j.side) {
          b.hit(j, src, { pct: 0.5, base: pp(b, j), canEvade: false, noHooks: true, tag: 'retribution' });
        }
      },
      mods: (_b, j) => [
        ...(hasPassive(j, 'shared-burden') ? [{ stat: 'takenPct' as const, flat: 0.1 }] : []),
        ...(hasPassive(j, 'blessed-vigor') ? [{ stat: 'healRecv' as const, flat: 0.2 }] : []),
      ],
    },
  },
  builtIns: [],
  actives: [
    active('intervene', 'Intervene', 16, 'For 5 s, she takes all the damage aimed at the lowest-HP ally instead. Everything taken this way feeds Mercy.', (b, j) => {
      const a = b.lowestHp(b.partyOf(j).filter((x) => x !== j));
      if (!a) return false;
      a.res.coverT = 5;
      a.res.coverBy = j.uid;
      b.addBuff(a, { id: 'intervene', mods: [], t: 5, power: 1, label: `Covered by ${j.name}` }, j);
    }, { canUse: (b, j) => hasEnemies(b, j) && b.partyOf(j).some((x) => x !== j && b.hpFrac(x) < 0.7), strand: 'Protection' }),
    active('verdict', 'Verdict', 10, 'Hits one enemy for 150% plus 50% of the damage she took in the last 5 s.', (b, j) => {
      const t = b.pickTarget(j);
      if (!t) return false;
      const taken = (takenLog.get(j) ?? []).filter((x) => x.t >= b.time - 5).reduce((a, x) => a + x.d, 0);
      b.hit(j, t, { pct: 1, base: b.baseFor(j, 'phys') * 1.5 + taken * 0.5, isSkill: true });
    }, { strand: 'Protection' }),
    active('steadfast-prayer', 'Steadfast Prayer', 14, 'Heals herself for 15% of max HP plus 100% of physical power.', (b, j) => {
      b.heal(j, j, b.maxHp(j) * 0.15 + pp(b, j));
    }, { canUse: (b, j) => hasEnemies(b, j) && b.hpFrac(j) < 0.7, strand: 'Protection' }),
    active('shield-bash', 'Shield Bash', 10, 'Hits for 120%, stuns for 1 s, and refreshes Guard right away.', (b, j) => {
      const t = b.pickTarget(j);
      if (!t) return false;
      const r = b.hit(j, t, { pct: 1.2, isSkill: true });
      if (!r.evaded && t.alive) b.stunUnit(t, 1, j);
      giveGuard(b, j);
      j.res.guardT = hasPassive(j, 'vigilance') ? 4 : 6;
    }, { strand: 'Protection' }),
    active('oath-of-blood', 'Oath of Blood', 16, `Spends 20% of current HP; every ally gets a ward worth ${asPct(OATH)} of the HP spent.`, (b, j) => {
      const spent = Math.round(j.hp * 0.2);
      if (spent <= 0) return false;
      j.hp -= spent; // spent, not taken: no Mercy
      for (const a of b.partyOf(j)) b.addWard(a, spent * OATH);
    }, { canUse: (b, j) => hasEnemies(b, j) && b.hpFrac(j) > 0.5, strand: 'Sacrifice' }),
    active('hallowed-line', 'Hallowed Line', 15, 'For 5 s, every ally in the front row takes −20% damage.', (b, j) => {
      for (const a of b.partyOf(j).filter((x) => b.effectiveRow(x) === 'front')) b.addBuff(a, { id: 'hallowed-line', mods: [{ stat: 'dmgReduce', flat: 0.2 }], t: 5, power: 0.2, label: 'Hallowed Line' }, j);
    }, { canUse: hasEnemies, strand: 'Protection' }),
  ],
  passives: [
    passive('stalwart', 'Stalwart', 'Guard shields are +30% stronger.', {}, { strand: 'Protection' }),
    passive('shared-burden', 'Shared Burden', 'Mercy turns 25% of damage taken into healing (instead of 15%), but she takes +10% damage.', {}, { strand: 'Sacrifice' }),
    passive('vigilance', 'Vigilance', 'Guard comes every 4 s instead of 6.', {}, { strand: 'Protection' }),
    passive('aegis', 'Aegis', 'Blocks one hit every 6 s completely.', {}, { strand: 'Protection', map: true }),
    passive('blessed-vigor', 'Blessed Vigor', '+20% healing received.', {}, { strand: 'Protection', map: true }),
    passive('retribution', 'Retribution', 'When a Guard shield breaks, the attacker takes 50% of her physical power as damage.', {}, { strand: 'Protection' }),
  ],
  startGear: { main: 'sword', off: 'shield', armor: 'plate' },
};

export const ROSTER1: CharacterDef[] = [wildwalker, rustmancer, justiciar];
