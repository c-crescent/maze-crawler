import { describe, expect, it } from 'vitest';
import { BUILDS, makeBuild, type BuildId, type FightType, type Setup, type Tuning } from '../data/builds';
import { ENEMY, SKILL, SUPPORT, attackShare, expectedLife, spellBenchmark } from '../data/numbers';
import { aspectPoints, branchShort, freePoints, mainPoints, PASSIVE_IDS, problems, removeProblem, spent, subShort } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, SUPPORTS, supportFits, type MainSkillId, type SecondarySkillId, type SupportId } from '../data/skills';
import { autoplay, suggest } from './autoplay';
import { makeStats } from './character';
import { Fight, type FightAction } from './fight';
import { armourReduction, evadeChance, hitChance, stunChance } from './formulas';
import { Rng } from './rng';

const TUNING: Tuning = { buildTest: false, life: 1, damage: 1 };
const setup = (over: Partial<Setup> = {}, floor = 30, fight: FightType = 'normal'): Setup => ({ ...makeBuild('rage', floor, fight, 'normal', TUNING), ...over });
const near = (a: number, b: number, share = 0.03) => expect(Math.abs(a - b) / b).toBeLessThan(share);

describe('numbers match the examples in the docs', () => {
  it('skill and spell growth', () => {
    near(attackShare(9), 3.08);
    near(spellBenchmark(9), 114);
    near(SKILL.steelskin.absorb(9), 376);
    near(SKILL.vitality.regen(10), 56);
    near(SKILL.devouring.heal(5), 61);
    near(SUPPORT.flamewood.share(20), 1.37);
  });
  it('enemy life by floor', () => {
    expect(ENEMY.life.boss(1)).toBe(120);
    near(ENEMY.life.boss(5), 460);
    near(ENEMY.life.boss(30), 28600);
    near(ENEMY.life.normal(20), 260);
  });
  it('expected life', () => {
    expect([1, 10, 20, 30].map(expectedLife)).toEqual([66, 250, 580, 1100]);
  });
  it('a Vanguard has 66 life and 30 accuracy at level 1', () => {
    const s = makeStats(setup({}, 1));
    expect(s.maxLife).toBe(66);
    expect(s.accuracy).toBe(30);
    expect(s.maxMana).toBe(47);
  });
  it('normal gear and passives land near expected life', () => {
    for (const floor of [10, 20, 30]) near(makeStats(setup({}, floor)).maxLife, expectedLife(floor), 0.12);
  });
});

describe('formulas', () => {
  it('armour: armour / (armour + 5 x hit), up to 90%', () => {
    expect(armourReduction(500, 100)).toBe(0.5);
    expect(armourReduction(1e9, 1)).toBe(0.9);
    expect(armourReduction(0, 10)).toBe(0);
  });
  it('hit chance without an accuracy affix: about 90 / 80 / 73%', () => {
    expect(hitChance(28 + 20, ENEMY.evasion(10))).toBeCloseTo(0.9, 1);
    expect(hitChance(28 + 40, ENEMY.evasion(20))).toBeCloseTo(0.8, 1);
    expect(hitChance(28 + 60, ENEMY.evasion(30))).toBeCloseTo(0.73, 1);
    expect(evadeChance(14, 0)).toBe(0);
  });
  it('stun chance: twice the life share, more for melee, nothing at 20% or less', () => {
    expect(stunChance(0.12, true)).toBeCloseTo(0.3);
    expect(stunChance(0.08, true)).toBe(0);
    expect(stunChance(0.35, true)).toBeCloseTo(0.875);
  });
});

describe('builds and passives', () => {
  it('every build is legal at every level', () => {
    for (const b of Object.keys(BUILDS) as BuildId[]) for (let floor = 1; floor <= 70; floor++) {
      const s = makeBuild(b, floor, 'boss', 'normal', TUNING);
      expect(problems(s.passives, s.level)).toEqual([]);
      expect(spent(s.passives).main).toBe(mainPoints(s.level));
      expect(spent(s.passives).aspect).toBe(aspectPoints(s.level));
      for (const sup of s.main!.supports) expect(supportFits(sup, s.main!.skill, s.main!.supports)).toBe(true);
    }
  });
  it('20 Melee points unlock two notables, or one keystone with 5 left', () => {
    expect(freePoints({ meleeDamage: 10, meleeSpeed: 10, bloodthirst: 1 }, 'melee')).toBe(10);
    expect(problems({ meleeDamage: 9, bloodthirst: 1 }, 35).length).toBe(1);
    expect(problems({ block: 10, shieldBlock: 5, ironWall: 1 }, 35)).toEqual([]); // sub-branches count too (SB2 a)
  });
  it('Gore Drinker needs One After Another', () => {
    expect(problems({ goreDrinker: 1 }, 60)).toEqual(['Gore Drinker needs One After Another']);
    expect(problems({ goreDrinker: 1, oneAfterAnother: 1 }, 60)).toEqual([]);
  });
  it('Ring of Idols opens from either of two nodes', () => {
    for (const first of ['secondIdol', 'whiteHeat'] as const) expect(problems({ [first]: 1, ringOfIdols: 1 }, 60)).toEqual([]);
    expect(problems({ ringOfIdols: 1 }, 60)).toHaveLength(1);
  });
  it('branches open with points spent earlier, sub-branches with points in their own branch, and everything opens at 50', () => {
    expect([branchShort({}, 'primal', 20), branchShort({ flatLife: 7 }, 'primal', 20), branchShort({ flatLife: 10 }, 'primal', 20)]).toEqual([10, 3, 0]);
    expect(branchShort({ flatLife: 10 }, 'umbra', 20)).toBe(15);
    // Points in a branch that opens just as late don't open it.
    expect(branchShort({ flatLife: 5, spellDamage: 5 }, 'primal', 20)).toBe(5);
    expect(branchShort({}, 'umbra', 50)).toBe(0);
    expect([subShort({ primalDamage: 4 }, 'fire'), subShort({ primalDamage: 5 }, 'fire')]).toEqual([1, 0]);
  });
  it('a point that holds something open can’t be taken back below level 50', () => {
    const alloc = { flatLife: 10, primalDamage: 5, fireDamage: 1 };
    expect(problems(alloc, 20)).toEqual([]);
    expect(removeProblem(alloc, 'flatLife', 20)).toMatch(/Primal opens after 1 more/);
    expect(removeProblem(alloc, 'flatLife', 50)).toBeNull();
    expect(removeProblem(alloc, 'primalDamage', 50)).toMatch(/Fire opens after 1 more/);
    expect(removeProblem(alloc, 'fireDamage', 20)).toBeNull();
  });
});

describe('fights', () => {
  it('replays exactly from its seed and actions', () => {
    for (const fight of ['normal', 'rare', 'elite', 'boss'] as const) {
      const a = autoplay(makeBuild('pure', 30, fight, 'normal', TUNING), 1234);
      const b = Fight.replay(JSON.parse(JSON.stringify(a.toReplay())));
      expect(b.tally).toEqual(a.tally);
      expect(b.life).toBe(a.life);
      expect(b.outcome).toBe(a.outcome);
    }
  });
  it('you choose the starting distance, whatever your skills are', () => {
    for (const skill of ['cleave', 'exsanguinate'] as const) for (const start of [0, 2] as const) {
      const f = new Fight(setup({ main: { skill, supports: [] }, start }, 10, 'boss'), 1);
      expect(f.packs[0]!.distance).toBe(start);
    }
  });
  it('steelskin takes 70% of a hit, then cools down for 6 turns once used up', () => {
    const f = new Fight({ ...makeBuild('pure', 10, 'boss', 'normal', TUNING) }, 3);
    f.act({ kind: 'secondary', index: 0 });
    expect(f.steelskin).toBeGreaterThan(0);
    expect(f.now).toBe(0);
    while (!f.outcome && f.steelskin > 0) f.act({ kind: 'attack' });
    if (!f.outcome) expect(f.cooldowns.steelskin).toBeGreaterThanOrEqual(4);
  });
  it('auras reserve half your mana', () => {
    const f = new Fight(makeBuild('pure', 30, 'boss', 'normal', TUNING), 3);
    expect(f.manaCap).toBeCloseTo(f.stats.maxMana / 2);
  });
  it('supports raise what an aura reserves; Blood Magic reserves life instead', () => {
    const s = setup({ secondary: [{ skill: 'vitality', supports: ['cruelty'] }] }, 30, 'boss');
    const f = new Fight(s, 3);
    expect(f.stats.maxMana - f.manaCap).toBeCloseTo(SKILL.vitality.reserve(s.skillLevel) * 1.4);
    const g = new Fight(setup({ secondary: [{ skill: 'anger', supports: ['bloodMagic'] }] }, 30, 'boss'), 3);
    expect([g.manaCap, g.lifeCap]).toEqual([g.stats.maxMana, g.stats.maxLife / 2]);
  });
  it('flasks heal and spend 8 charges without taking time', () => {
    const f = new Fight(makeBuild('rage', 30, 'boss', 'normal', TUNING), 5);
    while (f.life >= f.lifeCap && !f.outcome) f.act({ kind: 'attack' });
    const before = f.now;
    expect(f.act({ kind: 'flask', slot: 0 })).toBe(true);
    expect(f.now).toBe(before);
    expect(f.flasks[0]!.charges).toBe(16);
  });
  it('dual-wielded attacks alternate and Cleave uses both', () => {
    const s = setup({ weapon: 'dao', offhand: 'dao', main: { skill: 'cleave', supports: [] } }, 20, 'boss');
    const f = new Fight(s, 9);
    f.act({ kind: 'main' });
    expect(f.tally.hits + f.tally.misses).toBe(2);
    f.act({ kind: 'attack' });
    expect(f.tally.hits + f.tally.misses).toBe(3);
  });
  it('Crushing Fist needs a block first', () => {
    const f = new Fight(setup({ secondary: [{ skill: 'crushingFist', supports: [] }] }, 20, 'boss'), 9);
    expect(f.blockedReason({ kind: 'secondary', index: 0 })).toBe('Block a hit first');
  });
  it('Ancestral Host stops your own damage', () => {
    const f = new Fight(setup({ passives: { cryCooldown: 5, cryEffect: 5, totemDamage: 10, ancestralHost: 1 } }, 30, 'boss'), 2);
    for (let i = 0; i < 5; i++) f.act({ kind: 'attack' });
    expect(f.tally.dealt.hits).toBe(0);
  });
  it('Advance takes 100 time and brings archers into reach for good, without moving them', () => {
    for (let seed = 1; seed < 60; seed++) {
      const f = new Fight(setup({}, 20, 'normal'), seed);
      const archers = f.packs.find((p) => p.ranged);
      if (!archers) continue;
      expect(f.targets('attack')).not.toContain(archers);
      f.stats.stunRecovery = Infinity;
      expect(f.act({ kind: 'advance', target: archers.id })).toBe(true);
      expect(f.now).toBe(100);
      expect(f.targets('attack')).toContain(archers);
      expect(archers.ranged).toBe(true);
      expect(f.blockedReason({ kind: 'advance' })).not.toBeNull();
      const spell = new Fight(setup({ main: { skill: 'exsanguinate', supports: [] } }, 20, 'normal'), seed);
      expect(spell.blockedReason({ kind: 'advance' })).toBeNull();
      return;
    }
    throw new Error('no ranged pack in 60 fights');
  });
  it('Meat Hook pulls a ranged pack next to you', () => {
    for (let seed = 1; seed < 60; seed++) {
      const f = new Fight(setup({ secondary: [{ skill: 'meatHook', supports: [] }] }, 20, 'normal'), seed);
      const archers = f.packs.find((p) => p.ranged);
      if (!archers) continue;
      f.act({ kind: 'secondary', index: 0, target: archers.id });
      const after = f.packs.find((p) => p.id === archers.id);
      if (after) expect([after.ranged, after.distance]).toEqual([false, 0]);
      return;
    }
    throw new Error('no ranged pack in 60 fights');
  });
});

it('every main skill can finish a normal fight, archers included', () => {
  for (const id of Object.keys(MAIN_SKILLS) as MainSkillId[]) for (let seed = 1; seed <= 30; seed++) {
    const weapon = id === 'crushingBlow' ? 'hammer' : id === 'shieldBash' ? 'dao' : 'axe';
    const s = setup({ level: 35, skillLevel: 10, main: { skill: id, supports: [] }, weapon, offhand: id === 'shieldBash' ? 'shield' : 'none' }, 20, 'normal');
    expect(autoplay(s, seed).outcome, `${id} ${seed}`).not.toBeNull();
  }
});

describe('random play never breaks a fight', () => {
  it('with every skill, support, passive and weapon', () => {
    const outcomes: Record<string, number> = {};
    for (let seed = 1; seed <= 1500; seed++) {
      const r = new Rng(seed * 7919);
      const one = <T,>(xs: readonly T[]) => xs[Math.floor(r.next() * xs.length)]!;
      const main = one(Object.keys(MAIN_SKILLS) as MainSkillId[]);
      const secs = [one(Object.keys(SECONDARY_SKILLS) as SecondarySkillId[]), one(Object.keys(SECONDARY_SKILLS) as SecondarySkillId[])].filter((x, i, a) => a.indexOf(x) === i);
      const sup = (id: MainSkillId | SecondarySkillId) => (Object.keys(SUPPORTS) as SupportId[]).filter((s) => supportFits(s, id) && r.chance(0.5)).slice(0, 5);
      const passives: Setup['passives'] = {};
      for (const id of PASSIVE_IDS) if (r.chance(0.35)) passives[id] = 1;
      const weapon = one(['axe', 'hammer', 'sceptre', 'dao', 'flail', 'staff'] as const);
      const s = setup({
        start: one([0, 2] as const), floor: r.int(1, 70), level: r.int(20, 70), skillLevel: r.int(1, 20), gear: one(['poor', 'normal', 'good'] as const), weapon,
        offhand: one(['none', 'shield', 'dao', 'sceptre'] as const), defence: one(['armour', 'evasion', 'ward', 'evasion-ward'] as const),
        fight: one(['normal', 'rare', 'elite', 'boss'] as const), main: { skill: main, supports: sup(main) }, secondary: secs.map((x) => ({ skill: x, supports: sup(x) })), passives,
      });
      const f = new Fight(s, seed);
      for (let i = 0; i < 400 && !f.outcome; i++) {
        const target = r.chance(0.5) && f.packs.length ? one(f.packs).id : undefined;
        const all: FightAction[] = [
          { kind: 'main', target, front: r.chance(0.5), lane: r.int(0, 2) }, { kind: 'secondary', index: 0, target }, { kind: 'secondary', index: 1, target },
          { kind: 'attack', target }, { kind: 'advance', target }, ...f.flasks.map((_, slot): FightAction => ({ kind: 'flask', slot })), { kind: 'wait' },
        ];
        const legal = all.filter((a) => f.blockedReason(a) === null);
        if (!legal.length) throw new Error(`stuck: ${JSON.stringify(s)}`);
        f.act(one(legal));
        const numbers = [f.life, f.mana, f.ward, f.now, f.nextAt, f.steelskin, f.molten, ...f.packs.flatMap((p) => [p.nextAt, ...p.members.map((m) => m.life)])];
        if (!numbers.every(Number.isFinite)) throw new Error(`broken number: ${JSON.stringify(s)}`);
        expect(f.life).toBeLessThanOrEqual(f.stats.maxLife + 1e-6);
        const lanes = f.packs.filter((p) => !p.ranged).map((p) => p.lane);
        expect(new Set(lanes).size).toBe(lanes.length);
        for (const lane of [0, 1, 2]) expect(f.totems.filter((t) => t.lane === lane).length).toBeLessThanOrEqual(2);
      }
      outcomes[f.outcome ?? 'unfinished'] = (outcomes[f.outcome ?? 'unfinished'] ?? 0) + 1;
    }
    console.log('random play:', outcomes);
    expect(outcomes.won).toBeGreaterThan(100);
  }, 30000);
});

describe('steps for the screen', () => {
  it('keep every event in order and never change the fight', () => {
    for (const fight of ['normal', 'elite', 'boss'] as const) for (let seed = 1; seed <= 20; seed++) {
      const [plain, watched] = [new Fight(setup({}, 20, fight), seed), new Fight(setup({}, 20, fight), seed)];
      watched.recording = true;
      for (let i = 0; i < 200 && !plain.outcome; i++) {
        const a = suggest(plain);
        plain.act(a);
        watched.act(a);
        expect(watched.steps.flatMap((x) => x.events)).toEqual(plain.events);
        expect(watched.look()).toEqual(plain.look());
        const last = watched.steps[watched.steps.length - 1]!;
        if (!watched.outcome) expect(last.after).toEqual(watched.look());
      }
      expect(watched.outcome).toBe(plain.outcome);
    }
  });
});

describe('fight length (information)', () => {
  it('prints what the simple player gets', () => {
    for (const buildTest of [false, true]) for (const build of ['rage', 'pure'] as const) for (const floor of [1, 10, 20, 30]) {
      const cells = (['normal', 'rare', 'elite', 'boss'] as const).map((fight) => {
        const runs = Array.from({ length: 200 }, (_, i) => autoplay(makeBuild(build, floor, fight, 'normal', { ...TUNING, buildTest }), i + 1));
        const t = runs.map((f) => f.tally.turns).sort((a, b) => a - b)[100]!;
        const lost = runs.reduce((a, f) => a + f.tally.taken / f.stats.maxLife, 0) / runs.length;
        return `${fight} ${t} turns, ${Math.round(lost * 100)}% life, ${Math.round(runs.filter((f) => f.outcome === 'won').length / 2)}% won`;
      });
      console.log(buildTest ? 'BT1-3' : 'today', build, floor, '|', cells.join(' | '));
    }
  }, 30000);
});
