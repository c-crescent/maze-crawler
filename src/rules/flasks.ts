/** What flasks do beyond their charges: the amount they restore and the bonuses that last a few turns (docs/gdd/items.md). */
import type { Ailment } from '../data/enemies';
import { FLASK_TURNS, flaskAffix, FLASKS, HASTY_TURNS, type BonusStat, type BonusStats, type FlaskAffixId, type FlaskKind } from '../data/flasks';
import { flaskAffixText, flaskStat, flaskValue, maxCharges, type Flask } from './items';

export interface Bonus {
  /** The kind of flask or the suffix it comes from. The same one from two flasks doesn't stack. */
  id: FlaskKind | FlaskAffixId;
  /** The flask itself, so drinking it again restarts its turns. */
  flask: string;
  stats: BonusStats;
  /** Life at the end of each turn ("of Leftovers"). */
  heals?: number;
  turns: number;
  /** Drunk this very turn. */
  fresh: boolean;
  slot?: number;
}

/** What a flask restores, "more at low life" included. */
export const restores = (f: Flask, low: boolean) => Math.round(flaskValue(f) * (1 + (low ? flaskStat(f, 'moreLow') : 0) / 100));
/** Hasty and Thin change both of a flask's bonuses. */
const power = (f: Flask) => 1 + (flaskStat(f, 'stronger') - flaskStat(f, 'weaker')) / 100;
export const bonusTurns = (f: Flask) => (flaskStat(f, 'stronger') ? HASTY_TURNS : FLASK_TURNS);

type Curable = Exclude<Ailment, 'dread'>;
const STATUSES: readonly Curable[] = ['burn', 'bleed', 'poison', 'chill', 'shock'];
/** The statuses it takes off you. */
export const removes = (f: Flask): Ailment[] => (f.flask === 'cleanse' ? [...STATUSES, 'dread'] : STATUSES.filter((x) => flaskStat(f, x)));

const scaled = (stats: BonusStats, by: number): BonusStats => Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v * by]));
/** Suffixes that work as a bonus. */
const LASTING: readonly string[] = ['armourInc', 'evasionInc', 'resThree', 'stunRecovery', 'avoidStun', 'critChance', 'leech', ...STATUSES] satisfies BonusStat[];

/** The bonuses you get from drinking a flask that restored `amount`. */
export function bonusesOf(f: Flask, amount = flaskValue(f)): Bonus[] {
  const more = { flask: f.id, turns: bonusTurns(f), fresh: true };
  const out: Bonus[] = [];
  const { gives } = FLASKS[f.flask];
  if (gives) out.push({ id: f.flask, stats: scaled(gives, power(f)), ...more });
  for (const a of f.affixes) {
    const stat = flaskAffix(a.id).stats[0]!;
    if (stat === 'leftovers') out.push({ id: a.id, stats: {}, heals: (amount * a.values[0]!) / 100 / more.turns, ...more });
    else if (LASTING.includes(stat)) out.push({ id: a.id, stats: scaled({ [stat]: a.values[0]! }, power(f)), ...more });
  }
  return out;
}

/** Different bonuses add up; of the same one, only the strongest counts. */
export function bonusTotal(list: readonly Bonus[], stat: BonusStat): number {
  const best = new Map<string, number>();
  for (const b of list) if (b.stats[stat]) best.set(b.id, Math.max(best.get(b.id) ?? 0, b.stats[stat]));
  return [...best.values()].reduce((a, x) => a + x, 0);
}
const strength = (b: Bonus) => b.heals ?? Object.values(b.stats)[0] ?? 0;
/** One entry per bonus for the screen: the strongest, and the longest of equals. */
export const shownBonuses = (list: readonly Bonus[]) =>
  [...new Set(list.map((b) => b.id))].map((id) => list.filter((b) => b.id === id).sort((a, b) => strength(b) - strength(a) || b.turns - a.turns)[0]!);

export function gainCharges(f: Flask, amount: number) {
  f.charges = Math.min(maxCharges(f), f.charges + amount * (1 + flaskStat(f, 'chargesGained') / 100));
}

// ---------- Texts ----------
const tidy = (x: number) => (Math.round(x * 10) / 10).toLocaleString('en');
/** What the flask itself does, with its own numbers. */
export function flaskText(f: Flask): string {
  const { text, gives } = FLASKS[f.flask];
  const stats = scaled(gives ?? {}, power(f));
  return text.replace('{0}', tidy(flaskValue(f))).replace('{turns}', String(bonusTurns(f))).replace(/\{(\w+)\}/g, (_, k: BonusStat) => tidy(stats[k] ?? 0));
}
/** Its affixes, one line each. Hasty and Thin already count in the suffix. */
export const flaskAffixLines = (f: Flask): string[] => f.affixes.map((a) => {
  const lasting = bonusesOf(f).some((b) => b.id === a.id);
  if (!lasting) return flaskAffixText(a);
  const by = LASTING.includes(flaskAffix(a.id).stats[0]!) ? power(f) : 1;
  return flaskAffixText({ ...a, values: a.values.map((v) => Math.round(v * by * 10) / 10) }).replace(`${FLASK_TURNS} turns`, `${bonusTurns(f)} turns`);
});
/** Short names for the row of running bonuses. */
export const bonusName = (b: Bonus): string => {
  const immune = STATUSES.find((x) => b.stats[x]);
  if (immune) return `No ${immune}`;
  if (!(b.id in FLASKS)) return flaskAffix(b.id as FlaskAffixId).name.replace(/^of (the )?/, '');
  return FLASKS[b.id as FlaskKind].name.replace(' Flask', '');
};
