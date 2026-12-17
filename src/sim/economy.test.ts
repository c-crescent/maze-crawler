// 0.2: rarity and affixes, uniques, shrines and hints, buildings, the Forge, respecs, merchants,
// Waygate shortcuts, Wardens and the v1 → v2 save upgrade.
import { describe, expect, it } from 'vitest';
import { Game, newGame, packSize, SAVE_VERSION } from './game';
import { AFFIX_KEYS, AFFIXES, affixParts, affixRollTier, affixValue, itemAttrs, itemLines, itemMods, itemReqs, makeItem, makeUnique, rollAffix, rollItem, rollMerchantItem, sellPrice, buyPrice, type Affix, type Item } from './items';
import { buildHeroUnit, canEquip, heroBaseStats, maxHpOf } from './hero';
import { Battle } from './battle';
import { deserialize } from './save';
import { Rng } from './rng';
import { TUNING as T } from './tuning';

const camp = () => new Game(newGame(7));

describe('rarity and affixes', () => {
  it('rolls rarities at 60/25/12/3 with 0/1/2/4 affixes, by side, no repeats, at most one hybrid', () => {
    const rng = Rng.seed(3);
    const n: Record<string, number> = {};
    for (let i = 0; i < 20000; i++) {
      const it = rollItem(rng, 1, 0, 'sword');
      n[it.rarity] = (n[it.rarity] ?? 0) + 1;
      expect(it.affixes.length).toBe(T.items.affixCount[it.rarity as 'common']);
      expect(new Set(it.affixes.map((a) => a.k)).size).toBe(it.affixes.length);
      const sides = it.affixes.map((a) => AFFIXES[a.k].side);
      if (it.rarity === 'rare') expect(sides.sort()).toEqual(['prefix', 'suffix']);
      if (it.rarity === 'epic') expect(sides.sort()).toEqual(['prefix', 'prefix', 'suffix', 'suffix']);
      expect(it.affixes.filter((a) => AFFIXES[a.k].hybrid).length).toBeLessThanOrEqual(1);
      expect(it.affixes.some((a) => AFFIXES[a.k].special || AFFIXES[a.k].trinketOnly)).toBe(false);
    }
    expect(n.common / 20000).toBeCloseTo(0.6, 1);
    expect(n.uncommon / 20000).toBeCloseTo(0.25, 1);
    expect(n.rare / 20000).toBeCloseTo(0.12, 1);
    expect(n.epic / 20000).toBeCloseTo(0.03, 1);
  });

  it('has 25 generic prefixes, 25 generic suffixes and 13 + 13 special ones', () => {
    const count = (side: string, special: boolean) => AFFIX_KEYS.filter((k) => AFFIXES[k].side === side && !!AFFIXES[k].special === special).length;
    expect([count('prefix', false), count('suffix', false), count('prefix', true), count('suffix', true)]).toEqual([25, 25, 13, 13]);
  });

  it("gives a trinket's first affix from the special pool, the rest generic", () => {
    const rng = Rng.seed(9);
    for (let i = 0; i < 2000; i++) {
      const it = rollItem(rng, 1, 0, 'amulet');
      expect(AFFIXES[it.affixes[0].k].special).toBe(true);
      expect(it.affixes.slice(1).some((a) => AFFIXES[a.k].special)).toBe(false);
      const sides = it.affixes.map((a) => AFFIXES[a.k].side).sort();
      if (it.rarity === 'rare') expect(sides).toEqual(['prefix', 'suffix']);
      if (it.rarity === 'epic') expect(sides).toEqual(['prefix', 'prefix', 'suffix', 'suffix']);
    }
  });

  it('weights affixes by slot and attribute: no Max HP on weapons, Magic Power mostly on Int gear', () => {
    const rng = Rng.seed(4);
    const tally = (base: string, k: string) => { let c = 0; for (let i = 0; i < 4000; i++) if (rollAffix(rng, { slot: base === 'staff' || base === 'sword' ? 'main' : 'armor', attr: base === 'staff' ? 'int' : 'str' }, 'prefix').k === k) c++; return c; };
    expect(tally('sword', 'maxHp')).toBe(0);
    expect(tally('staff', 'magicPower')).toBeGreaterThan(tally('sword', 'magicPower') * 1.5);
  });

  it('never rolls a Common trinket, and Warden drops can be forced to Rare or better', () => {
    const rng = Rng.seed(5);
    for (let i = 0; i < 500; i++) expect(rollItem(rng, 1, 0, 'ring').rarity).not.toBe('common');
    for (let i = 0; i < 500; i++) expect(['rare', 'epic']).toContain(rollItem(rng, 1, 2).rarity);
  });

  it('grows flat sizes 50% a tier, HP 25%, percentages 20%, and keeps capped ones fixed', () => {
    expect(affixValue({ k: 'armor', roll: 0.5 }, 1)).toBe(10);
    expect(affixValue({ k: 'armor', roll: 0.5 }, 3)).toBe(20);
    expect(affixValue({ k: 'maxHp', roll: 0.5 }, 5)).toBe(24);
    expect(affixValue({ k: 'crit', roll: 0.5 }, 1)).toBeCloseTo(0.05);
    expect(affixValue({ k: 'crit', roll: 0.5 }, 6)).toBeCloseTo(0.1);
    for (const k of ['haste', 'maxHpPct', 'dmgReduce', 'critResist', 'dotTaken', 'buffDuration', 'dotDuration', 'mrPierce'] as const) {
      expect(affixValue({ k, roll: 0.5 }, 9)).toBeCloseTo(affixValue({ k, roll: 0.5 }, 1));
    }
    expect(affixValue({ k: 'str', roll: 0 }, 1)).toBe(2); // 2 × 0.75, rounded
    // Hybrids give 60% of each stat.
    expect(affixParts({ k: 'physAcc', roll: 0.5 }, 6)).toEqual([{ k: 'physPower', v: 8 }, { k: 'accuracy', v: 17 }]);
  });

  it('adds stat affixes to stats and attribute affixes to attributes (not to requirements)', () => {
    const g = camp();
    const h = g.s.heroes.zealot;
    const before = heroBaseStats(h);
    const it = makeItem('amulet', 1, 'rare', [{ k: 'int', roll: 0.5 }, { k: 'maxHp', roll: 0.5 }]);
    h.gear.t1 = it;
    const after = heroBaseStats(h);
    expect(after.magicPower - before.magicPower).toBeCloseTo(2 * T.hero.perPoint.intMagicPower * T.hero.characters.zealot.power);
    expect(itemAttrs(it)).toEqual({ int: 2 });
    expect(itemMods(it)).toEqual([{ stat: 'maxHp', flat: 12 }]);
    // A Rare needs 15 Int: the Inquisitor has 15 of his own.
    expect(itemReqs(it)).toEqual([{ attr: 'int', n: 15 }]);
    expect(canEquip(h, it, 't2')).toBeNull();
    expect(canEquip(g.s.heroes.ravager, it, 't2')).toMatch(/Requires 15 INT/);
    expect(canEquip(h, it, 'armor')).toBe('Not armor');
    expect(itemLines(it).map((l) => l.kind)).toEqual(['affix', 'affix', 'req']);
  });

  it('shows a hybrid affix on one line, both stats comma-joined', () => {
    const it = makeItem('charm', 1, 'uncommon', [{ k: 'armorEvasion', roll: 0.5 }]);
    const lines = itemLines(it).filter((l) => l.kind === 'affix').map((l) => l.text);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^\+\d+ Armor, \+\d+ Evasion$/);
  });

  it('tags each affix line with its roll tier, T1 at the top of the range; fixed-size affixes have none', () => {
    expect(affixRollTier({ k: 'str', roll: 0.99 })).toBe(1);
    expect(affixRollTier({ k: 'str', roll: 0.5 })).toBe(3);
    expect(affixRollTier({ k: 'str', roll: 0 })).toBe(5);
    expect(affixRollTier({ k: 'foresight', roll: 0.9 })).toBeUndefined();
    const it = makeItem('charm', 1, 'rare', [{ k: 'armorEvasion', roll: 0.85 }, { k: 'str', roll: 0.1 }]);
    expect(itemLines(it).filter((l) => l.kind === 'affix').map((l) => l.rollTier)).toEqual([1, 5]);
  });

  it('multiplies a stat by % affixes, gear and attributes included', () => {
    const g = camp();
    const h = g.s.heroes.ravager;
    const before = heroBaseStats(h).armor;
    h.gear.t1 = makeItem('ring', 1, 'uncommon', [{ k: 'armorPct', roll: 0.5 }]);
    expect(heroBaseStats(h).armor).toBeCloseTo(before * 1.15);
  });

  it('sets requirements from the base and affixes, growing 30% a tier', () => {
    const fit = (r: 'common' | 'rare' | 'epic', tier: number) => itemReqs(makeItem('plate', tier, r, ([{ k: 'armor', roll: 0.5 }, { k: 'str', roll: 0.5 }, { k: 'armorPct', roll: 0.5 }, { k: 'vit', roll: 0.5 }] as Affix[]).slice(0, T.items.affixCount[r])));
    expect([1, 6, 16].map((t) => fit('common', t)[0].n)).toEqual([10, 25, 55]);
    expect([1, 6, 16].map((t) => fit('rare', t)[0].n)).toEqual([15, 38, 83]);
    expect([1, 6, 16].map((t) => fit('epic', t)[0].n)).toEqual([20, 50, 110]);
    // An off-attribute affix starts its own requirement.
    const plate = (t: number) => itemReqs(makeItem('plate', t, 'rare', [{ k: 'magicPower', roll: 0.5 }, { k: 'maxHp', roll: 0.5 }]));
    expect(plate(1)).toEqual([{ attr: 'str', n: 13 }, { attr: 'int', n: 13 }]);
    expect(plate(6)).toEqual([{ attr: 'str', n: 32 }, { attr: 'int', n: 32 }]);
    expect(plate(16)).toEqual([{ attr: 'str', n: 69 }, { attr: 'int', n: 69 }]);
    // A unique: 3 affixes and its effect, like an Epic.
    expect(itemReqs(makeUnique('leechfang', 1))).toEqual([{ attr: 'agi', n: 20 }]);
  });

  it('prices by rarity × tier, 10% off to buy, and sells for 20%', () => {
    const it = makeItem('sword', 3, 'rare');
    expect(buyPrice(it)).toBe(324);
    expect(sellPrice(it)).toBe(72);
  });
});

describe('uniques', () => {
  it('carry fixed affixes, an effect line and their hooks into battle', () => {
    const u = makeUnique('leechfang', 1);
    expect(u.rarity).toBe('unique');
    expect(u.name).toBe('Leechfang');
    expect(itemLines(u).some((l) => l.kind === 'unique')).toBe(true);
    const g = camp();
    const h = g.s.heroes.pistoleer;
    h.gear.main = u;
    h.gear.off = undefined;
    const unit = buildHeroUnit(h, 1);
    expect(unit.hooks.some((k) => k.onHit)).toBe(true);
    const bell = makeUnique('drownedbell', 1);
    h.gear.t1 = bell;
    const b = new Battle({ tier: 1, rng: Rng.seed(1) });
    b.add(buildHeroUnit(h, 1));
    const foe = buildHeroUnit(g.s.heroes.ravager, 1);
    foe.side = 1;
    b.add(foe);
    b.start();
    expect(b.stat(foe, 'slow')).toBeCloseTo(0.15);
  });

  it('are never auto-salvaged, stop the game, and fit in a full pack', () => {
    const g = camp();
    g.startRun();
    g.s.salvageBelow = 3;
    for (let i = 0; i < packSize(g.s); i++) g.s.pack.push(makeItem('sword', 1));
    (g as any).addLoot(makeUnique('bogwalker', 1));
    expect(g.s.pack.length).toBe(packSize(g.s) + 1);
    expect(g.s.stop?.kind).toBe('loot');
    (g as any).addLoot(makeUnique('leechfang', 1));
    expect(g.s.stop?.kind === 'loot' && g.s.stop.items.length).toBe(2);
    g.takeLoot();
    expect(g.s.stop?.kind).not.toBe('loot');
  });

  it('auto-salvages finds below the threshold into Scrap', () => {
    const g = camp();
    g.startRun();
    g.setSalvageBelow(2); // Commons and Uncommons
    (g as any).addLoot(makeItem('sword', 2, 'uncommon', [{ k: 'str', roll: 0 }]));
    expect(g.s.pack.length).toBe(0);
    expect(g.s.scrap).toBe(4);
    (g as any).addLoot(makeItem('sword', 1, 'rare'));
    expect(g.s.pack.length).toBe(1);
  });

  it('a Warden beaten for the first time at a theme and tier drops a unique', () => {
    const g = camp();
    g.s.falls = 1;
    g.startRun();
    const run = g.s.run!;
    run.depth = 9;
    run.node = 'warden';
    run.region.steps = [{ t: 'node', node: 'warden' }];
    run.stepIdx = 0;
    (g as any).startFight();
    for (const u of g.battle!.units) if (u.side === 1) { u.hp = 0; u.alive = false; }
    g.battle!.checkEnd();
    (g as any).endFight('won');
    expect(g.s.wardensBeaten).toEqual([`${run.region.theme}:1`]);
    expect(g.s.pack.some((i) => i.rarity === 'unique')).toBe(true);
    expect(g.s.run!.depth).toBe(10);
    expect(g.s.depthRecord).toBe(10);
  });
});

describe('shrines and recruit hints', () => {
  it('raises Umbra for 3, then 10 a level for the Stalker and the Marrow, then it is complete', () => {
    const g = camp();
    g.s.shards = 30;
    expect(g.raiseShrine('umbra')).toBeNull();
    expect(g.s.shards).toBe(27);
    expect(g.s.unlocked).toContain('obsidian');
    expect(g.raiseShrine('umbra')).toBeNull();
    expect(g.raiseShrine('umbra')).toBeNull();
    expect(g.s.shards).toBe(7);
    for (const id of ['stalker', 'marrow']) expect(g.s.unlocked).toContain(id);
    expect(g.shrineError('umbra')).not.toBeNull();
  });

  it('levels 1 and 2 of Primal, Machina and Devotion call their followers', () => {
    const g = camp();
    g.s.shards = 30;
    expect(g.raiseShrine('primal')).toBeNull();
    expect(g.raiseShrine('machina')).toBeNull();
    expect(g.raiseShrine('devotion')).toBeNull();
    expect(g.s.shards).toBe(0);
    for (const id of ['wildwalker', 'rustmancer', 'justiciar']) expect(g.s.unlocked).toContain(id);
    // 0.4: level 2 is live for all three.
    g.s.shards = 30;
    expect(g.raiseShrine('primal')).toBeNull();
    expect(g.raiseShrine('machina')).toBeNull();
    expect(g.raiseShrine('devotion')).toBeNull();
    for (const id of ['augur', 'ironclad', 'penitent']) expect(g.s.unlocked).toContain(id);
    expect(g.s.unlocked.length).toBe(9); // every character but the Umbra shrine's 3
  });

  it('hints cut 20% each, at most 60%, and the rest carry over', () => {
    const g = camp();
    g.s.hints.umbra = 4;
    expect(g.shrineCost('umbra')).toBe(1); // 3 × 0.4 = 1.2
    g.s.shards = 5;
    g.raiseShrine('umbra');
    expect(g.s.hints.umbra).toBe(1);
    g.s.hints.primal = 2;
    expect(g.shrineCost('primal')).toBe(6);
  });

  it('a hint node gives a hint, or Shards once the shrine is complete', () => {
    const g = camp();
    (g as any).recruitHint('machina');
    expect(g.s.hints.machina).toBe(1);
    g.s.shrines.machina = 2;
    (g as any).recruitHint('machina');
    expect(g.s.hints.machina).toBe(1);
    expect(g.s.shards).toBe(T.economy.hintShards);
  });
});

describe('buildings', () => {
  it('cost Gold × level² (Forge also Scrap), and the Waygate needs the depth record', () => {
    const g = camp();
    g.s.gold = 10000; g.s.scrap = 100;
    expect(g.build('forge')).toBeNull();
    expect(g.s.gold).toBe(9900);
    expect(g.s.scrap).toBe(80);
    expect(g.buildCost('forge')).toEqual({ gold: 400, scrap: 40 });
    expect(g.buildError('waygate')).toBe('Needs a depth record of 11');
    g.s.depthRecord = 10;
    expect(g.build('waygate')).toBeNull();
    expect(g.build('quartermaster')).toBeNull();
    expect(packSize(g.s)).toBe(25);
  });

  it('the Quartermaster adds 10% Gold from every source', () => {
    const g = camp();
    g.s.buildings.quartermaster = 2;
    expect((g as any).gainGold(100)).toBe(120);
  });

  it('Waygate shortcuts: free 2+ tiers below the deepest, else 2 × tier Shards', () => {
    const g = camp();
    g.s.falls = 1;
    g.s.buildings.waygate = 4; // shortcuts up to tier 5
    expect([1, 2, 3, 4, 5].map((t) => g.shortcutCost(t))).toEqual([0, 0, 0, 8, 10]);
    g.s.shards = 9;
    g.setStartTier(5);
    expect(g.shortcutError(5)).toBe('Needs 10 Relic Shards');
    g.startRun();
    expect(g.s.run).toBeNull();
    g.setStartTier(4);
    g.startRun();
    expect(g.s.run!.depth).toBe(30);
    expect(g.s.shards).toBe(1);
  });
});

describe('the Forge', () => {
  it('tempers to the current tier, with costs cut 10% per level', () => {
    const g = camp();
    const it = g.s.heroes.ravager.gear.main!;
    expect(g.temperError(it)).toBe('Build the Forge first');
    g.s.buildings.forge = 1;
    g.s.depthRecord = 25; // tier 3
    g.s.scrap = 100;
    expect(g.temperCost(it).scrap).toBe(Math.ceil(T.forge.temper.common * 3 * 0.9));
    expect(g.temper(it.id)).toBeNull();
    expect(it.tier).toBe(3);
    expect(it.dmg).toBe(20);
    expect(g.temperError(it)).toBe('Already at the current tier');
  });

  it('tempering a unique also costs a Shard per current tier', () => {
    const g = camp();
    g.s.buildings.forge = 1;
    g.s.depthRecord = 25; // tier 3
    g.s.scrap = 1000;
    const u = makeUnique('bogwalker', 1);
    g.s.pack.push(u);
    expect(g.temperCost(u).shards).toBe(3);
    g.s.shards = 2;
    expect(g.temperError(u)).toBe('Needs 3 Relic Shards');
    g.s.shards = 3;
    expect(g.temper(u.id)).toBeNull();
    expect(g.s.shards).toBe(0);
    expect(u.name).toBe("Bogwalker's Plate");
  });

  it('tempering an epic costs 1 Shard, lower rarities none', () => {
    const g = camp();
    g.s.buildings.forge = 1;
    g.s.depthRecord = 25;
    const epic = makeItem('sword', 1, 'epic');
    const rare = makeItem('sword', 1, 'rare');
    expect(g.temperCost(epic).shards).toBe(1);
    expect(g.temperCost(rare).shards).toBe(0);
  });

  it('rerolls one affix by Forge level and rarity, never on uniques', () => {
    const g = camp();
    g.s.scrap = 100;
    const it: Item = makeItem('sword', 1, 'rare', [{ k: 'str', roll: 0.5 }, { k: 'armor', roll: 0.5 }]);
    g.s.pack.push(it);
    g.s.buildings.forge = 1;
    expect(g.rerollError(it)).toBe('Needs Forge level 2');
    g.s.buildings.forge = 2;
    expect(g.reroll(it.id, 0)).toBeNull();
    expect(it.affixes[1]).toEqual({ k: 'armor', roll: 0.5 });
    expect(it.affixes[0].k).not.toBe('armor');
    expect(g.rerollError(makeUnique('leechfang', 1))).toMatch(/unique/);
  });
});

describe('respec', () => {
  it('gives back free points: the first is free, then 10 Gold × level; new slots add a free one', () => {
    const g = camp();
    g.s.level = 4;
    const h = g.s.heroes.ravager;
    h.attrs = { str: 20, agi: 14, int: 10, vit: 13 };
    expect(g.respecCost('ravager')).toBe(0);
    expect(g.respec('ravager')).toBeNull();
    expect(h.attrs).toEqual({ str: 18, agi: 10, int: 10, vit: 13 });
    expect(g.s.pendingPoints.ravager).toBe(6);
    expect(g.s.stop?.kind).toBe('levelup');
    g.spendByPreset();
    expect(g.respecCost('ravager')).toBe(40);
    expect(g.respec('ravager')).toBe('Needs 40 Gold');
    (g as any).gainXp(100000); // past level 5: a new active slot
    expect(h.freeRespecs).toBeGreaterThanOrEqual(1);
    expect(maxHpOf(h)).toBeGreaterThan(0);
  });
});

describe('merchants', () => {
  it('sell 4–6 items, buy back at 20%, and the party walks on after', () => {
    const g = camp();
    g.s.falls = 1;
    g.startRun();
    g.s.gold = 1000;
    (g as any).enterNode('merchant');
    expect(g.s.stop?.kind).toBe('merchant');
    const stock = g.s.run!.merchant!;
    expect(stock.length).toBeGreaterThanOrEqual(4);
    expect(stock.length).toBeLessThanOrEqual(6);
    expect(stock.every((i) => ['rare', 'epic', 'unique'].includes(i.rarity))).toBe(true);
    const it = stock[0];
    expect(g.buy(it.id)).toBeNull();
    expect(g.s.gold).toBe(1000 - buyPrice(it));
    expect(g.s.pack).toContain(it);
    expect(g.sell(it.id)).toBeNull();
    expect(g.s.gold).toBe(1000 - buyPrice(it) + sellPrice(it));
    g.leaveMerchant();
    expect(g.s.stop).toBeNull();
    expect(g.s.run!.merchant).toBeUndefined();
  });
});

describe('merchant stock', () => {
  it('is Rare or Epic, 2 : 1, with a 1% chance of a unique', () => {
    const rng = Rng.seed(3);
    const n = { rare: 0, epic: 0, unique: 0 } as Record<string, number>;
    const N = 20000;
    for (let i = 0; i < N; i++) n[rollMerchantItem(rng, 1, 'crypt').rarity]++;
    expect(n.rare + n.epic + n.unique).toBe(N);
    expect(n.unique / N).toBeGreaterThan(0.006);
    expect(n.unique / N).toBeLessThan(0.014);
    expect(n.epic / (n.rare + n.epic)).toBeGreaterThan(0.3);
    expect(n.epic / (n.rare + n.epic)).toBeLessThan(0.37);
  });

  it('prices a unique as an Epic, 10% off', () => {
    expect(buyPrice(makeUnique('leechfang', 2))).toBe(540);
  });
});

describe('save upgrades', () => {
  it('upgrades a 0.1 save', () => {
    const s: any = JSON.parse(JSON.stringify(newGame(1)));
    s.v = 1;
    s.umbraShrine = 1;
    s.level = 12;
    for (const k of ['shrines', 'hints', 'buildings', 'salvageBelow', 'wardensBeaten', 'startTier']) delete s[k];
    for (const h of Object.values<any>(s.heroes)) { delete h.freeRespecs; for (const it of Object.values<any>(h.gear)) if (it) delete it.affixes; }
    const up = deserialize(JSON.stringify(s));
    expect(up.v).toBe(SAVE_VERSION);
    expect(up.shrines.umbra).toBe(1);
    expect((up as any).umbraShrine).toBeUndefined();
    expect(up.buildings).toEqual({ forge: 0, quartermaster: 0, waygate: 0 });
    expect(up.heroes.ravager.freeRespecs).toBe(3); // first + level 5 + level 10
    expect(up.heroes.ravager.gear.main!.affixes).toEqual([]);
  });
});

describe('equipping with a full pack', () => {
  it('swaps one for one even when the pack is over its size, but not a two-hander for two items', () => {
    const g = new Game(newGame(1));
    const h = g.s.heroes.ravager;
    h.gear.main = makeItem('sword', 1); h.gear.off = makeItem('shield', 1);
    g.s.pack = Array.from({ length: packSize(g.s) + 1 }, () => makeItem('sword', 1));
    expect(g.equip('ravager', g.s.pack[0].id, 'main')).toBeNull();
    expect(g.s.pack.length).toBe(packSize(g.s) + 1);
    const axe = makeItem('greataxe', 1);
    g.s.pack[0] = axe;
    expect(g.equip('ravager', axe.id, 'main')).toBe('The pack is full');
  });
});
