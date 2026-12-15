// The 12 random elite modifiers (combat.md → Elite modifiers, 0.5). Numbers are in tuning.ts → enemies.eliteMods.
import type { Unit } from '../sim/battle';
import type { Rng } from '../sim/rng';
import { TUNING as T } from '../sim/tuning';

export type EliteModId =
  | 'hasted' | 'armored' | 'vampiric' | 'warded' | 'thorned' | 'frenzied'
  | 'regenerating' | 'commander' | 'volatile' | 'marksman' | 'arcane' | 'dreadful';

export interface EliteMod {
  name: string;
  desc: () => string;
  apply: (u: Unit) => void;
  /** False where the modifier would do nothing (B9 a) or clash with one it already has. */
  fits?: (u: Unit, have: EliteModId[]) => boolean;
}

const E = () => T.enemies.eliteMods;
const p = (n: number) => `${Math.round(n * 100)}%`;
/** Auras are refreshed every step and fade this soon after their source falls. */
const AURA = 0.25;

export const ELITE_MODS: Record<EliteModId, EliteMod> = {
  hasted: {
    name: 'Hasted', desc: () => `+${p(E().hasted)} haste.`,
    apply: (u) => { u.base.haste += E().hasted; },
  },
  armored: {
    name: 'Armored', desc: () => `×${E().armored} armor.`,
    fits: (u) => u.base.armor > 0,
    apply: (u) => { u.base.armor *= E().armored; },
  },
  vampiric: {
    name: 'Vampiric', desc: () => `Heals for ${p(E().vampiric)} of the damage it deals.`,
    fits: (_u, have) => !have.includes('regenerating'),
    apply: (u) => {
      u.hooks.push({
        onHit: (b, me, _t, r) => { if (r.dmg) b.heal(me, me, r.dmg * E().vampiric); },
        onDotTick: (b, me, _t, dmg) => { b.heal(me, me, dmg * E().vampiric); },
      });
    },
  },
  warded: {
    name: 'Warded', desc: () => `Starts the fight with a ward worth ${p(E().warded)} of its max HP.`,
    apply: (u) => { u.hooks.push({ onFightStart: (b, me) => b.addWard(me, b.maxHp(me) * E().warded) }); },
  },
  thorned: {
    name: 'Thorned', desc: () => `Sends ${p(E().thorned)} of the physical damage it takes from hits back at the attacker.`,
    apply: (u) => {
      u.hooks.push({
        onHitTaken: (b, me, src, r, o) => {
          if (r.dmg > 0 && (o.type ?? 'phys') === 'phys' && src.alive && src.side !== me.side) b.loseHp(src, r.dmg * E().thorned, me, 'thorned');
        },
      });
    },
  },
  frenzied: {
    name: 'Frenzied', desc: () => `Below ${p(E().frenzyBelow)} HP: +${p(E().frenzyDmg)} damage and +${p(E().frenzyHaste)} haste.`,
    apply: (u) => {
      u.hooks.push({
        mods: (b, me) => (b.hpFrac(me) < E().frenzyBelow ? [{ stat: 'dmgPct', flat: E().frenzyDmg }, { stat: 'haste', flat: E().frenzyHaste }] : undefined),
      });
    },
  },
  regenerating: {
    name: 'Regenerating', desc: () => `Heals ${p(E().regen)} of max HP per second. Counts as healing.`,
    fits: (_u, have) => !have.includes('vampiric'),
    apply: (u) => { u.hooks.push({ onTick: (b, me, dt) => { if (me.hp < b.maxHp(me)) b.heal(me, me, b.maxHp(me) * E().regen * dt); } }); },
  },
  commander: {
    name: 'Commander', desc: () => `While it stands, every other enemy takes ${p(E().commander)} less damage.`,
    apply: (u) => {
      u.hooks.push({
        onTick: (b, me) => {
          for (const a of b.side(me.side)) if (a !== me) b.addBuff(a, { id: 'commander', mods: [{ stat: 'dmgReduce', flat: E().commander }], t: AURA, power: E().commander, label: `Commander: takes ${p(E().commander)} less damage` });
        },
      });
    },
  },
  volatile: {
    name: 'Volatile', desc: () => `When it dies, it deals ${E().volatile}× its attack as magic damage to the whole front row.`,
    apply: (u) => {
      u.hooks.push({
        onDeath: (b, me) => {
          // Not when it pulled itself back together (Scrap Golem) or just faded.
          if (me.alive || me.flags.has('dissolved')) return;
          b.log(`The ${me.name} explodes!`, 'warn');
          for (const t of b.frontRow(me.side === 1 ? 0 : 1)) b.burst(me, t, me.weapon.dmg * E().volatile, 'volatile');
        },
      });
    },
  },
  marksman: {
    name: 'Marksman', desc: () => 'Its basic attacks always go for the hero with the lowest HP %. A taunt still stops that.',
    fits: (u) => !u.flags.has('ownAim'),
    apply: (u) => { u.flags.add('marksman'); },
  },
  arcane: {
    name: 'Arcane', desc: () => "Its basic attacks are magic and can't be evaded.",
    fits: (u) => !u.weapon.magic, // Casters' already are
    apply: (u) => {
      u.hooks.push({
        beforeHit: (b, me, _t, o) => {
          if (o.tag !== 'basic') return;
          o.base ??= b.baseFor(me, o.type ?? 'phys');
          o.type = 'magic';
          o.canEvade = false;
        },
      });
    },
  },
  dreadful: {
    name: 'Dreadful', desc: () => `Each of its hits inflicts Dread (−${p(E().dread)} damage dealt, ${E().dreadSeconds} s).`,
    fits: (u) => !u.flags.has('noHits'),
    apply: (u) => { u.hooks.push({ onHit: (b, me, t, r) => { if (r.dmg > 0 && t.alive) b.dread(t, E().dread, E().dreadSeconds, me); } }); },
  },
};

export const ELITE_MOD_IDS = Object.keys(ELITE_MODS) as EliteModId[];

/** 1 random modifier at tiers 1–2, 2 at tiers 3–4, 3 from tier 5 on (Q1 a). */
export function eliteModCount(tier: number): number { return T.enemies.eliteModTiers.filter((t) => tier >= t).length; }

/** Roll and apply an elite's random modifiers: no repeats, none that clash or would do nothing. */
export function addEliteMods(rng: Rng, u: Unit, tier: number, never: EliteModId[] = []): void {
  const have: EliteModId[] = [];
  for (let i = 0; i < eliteModCount(tier); i++) {
    const can = ELITE_MOD_IDS.filter((id) => !have.includes(id) && !never.includes(id) && (ELITE_MODS[id].fits?.(u, have) ?? true));
    if (!can.length) break;
    const id = rng.pick(can);
    ELITE_MODS[id].apply(u);
    have.push(id);
  }
  u.eliteMods = have;
}
