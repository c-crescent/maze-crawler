/** The first Uniques (docs/gdd/0.3/uniques.md). */
import type { AffixId } from './items';
import type { FlaskAffixId, FlaskKind } from './flasks';

export type UniqueId =
  | 'twinOfNobody' | 'bottomlessTeacup' | 'secondOpinion' | 'appetite' | 'nothingPersonal' | 'longWayDown' | 'longGrudge' | 'borrowedBreath' | 'splinter' | 'redWeather' | 'apron' | 'highWater';
type Range = readonly [number, number];
export interface Unique {
  name: string;
  /** The base it's made on, or the flask. */
  base?: string; flask?: FlaskKind;
  /** The item level it starts dropping at. */
  at: number;
  /** Blueprints it costs. Each Unique has its own price, so changing one never touches another (IN3 a). */
  price: number;
  /** Ordinary lines: an affix with its own ranges. */
  lines: readonly (readonly [AffixId | FlaskAffixId, ...Range[]])[];
  effect: string;
}
export const UNIQUES: Record<UniqueId, Unique> = {
  twinOfNobody: { name: 'Twin of Nobody', base: 'dao2', at: 10, price: 3, lines: [['wPhys', [40, 49]], ['wSpeed', [5, 7]], ['lifeOnKill', [7, 10]]], effect: 'While your offhand is empty, attacks with it hit twice, at 60% damage each.' },
  bottomlessTeacup: { name: 'Bottomless Teacup', flask: 'life', at: 10, price: 3, lines: [['brimming', [16, 19]]], effect: 'Once per fight, drinking it at half life or less costs no charges.' },
  secondOpinion: { name: 'Second Opinion', base: 'jadeRing', at: 20, price: 4, lines: [['life', [40, 54]], ['resMachina', [12, 17]], ['strength', [14, 20]]], effect: 'When you would be stunned, you’re chilled instead.' },
  appetite: { name: 'Appetite', base: 'armour-gloves2', at: 25, price: 4, lines: [['defInc', [27, 42]], ['life', [55, 69]], ['attackSpeed', [11, 13]]], effect: 'Lifesteal you don’t need at full life becomes ward, up to 15% of your max life. It lasts until the fight ends.' },
  nothingPersonal: { name: 'Nothing Personal', base: 'hammer6', at: 30, price: 4, lines: [['wPhys', [65, 84]], ['wFlat2', [13, 17], [28, 32]], ['strength', [18, 22]]], effect: 'You can’t crit. 30% more attack damage.' },
  longWayDown: { name: 'The Long Way Down', base: 'armour-evasion-boots3', at: 30, price: 4, lines: [['defInc', [43, 55]], ['life', [70, 84]], ['resPrimal', [18, 23]]], effect: 'You act first in every fight, with 25% more action speed for your first 3 turns.' },
  longGrudge: { name: 'The Long Grudge', base: 'axe7', at: 40, price: 5, lines: [['wPhys', [85, 109]], ['wSpeed', [17, 19]], ['strength', [23, 27]]], effect: 'Your rage never fades, not even between fights.' },
  borrowedBreath: { name: 'Borrowed Breath', base: 'tideStone', at: 40, price: 5, lines: [['mana', [40, 44]], ['manaRegen', [30, 39]], ['intelligence', [23, 27]]], effect: 'When you’re short of mana for a spell, you pay the rest with life.' },
  splinter: { name: 'Splinter of the First Idol', base: 'armour-ward-shield4', at: 40, price: 5, lines: [['blockInc', [52, 57]], ['life', [85, 99]], ['strength', [23, 27]]], effect: 'Packs always attack a totem in front of them instead of you. Totems have 50% more life.' },
  redWeather: { name: 'Red Weather', base: 'armour-helmet5', at: 50, price: 6, lines: [['defInc', [56, 67]], ['life', [100, 114]], ['resDevotion', [30, 35]]], effect: 'Berserk lasts until the fight ends. You can’t use guards.' },
  apron: { name: 'The Idol-Maker’s Apron', base: 'armour-ward-body5', at: 50, price: 6, lines: [['defInc', [56, 67]], ['life', [100, 114]], ['intelligence', [28, 32]]], effect: '+1 maximum totem. You deal 30% less damage yourself.' },
  highWater: { name: 'High Water', base: 'staff9', at: 60, price: 8, lines: [['spellStaff', [121, 149]], ['manaStaff', [140, 159]], ['castSpeedStaff', [32, 37]]], effect: 'While your mana is above half, your spells deal 25% more damage. Below half, they cost half.' },
};
export const UNIQUE_IDS = Object.keys(UNIQUES) as UniqueId[];
