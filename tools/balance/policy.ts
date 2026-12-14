// How the balance runner plays. "sensible" plays like an attentive player: it fills skill slots
// from a fixed build per character, keeps each gear slot on the best tier of the same item, and
// salvages what nobody can use. "naive" is the 0.1 runner's old behavior (no builds, no gear),
// kept so results can be compared with earlier numbers.
import { Rng } from '../../src/sim/rng';
import type { Game, Stop } from '../../src/sim/game';
import { activeSlots, canEquip, passiveSlots } from '../../src/sim/hero';
import { PARTY_MAX } from '../../src/sim/game';
import { TUNING } from '../../src/sim/tuning';

export type PolicyName = 'sensible' | 'naive';

/**
 * Default builds, in slot order (a unit uses at most one skill per step, checking slots in order,
 * so the first slots get first call). These are the runner's picks, not GDD decisions; edit freely.
 */
export const BUILDS: Record<string, { actives: string[]; passives: string[] }> = {
  ravager: { actives: ['devour', 'gnash', 'cleave', 'crushing-blow'], passives: ['thick-hide', 'wild-blood', 'fated-hunt'] },
  pistoleer: { actives: ['cooldown-cycle', 'hail-of-lead', 'long-shot', 'ricochet'], passives: ['overpressure', 'quickdraw', 'keen-edge'] },
  zealot: { actives: ['brand-of-wrath', 'mend', 'brand-of-valor', 'barrier'], passives: ['searing-faith', 'arcane-focus', 'everburning'] },
  obsidian: { actives: ['plague-strike', 'reap', 'wither', 'challenge'], passives: ['festering', 'deep-curse', 'black-blood'] },
};

const SLOTS = ['main', 'off', 'armor'] as const;

export class Policy {
  private rng: Rng;
  constructor(public name: PolicyName, seed: number) {
    // The runner's own choices use their own random stream, so changing the policy doesn't
    // reshuffle the game's (sensible only; naive keeps the old behavior exactly).
    this.rng = Rng.seed(seed ^ 0x9e3779b9);
  }

  /** Before a run: raise the Umbra shrine when affordable, and fill the party. */
  camp(g: Game): void {
    if (g.s.stop?.kind === 'levelup') g.spendByPreset();
    if (g.s.umbraShrine === 0 && g.s.shards >= TUNING.economy.umbraShrineCost) g.raiseUmbraShrine();
    if (this.name === 'naive') return;
    for (const id of g.s.unlocked) if (g.s.party.length < PARTY_MAX && !g.s.party.includes(id)) g.togglePartyMember(id);
    this.prepare(g);
  }

  /** Answer a decision stop. */
  answer(g: Game, st: Stop): void {
    const naive = this.name === 'naive';
    if (!naive && st.kind !== 'fallen') this.prepare(g);
    if (st.kind === 'fork') g.chooseFork(naive ? g.rng.int(0, st.options.length - 1) : this.rng.int(0, st.options.length - 1));
    else if (st.kind === 'boss') g.confirmBoss();
    else if (st.kind === 'levelup') { g.spendByPreset(); if (!naive) this.prepare(g); }
    else if (st.kind === 'fullpack') g.keepGoing();
    else if (st.kind === 'fallen') g.acknowledgeFall();
  }

  /** Outside fights: skills from the build, gear upgrades, salvage. */
  prepare(g: Game): void {
    if (g.battle) return;
    for (const id of g.s.party) {
      const b = BUILDS[id];
      if (!b) continue;
      for (let i = 0; i < activeSlots(g.s.level) && i < b.actives.length; i++) g.setSkill(id, 'active', i, b.actives[i]);
      for (let i = 0; i < passiveSlots(g.s.level) && i < b.passives.length; i++) g.setSkill(id, 'passive', i, b.passives[i]);
    }
    // Gear: in 0.1 every item is Common, so the only upgrade is a higher tier of the same item.
    for (const id of g.s.party) {
      const h = g.s.heroes[id];
      for (const slot of SLOTS) {
        const cur = h.gear[slot];
        if (!cur) continue;
        const best = g.s.pack
          .filter((it) => it.base === cur.base && it.tier > cur.tier && canEquip(h, it, slot) === null)
          .sort((a, b) => b.tier - a.tier)[0];
        if (best) g.equip(id, best.id, slot);
      }
    }
    // Salvage anything that isn't an upgrade for someone on the roster.
    const wanted = (base: string, tier: number) => g.s.unlocked.some((id) =>
      SLOTS.some((slot) => { const c = g.s.heroes[id].gear[slot]; return c && c.base === base && tier > c.tier; }));
    for (const it of [...g.s.pack]) if (!wanted(it.base, it.tier)) g.discard(it.id);
  }
}
