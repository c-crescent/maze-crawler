import { describe, expect, it } from 'vitest';
import { STAT_KEYS } from './battle';
import { choicesFor, compareGear, coveredStats, fitItem } from './compare';
import { heroBaseStats, newHero, type Hero } from './hero';
import { makeItem, makeUnique } from './items';
import { TUNING as T } from './tuning';

const strong = (id: string): Hero => { const h = newHero(id); h.attrs = { str: 100, agi: 100, int: 100, vit: 20 }; return h; };
const texts = (c: { stats: { text: string }[] }) => c.stats.map((s) => s.text);

describe('gear comparison', () => {
  it('knows every combat stat', () => { expect(coveredStats()).toEqual(STAT_KEYS); });

  it("shows attributes as the character's totals", () => {
    const h = strong('zealot');
    const c = compareGear(h, makeItem('amulet', 1, 'uncommon', [{ k: 'int', roll: 0.5 }]), 't1');
    const before = heroBaseStats(h).wardMax;
    h.gear.t1 = makeItem('amulet', 1, 'uncommon', [{ k: 'int', roll: 0.5 }]);
    expect(texts(c)).toContain(`+${Math.round(heroBaseStats(h).wardMax) - Math.round(before)} Ward`);
    expect(texts(c).some((t) => /Intellect/.test(t))).toBe(false);
    expect(c.upgrade).toBe(true);
  });

  it('does not change the character it compares for', () => {
    const h = strong('ravager'); const was = JSON.stringify(h);
    compareGear(h, makeItem('greataxe', 3), 'main'); fitItem(h, makeItem('mace', 3));
    expect(JSON.stringify(h)).toBe(was);
  });

  it('is no upgrade when any stat drops, and none when nothing changes', () => {
    const h = strong('ravager');
    h.gear.t1 = makeItem('ring', 1, 'uncommon', [{ k: 'armor', roll: 0.5 }]);
    const swap = compareGear(h, makeItem('ring', 1, 'uncommon', [{ k: 'maxHp', roll: 0.5 }]), 't1');
    expect([swap.upgrade, swap.downs]).toEqual([false, 1]);
    const same = compareGear(h, { ...h.gear.t1, id: 999 }, 't1');
    expect([same.upgrade, same.stats.length]).toEqual([false, 0]);
  });

  it('names effects gained and lost, and a lost effect does not block an upgrade', () => {
    const h = strong('zealot');
    h.gear.t1 = makeItem('amulet', 1, 'uncommon', [{ k: 'bloodied', roll: 0.5 }]);
    const c = compareGear(h, makeUnique('drownedbell', 1), 't1');
    expect(c.gains).toEqual(['At the start of each fight, every enemy is slowed by 15% for 6 s']);
    expect(c.loses[0]).toMatch(/^Bloodied/);
    expect(c.upgrade).toBe(true);
  });

  it('lists an effect that only gives stats once, as stats', () => {
    const h = strong('ravager');
    const glass = compareGear(h, makeItem('ring', 1, 'uncommon', [{ k: 'glassEdge', roll: 0 }]), 't1');
    expect(glass.gains).toEqual([]);
    expect(glass.stats.map((s) => s.good).sort()).toEqual([false, true]);
    const bog = compareGear(h, makeUnique('bogwalker', 1), 'armor');
    expect(bog.gains).toEqual([]);
    expect(bog.stats.find((s) => /Damage over Time Taken/.test(s.text))).toEqual({ text: '−30% Damage over Time Taken', good: true });
  });

  it('counts half of an offhand weapon, and takes the offhand off for a two-hander', () => {
    const h = strong('ravager');
    h.gear.main = makeItem('sword', 1); h.gear.off = undefined;
    const sword = makeItem('sword', 1);
    const half = Math.round(sword.dmg! * T.hero.dualWield) / sword.interval!;
    expect(texts(compareGear(h, sword, 'off'))).toEqual([`+${half.toFixed(1).replace(/\.0$/, '')} DPS`]);
    h.gear.off = makeItem('shield', 1);
    const axe = compareGear(h, makeItem('greataxe', 1), 'main');
    expect(axe.replaces.map((i) => i.base)).toEqual(['sword', 'shield']);
    expect(axe.stats.some((s) => !s.good && /Armor/.test(s.text))).toBe(true);
  });

  it('says when a Pistoleer gives up the gun pair', () => {
    const h = strong('pistoleer');
    h.gear.main = makeItem('gun', 1); h.gear.off = makeItem('gun', 1);
    const c = compareGear(h, makeItem('dagger', 1), 'main');
    expect(c.loses).toEqual(['Ranged attacks', 'Twin Barrels: a gun in each hand fires both']);
  });

  it('picks an empty slot first, then the slot that costs fewer stats', () => {
    const h = strong('zealot');
    h.gear.t1 = makeItem('amulet', 1, 'rare', [{ k: 'bloodied', roll: 0.5 }, { k: 'vit', roll: 1 }]);
    const bell = makeUnique('drownedbell', 1);
    expect(fitItem(h, bell)).toMatchObject({ slot: 't2' });
    h.gear.t2 = makeItem('amulet', 1, 'uncommon', [{ k: 'bloodied', roll: 0.5 }]);
    expect(fitItem(h, bell)).toMatchObject({ slot: 't2' });
    h.gear.t1 = h.gear.t2;
    expect(fitItem(h, bell)).toMatchObject({ slot: 't1' });
    h.attrs.int = 5;
    expect(fitItem(h, bell).why).toMatch(/INT/);
  });

  it('sorts choices: upgrades, then fewest stats lost, then tier', () => {
    const h = strong('ravager');
    h.gear.armor = makeItem('plate', 2);
    const low = makeItem('plate', 1), up = makeItem('plate', 3), top = makeItem('plate', 4);
    expect(choicesFor(h, [low, up, top, makeItem('ring', 4)], 'armor').map((c) => c.it)).toEqual([top, up, low]);
  });
});
