/** What 0.3 adds to fights and to your character: totems, spells, supports, aspects, Uniques, trials and Invasions (docs/gdd/0.3). */
import { describe, expect, it } from 'vitest';
import { makeBuild, type FightType, type Setup } from '../data/builds';
import { trialPrice } from '../data/economy';
import { INVADER_IDS, INVADERS, TRIAL } from '../data/enemies';
import { ARCANE_SURGE, ENEMY, SKILL, SUPPORT } from '../data/numbers';
import { TRIAL_FROM } from '../data/passives';
import { skillNeeds, supportFits, workingLevel } from '../data/skills';
import { UNIQUE_IDS, UNIQUES, type UniqueId } from '../data/uniques';
import { suggest } from './autoplay';
import { characterAt } from './bot';
import { Fight, TOTEMS_PER_LANE } from './fight';
import { attemptPrice, canAddPassive, canRemovePassive, enterFloor, finishFight, finishTrial, goTo, newGame, resumeTrial, setPassive, setupFor, startTrial, statsFor, trialProblem } from './game';
import { baseOf, isFlask, newUnique, rollDrop, slotsFor, uniqueLines, type Equipment, type Item } from './items';
import { redeem, redeemProblem, refundPassive } from './merchant';
import { parseSave } from './save';
import { Rng } from './rng';

const plain = (over: Partial<Setup> = {}, kind: FightType = 'boss', floor = 50): Setup => ({ ...makeBuild('mana', floor, kind, 'normal', { buildTest: false, life: 1, damage: 0 }), secondary: [], passives: {}, ...over });
const fight = (over: Partial<Setup> = {}, kind: FightType = 'boss', seed = 5) => new Fight(plain(over, kind), seed);
/** Your own test gear with one Unique on, at item level 70. */
const wearing = (id: UniqueId, over: Partial<Setup> = {}, kind: FightType = 'boss', level = 70) => {
  const x = newUnique(new Rng(3), id, level);
  const flasks = isFlask(x) ? [{ ...x, charges: 0 }] : [];
  const sword = newUnique(new Rng(4), 'twinOfNobody', 70) as Item;
  const worn: Equipment = { weapon: { ...sword, unique: undefined }, ...(isFlask(x) ? {} : { [slotsFor(x, {})[0]!]: x }) };
  if (!isFlask(x) && baseOf(x).kind === 'shield') worn.offhand = x;
  // Attributes from passives, so the item isn't inactive.
  return new Fight(plain({ worn, flasks, passives: { strength: 20, dexterity: 20, intelligence: 20 }, levels: {}, level: 70, ...over }, kind), 5);
};
const steady = (f: Fight) => { f.stats.accuracy = 1e9; for (const p of f.packs) for (const m of p.members) m.life = m.maxLife = 1e12; return f; };
const dealt = (f: Fight, turns: number, act = () => f.act({ kind: 'main' })) => { for (let i = 0; i < turns; i++) { f.mana = f.manaCap; act(); } return Object.values(f.tally.dealt).reduce((a, b) => a + b, 0); };
const average = (over: Partial<Setup>, more?: (f: Fight) => void) => { let sum = 0; for (let s = 1; s <= 6; s++) { const f = steady(fight(over, 'boss', s)); more?.(f); sum += dealt(f, 25); } return sum; };

describe('totems', () => {
  const totem = (supports: Setup['secondary'][number]['supports'] = [], passives: Setup['passives'] = {}) => steady(fight({ main: { skill: 'holyFlameTotem', supports }, passives }));
  const most = (f: Fight) => { let n = 0; for (let i = 0; i < 7; i++) { f.mana = f.manaCap; f.act({ kind: 'main', lane: 1 }); n = Math.max(n, f.totems.length); for (const l of [0, 1, 2]) expect(f.totems.filter((t) => t.lane === l).length).toBeLessThanOrEqual(TOTEMS_PER_LANE); } return n; };
  it('1 at a time; Second Idol, Ancestral Host and Multiple Totems raise it, up to 2 in a lane', () => {
    expect(most(totem())).toBe(1);
    expect(most(totem([], { secondIdol: 1 }))).toBe(2);
    expect(most(totem(['multipleTotems']))).toBe(3);
    expect(most(totem(['multipleTotems'], { secondIdol: 1, ancestralHost: 1 }))).toBe(5);
  });
  it('Flamewood can kill a boss during its own attack, even when it would mend next', () => {
    const f = fight({ region: 'ledger', foe: 1, main: { skill: 'holyFlameTotem', supports: ['flamewood'] } });
    f.act({ kind: 'main', lane: 1, front: true });
    const boss = f.packs[0]!;
    const totem = f.totems[0]!;
    Object.assign(boss, { actions: 1, intent: { kind: 'flurry', target: 'totem', hidden: false } });
    boss.members[0]!.life = 1;
    totem.life = totem.maxLife = 1e9;
    totem.flamewoodReady = true;
    f.setup.tuning.damage = 1;
    (f as unknown as { packTurn(p: typeof boss): void }).packTurn(boss);
    expect(f.outcome).toBe('won');
  });
  it('Multiple Totems places 2 at once in different lanes; Second Idol places in half the time and lasts twice as long', () => {
    const f = totem(['multipleTotems']);
    f.act({ kind: 'main', lane: 1 });
    expect(new Set(f.totems.map((t) => t.lane)).size).toBe(2);
    const [a, b] = [totem(), totem([], { secondIdol: 1 })];
    expect(b.time('holyFlameTotem') / a.time('holyFlameTotem')).toBeCloseTo(0.5);
    a.act({ kind: 'main' });
    b.act({ kind: 'main' });
    expect([a.totems[0]!.turns > 6, b.totems[0]!.turns > 14]).toEqual([true, true]);
  });
  it('Holy Flame Totem burns on its own, half physical and half fire, and Added Fire counts all of it', () => {
    const f = totem();
    f.act({ kind: 'main' });
    for (let i = 0; i < 4; i++) f.act({ kind: 'attack' });
    expect(f.tally.dealt.totem).toBeGreaterThan(0);
    expect(supportFits('addedFire', 'holyFlameTotem')).toBe(true);
    expect(supportFits('addedFire', 'shockWaveTotem')).toBe(false);
  });
  it('Spell Totem casts Fireball for you: you pay once, and the slot takes totem supports', () => {
    const f = steady(fight({ main: { skill: 'fireball', supports: ['spellTotem', 'multipleTotems'] } }));
    f.act({ kind: 'main' });
    expect(f.totems.map((t) => t.skill)).toEqual(['fireball', 'fireball']);
    const spent = f.tally.manaSpent;
    for (let i = 0; i < 4; i++) f.act({ kind: 'attack' });
    expect(f.tally.dealt.totem).toBeGreaterThan(0);
    expect(f.tally.manaSpent).toBe(spent);
    expect(supportFits('multipleTotems', 'fireball')).toBe(false);
    expect(supportFits('multipleTotems', 'fireball', ['spellTotem'])).toBe(true);
    expect(supportFits('archmage', 'fireball', ['spellTotem'])).toBe(false);
  });
  it('Ancestral Warchief slams with your weapon, and you deal more melee damage while it stands', () => {
    const f = steady(fight({ main: { skill: 'ancestralWarchief', supports: [] }, weapon: 'axe' }));
    f.act({ kind: 'main' });
    for (let i = 0; i < 5; i++) f.act({ kind: 'attack' });
    expect(f.tally.dealt.totem).toBeGreaterThan(0);
  });
});

describe('spells and their supports', () => {
  it('Chain Lightning hits a lone enemy once, and at most 9 times in a crowd', () => {
    const lone = steady(fight({ main: { skill: 'chainLightning', supports: [] } }));
    lone.act({ kind: 'main' });
    expect(lone.tally.hits + lone.tally.misses).toBe(1);
    const crowd = steady(fight({ main: { skill: 'chainLightning', supports: [] } }, 'normal'));
    crowd.act({ kind: 'main' });
    expect(crowd.tally.hits + crowd.tally.misses).toBe(9);
  });
  it('Archmage adds a share of your mana as lightning, and costs 5% of it', () => {
    const [a, b] = [fight(), fight({ main: { skill: 'fireball', supports: ['archmage'] } })];
    const slot = { skill: 'fireball' as const, supports: ['archmage' as const] };
    expect(b.cost(slot).mana - a.cost({ skill: 'fireball', supports: [] }).mana).toBeCloseTo(b.manaCap * SUPPORT.archmage.cost);
    const deep = (f: Fight) => { f.stats.maxMana = 10000; };
    expect(average({ main: { skill: 'fireball', supports: ['archmage'] } }, deep) / average({ main: { skill: 'fireball', supports: [] } }, deep)).toBeGreaterThan(2);
  });
  it('Arcane Surge comes after enough mana, lasts 4 turns, and speeds up casting', () => {
    const f = steady(fight({ main: { skill: 'fireball', supports: ['arcaneSurge'] } }));
    const slow = f.time('fireball');
    let casts = 0;
    while (f.surge <= 0 && casts++ < 20) { f.mana = f.manaCap; f.act({ kind: 'main' }); }
    expect(casts).toBeLessThan(20);
    expect(f.surge).toBe(ARCANE_SURGE.turns);
    expect(slow / f.time('fireball')).toBeGreaterThan(1.1);
    for (let i = 0; i < ARCANE_SURGE.turns; i++) f.act({ kind: 'attack' });
    expect(f.surge).toBe(0);
  });
  it('Increased Critical Strikes and Critical Damage do what they say', () => {
    const f = fight();
    const crit = (supports: ('increasedCrit')[]) => f.critChance(['spell'], SKILL.fireball.crit, { supports });
    expect(crit(['increasedCrit']) / crit([])).toBeCloseTo((0.07 * (1 + SUPPORT.increasedCrit.chance(f.level('increasedCrit')))) / 0.05, 1);
    expect(average({ main: { skill: 'fireball', supports: ['increasedCritDamage'] }, passives: { critChance: 10, spellCrit: 10 } })).toBeGreaterThan(average({ main: { skill: 'fireball', supports: [] }, passives: { critChance: 10, spellCrit: 10 } }));
  });
  it('Clarity gives mana every turn and reserves a flat amount', () => {
    const f = fight({ secondary: [{ skill: 'clarity', supports: [] }] });
    const l = f.level('clarity');
    expect(f.manaPerTurn - fight().manaPerTurn).toBeCloseTo(SKILL.clarity.mana(l));
    expect(f.stats.maxMana - f.manaCap).toBeCloseTo(SKILL.clarity.reserve(l));
  });
  it('skills ask for attributes, and work at a lower level when you’re short (AD2)', () => {
    expect([1, 5, 10, 15, 20].map((l) => skillNeeds('cleave', l).strength ?? 0)).toEqual([0, 31, 75, 117, 155]);
    expect(skillNeeds('holyFlameTotem', 20)).toEqual({ strength: 98, intelligence: 68 });
    expect(workingLevel('fireball', 20, { strength: 999, dexterity: 0, intelligence: 75 })).toBe(10);
    const g = newGame(1);
    expect(new Fight(setupFor(g, { main: { skill: 'fireball', supports: [] }, levels: { fireball: 20 } }), 1).level('fireball')).toBeLessThan(5);
  });
});

describe('aspects', () => {
  it('Ring of Idols pays per totem', () => {
    const f = steady(fight({ main: { skill: 'holyFlameTotem', supports: [] }, passives: { ringOfIdols: 1 } }));
    const before = f.manaPerTurn;
    f.act({ kind: 'main' });
    expect(f.manaPerTurn - before).toBeCloseTo(f.stats.maxMana * 0.005);
  });
  it('Deep Well raises mana by 30% increased and takes a tenth of damage from it', () => {
    const f = fight({ passives: { deepWell: 1 }, tuning: { buildTest: false, life: 1, damage: 1 } });
    expect(f.stats.maxMana / fight().stats.maxMana).toBeCloseTo(1.3, 1);
    f.stats.block = f.stats.evasion = f.ward = 0;
    const mana = f.mana;
    while (f.tally.taken === 0 && !f.outcome) f.act({ kind: 'attack' });
    expect(f.mana).toBeLessThan(mana);
  });
  it('Fireproof: no burns, and half of Primal bonuses for Devotion and Machina', () => {
    const [a, b] = [fight({ passives: { resPrimal: 10 } }), fight({ passives: { resPrimal: 10, fireproof: 1 } })];
    expect(b.stats.base.resist.devotion - a.stats.base.resist.devotion).toBeGreaterThan(0.64);
    expect(b.stats.base.resist.umbra).toBe(a.stats.base.resist.umbra);
  });
  it('Melting Point: other increases help Primal, and resistance next to you falls', () => {
    const base: Setup['passives'] = { physicalDamage: 10 };
    expect(average({ passives: { ...base, meltingPoint: 1 } }) / average({ passives: base })).toBeGreaterThan(1.3);
    const f = fight({ passives: { resPrimal: 10, resAll: 10, meltingPoint: 1 } });
    const boss = f.packs[0]!;
    f.stats.base.resist.primal = 1.15;
    const near = f.enemyResist(boss, 'primal');
    boss.distance = 2;
    expect(f.enemyResist(boss, 'primal') - near).toBeCloseTo(0.2);
  });
  it('Funeral Pyre can blow up a whole pack', () => {
    let chained = 0;
    for (let s = 1; s <= 80; s++) {
      const f = fight({ passives: { funeralPyre: 1 }, main: { skill: 'chainLightning', supports: [] } }, 'normal', s);
      const n = f.packs[0]!.members.length;
      f.packs[0]!.members[0]!.life = 1;
      f.act({ kind: 'attack' });
      chained += +(!f.packs.some((p) => p.id === f.packs[0]?.id && p.members.length >= n - 1));
      if (f.events.some((e) => e.splash)) chained++;
    }
    expect(chained).toBeGreaterThan(0);
  });
});

describe('Uniques', () => {
  it('each can be made, worn and read, and drops only from its item level', () => {
    const seen = new Set<string>();
    const rng = new Rng(2);
    for (const level of [5, 10, 40, 70]) for (let i = 0; i < 6000; i++) {
      const x = rollDrop(rng, 'boss', level);
      if (!x.unique) continue;
      expect(UNIQUES[x.unique].at).toBeLessThanOrEqual(level);
      seen.add(x.unique);
    }
    expect(seen.size).toBe(UNIQUE_IDS.length);
    for (const id of UNIQUE_IDS) {
      expect(newUnique(new Rng(1), id, 70).rarity).toBe('unique');
      for (const line of uniqueLines(id)) expect(line).not.toMatch(/[{}]|NaN|undefined/);
    }
  });
  it('Twin of Nobody hits twice while your offhand is empty', () => {
    const f = steady(wearing('twinOfNobody'));
    f.act({ kind: 'attack' });
    expect(f.tally.hits + f.tally.misses).toBe(2);
  });
  it('Bottomless Teacup: one free drink a fight at half life or less', () => {
    const f = wearing('bottomlessTeacup');
    expect(f.blockedReason({ kind: 'flask', slot: 0 })).toBe('No charges');
    f.life = f.stats.maxLife / 3;
    expect(f.act({ kind: 'flask', slot: 0 })).toBe(true);
    f.life = f.stats.maxLife / 3;
    f.act({ kind: 'attack' });
    f.life = f.stats.maxLife / 3;
    expect(f.blockedReason({ kind: 'flask', slot: 0 })).toBe('No charges');
  });
  it('Nothing Personal never crits; The Long Way Down is faster for 3 turns; Red Weather blocks guards', () => {
    expect(wearing('nothingPersonal').critChance(['attack'], 0.5)).toBe(0);
    const f = steady(wearing('longWayDown'));
    const fast = f.time('attack');
    for (let i = 0; i < 3; i++) f.act({ kind: 'attack' });
    expect(f.time('attack') / fast).toBeCloseTo(1.25);
    const r = steady(wearing('redWeather', { secondary: [{ skill: 'berserk', supports: [] }, { skill: 'steelskin', supports: [] }] }));
    expect(r.act({ kind: 'secondary', index: 0 })).toBe(true);
    for (let i = 0; i < 20; i++) r.act({ kind: 'attack' });
    expect(r.buffs.berserk).toBe(Infinity);
    expect(r.blockedReason({ kind: 'secondary', index: 1 })).toMatch(/no guards/);
  });
  it('Borrowed Breath pays the rest with life; High Water halves costs at low mana', () => {
    const f = steady(wearing('borrowedBreath'));
    const slot = { skill: 'fireball' as const, supports: [] };
    const full = f.cost(slot).mana;
    f.mana = 2;
    expect(f.cost(slot)).toEqual({ mana: 2, life: full - 2 });
    const h = steady(wearing('highWater'));
    const high = h.cost(slot).mana;
    h.mana = h.stats.maxMana * 0.4;
    expect(h.cost(slot).mana).toBeCloseTo(high / 2);
  });
  it('The Idol-Maker’s Apron adds a totem; Splinter makes packs go for the totem in front', () => {
    const f = steady(wearing('apron', { main: { skill: 'holyFlameTotem', supports: [] } }));
    expect(f.totemLimit([])).toBe(2);
    const s = steady(wearing('splinter', { main: { skill: 'holyFlameTotem', supports: [] } }));
    s.act({ kind: 'main', front: true, lane: s.packs[0]!.lane });
    expect(s.packs[0]!.intent.target).toBe('totem');
  });
  it('The Long Grudge keeps rage between fights', () => {
    const g = characterAt(45, 'rage', 3);
    g.worn.weapon = newUnique(new Rng(1), 'longGrudge', 45) as Item;
    g.passives = { allAttributes: 20, strength: 20, dexterity: 4 };
    enterFloor(g, 1);
    const f = goTo(g, 0)!;
    f.rage = 7;
    f.outcome = 'won';
    finishFight(g, f);
    expect(g.delve!.rage).toBeGreaterThanOrEqual(7);
    g.result = null;
    expect(goTo(g, g.delve!.nodes[0]!.next[0]!)!.rage).toBe(g.delve!.rage);
  });
  it('blueprints buy one, at its own price and from its own floor', () => {
    const g = newGame(1);
    g.purse.blueprints = 9;
    expect(redeemProblem(g, 'longGrudge')).toBe('Beat floor 40 first');
    g.deepest = 40;
    expect(redeem(g, 'longGrudge')).toBeNull();
    expect(g.purse.blueprints).toBe(4);
    expect(g.bag[0]).toMatchObject({ unique: 'longGrudge', level: 40 });
    expect(redeem(g, 'splinter')).toBe('Not enough blueprints');
  });
});

describe('trials and gods', () => {
  const ready = () => { const g = characterAt(60, 'totems', 2); g.god = null; g.won = []; g.aspects = {}; g.gold = 1e6; return g; };
  it('open at level 50; the first blessing is free, however often you try', () => {
    const g = ready();
    g.level = TRIAL_FROM - 1;
    expect(trialProblem(g, 'artio')).toMatch(/level 50/);
    g.level = 60;
    for (let i = 0; i < 3; i++) {
      const f = startTrial(g, 'artio')!;
      expect(f.life).toBe(f.lifeCap);
      f.act({ kind: 'flee' });
      expect(finishTrial(g, f)).toMatchObject({ xp: 0, gold: 0, outcome: 'fled' });
      g.result = null;
    }
    expect([g.gold, g.god]).toEqual([1e6, null]);
  });
  it('a win gives the aspect; changing costs Gold each time, and going back skips the fight', () => {
    const g = ready();
    const win = (god: 'artio' | 'tvashtar') => { const f = startTrial(g, god)!; f.outcome = 'won'; return finishTrial(g, f); };
    expect(win('artio').identity).toBe(true);
    expect(g.gold).toBe(1e6);
    expect([canAddPassive(g, 'savageStrike'), canAddPassive(g, 'secondIdol')]).toEqual([true, false]);
    setPassive(g, 'savageStrike', 1);
    expect(attemptPrice(g)).toBe(trialPrice(60));
    win('tvashtar');
    expect(g.gold).toBe(1e6 - trialPrice(60));
    expect(statsFor(g).has('savageStrike')).toBe(false);
    setPassive(g, 'secondIdol', 1);
    expect(startTrial(g, 'artio')).toBeNull();
    expect([g.god, g.gold]).toEqual(['artio', 1e6 - 2 * trialPrice(60)]);
    expect(statsFor(g).has('savageStrike')).toBe(true);
    expect(canRemovePassive(g, 'savageStrike')).toBe(true);
    expect(refundPassive(g, 'savageStrike')).toBe(true);
    expect(g.aspects).toEqual({ artio: {}, tvashtar: { secondIdol: 1 } });
  });
  it('prices match the approved table', () => { for (const [l, p] of [[50, 17400], [60, 37500], [70, 81000]] as const) expect(Math.abs(trialPrice(l) / p - 1)).toBeLessThan(0.01); });
  it('Artio’s boss gets angrier up to 45%, and Tvashtar’s is tougher while a helper stands', () => {
    const f = startTrial(ready(), 'artio')!;
    const boss = f.packs[0]!;
    expect(f.setup.floor + ENEMY.levelsAbove.boss).toBe(TRIAL.level);
    expect(boss.members[0]!.maxLife).toBe(Math.round(ENEMY.life.boss(f.setup.floor) * 1.1));
    f.life = f.stats.maxLife = 1e9;
    boss.members[0]!.life = boss.members[0]!.maxLife = 1e12;
    for (let i = 0; i < 60; i++) f.act({ kind: f.blockedReason({ kind: 'attack' }) ? 'wait' : 'attack' });
    expect(boss.fury).toBeCloseTo(TRIAL.furyMax);
  });
  it('a trial picks up where it stopped', () => {
    const g = ready();
    const f = startTrial(g, 'tvashtar')!;
    for (let i = 0; i < 3; i++) f.act(suggest(f));
    g.trial!.actions = [...f.actions];
    expect(resumeTrial(parseSave(JSON.stringify(g))!)!.look()).toEqual(f.look());
  });
});

it('an Invasion is a heavenly group of 3 and a retinue pack', () => {
  for (const id of INVADER_IDS) {
    const f = new Fight(setupFor(characterAt(20, 'pure', 4), { fight: 'rare', invader: id }), 3);
    expect(f.packs.map((p) => [p.name, p.rank])).toEqual([[INVADERS[id].name, 'rare'], [expect.any(String), 'normal']]);
    expect(f.packs[0]!.members).toHaveLength(3);
    for (let i = 0; i < 300 && !f.outcome; i++) f.act(suggest(f));
    expect(f.outcome).not.toBeNull();
  }
});
