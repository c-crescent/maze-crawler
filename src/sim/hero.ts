// Persistent characters (characters.md: Attributes, Levels) and building combat units from them.
import type { Battle, Mod, SkillDef, Unit } from './battle';
import { makeUnit, zeroStats } from './battle';
import { CHARACTERS, type CharacterDef } from '../content/characters';
import { CLASSES } from '../content/classes';
import type { Attr, Item } from './items';
import { makeItem } from './items';

export interface Attrs { str: number; agi: number; int: number; vit: number }

export interface Hero {
  id: string;
  attrs: Attrs;
  /** Free points per level go here by default (the spend preset). */
  preset: Attr;
  gear: { main?: Item; off?: Item; armor?: Item; t1?: Item; t2?: Item };
  actives: (string | null)[];
  passives: (string | null)[];
  row: 'front' | 'back';
  hp: number; // current HP, carried between fights
}

export const START_ATTR = 10;
export const START_MAIN = 15;

export function def(h: Hero | string): CharacterDef {
  return CHARACTERS[typeof h === 'string' ? h : h.id];
}
export function mainAttr(h: Hero | string): Exclude<Attr, 'vit'> { return CLASSES[def(h).cls].main; }

export function activeSlots(level: number): number { return level >= 30 ? 4 : level >= 15 ? 3 : level >= 5 ? 2 : 1; }
export function passiveSlots(level: number): number { return level >= 40 ? 3 : level >= 20 ? 2 : level >= 10 ? 1 : 0; }

/** The character's full pool: class skills, then god skills. */
export function activePool(h: Hero | string): SkillDef[] { const d = def(h); return [...d.actives, ...CLASSES[d.cls].actives]; }
export function passivePool(h: Hero | string): SkillDef[] { const d = def(h); return [...d.passives, ...CLASSES[d.cls].passives]; }
export function findSkill(h: Hero | string, id: string): SkillDef | undefined {
  return [...activePool(h), ...passivePool(h)].find((s) => s.id === id);
}

export function newHero(id: string): Hero {
  const d = def(id);
  const main = CLASSES[d.cls].main;
  const attrs: Attrs = { str: START_ATTR, agi: START_ATTR, int: START_ATTR, vit: START_ATTR };
  attrs[main] = START_MAIN;
  const h: Hero = {
    id, attrs, preset: main,
    gear: {
      main: makeItem(d.startGear.main, 1),
      off: d.startGear.off ? makeItem(d.startGear.off, 1) : undefined,
      armor: makeItem(d.startGear.armor, 1),
    },
    actives: [d.actives[0].id, null, null, null],
    passives: [null, null, null],
    row: d.defaultRow,
    hp: 0,
  };
  h.hp = maxHpOf(h);
  return h;
}

/** Level-up: +1 main attribute and +1 Vit are fixed; 2 free points are returned for spending. */
export function applyLevelFixed(h: Hero): void {
  h.attrs[mainAttr(h)] += 1;
  h.attrs.vit += 1;
}

export function gearMods(h: Hero): Mod[] {
  const out: Mod[] = [];
  for (const it of Object.values(h.gear)) if (it) out.push(...it.mods);
  return out;
}

/** Base stats from attributes and gear (characters.md: Per-point values). */
export function heroBaseStats(h: Hero) {
  const s = zeroStats();
  const a = h.attrs;
  s.maxHp = 10 * a.vit;
  s.physPower = 2 * a.str;
  s.armor = a.str;
  s.crit = 0.004 * a.agi;
  s.evasion = a.agi;
  s.accuracy = a.agi;
  s.magicPower = 2 * a.int;
  s.wardMax = 3 * a.int;
  s.regen = 0.005 * a.vit;
  for (const m of gearMods(h)) s[m.stat] += m.flat ?? 0;
  return s;
}

export function maxHpOf(h: Hero): number {
  // Passive % bonuses (e.g. Thick Hide) apply in battle; out of battle we use the base.
  return Math.round(heroBaseStats(h).maxHp);
}

export function canEquip(h: Hero, it: Item, slot: 'main' | 'off' | 'armor'): string | null {
  if (h.attrs[it.attr] < it.req) return `Needs ${it.req} ${it.attr.toUpperCase()}`;
  if (slot === 'armor') return it.slot === 'armor' ? null : 'Not armor';
  if (slot === 'main') return it.slot === 'main' ? null : 'Not a weapon';
  // offhand
  if (it.slot === 'off') return h.gear.main?.hands === 2 ? 'Two-handed weapon equipped' : null;
  if (it.slot === 'main') {
    if (it.hands === 2) return 'Two-handed';
    if (h.gear.main?.hands === 2) return 'Two-handed weapon equipped';
    if (it.base === 'gun' && h.id !== 'pistoleer') return 'Only the Pistoleer dual-wields guns';
    return null;
  }
  return 'Not an offhand item';
}

/** Build a combat unit for a fight. */
export function buildHeroUnit(h: Hero, level: number): Unit {
  const d = def(h);
  const base = heroBaseStats(h);
  const main = h.gear.main;
  const off = h.gear.off;
  // Twin Barrels needs a gun in each hand (EN a). Otherwise an offhand gun dual-wields like any one-handed weapon.
  const isGunPair = h.id === 'pistoleer' && main?.base === 'gun' && off?.base === 'gun';
  const weapon = main
    ? {
      dmg: main.dmg ?? 0,
      // Dual-wielding: a one-handed weapon in the offhand adds 50% of its damage (guns are the exception).
      offDmg: off?.slot === 'main' && !isGunPair ? Math.round((off.dmg ?? 0) * 0.5) : 0,
      interval: main.interval ?? 2, ranged: !!main.ranged, magic: !!main.magic,
    }
    : { dmg: 3, offDmg: 0, interval: 2, ranged: false, magic: d.cls === 'int' };
  const u = makeUnit({ name: d.name, side: 0, row: h.row, kind: 'hero', heroId: h.id, base, weapon });
  u.res.str = h.attrs.str;
  u.res.agi = h.attrs.agi;
  u.res.int = h.attrs.int;
  if (isGunPair) { u.res.twinGuns = 1; u.res.offGun = off?.dmg ?? 0; }
  u.hp = Math.min(h.hp, base.maxHp);
  u.startHpFrac = Math.max(0, Math.min(1, h.hp / maxHpOf(h)));
  u.ward = base.wardMax;
  u.hooks.push(d.gimmick.hooks);
  const nA = activeSlots(level);
  const nP = passiveSlots(level);
  for (const id of h.actives.slice(0, nA)) {
    const s = id ? findSkill(h, id) : undefined;
    if (s) { u.skills.push({ def: s, cd: (s.cd ?? 0) * 0.3 }); if (s.hooks) u.hooks.push(s.hooks); }
  }
  for (const b of d.builtIns) u.skills.push({ def: b, cd: (b.cd ?? 0) * 0.5, builtIn: true });
  for (const id of h.passives.slice(0, nP)) {
    const s = id ? findSkill(h, id) : undefined;
    if (s) { u.flags.add(`p:${s.id}`); if (s.hooks) u.hooks.push(s.hooks); }
  }
  return u;
}

/** After a fight, write HP back from the unit as the same share of max HP. Fallen heroes stay at 0 until healed. */
export function syncHeroFromUnit(h: Hero, u: Unit, b: Battle): void {
  const frac = u.alive ? Math.max(0, Math.min(1, u.hp / b.maxHp(u))) : 0;
  h.hp = Math.round(frac * maxHpOf(h));
  if (u.alive && h.hp <= 0) h.hp = 1;
}
