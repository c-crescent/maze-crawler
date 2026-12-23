/** A simple player for whole runs: used by the tests, and by the "jump to a floor" test tool. */
import { allocate, supportSlots, type BuildId } from '../data/builds';
import { MAX_FLOOR, skillXpAt } from '../data/economy';
import { expectedSkillLevel, type WeaponType } from '../data/numbers';
import { passive, PASSIVE_IDS } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, SUPPORTS, supportFits, type SkillId, type SupportId } from '../data/skills';
import { suggest } from './autoplay';
import {
  attackPower, buy, buyProblem, choices, currentLife, discard, drinkLife, enterFloor, equip, equipFlask, equipProblem, finishFight, goTo, leaveMaze, newGame, setSkill, statsFor, tierOf,
  toggleSupport, walkPast, withItem, type GameState, type Place, type SkillSlot,
} from './game';
import { armourReduction } from './formulas';
import { baseOf, flaskValue, isFlask, maxCharges, rollLoot, slotsFor, type Equipment } from './items';
import { Rng } from './rng';

/** How good a set of gear is: damage times toughness. */
function worth(g: GameState, worn: Equipment): number {
  const s = statsFor(g, worn);
  const hit = s.maxLife * 0.05;
  const resist = (s.resist.primal + s.resist.umbra + s.resist.devotion + s.resist.machina) / 4;
  const taken = 0.6 * (1 - armourReduction(s.armour, hit)) + 0.4 * (1 - resist);
  return attackPower(s) * ((s.maxLife + s.maxWard + s.lifeRegen * 4) / taken) ** 0.8;
}

export function wearBest(g: GameState, place: Place, weapons: readonly WeaponType[]) {
  const source = place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result!.loot;
  for (const x of [...source]) {
    if (isFlask(x)) {
      const wanted = x.flask === 'life' ? 3 : x.flask === 'mana' ? 2 : 0;
      const same = g.flasks.map((f, i) => ({ f, i })).filter(({ f }) => f.flask === x.flask);
      const worst = same.sort((a, b) => flaskValue(a.f) - flaskValue(b.f))[0];
      if (same.length < wanted) equipFlask(g, place, x.id, g.flasks.length);
      else if (worst && flaskValue(worst.f) < flaskValue(x)) equipFlask(g, place, x.id, worst.i);
      continue;
    }
    const b = baseOf(x);
    if (b.kind === 'shield' || (b.weapon && !weapons.includes(b.weapon.type))) continue;
    let best: { slot: ReturnType<typeof slotsFor>[number]; worth: number } | null = null;
    for (const slot of slotsFor(x, g.worn)) {
      if (equipProblem(g, x, slot)) continue;
      const w = worth(g, withItem(g.worn, x, slot).worn);
      if (w > worth(g, g.worn) * 1.01 && (!best || w > best.worth)) best = { slot, worth: w };
    }
    if (best) equip(g, place, x.id, best.slot);
  }
}

const WANTED: Record<BuildId, { weapons: WeaponType[]; main: SkillId[]; secondary: SkillId[]; supports: SupportId[] }> = {
  rage: { weapons: ['axe'], main: ['infernalBlow', 'cleave'], secondary: ['berserk', 'anger', 'steelskin'], supports: ['addedFire', 'ruthless', 'meleeSplash', 'lifeGainOnHit', 'chanceToBleed'] },
  pure: { weapons: ['hammer'], main: ['crushingBlow', 'cleave'], secondary: ['steelskin', 'determination'], supports: ['meleeSplash', 'addedFire', 'ruthless', 'chanceToBleed', 'lifeGainOnHit'] },
};

/** Shops, slots skills and spends points for one of the two builds. */
export function prepare(g: GameState, build: BuildId) {
  const want = WANTED[build];
  const affordable = (id: SkillId | SupportId) => !g.delve && !buyProblem(g, id) && buy(g, id);
  for (const id of [...want.main, ...want.secondary, ...want.supports]) affordable(id);
  const has = (id: SkillId) => g.owned[id] !== undefined;
  const main = want.main.find(has);
  if (main && g.main?.skill !== main) setSkill(g, 'main', main);
  const second = want.secondary.filter(has).slice(0, 2);
  second.forEach((id, i) => { if (g.secondary[i]?.skill !== id) setSkill(g, i as SkillSlot, id); });
  if (g.main) {
    const fit = want.supports.filter((s) => g.owned[s] !== undefined && supportFits(s, g.main!.skill)).slice(0, supportSlots(g.level));
    for (const s of [...g.main.supports]) if (!fit.includes(s)) toggleSupport(g, 'main', s);
    for (const s of fit) if (!g.main.supports.includes(s)) toggleSupport(g, 'main', s);
  }
  const plan = allocate(build, g.level);
  if (!g.ravager) for (const id of PASSIVE_IDS) if (passive(id).kind === 'ravager') delete plan[id];
  g.passives = plan;
}

export interface FloorLog { floor: number; tries: number; deaths: number; level: number; normal: number[]; elite: number[]; boss: number[]; lost: number[]; gold: number; life: number }
/** Plays from a new character to the last floor, or until it runs out of tries. */
export function playThrough(seed: number, build: BuildId, options: { tries?: number; lastFloor?: number; buildTest?: boolean } = {}): { g: GameState; log: FloorLog[] } {
  const g = newGame(seed, build === 'rage' ? 'axe' : 'hammer');
  if (options.buildTest) g.tuning = { ...g.tuning, buildTest: true };
  const log: FloorLog[] = [];
  const { weapons } = WANTED[build];
  let left = options.tries ?? 150;
  const last = options.lastFloor ?? MAX_FLOOR;
  while (left-- > 0 && g.deepest < last) {
    prepare(g, build);
    wearBest(g, 'stash', weapons);
    g.stash.length = 0;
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
      const options = choices(g.delve);
      // Events: it fights for a Lockbox or a Shrine, and walks past the ones that ask something of it.
      const simple = options.find((n) => n.event?.kind === 'lockbox' || n.event?.kind === 'shrine');
      const node = simple ?? options.find((n) => n.type === 'fight') ?? options[0]!;
      if (node.event && !simple && !node.cleared) { walkPast(g, node.id); continue; }
      const f = goTo(g, node.id);
      if (!f) continue;
      for (let i = 0; i < 500 && !f.outcome; i++) f.act(suggest(f));
      if (!f.outcome) f.outcome = 'lost';
      const r = finishFight(g, f);
      if (r.outcome === 'lost') { row.deaths++; break; }
      row[r.node === 'fight' ? 'normal' : r.node].push(r.turns);
      if (r.node === 'fight') row.lost.push(r.lifeLost / f.stats.maxLife);
      row.gold += r.gold;
      wearBest(g, 'loot', weapons);
      if (r.levels) prepare(g, build);
      g.result = null;
    }
    g.result = null;
  }
  return { g, log };
}

/** Test tool: a character who could plausibly stand at this floor. */
export function characterAt(floor: number, build: BuildId, seed: number): GameState {
  const g = newGame(seed, build === 'rage' ? 'axe' : 'hammer');
  const rng = new Rng(seed ^ 0x5bd1e995);
  g.level = Math.min(35, floor);
  g.deepest = floor - 1;
  g.ravager = g.level >= 20;
  const xp = skillXpAt(Math.max(1, Math.round(expectedSkillLevel(floor))));
  for (const id of [...Object.keys(MAIN_SKILLS), ...Object.keys(SECONDARY_SKILLS), ...Object.keys(SUPPORTS)] as (SkillId | SupportId)[]) if (tierOf(id) <= g.level) g.owned[id] = xp;
  g.gold = 0;
  prepare(g, build);
  for (let f = 1; f < floor; f++) for (const kind of ['normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'elite', 'boss'] as const) {
    g.stash.push(...rollLoot(rng, kind, f, kind === 'normal' ? 2 : 1));
    wearBest(g, 'stash', WANTED[build].weapons);
    for (const x of [...g.stash]) if (isFlask(x) || x.level < floor - 8 || x.rarity === 'common') discard(g, 'stash', x.id);
  }
  g.stash.splice(0, Math.max(0, g.stash.length - 30));
  for (const f of g.flasks) f.charges = maxCharges(f);
  return g;
}
