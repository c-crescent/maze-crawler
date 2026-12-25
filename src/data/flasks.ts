/** Flask bases and affixes (docs/gdd/items.md, "Flask affixes" and "Utility flasks"). Numbers and item levels are poedb's. */
import type { Affix } from './items';

export type UtilityFlask = 'raincoat' | 'monsoon' | 'incense' | 'grease' | 'daylight' | 'razor' | 'pangolin' | 'smoke' | 'turtle' | 'fog' | 'glass' | 'pepper' | 'hornet' | 'mountain';
export type FlaskKind = 'life' | 'mana' | 'cleanse' | UtilityFlask;
export type FlaskGroup = 'life' | 'mana' | 'utility';
/** What a bonus changes while it lasts. In percent, except armour, evasion and ward. The five statuses mean you're immune to them. */
export type BonusStat =
  | 'resThree' | 'resPrimal' | 'resDevotion' | 'resMachina' | 'resUmbra' | 'capPrimal' | 'capDevotion' | 'capMachina'
  | 'armour' | 'evasion' | 'ward' | 'armourMore' | 'evasionMore' | 'armourInc' | 'evasionInc' | 'critChance' | 'damage' | 'speed' | 'stunHarder' | 'stunRecovery' | 'avoidStun' | 'leech'
  | 'burn' | 'chill' | 'shock' | 'bleed' | 'poison';
export type BonusStats = Partial<Record<BonusStat, number>>;
export interface FlaskBase {
  name: string; group: FlaskGroup; at: number; perUse: number; max: number; icon: string;
  /** {turns} and the names of its bonuses are filled in by `flaskText` (rules/flasks.ts). */
  text: string;
  gives?: BonusStats;
}

/** Magic flasks, flask affixes and the 14 utility flasks drop, and the merchant sells them. */
export const NEW_FLASKS: boolean = true;
/** A flask's bonus lasts your next 3 turns (FA1 a, UF). */
export const FLASK_TURNS = 3;
/** A Hasty flask's lasts 2. */
export const HASTY_TURNS = 2;
/** At this share of your max life or less, you're on low life. */
export const LOW_LIFE = 0.5;

const utility = (name: string, at: number, perUse: number, max: number, gives: BonusStats, text: string): FlaskBase =>
  ({ name: `${name} Flask`, group: 'utility', at, perUse, max, gives, icon: name.toLowerCase(), text: `${text} for {turns} turns` });
export const FLASKS: Record<FlaskKind, FlaskBase> = {
  life: { name: 'Life Flask', group: 'life', at: 1, perUse: 8, max: 24, icon: 'flask', text: 'Restores {0} life' },
  mana: { name: 'Mana Flask', group: 'mana', at: 1, perUse: 8, max: 24, icon: 'flask', text: 'Restores {0} mana' },
  cleanse: { name: 'Cleansing Flask', group: 'utility', at: 1, perUse: 8, max: 24, icon: 'cleanse', text: 'Removes every burn, bleed, poison, chill, shock and dread' },
  raincoat: utility('Raincoat', 8, 15, 40, { resThree: 35 }, '+{resThree}% Primal, Devotion and Machina resistance'),
  monsoon: utility('Monsoon', 18, 20, 50, { resPrimal: 40, capPrimal: 5 }, '+{resPrimal}% Primal resistance, and +{capPrimal}% to its cap,'),
  incense: utility('Incense', 18, 20, 50, { resDevotion: 40, capDevotion: 5 }, '+{resDevotion}% Devotion resistance, and +{capDevotion}% to its cap,'),
  grease: utility('Grease', 18, 20, 50, { resMachina: 40, capMachina: 5 }, '+{resMachina}% Machina resistance, and +{capMachina}% to its cap,'),
  daylight: utility('Daylight', 18, 35, 65, { resUmbra: 35 }, '+{resUmbra}% Umbra resistance'),
  razor: utility('Razor', 27, 20, 40, { critChance: 100 }, '{critChance}% increased crit chance'),
  pangolin: utility('Pangolin', 27, 30, 60, { armour: 1500 }, '+{armour} armour'),
  smoke: utility('Smoke', 27, 30, 60, { evasion: 1500 }, '+{evasion} evasion'),
  turtle: utility('Turtle', 27, 40, 60, { armourMore: 20 }, '{armourMore}% more armour'),
  fog: utility('Fog', 27, 40, 60, { evasionMore: 20 }, '{evasionMore}% more evasion'),
  glass: utility('Glass', 27, 40, 60, { ward: 200 }, 'Refills your ward, and +{ward} ward'),
  pepper: utility('Pepper', 27, 40, 60, { damage: 40 }, '{damage}% increased damage'),
  hornet: utility('Hornet', 27, 40, 60, { speed: 20 }, '{speed}% increased attack and cast speed'),
  mountain: utility('Mountain', 27, 20, 50, { stunHarder: 30 }, '{stunHarder}% harder to stun, and at most one stun,'),
};
export const FLASK_KINDS = Object.keys(FLASKS) as FlaskKind[];

/** What a dropped flask is: before floor 8 the Cleansing Flask is the only utility flask (UF4 a). */
export const FLASK_SPLIT = { early: { life: 50, mana: 35, utility: 15 }, later: { life: 35, mana: 25, utility: 40 } } satisfies Record<string, Record<FlaskGroup, number>>;

export type FlaskStat =
  | 'maxCharges' | 'chargesGained' | 'fewerPerUse' | 'morePerUse' | 'critCharge' | 'hitCharge' | 'more' | 'moreLow' | 'fromMana' | 'fromLife'
  | 'stronger' | 'weaker' | 'burn' | 'chill' | 'shock' | 'bleed' | 'poison' | 'leftovers'
  | 'armourInc' | 'evasionInc' | 'resThree' | 'stunRecovery' | 'avoidStun' | 'critChance' | 'leech';
export interface FlaskAffix extends Pick<Affix, 'name' | 'kind' | 'text' | 'tiers'> {
  on: readonly FlaskGroup[];
  /** Left off the Cleansing Flask, which removes every status already (FA5 a). */
  notCleanse?: boolean;
  /** In the pool you can choose from at the bench. */
  crafted?: boolean;
  stats: readonly FlaskStat[];
}
const ALL = ['life', 'mana', 'utility'] as const;
const add = (kind: Affix['kind'], name: string, on: readonly FlaskGroup[], stats: FlaskStat[], text: string, rows: number[][], more: Partial<FlaskAffix> = {}): FlaskAffix => ({
  kind, name, on, stats, text, tiers: rows.map(([at, ...v]) => ({ at: at!, ranges: stats.map((_, i) => [v[i * 2]!, v[i * 2 + 1]!] as const) })), ...more,
});
const status = (stat: FlaskStat, name: string, at: number, text: string) => add('suffix', name, ALL, [stat], `Removes ${text}, and you’re immune to it for 3 turns`, [[at, 1, 1]], { notCleanse: true });

export const FLASK_AFFIXES = {
  brimming: add('prefix', 'Brimming', ALL, ['maxCharges'], '+{0} max charges', [[2, 16, 19], [22, 20, 23], [42, 24, 27], [62, 28, 31], [82, 32, 35]], { crafted: true }),
  refilling: add('prefix', 'Refilling', ALL, ['chargesGained'], '{0}% more charges gained', [[3, 16, 20], [23, 21, 25], [43, 26, 30], [63, 31, 45], [83, 46, 50]], { crafted: true }),
  frugal: add('prefix', 'Frugal', ALL, ['fewerPerUse'], '{0}% fewer charges per use', [[14, 14, 16], [31, 17, 19], [48, 20, 22], [65, 23, 25], [82, 26, 28]]),
  surgical: add('prefix', 'Surgical', ALL, ['critCharge'], '{0}% chance for a charge when you crit', [[8, 11, 15], [26, 16, 20], [44, 21, 25], [62, 26, 30], [80, 31, 35]]),
  bruising: add('prefix', 'Bruising', ALL, ['hitCharge'], '{0} charge when an enemy hits you', [[29, 1, 1], [63, 2, 2], [80, 3, 3]]),
  heavy: add('prefix', 'Heavy', ['life', 'mana'], ['more', 'morePerUse'], 'Restores {0}% more, and costs {1}% more charges', [[10, 21, 26, 20, 25], [28, 27, 32, 20, 25], [46, 33, 38, 20, 25], [64, 39, 44, 20, 25], [82, 45, 50, 20, 25]], { crafted: true }),
  desperate: add('prefix', 'Desperate', ['life'], ['moreLow'], 'Restores {0}% more while your life is at 50% or less', [[6, 101, 106], [25, 107, 112], [44, 113, 118], [63, 119, 124], [82, 125, 130]]),
  draining: add('prefix', 'Draining', ['life'], ['more', 'fromMana'], 'Restores {0}% more life, and takes {1}% of it from your mana', [[13, 35, 39, 10, 10], [30, 40, 44, 10, 10], [47, 46, 50, 10, 10], [64, 51, 55, 10, 10], [81, 56, 60, 10, 10]]),
  bloodstained: add('prefix', 'Bloodstained', ['mana'], ['more', 'fromLife'], 'Restores {0}% more mana, and takes {1}% of it from your life', [[13, 41, 46, 15, 15], [30, 47, 52, 15, 15], [47, 53, 58, 15, 15], [64, 59, 64, 15, 15], [81, 65, 70, 15, 15]]),
  hasty: add('prefix', 'Hasty', ['utility'], ['stronger'], `Its bonus is {0}% stronger, but lasts ${HASTY_TURNS} turns`, [[20, 25, 25]]),
  thin: add('prefix', 'Thin', ['utility'], ['chargesGained', 'weaker'], '{0}% more charges gained, but its bonus is {1}% weaker', [[20, 37, 42, 25, 25], [36, 43, 48, 25, 25], [52, 49, 54, 25, 25], [68, 55, 60, 25, 25], [84, 61, 66, 25, 25]]),
  dousing: status('burn', 'of Dousing', 6, 'burns'),
  blankets: status('chill', 'of Blankets', 4, 'chill'),
  rubberSoles: status('shock', 'of Rubber Soles', 6, 'shock'),
  bandages: status('bleed', 'of Bandages', 8, 'bleeding'),
  antidotes: status('poison', 'of Antidotes', 16, 'poison'),
  leftovers: add('suffix', 'of Leftovers', ['life'], ['leftovers'], 'Restores a further {0}% of its life over 3 turns', [[25, 11, 16], [39, 17, 22], [53, 23, 28], [67, 29, 34], [81, 35, 40]]),
  crab: add('suffix', 'of the Crab', ['utility'], ['armourInc'], '{0}% increased armour for 3 turns', [[6, 41, 45], [32, 46, 50], [58, 51, 55], [84, 56, 60]], { crafted: true }),
  eel: add('suffix', 'of the Eel', ['utility'], ['evasionInc'], '{0}% increased evasion for 3 turns', [[6, 41, 45], [32, 46, 50], [58, 51, 55], [84, 56, 60]], { crafted: true }),
  umbrellas: add('suffix', 'of Umbrellas', ['utility'], ['resThree'], '+{0}% Primal, Devotion and Machina resistance for 3 turns', [[1, 12, 14], [41, 15, 17], [81, 18, 20]], { crafted: true }),
  boulder: add('suffix', 'of the Boulder', ['utility'], ['stunRecovery'], '{0}% stun recovery for 3 turns', [[1, 51, 56], [19, 57, 62], [37, 63, 68], [55, 69, 74], [73, 75, 80]], { crafted: true }),
  anvil: add('suffix', 'of the Anvil', ['utility'], ['avoidStun'], '{0}% chance to avoid being stunned for 3 turns', [[12, 31, 35], [29, 36, 40], [46, 41, 45], [63, 46, 50], [80, 51, 55]]),
  thumbtack: add('suffix', 'of the Thumbtack', ['utility'], ['critChance'], '{0}% increased crit chance for 3 turns', [[18, 26, 31], [34, 32, 37], [50, 38, 43], [66, 44, 49], [82, 50, 55]]),
  mosquito: add('suffix', 'of the Mosquito', ['utility'], ['leech'], '{0}% of attack damage as lifesteal for 3 turns', [[10, 0.4, 0.4], [20, 0.5, 0.5], [40, 0.6, 0.6], [60, 0.7, 0.7], [80, 0.8, 0.8]]),
} satisfies Record<string, FlaskAffix>;
export type FlaskAffixId = keyof typeof FLASK_AFFIXES;
export const flaskAffix = (id: FlaskAffixId): FlaskAffix => FLASK_AFFIXES[id];
