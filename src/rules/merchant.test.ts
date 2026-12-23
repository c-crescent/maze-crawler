import { describe, expect, it } from 'vitest';
import { BAG_SIZE } from '../data/economy';
import { PASSIVE_IDS } from '../data/passives';
import { enterFloor, leaveMaze, newGame, setPassive } from './game';
import { isFlask, newFlask, rollItem, type Loot } from './items';
import { bulkOf, buyLoot, makeStock, partWith, partWithAll, priceOfLoot, refundPassive, refundPrice, resetPassives, restock, worthOf } from './merchant';
import { Rng } from './rng';

describe('the merchant', () => {
  it('stocks 10 pieces of gear and 3 flasks, up to your deepest floor, 1 in 4 Rare', () => {
    let rare = 0;
    for (let s = 0; s < 400; s++) {
      const stock = makeStock(new Rng(s), 12);
      const gear = stock.filter((x) => !isFlask(x));
      expect([gear.length, stock.length]).toEqual([10, 13]);
      expect(stock.flatMap((x) => (isFlask(x) ? [x.flask] : [])).slice(0, 2)).toEqual(['life', 'mana']);
      expect(stock.every((x) => x.level >= 10 && x.level <= 12)).toBe(true);
      expect(gear.every((x) => x.rarity !== 'common')).toBe(true);
      rare += gear.filter((x) => x.rarity === 'rare').length;
    }
    expect(rare / 4000).toBeCloseTo(0.25, 1);
    expect(makeStock(new Rng(1), 0).every((x) => x.level === 1)).toBe(true);
  });
  it('restocks only after a delve where you beat a floor boss', () => {
    const g = newGame(1);
    expect(restock(g)).toBe(true);
    const first = g.stock;
    enterFloor(g, 1);
    leaveMaze(g);
    expect(restock(g)).toBe(false);
    expect(g.stock).toBe(first);
    enterFloor(g, 1);
    g.restock = true;
    leaveMaze(g);
    expect(restock(g)).toBe(true);
    expect(g.stock).not.toEqual(first);
  });
  it('sells to you once, into the bag, or the stash when the bag is full', () => {
    const g = newGame(1);
    restock(g);
    const [a, b, c] = g.stock as [Loot, Loot, Loot];
    g.gold = priceOfLoot(a) + priceOfLoot(b);
    expect(buyLoot(g, a.id)).toBeNull();
    expect(g.bag).toEqual([a]);
    expect(buyLoot(g, a.id)).toBe('It’s gone');
    while (g.bag.length < BAG_SIZE) g.bag.push(rollItem(new Rng(g.bag.length), 1, 'common'));
    expect(buyLoot(g, b.id)).toBeNull();
    expect(g.stash).toEqual([b]);
    expect(g.gold).toBe(0);
    expect(buyLoot(g, c.id)).toBe('Not enough Gold');
  });
});

describe('selling and salvaging', () => {
  const rng = new Rng(3);
  it('gives Gold or as many Scraps; in the maze only Scraps, and only carried', () => {
    const g = newGame(1);
    g.gold = 0;
    const [a, b, c] = [rollItem(rng, 30, 'rare'), rollItem(rng, 30, 'magic'), rollItem(rng, 30, 'rare')];
    g.bag = [a, b, c];
    expect(worthOf(a)).toBe(93);
    partWith(g, 'bag', a.id, 'sell');
    partWith(g, 'bag', b.id, 'salvage');
    expect([g.gold, g.purse.scraps, g.bag.length]).toEqual([93, 28, 1]);
    enterFloor(g, 1);
    expect(partWith(g, 'bag', c.id, 'sell')).toMatch(/entrance/);
    expect(partWith(g, 'bag', c.id, 'salvage')).toBeNull();
    expect([g.delve!.purse.scraps, g.purse.scraps]).toEqual([93, 28]);
    leaveMaze(g);
    expect(g.purse.scraps).toBe(121);
  });
  it('the bulk buttons take one rarity from one place, never flasks or copies', () => {
    const g = newGame(1);
    g.gold = 0;
    g.stash = [rollItem(rng, 1, 'common'), rollItem(rng, 1, 'common'), rollItem(rng, 1, 'magic'), newFlask(rng, 'life', 1), { ...rollItem(rng, 1, 'common'), fixed: true }];
    g.bag = [rollItem(rng, 1, 'common')];
    expect(bulkOf(g, 'stash', 'common')).toHaveLength(2);
    partWithAll(g, 'stash', 'common', 'sell');
    expect([g.gold, g.stash.length, g.bag.length]).toEqual([2, 3, 1]);
  });
});

describe('taking passives back', () => {
  it('costs 5, 10, 22 and 47 Gold at levels 1, 10, 20 and 30, and boss material for all of them', () => {
    const g = newGame(1);
    expect([1, 10, 20, 30].map((level) => refundPrice({ ...g, level }))).toEqual([5, 10, 22, 47]);
    g.level = 10;
    const id = PASSIVE_IDS[0]!;
    setPassive(g, id, 2);
    g.gold = 10;
    expect(refundPassive(g, id)).toBe(true);
    expect([g.gold, g.passives[id]]).toEqual([0, 1]);
    expect(refundPassive(g, id)).toBe(false);
    expect(resetPassives(g)).toBe(false);
    g.purse.material = 1;
    expect(resetPassives(g)).toBe(true);
    expect([g.passives, g.purse.material]).toEqual([{}, 0]);
    setPassive(g, id, 1);
    g.gold = 100;
    enterFloor(g, 1);
    expect(refundPassive(g, id)).toBe(false);
  });
});
