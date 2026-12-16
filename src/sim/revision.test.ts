// Regression tests for the 0.2–0.4 implementation revision: places where the code had drifted from the GDD.
import { describe, expect, it } from 'vitest';
import { Battle, makeUnit, zeroStats, type Stats, type Unit } from './battle';
import { Rng } from './rng';
import { buildHeroUnit, heroBaseStats, maxHpOf, newHero } from './hero';
import { Game, newGame } from './game';
import { deserialize, serialize } from './save';
import { makeItem } from './items';
import { addRot } from '../content/characters';
import { summonsOf } from '../content/roster2';
import { gravedigger, hollowKing, wailingSpirit } from '../content/crypt';
import { repairBot } from '../content/foundry';
import { drownedTitan } from '../content/mire';
import { TUNING as T } from './tuning';
import { battle, run } from './testkit';
import { UNIQUES } from '../content/uniques';

function unit(side: 0 | 1, base: Partial<Stats> = {}): Unit {
  const u = makeUnit({
    name: `u${side}`, side, row: 'front', kind: side ? 'enemy' : 'hero', base: { ...zeroStats(), maxHp: 1e6, ...base },
    weapon: { dmg: 0, offDmg: 0, interval: 1e9, ranged: false, magic: false },
  });
  u.hp = u.base.maxHp;
  u.atkTimer = 1e9;
  return u;
}
/** A character who acts only when the test says so: no basic attacks, and only the skills listed. */
function hero(b: Battle, id: string, skills: string[] = [], passives: string[] = []): Unit {
  const h = newHero(id);
  h.actives = [...skills, null, null, null, null].slice(0, 4);
  h.passives = [...passives, null, null, null].slice(0, 3);
  h.attrs.vit = 100;
  h.hp = maxHpOf(h);
  const u = b.add(buildHeroUnit(h, 40));
  u.atkTimer = 1e9;
  return u;
}
const slot = (u: Unit, id: string) => u.skills.find((s) => s.def.id === id)!;

describe('damage over time', () => {
  it.each([2, 3, 4, 5, 6, 8])('a %i s effect ticks once per second and deals its full total', (seconds) => {
    const b = battle();
    const a = b.add(unit(0)), t = b.add(unit(1));
    let ticks = 0;
    a.hooks.push({ onDotTick: () => { ticks++; } });
    b.addDot(a, t, { id: 'd', total: 100 * seconds, seconds, type: 'magic', label: 'd' });
    run(b, seconds + 2);
    expect(ticks).toBe(seconds);
    expect(1e6 - t.hp).toBe(100 * seconds);
  });

  it('Rot keeps ticking when it is reapplied faster than once per second', () => {
    const b = battle();
    const o = hero(b, 'obsidian'), t = b.add(unit(1));
    let ticks = 0;
    o.hooks.push({ onDotTick: (_b, _u, _t, _d, dot) => { if (dot.id === 'rot') ticks++; } });
    for (let i = 0; i < 20; i++) { addRot(b, o, t, 1); run(b, 0.5); }
    expect(ticks).toBeGreaterThanOrEqual(9);
  });

  it('one application of Rot lasts 8 ticks, then the curse ends', () => {
    const b = battle();
    const o = hero(b, 'obsidian'), t = b.add(unit(1));
    let ticks = 0;
    o.hooks.push({ onDotTick: () => { ticks++; } });
    addRot(b, o, t, 1);
    run(b, 10);
    expect(ticks).toBe(8);
    expect(t.res.rot).toBe(0);
    expect(b.hasBuff(t, 'rot-curse')).toBe(false);
  });
});

describe('stacking limits', () => {
  it('slows from different sources do not add up: the strongest counts', () => {
    const b = battle();
    const t = b.add(unit(0));
    b.slow(t, 0.15, 5, undefined, 'wail');
    b.slow(t, 0.3, 5, undefined, 'drownedbell');
    expect(b.stat(t, 'slow')).toBeCloseTo(0.3);
  });

  it('cooldown cuts share the +75% haste cap (Fervor)', () => {
    const b = battle();
    const p = hero(b, 'penitent', ['lash-of-penance'], ['fervor']);
    b.add(unit(1));
    p.base.haste = 0.75; // already at the cap
    p.hp = b.maxHp(p) * 0.2;
    const s = slot(p, 'lash-of-penance');
    s.cd = 0;
    b.step(0.1);
    expect(s.cut).toBeGreaterThan(0.15);
    run(b, 1.3);
    expect(s.cd).toBeGreaterThan(0); // a quarter of 6 s is 1.5 s, never less
  });
});

describe('characters', () => {
  it("Mercy can't save the Justiciar from a killing blow, and heals someone who still stands", () => {
    for (let seed = 0; seed < 20; seed++) {
      const b = battle(seed);
      const j = hero(b, 'justiciar'), ally = b.add(unit(0)), e = b.add(unit(1));
      ally.hp = 5e5;
      j.ward = 0; j.hp = 10;
      expect(b.loseHp(j, 12, e, 'test')).toBe(true);
      expect(j.alive).toBe(false);
      expect(ally.hp).toBeGreaterThan(5e5);
    }
  });

  it('Harvest raises living summons with it, and new ones arrive at full HP', () => {
    const b = battle();
    const m = hero(b, 'marrow', ['raise-zombie']);
    b.add(unit(1));
    const raise = slot(m, m.skills[0].def.id);
    raise.def.use!(b, m);
    const z = summonsOf(b, m)[0];
    z.hp = b.maxHp(z) / 2;
    const before = z.hp;
    for (const h of z.hooks) h.onKill?.(b, z, unit(1));
    expect(m.res.harvest).toBe(1);
    expect(b.hpFrac(z)).toBeCloseTo(0.5);
    expect(z.hp).toBeGreaterThan(before);
    raise.def.use!(b, m);
    const fresh = summonsOf(b, m).find((x) => x !== z)!;
    expect(b.hpFrac(fresh)).toBeCloseTo(1);
    expect(b.maxHp(fresh)).toBeGreaterThan(fresh.base.maxHp);
  });

  it("the Stalker's basic attack doesn't share the bonus of a skill used in the same step", () => {
    const b = battle();
    const s = hero(b, 'stalker', ['garrote']);
    b.add(unit(1));
    const bonus: number[] = [];
    s.hooks.push({ beforeHit: (_b, _u, _t, o) => { bonus.push(o.critBonus ?? 0); } });
    s.res.blurT = 3; s.res.blurAt = -1; s.res.procAt = -1;
    b.rng.chance = () => false; // no new Blur between the two
    slot(s, 'garrote').cd = 0;
    s.atkTimer = 0;
    b.step(0.1);
    expect(bonus).toEqual([0.5, 0]);
  });

  it('Zealous Offering spends HP, not ward, and renews support brands', () => {
    const b = battle();
    const z = hero(b, 'zealot', ['zealous-offering', 'brand-of-valor', 'brand-of-wrath']);
    b.add(unit(1));
    z.ward = 1000;
    slot(z, 'brand-of-valor').def.use!(b, z);
    slot(z, 'brand-of-wrath').def.use!(b, z);
    const buff = z.buffs.find((x) => x.id === 'brand-valor')!;
    buff.t = 1;
    const hp = z.hp;
    slot(z, 'zealous-offering').def.use!(b, z);
    expect(z.ward).toBe(1000);
    expect(z.hp).toBeCloseTo(hp * 0.85, 0);
    expect(buff.t).toBe(10);
  });

  it('an offhand weapon adds 50% behind a wand too', () => {
    const b = battle();
    const h = newHero('rustmancer');
    h.gear.off = makeItem('dagger', 1);
    const u = b.add(buildHeroUnit(h, 1));
    expect(u.weapon.offDmg).toBeGreaterThan(0);
    expect(b.baseFor(u, 'magic')).toBeCloseTo(b.stat(u, 'magicPower') + u.weapon.dmg + u.weapon.offDmg);
  });

  it('Brand of Purity answers silence and Mark of the Grave', () => {
    const b = battle();
    const z = hero(b, 'zealot', ['brand-of-purity']);
    const ally = b.add(unit(0));
    const king = b.add(hollowKing({ tier: 1 }));
    const purity = slot(z, 'brand-of-purity').def;
    expect(purity.canUse!(b, z)).toBe(false);
    b.silenceUnit(ally, 3);
    expect(purity.canUse!(b, z)).toBe(true);
    ally.silence = 0;
    king.skills[0].def.use!(b, king);
    expect(ally.res.markT).toBeGreaterThan(0);
    purity.use!(b, z);
    expect(ally.res.markT).toBe(0);
    expect(b.hasBuff(ally, 'grave-mark')).toBe(false);
  });
});

describe('timed enemy abilities are skills', () => {
  const o = { tier: 1 };
  it('silence stops the Patcher, the Gravedigger and the Wailing Spirit', () => {
    const b = battle();
    b.add(unit(0));
    const bot = b.add(repairBot(o)), digger = b.add(gravedigger(o)), spirit = b.add(wailingSpirit(o));
    const hurt = b.add(unit(1));
    hurt.flags.add('machine');
    hurt.hp = 1000;
    const corpse = b.add(unit(1));
    corpse.alive = false; corpse.hp = 0;
    const all = [bot, digger, spirit];
    for (const u of all) { u.atkTimer = 1e9; u.silence = 20; }
    run(b, 10);
    expect(hurt.hp).toBe(1000);
    expect(b.units.some((u) => u.flags.has('raised'))).toBe(false);
    expect(spirit.untargetable).toBe(0);
    for (const u of all) u.silence = 0;
    b.step(0.1);
    expect(hurt.hp).toBeGreaterThan(1000);
    expect(b.units.some((u) => u.flags.has('raised'))).toBe(true);
    expect(spirit.untargetable).toBeGreaterThan(0);
  });
});

describe('camp and saves', () => {
  it('recovery after a fight counts regen from gear', () => {
    const g = new Game(newGame(5));
    g.startRun();
    const h = g.s.heroes.ravager;
    h.gear.armor!.affixes = [{ k: 'regen', roll: 1 }];
    const regen = heroBaseStats(h).regen;
    const m = maxHpOf(h); // the win levels the party up, so read it first
    expect(regen).toBeGreaterThan(T.hero.perPoint.vitRegen * h.attrs.vit);
    while (!g.battle) { if (g.s.stop?.kind === 'fork') g.chooseFork(0); g.advance(0.1); }
    const u = g.battle.units.find((x) => x.heroId === 'ravager')!;
    u.hp = g.battle.maxHp(u) * 0.1;
    for (const x of g.battle.units) if (x.side === 1) { x.alive = false; x.hp = 0; }
    g.battle.over = 'won';
    (g as unknown as { endFight(r: 'won'): void }).endFight('won');
    expect(h.hp).toBeCloseTo(m * (0.1 + T.recovery.postFight + regen), -0.5);
  });

  it('a late recruit has the same free respecs as everyone else', () => {
    const g = new Game(newGame(1));
    g.s.shards = 99;
    (g as unknown as { gainXp(n: number): void }).gainXp(60000);
    expect(g.s.level).toBeGreaterThan(10);
    g.s.stop = null;
    expect(g.raiseShrine('primal')).toBeNull();
    expect(g.s.heroes.wildwalker.freeRespecs).toBe(g.s.heroes.obsidian.freeRespecs);
  });

  it("a recruit's gear uses up item ids, and a save with shared ids is repaired", () => {
    const g = new Game(newGame(1));
    g.s.shards = 99;
    g.raiseShrine('primal');
    const ids = () => Object.values(g.s.heroes).flatMap((h) => Object.values(h.gear)).flatMap((i) => (i ? [i.id] : []));
    expect(g.s.itemSeq).toBeGreaterThan(Math.max(...ids()));
    const shared = g.s.heroes.wildwalker.gear.main!;
    g.s.pack.push({ ...makeItem('sword', 1), id: shared.id });
    g.s.itemSeq = 1;
    const s = deserialize(serialize(g.s));
    const all = [...s.pack, ...Object.values(s.heroes).flatMap((h) => Object.values(h.gear))].flatMap((i) => (i ? [i.id] : []));
    expect(new Set(all).size).toBe(all.length);
    expect(s.itemSeq).toBeGreaterThan(Math.max(...all));
    expect(s.pack[0].id).toBe(shared.id);
  });

  it('Forge costs ignore rounding noise', () => {
    const g = new Game(newGame(1));
    g.s.buildings.forge = 2;
    const it2 = makeItem('sword', 1);
    for (const tier of [1, 2, 5, 10, 20]) {
      g.s.depthRecord = (tier - 1) * 10;
      const exact = (T.forge.temper[it2.rarity] * tier * 81) / 100;
      expect(g.temperCost(it2).scrap).toBe(Math.ceil(exact));
    }
  });
});

describe('Reap (0.7)', () => {
  it('deals what the Rot has left and leaves the Rot and its curse on the enemy', () => {
    const b = battle();
    const o = hero(b, 'obsidian', ['reap']), t = b.add(unit(1));
    addRot(b, o, t, 4);
    const curse = b.stat(t, 'dealLess'), rot = t.dots.find((d) => d.id === 'rot')!;
    const left = rot.perSec * rot.t, hp = t.hp;
    expect(curse).toBeGreaterThan(0);
    slot(o, 'reap').def.use!(b, o);
    expect(hp - t.hp).toBeGreaterThan(left);
    expect(t.res.rot).toBe(4);
    expect(b.stat(t, 'dealLess')).toBeCloseTo(curse);
    expect(t.dots.some((d) => d.id === 'rot')).toBe(true);
  });
});

describe('contribution numbers (U2, 0.7)', () => {
  it('Brand of Valor gives +10% damage, and Searing Faith makes ignitions 20% stronger', () => {
    const b = battle();
    const z = hero(b, 'zealot', ['brand-of-valor']), ally = b.add(unit(0));
    b.add(unit(1));
    ally.dmgDealt = 1; // Valor goes to whoever has dealt the most
    const before = b.stat(ally, 'dmgPct');
    slot(z, 'brand-of-valor').def.use!(b, z);
    expect(b.stat(ally, 'dmgPct') - before).toBeCloseTo(0.1);
    const burst = (passives: string[]) => {
      const f = battle();
      const u = hero(f, 'zealot', [], passives), foe = f.add(unit(1));
      f.hit = (_s, _t, o) => { burstBase = o.base!; return { dmg: 0, evaded: false, crit: 0, killed: false } as never; };
      let burstBase = 0;
      foe.res.wrath = 2;
      u.skills.find((s) => s.def.id === 'ignite')!.def.use!(f, u);
      return burstBase;
    };
    expect(burst(['searing-faith']) / burst([])).toBeCloseTo(1.2);
  });
  it('Deep Curse: a stronger Rot curse per stack (0.7 balance: 2% instead of 1.5%)', () => {
    const curse = (passives: string[]) => {
      const b = battle();
      const o = hero(b, 'obsidian', [], passives), t = b.add(unit(1));
      addRot(b, o, t, 5);
      return b.stat(t, 'dealLess');
    };
    expect(curse([])).toBeCloseTo(0.075);
    expect(curse(['deep-curse'])).toBeCloseTo(0.1);
  });
  it("the Inquisitor's and the Rustmancer's Mend are weaker; the same Mend from another caster isn't", () => {
    const heal = (id: string) => {
      const b = battle();
      const u = hero(b, id, ['mend']), ally = b.add(unit(0));
      ally.hp = 1000;
      slot(u, 'mend').def.use!(b, u);
      return (ally.hp - 1000) / b.stat(u, 'magicPower');
    };
    expect(heal('augur')).toBeCloseTo(0.85);
    expect(heal('zealot')).toBeCloseTo(0.255);
    expect(heal('rustmancer')).toBeCloseTo(0.255);
  });
  it('the shared class skills nerfed in step 4b: numbers and texts agree', () => {
    const b = battle();
    const z = hero(b, 'augur', ['barrier'], ['arcane-focus']), foe = b.add(unit(1));
    const ward = z.ward;
    slot(z, 'barrier').def.use!(b, z);
    expect((z.ward - ward) / b.stat(z, 'magicPower')).toBeCloseTo(0.2);
    expect(slot(z, 'barrier').def.desc).toContain('20%');
    expect(b.stat(z, 'magicPower') / b.stat(hero(battle(), 'augur'), 'magicPower')).toBeCloseTo(1.12);

    const s = hero(b, 'stalker', ['crippling-strike', 'quick-shot'], ['deadly-rhythm']);
    const before = b.stat(s, 'haste');
    s.res.rhythm = 10;
    expect(b.stat(s, 'haste') - before).toBeCloseTo(0.15);
    const pcts: number[] = [];
    const hit = b.hit.bind(b);
    b.hit = (a, t, o) => { pcts.push(o.pct); return hit(a, t, { ...o, canEvade: false }); };
    slot(s, 'quick-shot').def.use!(b, s);
    expect(pcts).toEqual([0.45, 0.45, 0.45]);
    slot(s, 'crippling-strike').def.use!(b, s);
    expect(b.stat(foe, 'slow')).toBeCloseTo(0.2);
    expect(slot(s, 'quick-shot').def.desc).toContain('45%');
    expect(slot(s, 'crippling-strike').def.desc).toContain('by 20%');
  });
  it('Swift gives 6% haste; Pack Tactics counts allies in both rows, 20% crit chance each in Wolf', () => {
    const b = battle();
    const w = hero(b, 'wildwalker', ['wolf-form'], ['pack-tactics']), plain = hero(battle(), 'wildwalker');
    b.add(unit(1)); b.add(unit(0));
    const back = unit(0); back.row = 'back'; b.add(back);
    expect(b.stat(w, 'dmgPct') - b.stat(plain, 'dmgPct')).toBeCloseTo(0.1);
    slot(w, 'wolf-form').def.use!(b, w);
    expect(b.stat(w, 'crit') - b.stat(plain, 'crit')).toBeCloseTo(0.4);
    expect(b.stat(hero(battle(), 'stalker', [], ['swift']), 'haste')).toBeCloseTo(0.06);
  });
  it('Long Shot hits for 600%; a jam keeps 75% of Steady Aim with Steel Nerves', () => {
    const jamAt8 = (passives: string[]) => {
      const b = battle();
      const p = hero(b, 'pistoleer', ['long-shot'], passives);
      b.add(unit(1));
      p.res.heat = 9; p.res.steady = 7;
      let pct = 0;
      const hit = b.hit.bind(b);
      b.hit = (x, t, o) => { pct = o.pct; return hit(x, t, { ...o, canEvade: false }); };
      slot(p, 'long-shot').def.use!(b, p);
      expect(pct).toBe(6);
      expect(slot(p, 'long-shot').def.desc).toContain('600%');
      expect(p.res.jam).toBeGreaterThan(0);
      return p.res.steady;
    };
    expect(jamAt8([])).toBe(0);
    expect(jamAt8(['steel-nerves'])).toBe(6);
  });
  it('a Bolt Turret shot deals 80% magic damage, and the text says so', () => {
    const b = battle();
    const r = hero(b, 'rustmancer', ['bolt-turret']);
    b.add(unit(1));
    r.res.parts = 3;
    const pcts: number[] = [];
    const hit = b.hit.bind(b);
    b.hit = (a, t, o) => { if (a.name === 'Bolt Turret') pcts.push(o.pct); return hit(a, t, o); };
    slot(r, 'bolt-turret').def.use!(b, r);
    run(b, 2.5);
    expect(pcts.length).toBeGreaterThan(0);
    for (const p of pcts) expect(p).toBeCloseTo(0.8);
    expect(slot(r, 'bolt-turret').def.desc).toContain('80% magic damage');
  });
  it("the Marrow's ward skills: Grave Ward 26.3% of her ward, Ossuary Shield 90% of her magic power", () => {
    const wards = (passives: string[]) => {
      const b = battle();
      const m = hero(b, 'marrow', ['raise-zombie', 'ossuary-shield'], passives);
      b.add(unit(1));
      slot(m, 'raise-zombie').def.use!(b, m);
      const z = summonsOf(b, m)[0], start = z.ward;
      slot(m, 'ossuary-shield').def.use!(b, m);
      expect((z.ward - start) / b.stat(m, 'magicPower')).toBeCloseTo(0.9);
      expect(slot(m, 'ossuary-shield').def.desc).toContain('90%');
      return start / b.stat(m, 'wardMax');
    };
    expect(wards([])).toBe(0);
    expect(wards(['grave-ward'])).toBeCloseTo(0.2625);
  });
  it("the Marrow's summons have 60% of the shared summon HP, and the text says so", () => {
    const b = battle();
    const m = hero(b, 'marrow', ['raise-zombie']);
    b.add(unit(1));
    const s = slot(m, 'raise-zombie');
    s.def.use!(b, m);
    const full = (b.maxHp(m) * 0.8 + 2 * b.stat(m, 'magicPower')) * T.summons.hp;
    expect(Math.abs(summonsOf(b, m)[0].base.maxHp - full * 0.6)).toBeLessThanOrEqual(0.5);
    expect(s.def.desc).toContain('8.4% of her max HP');
    expect(s.def.desc).toContain('17% magic damage');
  });
});

describe("the designer's answers V3–V6", () => {
  it('V3: Clarity restores ward up to the maximum, and leaves a bigger shield alone', () => {
    const b = battle();
    const z = hero(b, 'zealot', ['barrier'], ['clarity']);
    b.add(unit(1));
    const max = b.stat(z, 'wardMax');
    const cast = (ward: number) => { z.ward = ward; for (const h of z.hooks) h.onSkill?.(b, z, z.skills[0].def); return z.ward; };
    expect(cast(max * 0.5)).toBeCloseTo(max * 0.6);
    expect(cast(max * 0.95)).toBeCloseTo(max);
    expect(cast(max)).toBe(max);
    expect(cast(max * 2)).toBe(max * 2);
  });

  it('V4: Lingering Magic extends Rejuvenate, Fateweave and the wheel', () => {
    const b = battle();
    const a = hero(b, 'augur', ['rejuvenate', 'fateweave', 'spin-again'], ['lingering-magic']);
    const e = b.add(unit(1)); b.add(unit(1));
    slot(a, 'rejuvenate').def.use!(b, a);
    expect(a.res.rejuvT).toBeCloseTo(7.5);
    expect(a.buffs.find((x) => x.id === 'rejuvenate')!.t).toBeCloseTo(7.5);
    slot(a, 'fateweave').def.use!(b, a);
    expect(e.res.weaveT).toBeCloseTo(7.5);
    for (const [n, id] of [[1, 'fortune-smiles'], [5, 'hunt-quickens'], [6, 'blood-price'], [7, 'crow-calls']] as const) {
      a.res.next = n;
      slot(a, 'spin-again').def.use!(b, a);
      expect(a.buffs.find((x) => x.id === id)!.t).toBeCloseTo(6.25);
    }
  });

  it("V5: the Abomination's slam can't be evaded; a Zombie's still can", () => {
    const b = battle();
    const m = hero(b, 'marrow', ['raise-abomination', 'raise-zombie']);
    const e = b.add(unit(1, { evasion: 1e12 }));
    slot(m, 'raise-abomination').def.use!(b, m);
    slot(m, 'raise-zombie').def.use!(b, m);
    const [abo, zombie] = summonsOf(b, m);
    b.basicAttack(zombie);
    expect(e.hp).toBe(1e6);
    b.basicAttack(abo);
    expect(e.hp).toBeLessThan(1e6);
  });

  it('V6: beating the scripted Warden turns the run into a normal one, and the first fall still pays', () => {
    const g = new Game(newGame(3));
    g.startRun();
    const priv = g as unknown as { endFight(r: 'won' | 'lost'): void };
    for (let i = 0; i < 20000 && g.s.run!.depth < 2; i++) {
      const stop = g.s.stop?.kind;
      if (stop === 'fork') g.chooseFork(0);
      else if (stop === 'boss') g.confirmBoss();
      else if (stop === 'levelup') g.spendByPreset();
      else if (stop === 'loot') g.takeLoot();
      else if (stop === 'fullpack') g.keepGoing();
      else if (stop === 'merchant') g.leaveMerchant();
      else if (stop === 'shrine') g.answerShrine(false);
      else if (stop === 'event') g.chooseEvent(g.eventChoices()[0].i);
      else if (g.battle) priv.endFight('won');
      else g.advance(0.1);
      if (g.s.run!.depth < 2) expect(g.s.run!.firstRun).toBe(true);
    }
    expect(g.s.run!.depth).toBe(2);
    expect(g.s.run!.firstRun).toBe(false);
    expect(g.s.run!.region.theme).not.toBe('mire');
    const shards = g.s.shards;
    while (!g.battle) { const k = g.s.stop?.kind; if (k === 'fork') g.chooseFork(0); else if (k === 'levelup') g.spendByPreset(); else if (k === 'loot') g.takeLoot(); else if (k === 'merchant') g.leaveMerchant(); else if (k === 'boss') g.confirmBoss(); else if (k === 'fullpack') g.keepGoing(); else if (k === 'shrine') g.answerShrine(false); else if (k === 'event') g.chooseEvent(g.eventChoices()[0].i); else g.advance(0.1); }
    const before = g.s.shards;
    expect(before).toBeGreaterThanOrEqual(shards);
    priv.endFight('lost');
    expect(g.s.falls).toBe(1);
    expect(g.s.shards).toBe(before + T.rewards.firstFallShards);
  });
});

describe('V7: Lingering Magic on the Inquisitor and the Rustmancer', () => {
  it.each([[[], 10], [['lingering-magic'], 12.5], [['lingering-magic', 'everburning'], 17.5]] as const)('brands with %j last %d s', (passives, seconds) => {
    const b = battle();
    const z = hero(b, 'zealot', ['brand-of-wrath', 'brand-of-chains', 'brand-of-valor'], [...passives]);
    const e = b.add(unit(1));
    for (const s of z.skills.filter((x) => !x.builtIn)) s.def.use!(b, z);
    expect(e.res.wrathT).toBeCloseTo(seconds);
    expect(e.dots.find((d) => d.id === 'brand-wrath')!.t).toBeCloseTo(seconds);
    expect(e.buffs.find((x) => x.id === 'brand-chains')!.t).toBeCloseTo(seconds);
    expect(z.buffs.find((x) => x.id === 'brand-valor')!.t).toBeCloseTo(seconds);
  });

  it('Corrosive Rounds lasts 6.25 s instead of 5', () => {
    for (const [passives, seconds] of [[['corrosive-rounds'], 5], [['corrosive-rounds', 'lingering-magic'], 6.25]] as const) {
      const b = battle();
      const r = hero(b, 'rustmancer', ['bolt-turret'], [...passives]);
      const e = b.add(unit(1));
      slot(r, 'bolt-turret').def.use!(b, r);
      b.basicAttack(b.units.find((u) => u.flags.has('turret'))!);
      expect(e.buffs.find((x) => x.id === 'corrode')!.t).toBeCloseTo(seconds);
    }
  });
});

describe("V8: Lingering Magic on the Wraith's slow and the Chains stun", () => {
  it.each([[[], 1], [['lingering-magic'], 1.25]] as const)('with %j, durations are ×%d', (passives, mult) => {
    const b = battle();
    const m = hero(b, 'marrow', ['summon-wraith'], [...passives]);
    const z = hero(b, 'zealot', [], [...passives]);
    const e = b.add(unit(1));
    slot(m, 'summon-wraith').def.use!(b, m);
    b.basicAttack(summonsOf(b, m)[0]);
    expect(e.buffs.find((x) => x.id === 'wraith-chill')!.t).toBeCloseTo(3 * mult);
    e.res.chains = 2;
    slot(z, 'ignite').def.use!(b, z);
    expect(e.stun).toBeCloseTo(0.5 * 2 * (1 + 0.1 * Math.floor(z.res.int / 20)) * mult);
  });

  it('timed buffs from uniques last longer too', () => {
    const b = battle();
    const z = hero(b, 'zealot', [], ['lingering-magic']);
    UNIQUES['overclock-coil'].hooks!.onFightStart!(b, z);
    expect(z.buffs.find((x) => x.id === 'overclock-coil')!.t).toBeCloseTo(12.5);
  });
});

describe('Wardens (0.7)', () => {
  it('the scripted first-run Titan keeps its old strength when the normal one is tuned', () => {
    const normal = drownedTitan({ tier: 1, step: 1 }), scripted = drownedTitan({ tier: 1, step: 1, firstRun: true });
    const shared = T.enemies.mult.warden.hp * T.enemies.firstRunWardenHp;
    expect(scripted.base.maxHp / normal.base.maxHp).toBeCloseTo(shared / (T.enemies.mult.warden.hp * T.enemies.wardens.mire.hp), 2);
    const toxin = (titan: Unit) => {
      const b = new Battle({ tier: 1, rng: Rng.seed(1) });
      const h = b.add(buildHeroUnit(newHero('ravager'), 1));
      b.add(titan);
      b.start();
      b.hit(titan, h, { pct: 0.01, canEvade: false });
      return h.dots.find((d) => d.id === 'toxin')!.perSec;
    };
    expect(toxin(scripted) / toxin(normal)).toBeCloseTo(T.mire.toxinPerStackFirstRun / T.mire.toxinPerStack, 2);
  });
});
