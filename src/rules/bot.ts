/** A simple player for whole runs: used by the tests, and by the "jump to a floor" test tool. */
import { allocate, godOf, levelAt, supportSlots, type BuildId } from '../data/builds';
import { BAG_SIZE, FLASK_SLOTS, MAX_FLOOR, SPARE_PLACES, skillXpAt } from '../data/economy';
import { attackShare, expectedSkillLevel, NO_WEAPON_CRIT, SKILL, spellBenchmark, SUPPORT, type WeaponType } from '../data/numbers';
import { ASPECT_LEVELS, passive, TRIAL_FROM, type PassiveId } from '../data/passives';
import { extraLevels } from './character';
import { skillInfo, supportFits, workingLevel, type SkillId, type SupportId } from '../data/skills';
import { suggest } from './autoplay';
import type { Fight } from './fight';
import {
  attackPower, choices, currentLife, discard, drinkLife, enterFloor, equip, equipFlask, equipProblem, finishFight, finishTrial, goTo, leaveMaze, move, newGame, startTrial, statsFor, walkPast, withItem, type GameState, type Place,
} from './game';
import { buy, buyProblem, moveScroll, newScroll, overreachable, priceOf, scrollLevel, SCROLL_IDS, slotFor, tierOf, withYou } from './scrolls';
import type { BenchId } from '../data/crafting';
import { FLASKS, type FlaskKind } from '../data/flasks';
import { change, chosenPool, choiceProblem, craft, craftCost, craftProblem, payProblem, type AnyAffix } from './crafting';
import { armourReduction } from './formulas';
import { baseOf, chargesPerUse, flaskValue, GEAR_SLOTS, isFlask, isScroll, maxCharges, rollLoot, slotsFor, type Equipment, type Flask, type GearSlot, type Item, type Scroll, type Thing } from './items';
import { buyLoot, partWith, priceOfLoot, restock, worthOf } from './merchant';
import { Rng } from './rng';

/** Damage of your main skill per 100 time, roughly: enough to compare gear. */
function power(g: GameState, s: ReturnType<typeof statsFor>): number {
  const main = slotFor(g, 0);
  if (!main) return attackPower(s);
  const { skill } = main;
  const l = workingLevel(skill, main.level, s) + extraLevels(s, skill);
  if (!skillInfo(skill).tags.includes('spell')) return attackPower(s) * attackShare(l);
  const totem = skillInfo(skill).tags.includes('totem');
  const m = s.mods;
  const share = totem ? SKILL.holyFlameTotem.share : 1;
  const added = s.spellAdded.reduce((a, x) => a + (x.min + x.max) / 2, 0) * share + (main.supports.includes('archmage') ? SUPPORT.archmage.share(main.levels!.archmage!) * s.maxMana : 0);
  const inc = 1 + s.spellInc + m.spellDamage + s.typeInc.primal + m.primalDamage + m.fireDamage + (totem ? m.totemDamage : 0);
  const crit = Math.min(1, NO_WEAPON_CRIT * (1 + s.critInc + s.spellCritInc + m.critChance + m.spellCrit)) * (0.5 + s.critDamage + m.critDamage);
  return (spellBenchmark(l) * share + added) * inc * (1 + crit) * (1 + s.castSpeedInc + m.castSpeed) * (s.maxMana * (1 + s.manaRegenInc)) ** 0.15;
}

/** How good a set of gear is: damage times toughness. */
export function worth(g: GameState, worn: Equipment): number {
  const s = statsFor(g, worn);
  const hit = s.maxLife * 0.05;
  const resist = (s.resist.primal + s.resist.umbra + s.resist.devotion + s.resist.machina) / 4;
  const taken = 0.6 * (1 - armourReduction(s.armour, hit)) + 0.4 * (1 - resist);
  return power(g, s) * ((s.maxLife + s.maxWard + s.lifeRegen * 4) / taken) ** 0.8;
}

/** How much better your gear gets with this item in its best slot, and which slot that is. Null if it can't be worn. */
function bestSlot(g: GameState, x: Item): { slot: GearSlot; gain: number } | null {
  const now = worth(g, g.worn);
  let best: { slot: GearSlot; gain: number } | null = null;
  for (const slot of slotsFor(x, g.worn)) {
    if (equipProblem(g, x, slot)) continue;
    const gain = worth(g, withItem(g.worn, x, slot).worn) / now - 1;
    if (!best || gain > best.gain) best = { slot, gain };
  }
  return best;
}
const wearable = (x: Item, weapons: readonly WeaponType[]) => {
  const b = baseOf(x);
  return (b.kind !== 'shield' || weapons.includes('sceptre')) && (!b.weapon || weapons.includes(b.weapon.type));
};

/** Utility flasks for hard fights, best first. */
const UTILITY: FlaskKind[] = ['pepper', 'hornet', 'razor', 'pangolin', 'raincoat', 'turtle', 'glass', 'daylight', 'monsoon', 'incense', 'grease', 'smoke', 'fog', 'mountain'];
/** Everything a full flask restores, or how good its bonus is. */
const flaskWorth = (f: Flask) => (FLASKS[f.flask].group === 'utility' ? UTILITY.length - UTILITY.indexOf(f.flask) + f.affixes.length / 10 : flaskValue(f) * Math.floor(maxCharges(f) / chargesPerUse(f)));
/** Two life, one mana and two different utility flasks; more life and mana while there are no utility flasks. */
function carryFlask(g: GameState, place: Place, x: Flask) {
  const group = FLASKS[x.flask].group;
  if (group === 'utility' && !UTILITY.includes(x.flask)) return;
  const wanted = { life: 2, mana: 1, utility: 2 }[group];
  const all = g.flasks.map((f, i) => ({ f, i }));
  const same = all.filter(({ f }) => FLASKS[f.flask].group === group).sort((a, b) => flaskWorth(a.f) - flaskWorth(b.f));
  const twin = group === 'utility' ? same.find(({ f }) => f.flask === x.flask) : undefined;
  const rival = twin ?? same[0];
  if (!twin && g.flasks.length < FLASK_SLOTS) equipFlask(g, place, x.id, g.flasks.length);
  else if (!twin && same.length < wanted) {
    const spare = (['life', 'mana', 'utility'] as const).flatMap((k) => { const of = all.filter(({ f }) => FLASKS[f.flask].group === k); return of.length > { life: 2, mana: 1, utility: 2 }[k] ? of : []; });
    const out = spare.sort((a, b) => flaskWorth(a.f) - flaskWorth(b.f))[0];
    if (out) equipFlask(g, place, x.id, out.i);
  } else if (rival && flaskWorth(x) > flaskWorth(rival.f)) equipFlask(g, place, x.id, rival.i);
}

export function wearBest(g: GameState, place: Place, weapons: readonly WeaponType[]) {
  const source = place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result!.loot;
  for (const x of [...source]) {
    if (!source.includes(x)) continue; // a Ritual takes the rest away once you've picked
    if (isScroll(x)) continue;
    if (isFlask(x)) carryFlask(g, place, x);
    else if (wearable(x, weapons)) {
      const best = bestSlot(g, x);
      if (best && best.gain > 0.01) equip(g, place, x.id, best.slot);
    }
  }
}

// ---------- Spending ----------
export interface Spending { sold: number; salvaged: number; merchant: number; bench: number; scraps: number; crafts: number; bought: number }
/** Bench actions worth trying, and how many results to imagine for each. */
const TRIED: BenchId[] = ['reroll', 'kindle', 'fill', 'promote', 'forge', 'extend'];
const SAMPLES = 6;

/**
 * Sells what it won't wear, then buys and crafts whatever improves its gear most for the money.
 * Random actions are judged by imagined results from its own dice, so it never knows the real one.
 */
export function spend(g: GameState, weapons: readonly WeaponType[], log: Spending, reserve = 0) {
  const dice = new Rng(g.seed ^ Math.imul(g.rolls + 1, 0x2545f491));
  const usable = (x: Thing): x is Item => !isScroll(x) && !isFlask(x) && !x.fixed && wearable(x, weapons) && x.level >= g.deepest - 4;
  const newest = g.stash.filter(usable).sort((a, b) => baseOf(b).at - baseOf(a).at || b.level - a.level);
  const keep = new Set<Thing>([...newest.filter((x) => baseOf(x).weapon).slice(0, 3), ...newest.filter((x) => !baseOf(x).weapon).slice(0, 5)]);
  const clear = () => {
    for (const x of g.stash.filter((y) => !keep.has(y))) {
      const way = !isScroll(x) && g.gold > g.purse.scraps ? 'salvage' : 'sell';
      log[way === 'sell' ? 'sold' : 'salvaged'] += worthOf(x);
      partWith(g, 'stash', x.id, way);
    }
  };
  clear();
  restock(g);
  const gainOf = (x: Item, slot?: GearSlot) => (slot ? worth(g, { ...g.worn, [slot]: x }) / worth(g, g.worn) - 1 : Math.max(0, bestSlot(g, x)?.gain ?? 0));
  for (let step = 0; step < 80; step++) {
    let best: { rate: number; run: () => void } | null = null;
    const offer = (gain: number, cost: number, run: () => void) => { if (gain > 0.002 && (!best || gain / cost > best.rate)) best = { rate: gain / cost, run }; };
    for (const x of g.stock ?? []) {
      const cost = priceOfLoot(x);
      if (g.gold - cost < reserve) continue;
      const pay = () => { buyLoot(g, x.id); log.merchant += cost; log.bought++; if (g.bag.some((y) => y.id === x.id)) move(g, 'bag', 'stash', x.id); };
      if (!isFlask(x) && wearable(x, weapons)) offer(gainOf(x), cost, () => { pay(); wearBest(g, 'stash', weapons); });
    }
    const targets: { x: Item; slot?: GearSlot }[] = [...GEAR_SLOTS.flatMap((slot) => (g.worn[slot] ? [{ x: g.worn[slot], slot }] : [])), ...g.stash.filter(usable).map((x) => ({ x }))];
    for (const { x, slot } of targets) {
      const afford = (id: BenchId) => !craftProblem(x, id) && !payProblem(g, x, id) && g.gold - (craftCost(x, id).gold ?? 0) >= reserve;
      const cost = (id: BenchId) => { const c = craftCost(x, id); return (c.gold ?? 0) + (c.scraps ?? 0); };
      const run = (id: BenchId, choice?: AnyAffix) => () => {
        const c = craftCost(x, id);
        if (craft(g, x.id, id, choice)) return;
        log.bench += c.gold ?? 0;
        log.scraps += c.scraps ?? 0;
        log.crafts++;
        wearBest(g, 'stash', weapons);
      };
      for (const id of TRIED) if (afford(id)) {
        let total = 0;
        for (let i = 0; i < SAMPLES; i++) total += gainOf(change(x, id, dice).item as Item, slot);
        offer(total / SAMPLES, cost(id), run(id));
      }
      if (afford('add') && !x.affixes.some((a) => a.crafted)) for (const id of chosenPool(x)) if (!choiceProblem(x, id)) offer(gainOf(change(x, 'add', dice, id).item as Item, slot), cost('add'), run('add', id));
    }
    if (!best) break;
    (best as { run: () => void }).run();
  }
  // Whatever Gold is left goes into rerolling spare Rares, since a better one may turn up.
  for (let left = 200; left > 0;) {
    const spares = g.stash.filter((x): x is Item => usable(x) && x.rarity === 'rare' && !craftProblem(x, 'reroll') && g.gold - craftCost(x, 'reroll').gold! >= reserve);
    if (!spares.length) break;
    for (const { id } of spares) {
      const x = g.stash.find((y) => y.id === id) as Item | undefined;
      const price = x && craftCost(x, 'reroll').gold!;
      if (!x || g.gold - price! < reserve || !left--) break;
      craft(g, id, 'reroll');
      log.bench += price!;
      log.crafts++;
      wearBest(g, 'stash', weapons);
    }
  }
  keep.clear();
  clear();
}

const WANTED: Record<BuildId, { weapons: WeaponType[]; main: SkillId[]; secondary: SkillId[]; supports: SupportId[] }> = {
  rage: { weapons: ['axe'], main: ['infernalBlow', 'cleave'], secondary: ['berserk', 'anger', 'steelskin'], supports: ['addedFire', 'ruthless', 'meleeSplash', 'lifeGainOnHit', 'chanceToBleed'] },
  pure: { weapons: ['hammer'], main: ['crushingBlow', 'cleave'], secondary: ['steelskin', 'determination'], supports: ['meleeSplash', 'addedFire', 'ruthless', 'chanceToBleed', 'lifeGainOnHit'] },
  totems: { weapons: ['sceptre'], main: ['holyFlameTotem', 'fireball'], secondary: ['steelskin', 'clarity'], supports: ['addedFire', 'multipleTotems', 'increasedCrit', 'increasedCritDamage', 'flamewood'] },
  mana: { weapons: ['sceptre', 'staff'], main: ['fireball'], secondary: ['steelskin', 'clarity'], supports: ['arcaneSurge', 'archmage', 'increasedCrit', 'increasedCritDamage', 'cruelty'] },
};
const FIRST: Record<BuildId, WeaponType> = { rage: 'axe', pure: 'hammer', totems: 'sceptre', mana: 'sceptre' };

const wantedBy = (build: BuildId): (SkillId | SupportId)[] => { const w = WANTED[build]; return [...w.main, ...w.secondary, ...w.supports]; };
const isHeld = (g: GameState, id: SkillId | SupportId) => [...withYou(g), ...g.bag, ...g.stash].some((x) => isScroll(x) && x.scroll === id);

/** Shops, puts its best scrolls in place and spends points for one of the builds. */
export function prepare(g: GameState, build: BuildId) {
  const want = WANTED[build];
  if (!g.delve) for (const id of wantedBy(build)) if (!isHeld(g, id) && !buyProblem(g, id)) buy(g, id);
  // Everything out of its place, then the best copy of each back in.
  const all = [...withYou(g), ...[...g.bag, ...(g.delve ? [] : g.stash)].filter(isScroll)].sort((a, b) => scrollLevel(b) - scrollLevel(a));
  const best = (id: SkillId | SupportId) => all.find((s) => s.scroll === id && tierOf(id) <= g.level);
  const [main, second] = [best(want.main.find(best) ?? want.main[0]!), want.secondary.flatMap((id) => best(id) ?? []).slice(0, 2)];
  const fit = main ? want.supports.filter((s) => supportFits(s, main.scroll as SkillId)).flatMap((id) => best(id) ?? []).slice(0, supportSlots(g.level)) : [];
  const used = [...(main ? [main] : []), ...second, ...fit];
  const spare = wantedBy(build).flatMap((id) => best(id) ?? []).filter((s) => !used.includes(s)).slice(0, SPARE_PLACES);
  const rest = all.filter((s) => !used.includes(s) && !spare.includes(s));
  g.bag = g.bag.filter((x) => !isScroll(x));
  if (!g.delve) g.stash = g.stash.filter((x) => !isScroll(x));
  g.skills = [{ skill: main ?? null, supports: fit }, ...[0, 1].map((i) => ({ skill: second[i] ?? null, supports: [] }))];
  g.spare = spare;
  if (g.delve) g.bag.push(...rest.slice(0, BAG_SIZE - g.bag.length));
  else g.stash.push(...rest);
  g.passives = {};
  const blessed = g.god === godOf(build);
  const aspect = (g.aspects[godOf(build)] = {} as GameState['passives']);
  const plan = allocate(build, g.level, blessed);
  for (const id of Object.keys(plan) as PassiveId[]) (passive(id).kind === 'aspect' ? aspect : g.passives)[id] = plan[id];
}

/** Fights for its aspect at the shrine, once it's strong enough to spend the points. Returns whether it won. */
export function tryTrial(g: GameState, build: BuildId): boolean {
  // Artio's boss resists Primal, so Infernal Blow stays at home.
  const cleave = g.spare.find((s) => s.scroll === 'cleave');
  if (godOf(build) === 'artio' && g.skills[0]!.skill?.scroll === 'infernalBlow' && cleave) moveScroll(g, cleave.id, { at: 'skill', place: 0 });
  const f = startTrial(g, godOf(build));
  if (!f) return false;
  play(f);
  finishTrial(g, f);
  const won = g.god === godOf(build);
  g.result = null;
  return won;
}
function play(f: Fight) {
  for (let i = 0; i < 500 && !f.outcome; i++) f.act(suggest(f));
  if (!f.outcome) f.outcome = 'lost';
}

/** Gold it keeps back for the skills and supports of the next few levels. */
const savings = (g: GameState, build: BuildId) => {
  return wantedBy(build).filter((id) => !isHeld(g, id) && tierOf(id) <= g.level + 3).reduce((a, id) => a + priceOf(id), 0);
};

/** What it risks at Overreach: a spare copy it isn't using, or a support of its main skill. */
const stakeOf = (g: GameState) => { const open = overreachable(g); return (open.find((s) => g.spare.includes(s)) ?? open.find((s: Scroll) => g.skills[0]!.supports.includes(s)))?.id; };

export interface FloorLog { floor: number; tries: number; deaths: number; level: number; normal: number[]; elite: number[]; boss: number[]; lost: number[]; gold: number; life: number }
export interface TrialLog { level: number; tries: number; won: boolean }
/** Plays from a new character to the last floor, or until it runs out of tries. `thrifty`: it never sells, buys gear or crafts. */
export function playThrough(seed: number, build: BuildId, options: { tries?: number; lastFloor?: number; buildTest?: boolean; thrifty?: boolean } = {}): { g: GameState; log: FloorLog[]; spent: Spending; trial: TrialLog } {
  const g = newGame(seed, FIRST[build]);
  if (options.buildTest) g.tuning = { ...g.tuning, buildTest: true };
  const log: FloorLog[] = [];
  const spent: Spending = { sold: 0, salvaged: 0, merchant: 0, bench: 0, scraps: 0, crafts: 0, bought: 0 };
  const { weapons } = WANTED[build];
  const trial: TrialLog = { level: 0, tries: 0, won: false };
  let left = options.tries ?? 150;
  const last = options.lastFloor ?? MAX_FLOOR;
  while (left-- > 0 && g.deepest < last) {
    prepare(g, build);
    for (const x of [...g.bag]) move(g, 'bag', 'stash', x.id);
    wearBest(g, 'stash', weapons);
    if (!options.thrifty) spend(g, weapons, spent, savings(g, build));
    g.stash.length = 0;
    if (!g.god && g.level >= ASPECT_LEVELS[0]!) {
      trial.tries++;
      trial.level = g.level;
      trial.won = tryTrial(g, build);
      prepare(g, build);
    }
    const from = Math.max(1, g.deepest);
    enterFloor(g, from);
    while (g.delve) {
      const floor = g.delve.floor;
      let row = log.find((r) => r.floor === floor);
      if (!row) log.push((row = { floor, tries: 0, deaths: 0, level: g.level, normal: [], elite: [], boss: [], lost: [], gold: 0, life: statsFor(g).maxLife }));
      if (!g.delve.path.length) row.tries++;
      while (currentLife(g) < 0.7 * statsFor(g).maxLife && drinkLife(g));
      if (g.delve.bossBeaten) {
        if (floor >= last || floor >= from + 3) { leaveMaze(g); break; } // go home every few floors to shop
        enterFloor(g, floor + 1);
        prepare(g, build);
        continue;
      }
      if (currentLife(g) < 0.35 * statsFor(g).maxLife) { leaveMaze(g); break; }
      const ways = choices(g.delve);
      // Events: a Ritual first, then a Lockbox, then a Shrine. It never gambles.
      const events = (['ritual', 'lockbox', 'overreach', 'shrine'] as const).flatMap((kind) => ways.filter((n) => n.event?.kind === kind));
      const node = events[0] ?? ways.find((n) => n.type === 'fight') ?? ways[0]!;
      if (node.event && !events.length && !node.cleared) { walkPast(g, node.id); continue; }
      const stake = node.event?.kind === 'overreach' ? stakeOf(g) : undefined;
      if (node.event?.kind === 'overreach' && !node.cleared && !stake) { walkPast(g, node.id); continue; }
      const f = goTo(g, node.id, stake);
      if (!f) continue;
      play(f);
      const r = finishFight(g, f);
      if (r.outcome === 'lost') { row.deaths++; break; }
      row[r.node === 'fight' ? 'normal' : r.node].push(r.turns);
      if (r.node === 'fight') row.lost.push(r.lifeLost / f.stats.maxLife);
      row.gold += r.gold;
      wearBest(g, 'loot', weapons);
      if (!options.thrifty) for (const x of [...g.result!.loot].sort((a, b) => worthOf(b) - worthOf(a))) if (g.result!.loot.includes(x) && move(g, 'loot', 'bag', x.id) && !isScroll(x)) partWith(g, 'loot', x.id, 'salvage');
      if (r.levels) prepare(g, build);
      g.result = null;
    }
    g.result = null;
  }
  return { g, log, spent, trial };
}

/** Test tool: a character who could plausibly stand at this floor. */
export function characterAt(floor: number, build: BuildId, seed: number): GameState {
  const g = newGame(seed, FIRST[build]);
  const rng = new Rng(seed ^ 0x5bd1e995);
  g.level = levelAt(floor);
  g.deepest = floor - 1;
  g.shrinesOpen = g.level >= TRIAL_FROM;
  if (g.level > ASPECT_LEVELS[0]!) { g.god = godOf(build); g.won = [g.god]; }
  const xp = skillXpAt(Math.max(1, Math.round(expectedSkillLevel(floor))));
  for (const id of SCROLL_IDS) if (tierOf(id) <= g.level) g.stash.push({ ...newScroll(rng, id), xp });
  g.gold = 0;
  prepare(g, build);
  for (let f = 1; f < floor; f++) for (const kind of ['normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'elite', 'boss'] as const) {
    g.stash.push(...rollLoot(rng, kind, f, kind === 'normal' ? 2 : 1));
    wearBest(g, 'stash', WANTED[build].weapons);
    for (const x of [...g.stash]) if (!isScroll(x) && (isFlask(x) || x.level < floor - 8 || x.rarity === 'common')) discard(g, 'stash', x.id);
  }
  g.stash = [...g.stash.filter(isScroll), ...g.stash.filter((x) => !isScroll(x)).slice(-30)];
  for (const f of g.flasks) f.charges = maxCharges(f);
  return g;
}
