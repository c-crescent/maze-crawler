import { CHARACTER, DEFENCE_ITEM_LEVELS, DEFENCES, FLASK, GEAR_AFFIXES, GEAR_QUALITY, RULES, SHIELD_BLOCK, WEAPONS, WEAPON_DAMAGE, type WeaponType } from '../data/numbers';
import { totalMods, type Mods, type PassiveId } from '../data/passives';
import type { Setup } from '../data/builds';
import { line } from '../data/curves';

export type DamageType = 'physical' | 'primal' | 'umbra' | 'devotion' | 'machina';
export interface Weapon { type: WeaponType; min: number; max: number; speed: number; crit: number }

/** Everything about your character that a fight needs, worked out once from the setup. */
export interface Stats {
  level: number; floor: number; skillLevel: number;
  maxLife: number; maxMana: number; maxWard: number;
  armour: number; evasion: number; accuracy: number;
  block: number; blockCap: number; hasShield: boolean; shieldDefence: number;
  resist: Record<DamageType, number>;
  strength: number; strengthDamage: number;
  lifeRegen: number; lifeRegenShare: number; stunRecovery: number;
  weapons: Weapon[]; attackSpeedInc: number;
  mods: Mods;
  has: (id: PassiveId) => boolean;
  flasks: { life: number; mana: number; lifeValue: number; manaValue: number };
}

const ZERO: Mods = {
  strength: 0, dexterity: 0, intelligence: 0, flatLife: 0, incLife: 0, armour: 0, block: 0, incBlock: 0, blockCap: 0,
  resAll: 0, resPrimal: 0, resUmbra: 0, resDevotion: 0, resMachina: 0, meleePhysical: 0, primalDamage: 0, oneHandDamage: 0, twoHandDamage: 0,
  meleeCrit: 0, oneHandCrit: 0, twoHandCrit: 0, primalCrit: 0, meleeCritDamage: 0, oneHandCritDamage: 0, twoHandCritDamage: 0, primalCritDamage: 0,
  meleeSpeed: 0, oneHandSpeed: 0, twoHandSpeed: 0, primalSpeed: 0, cryCooldown: 0, cryEffect: 0,
};

function defence(setup: Setup, kind: 'armour' | 'evasion' | 'ward', pieces: number[]): number {
  const rows = DEFENCES[setup.defence][kind];
  if (!rows) return 0;
  return pieces.reduce((sum, p) => sum + line(rows.map((r, i) => [DEFENCE_ITEM_LEVELS[i]!, r[p]!] as const))(setup.floor), 0);
}

export function hands(setup: Setup): { dual: boolean; shield: boolean } {
  const one = WEAPONS[setup.weapon].hands === 1;
  const shield = one && setup.offhand === 'shield';
  return { shield, dual: one && !shield && setup.offhand !== 'none' };
}

export function makeStats(setup: Setup): Stats {
  const { floor, level } = setup;
  const mods: Mods = { ...ZERO, ...totalMods(setup.passives) };
  const has = (id: PassiveId) => (setup.passives[id] ?? 0) > 0;
  const affix = (k: keyof typeof GEAR_AFFIXES) => GEAR_AFFIXES[k](floor) * GEAR_QUALITY[setup.gear];
  const { dual, shield } = hands(setup);

  const strength = CHARACTER.attributes.strength + mods.strength + affix('strength');
  const dexterity = CHARACTER.attributes.dexterity + mods.dexterity;
  const intelligence = CHARACTER.attributes.intelligence + mods.intelligence;

  const life = CHARACTER.baseLife + CHARACTER.lifePerLevel * (level - 1) + strength * CHARACTER.perStrength.life + mods.flatLife + affix('life');
  const mana = CHARACTER.baseMana + CHARACTER.manaPerLevel * (level - 1) + intelligence * CHARACTER.perIntelligence.mana + affix('mana');

  const pieces = shield ? [0, 1, 2, 3, 4] : [0, 1, 2, 3];
  const gearDefence = 1 + affix('defences');
  const weapon = (type: WeaponType): Weapon => {
    const w = WEAPONS[type];
    const inc = 1 + affix('weaponPhysical');
    return { type, speed: w.speed, crit: w.crit, min: WEAPON_DAMAGE[w.hands].min(floor) * inc, max: WEAPON_DAMAGE[w.hands].max(floor) * inc };
  };
  const weapons = [weapon(setup.weapon)];
  if (dual) weapons.push(weapon(setup.offhand as WeaponType));

  const flatBlock = mods.block + (shield ? SHIELD_BLOCK : 0) + (dual ? RULES.dualWieldBlock : 0)
    + (shield && has('shieldbearer') ? 0.08 : 0) + (dual && has('twinGuard') ? 0.12 : 0);
  const canBlock = shield || dual || mods.block > 0;
  const blockCap = Math.min(RULES.blockCapLimit, RULES.blockCap + (has('twinGuard') ? 0.03 : 0));
  const block = canBlock ? flatBlock * (shield && has('shieldbearer') ? 1.3 : 1) * (has('ironWall') ? 2 : 1) : 0;

  const penalty = CHARACTER.resistancePenaltyPerRegion * Math.min(6, Math.floor((floor - 1) / 10));
  const res = (own: number) => Math.min(RULES.resistanceCap, affix('resistance') + mods.resAll + own - penalty);
  const carried = FLASK.carried(floor);
  const accuracy = CHARACTER.accuracyPerLevel * level + dexterity * CHARACTER.perDexterity.accuracy + affix('accuracy');
  const maul = has('thunderMaul') && (setup.weapon === 'sceptre' || setup.weapon === 'hammer');

  return {
    level, floor, skillLevel: setup.skillLevel,
    maxLife: Math.round(life * (1 + mods.incLife) * (has('bloodPact') ? 1.1 : 1)),
    maxMana: has('bloodPact') ? 0 : Math.round(mana),
    maxWard: Math.round(defence(setup, 'ward', pieces) * gearDefence * (1 + intelligence * CHARACTER.perIntelligence.ward)),
    armour: defence(setup, 'armour', pieces) * gearDefence * (1 + mods.armour),
    evasion: (CHARACTER.baseEvasion + defence(setup, 'evasion', pieces) * gearDefence) * (1 + dexterity * CHARACTER.perDexterity.evasion),
    accuracy: accuracy * (maul ? 2 : 1),
    block: Math.min(blockCap, block), blockCap,
    hasShield: shield,
    shieldDefence: shield ? (defence(setup, 'armour', [4]) + defence(setup, 'evasion', [4])) * gearDefence : 0,
    resist: { physical: 0, primal: res(mods.resPrimal), umbra: res(mods.resUmbra), devotion: res(mods.resDevotion), machina: res(mods.resMachina) },
    strength, strengthDamage: strength * CHARACTER.perStrength.meleePhysical,
    lifeRegen: affix('lifeRegen'), lifeRegenShare: has('hardy') ? 0.02 : 0,
    stunRecovery: affix('stunRecovery'),
    weapons, attackSpeedInc: affix('attackSpeed'),
    mods, has,
    flasks: { ...carried, lifeValue: Math.round(FLASK.life(floor)), manaValue: Math.round(FLASK.mana(floor)) },
  };
}
