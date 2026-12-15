// How the balance runner plays. "sensible" plays like an attentive player: it fills skill slots
// from a fixed build per character, keeps each gear slot on the best tier of the same item, and
// salvages what nobody can use. "naive" is the 0.1 runner's old behavior (no builds, no gear),
// kept so results can be compared with earlier numbers.
import { Rng } from '../../src/sim/rng';
import type { Game, Stop } from '../../src/sim/game';
import { activeSlots, canEquip, passiveSlots } from '../../src/sim/hero';
import { BUILDINGS, PARTY_MAX } from '../../src/sim/game';
import { buyPrice, rarityRank, type AffixKey, type Item } from '../../src/sim/items';
import { CHARACTERS } from '../../src/content/characters';
import { GOD_IDS } from '../../src/content/shrines';

export type PolicyName = 'sensible' | 'naive';

/**
 * Default builds, in slot order (a unit uses at most one skill per step, checking slots in order,
 * so the first slots get first call). These are the runner's picks, not GDD decisions; edit freely.
 */
export const BUILDS: Record<string, { actives: string[]; passives: string[] }> = {
  ravager: { actives: ['rampage', 'primal-roar', 'cleave', 'crushing-blow'], passives: ['thick-hide', 'insatiable', 'fated-hunt'] },
  pistoleer: { actives: ['quick-shot', 'hail-of-lead', 'long-shot', 'ricochet'], passives: ['steel-nerves', 'deadly-rhythm', 'keen-edge'] },
  zealot: { actives: ['brand-of-purity', 'mend', 'brand-of-valor', 'barrier'], passives: ['sheltering-oath', 'arcane-focus', 'everburning'] },
  obsidian: { actives: ['plague-strike', 'obsidian-shell', 'nightmare-steed', 'cleave'], passives: ['festering', 'deep-curse', 'black-blood'] },
  wildwalker: { actives: ['wolf-form', 'primal-strike', 'crippling-strike', 'wild-surge'], passives: ['pack-tactics', 'deadly-rhythm', 'instinctive-shift'] },
  rustmancer: { actives: ['bolt-turret', 'enfeeble', 'barrier', 'mend'], passives: ['arcane-focus', 'extended-coils', 'spare-parts'] },
  justiciar: { actives: ['shield-bash', 'cleave', 'oath-of-blood', 'hallowed-line'], passives: ['stalwart', 'aegis', 'retribution'] },
  stalker: { actives: ['backstab', 'crippling-strike', 'quick-shot', 'shade-twin'], passives: ['dread-strikes', 'deadly-rhythm', 'keen-edge'] },
  augur: { actives: ['mend', 'wild-growth', 'read-the-omens', 'barrier'], passives: ['echoing-omen', 'arcane-focus', 'quickened-wheel'] },
  ironclad: { actives: ['challenge', 'steam-burst', 'magnet-field', 'overdrive-core'], passives: ['momentum', 'redline', 'iron-skin'] },
  penitent: { actives: ['lash-of-penance', 'martyrdom', 'crippling-strike', 'quick-shot'], passives: ['sanguine-grace', 'last-rites', 'fervor'] },
  marrow: { actives: ['raise-zombie', 'mend', 'barrier', 'ossuary-shield'], passives: ['grave-ward', 'corpse-explosion', 'shadow-veil'] },
};

/**
 * Until the first fall the starters use these: a new player hasn't found the best builds yet. With BUILDS
 * the party beats the scripted first Warden in about half the games, and the first fall never comes.
 */
const FIRST_RUN_BUILDS: typeof BUILDS = {
  ravager: { actives: ['devour', 'gnash', 'cleave', 'crushing-blow'], passives: ['thick-hide', 'wild-blood', 'fated-hunt'] },
  pistoleer: { actives: ['cooldown-cycle', 'hail-of-lead', 'long-shot', 'ricochet'], passives: ['overpressure', 'quickdraw', 'keen-edge'] },
  zealot: { actives: ['brand-of-wrath', 'mend', 'brand-of-valor', 'barrier'], passives: ['searing-faith', 'arcane-focus', 'everburning'] },
};

const SLOTS = ['main', 'off', 'armor'] as const;

/** Affixes nobody of that class wants, worth a reroll when there's Scrap to spare. */
const USELESS: Record<'str' | 'agi' | 'int', AffixKey[]> = {
  str: ['int', 'magicPower', 'foresight', 'healDone'],
  agi: ['int', 'magicPower', 'foresight', 'healDone'],
  int: ['str', 'physPower', 'foresight', 'accuracy'],
};

export class Policy {
  private rng: Rng;
  /** --party: from the second run on, these characters always go, in this order (unlocked for the test if needed). */
  party?: string[];
  /** Gold spent at merchants, so income can still be measured. */
  spent = 0;

  constructor(public name: PolicyName, seed: number) {
    // The runner's own choices use their own random stream, so changing the policy doesn't
    // reshuffle the game's (sensible only; naive keeps the old behavior exactly).
    this.rng = Rng.seed(seed ^ 0x9e3779b9);
  }

  /**
   * Before a run: raise shrines when affordable and fill the party. Sensible also builds (the
   * cheapest building it can afford, again and again), tempers worn gear, and starts at the
   * deepest shortcut it can pay for.
   */
  camp(g: Game): void {
    if (g.s.stop?.kind === 'levelup') g.spendByPreset();
    for (const god of GOD_IDS) while (!g.shrineError(god)) g.raiseShrine(god);
    // Only after the first fall: the scripted first run is played by the starters, as in the game.
    if (this.party && g.s.falls > 0) {
      for (const id of this.party) if (!g.s.unlocked.includes(id)) { (g as any).join(id); }
      g.s.unlocked = [...this.party, ...g.s.unlocked.filter((id) => !this.party!.includes(id))];
      g.s.party = this.party.slice(0, PARTY_MAX);
    }
    if (this.name === 'naive') return;
    for (const id of g.s.unlocked) if (g.s.party.length < PARTY_MAX && !g.s.party.includes(id)) g.togglePartyMember(id);
    for (;;) {
      const can = BUILDINGS.filter((k) => !g.buildError(k)).sort((a, b) => g.buildCost(a).gold - g.buildCost(b).gold);
      if (!can.length) break;
      g.build(can[0]);
    }
    this.prepare(g);
    for (const id of g.s.party) for (const it of Object.values(g.s.heroes[id].gear)) if (it && !g.temperError(it)) g.temper(it.id);
    for (const id of g.s.party) for (const it of Object.values(g.s.heroes[id].gear)) {
      for (let i = 0; it && i < it.affixes.length; i++) if (USELESS[CHARACTERS[id].cls].includes(it.affixes[i].k) && !g.rerollError(it)) g.reroll(it.id, i);
    }
    let t = g.deepestShortcut();
    while (t > 1 && g.shortcutError(t)) t--;
    g.setStartTier(t);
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
    else if (st.kind === 'merchant') { if (!naive) this.shop(g); g.leaveMerchant(); }
    else if (st.kind === 'loot') g.takeLoot();
    // Offerings and events, like the defaults with stops off: pay for the blessing if it can, then any choice it can take.
    else if (st.kind === 'shrine') { if (g.answerShrine(true)) g.answerShrine(false); }
    else if (st.kind === 'event') g.chooseEvent(this.pickEvent(g));
  }

  /** Sensible takes a locked choice when there is one (usually the best); otherwise, and for naive, a random one it can pay for. */
  private pickEvent(g: Game): number {
    const can = g.eventChoices().filter((c) => !c.error);
    const locked = this.name === 'sensible' ? can.filter((c) => c.lock) : [];
    return (this.name === 'naive' ? g.rng : this.rng).pick(locked.length ? locked : can).i;
  }

  /** Buy what would be an upgrade for someone in the party, cheapest first. */
  private shop(g: Game): void {
    for (const it of [...(g.s.run?.merchant ?? [])].sort((a, b) => buyPrice(a) - buyPrice(b))) {
      const better = g.s.party.some((id) => {
        const h = g.s.heroes[id];
        if (it.slot === 'trinket') return (['t1', 't2'] as const).some((s) => canEquip(h, it, s) === null && score(it) > (h.gear[s] ? score(h.gear[s]!) : 0));
        return SLOTS.some((s) => h.gear[s]?.base === it.base && canEquip(h, it, s) === null && score(it) > score(h.gear[s]!));
      });
      const price = buyPrice(it);
      if (better && g.buy(it.id) === null) { this.spent += price; this.prepare(g); }
    }
  }

  /** Outside fights: skills from the build, gear upgrades, salvage. */
  prepare(g: Game): void {
    if (g.battle) return;
    for (const id of g.s.party) {
      const b = (g.s.falls ? undefined : FIRST_RUN_BUILDS[id]) ?? BUILDS[id];
      if (!b) continue;
      for (let i = 0; i < activeSlots(g.s.level) && i < b.actives.length; i++) g.setSkill(id, 'active', i, b.actives[i]);
      for (let i = 0; i < passiveSlots(g.s.level) && i < b.passives.length; i++) g.setSkill(id, 'passive', i, b.passives[i]);
    }
    // Gear: an upgrade is the same base with a better score (tier, then rarity); trinkets of any base.
    for (const id of g.s.party) {
      const h = g.s.heroes[id];
      for (const slot of SLOTS) {
        const cur = h.gear[slot];
        if (!cur) continue;
        const best = g.s.pack
          .filter((it) => it.base === cur.base && score(it) > score(cur) && canEquip(h, it, slot) === null)
          .sort((a, b) => score(b) - score(a))[0];
        if (best) g.equip(id, best.id, slot);
      }
      for (const slot of ['t1', 't2'] as const) {
        const cur = h.gear[slot];
        const best = g.s.pack
          .filter((it) => it.slot === 'trinket' && (!cur || score(it) > score(cur)) && canEquip(h, it, slot) === null)
          .sort((a, b) => score(b) - score(a))[0];
        if (best) g.equip(id, best.id, slot);
      }
    }
    // Salvage anything that isn't an upgrade for someone on the roster (uniques are kept).
    const wanted = (it: Item) => it.rarity === 'unique' || g.s.unlocked.some((id) => {
      const gear = g.s.heroes[id].gear;
      if (it.slot === 'trinket') return !gear.t1 || !gear.t2 || score(it) > Math.min(score(gear.t1), score(gear.t2));
      return SLOTS.some((slot) => { const c = gear[slot]; return c && c.base === it.base && score(it) > score(c); });
    });
    for (const it of [...g.s.pack]) if (!wanted(it)) g.discard(it.id);
  }
}

/** The runner's rough gear value: tier first, then rarity (each rarity step about a third of a tier). */
function score(it: Item): number { return it.tier * 3 + rarityRank(it.rarity); }
