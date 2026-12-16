// 0.9: random items are named after their affixes (docs/drafts/affix-names.md).
import { describe, expect, it } from 'vitest';
import { Game, newGame } from './game';
import { AFFIX_NAMES } from '../content/affixNames';
import { AFFIX_KEYS, AFFIXES, affixName, affixSide, itemLabel, itemName, makeItem, makeUnique, retier, rollItem, type AffixKey } from './items';
import { deserialize } from './save';
import { Rng } from './rng';
import { TUNING as T } from './tuning';

const a = (k: AffixKey, roll = 0.5) => ({ k, roll });

describe('affix names', () => {
  it('give every generic affix one name per roll tier and every special one name, none used twice', () => {
    for (const k of AFFIX_KEYS) {
      expect(AFFIX_NAMES[k], k).toHaveLength(AFFIXES[k].special ? 1 : T.items.affixRollTiers);
      for (const n of AFFIX_NAMES[k]) expect(n.startsWith('of '), n).toBe(affixSide(k) === 'suffix');
    }
    const all = Object.values(AFFIX_NAMES).flat();
    expect(all).toHaveLength(276);
    expect(new Set(all).size).toBe(all.length);
  });

  it('follow the roll, weakest to strongest', () => {
    expect([0, 0.25, 0.5, 0.7, 1].map((r) => affixName(a('maxHp', r)))).toEqual(['Hale', 'Stout', 'Burly', 'Hulking', 'Towering']);
  });
});

describe('item names', () => {
  it('put a prefix before the base and a suffix after it', () => {
    expect(makeItem('plate', 1).name).toBe('Plate');
    expect(makeItem('plate', 1, 'uncommon', [a('maxHp', 0.25)]).name).toBe('Stout Plate');
    expect(makeItem('plate', 1, 'uncommon', [a('str')]).name).toBe('Plate of the Ox');
    expect(makeItem('plate', 1, 'rare', [a('maxHp', 0.25), a('str')]).name).toBe('Stout Plate of the Ox');
  });

  it("use an Epic's best roll on each side, the first on a tie", () => {
    expect(makeItem('sword', 1, 'epic', [a('physPower', 0.1), a('dmgPct', 0.9), a('crit', 0.5), a('haste', 0.5)]).name).toBe('Ruinous Sword of the Hook');
  });

  it("use a trinket's special affix before any other", () => {
    expect(makeItem('ring', 1, 'epic', [a('maxHp', 1), a('echo', 0), a('str'), a('vit', 0)]).name).toBe('Echoing Ring of the Ox');
  });

  it('leave the tier to the label, and stay the same when tempered', () => {
    const it2 = makeItem('sword', 2, 'uncommon', [a('physPower')]);
    expect(it2.name).toBe('Brutal Sword');
    expect(itemLabel(it2)).toBe('Brutal Sword (tier 2)');
    retier(it2, 5);
    expect(it2.name).toBe('Brutal Sword');
    const u = makeUnique('leechfang', 3);
    retier(u, 4);
    expect(u.name).toBe('Leechfang');
  });

  it('change with a reroll', () => {
    const g = new Game(newGame(1));
    const s = makeItem('sword', 1, 'uncommon', [a('physPower')]);
    g.s.run = null as never;
    g.s.scrap = 1000;
    g.s.buildings.forge = 3;
    g.s.pack.push(s);
    expect(g.reroll(s.id, 0)).toBeNull();
    expect(s.name).not.toBe('Brutal Sword');
    expect(s.name).toBe(itemName(s));
  });

  it('are given to items in older saves, and an unknown item keeps its own', () => {
    const s: any = JSON.parse(JSON.stringify(newGame(1)));
    s.pack = [
      { ...makeItem('plate', 2, 'rare', [a('maxHp', 0.25), a('str')]), name: 'Plate (tier 2)' },
      { ...makeItem('plate', 1), base: 'gone', name: 'Old Thing' },
    ];
    expect(deserialize(JSON.stringify(s)).pack.map((i) => i.name)).toEqual(['Stout Plate of the Ox', 'Old Thing']);
  });

  it('always match the affixes on random items', () => {
    const rng = Rng.seed(7);
    for (let i = 0; i < 500; i++) { const r = rollItem(rng, 1 + (i % 4)); expect(r.name).toBe(itemName(r)); expect(r.name).not.toMatch(/undefined|tier/); }
  });
});
