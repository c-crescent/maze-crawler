// Persistent characters (characters.md: Attributes, Levels) and building combat units from them.
import type { Battle, Mod, SkillDef, Unit, Weapon } from './battle';
import { makeUnit, zeroStats } from './battle';
import { CHARACTERS, type CharacterDef } from '../content/characters';
import { CLASSES } from '../content/classes';
import type { Attr, GearSlot, Item } from './items';
import { itemAttrs, itemHooks, itemMods, makeItem, reqText, unmetReqs } from './items';
import { TUNING as T } from './tuning';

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
  /** Free respecs left: the first, plus one each time a skill slot opens (characters.md → Levels). */
  freeRespecs: number;
}

export function def(h: Hero | string): CharacterDef {
  return CHARACTERS[typeof h === 'string' ? h : h.id];
}
export function mainAttr(h: Hero | string): Exclude<Attr, 'vit'> { return CLASSES[def(h).cls].main; }

export function activeSlots(level: number): number { return T.hero.activeSlotLevels.filter((l) => level >= l).length; }
export function passiveSlots(level: number): number { return T.hero.passiveSlotLevels.filter((l) => level >= l).length; }

/** The character's full pool: class skills, then domain skills. */
export function activePool(h: Hero | string): SkillDef[] { const d = def(h); return [...d.actives, ...CLASSES[d.cls].actives]; }
export function passivePool(h: Hero | string): SkillDef[] { const d = def(h); return [...d.passives, ...CLASSES[d.cls].passives]; }
export function findSkill(h: Hero | string, id: string): SkillDef | undefined {
  return [...activePool(h), ...passivePool(h)].find((s) => s.id === id);
}

export function newHero(id: string): Hero {
  const d = def(id);
  const main = CLASSES[d.cls].main;
  const a0 = T.hero.startAttr;
  const attrs: Attrs = { str: a0, agi: a0, int: a0, vit: a0 };
  attrs[main] = T.hero.startMain;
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
    freeRespecs: 1,
  };
  h.hp = maxHpOf(h);
  return h;
}

/** Level-up: the main attribute and Vit points are fixed; the free points are spent separately. */
export function applyLevelFixed(h: Hero): void {
  h.attrs[mainAttr(h)] += T.hero.levelMain;
  h.attrs.vit += T.hero.levelVit;
}

export function gearMods(h: Hero): Mod[] {
  const out: Mod[] = [];
  for (const it of Object.values(h.gear)) if (it) out.push(...itemMods(it));
  return out;
}

/** Attributes with gear affixes added. Item requirements read the character's own attributes (h.attrs). */
export function effectiveAttrs(h: Hero): Attrs {
  const a = { ...h.attrs };
  for (const it of Object.values(h.gear)) if (it) for (const [k, v] of Object.entries(itemAttrs(it))) a[k as Attr] += v ?? 0;
  return a;
}

/** Base stats from attributes and gear (characters.md: Per-point values). */
export function heroBaseStats(h: Hero) {
  const s = zeroStats();
  const a = effectiveAttrs(h);
  const pp = T.hero.perPoint;
  const own: { dmg?: number; hp?: number; power?: number } = (T.hero.characters as Record<string, object>)[h.id] ?? {};
  s.maxHp = pp.vitHp * a.vit;
  s.physPower = pp.strPhysPower * a.str;
  s.armor = pp.strArmor * a.str;
  s.crit = pp.agiCrit * a.agi;
  s.critDmg = pp.agiCritDmg * a.agi;
  s.evasion = pp.agiEvasion * a.agi;
  s.accuracy = pp.agiAccuracy * a.agi;
  s.magicPower = pp.intMagicPower * a.int;
  s.wardMax = pp.intWard * a.int;
  s.regen = pp.vitRegen * a.vit;
  // Gear's % mods (% Armor, % Max HP…) multiply all of that stat: attributes, base stats and flat affixes.
  const pct = zeroStats();
  for (const m of gearMods(h)) { s[m.stat] += m.flat ?? 0; pct[m.stat] += m.pct ?? 0; }
  for (const k of Object.keys(pct) as (keyof typeof pct)[]) if (pct[k]) s[k] *= 1 + pct[k];
  s.maxHp *= own.hp ?? 1;
  s.physPower *= own.power ?? 1;
  s.magicPower *= own.power ?? 1;
  s.dmgPct = (1 + s.dmgPct) * (own.dmg ?? 1) - 1;
  return s;
}

/** Max HP from 1 point of Vit. */
export function hpPerVit(id: string): number {
  const own: { hp?: number } = (T.hero.characters as Record<string, object>)[id] ?? {};
  return T.hero.perPoint.vitHp * (own.hp ?? 1);
}

export function maxHpOf(h: Hero): number {
  // Passive % bonuses (e.g. Thick Hide) apply in battle; out of battle we use the base.
  return Math.round(heroBaseStats(h).maxHp);
}

export function canEquip(h: Hero, it: Item, slot: GearSlot): string | null {
  const unmet = unmetReqs(it, h.attrs);
  if (unmet.length) return `Requires ${reqText(unmet, true)}`;
  if (slot === 't1' || slot === 't2') return it.slot === 'trinket' ? null : 'Not a trinket';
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

/** The weapon a character fights with, from both hands. */
export function heroWeapon(h: Hero): Weapon & { gunPair: boolean; offGun: number } {
  const main = h.gear.main;
  const off = h.gear.off;
  // Twin Barrels needs a gun in each hand (EN a). Otherwise an offhand gun dual-wields like any one-handed weapon.
  const gunPair = h.id === 'pistoleer' && main?.base === 'gun' && off?.base === 'gun';
  const weapon = main
    ? {
      dmg: main.dmg ?? 0,
      // Dual-wielding: a one-handed weapon in the offhand adds 50% of its damage (guns are the exception).
      offDmg: off?.slot === 'main' && !gunPair ? Math.round((off.dmg ?? 0) * T.hero.dualWield) : 0,
      interval: main.interval ?? 2, ranged: !!main.ranged, magic: !!main.magic,
    }
    : { dmg: T.hero.unarmedDmg, offDmg: 0, interval: T.hero.unarmedInterval, ranged: false, magic: def(h).cls === 'int' };
  return { ...weapon, gunPair, offGun: gunPair ? off?.dmg ?? 0 : 0 };
}

/** Build a combat unit for a fight. */
export function buildHeroUnit(h: Hero, level: number): Unit {
  const d = def(h);
  const base = heroBaseStats(h);
  const { gunPair: isGunPair, offGun, ...weapon } = heroWeapon(h);
  const u = makeUnit({ name: d.name, side: 0, row: h.row, kind: 'hero', heroId: h.id, base, weapon });
  const ea = effectiveAttrs(h);
  u.res.str = ea.str;
  u.res.agi = ea.agi;
  u.res.int = ea.int;
  if (isGunPair) { u.res.twinGuns = 1; u.res.offGun = offGun; }
  u.hp = Math.min(h.hp, base.maxHp);
  u.startHpFrac = Math.max(0, Math.min(1, h.hp / maxHpOf(h)));
  u.ward = base.wardMax;
  for (const f of d.flags ?? []) u.flags.add(f);
  if (d.onBuild) { d.onBuild(u); u.hp = Math.min(h.hp, u.base.maxHp); }
  u.hooks.push(d.gimmick.hooks);
  for (const it of Object.values(h.gear)) if (it) u.hooks.push(...itemHooks(it));
  const nA = activeSlots(level);
  const nP = passiveSlots(level);
  for (const id of h.actives.slice(0, nA)) {
    const s = id ? findSkill(h, id) : undefined;
    if (s) { u.skills.push({ def: s, cd: (s.cd ?? 0) * T.combat.skillStartCd }); if (s.hooks) u.hooks.push(s.hooks); }
  }
  for (const b of d.builtIns) u.skills.push({ def: b, cd: (b.cd ?? 0) * T.combat.builtInStartCd, builtIn: true });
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
