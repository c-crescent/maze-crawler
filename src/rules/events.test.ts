/** Events: where they are, what they give and what they cost (docs/gdd/events.md). */
import { describe, expect, it } from 'vitest';
import { BOX_IDS, BOXES, type FloorEvent } from '../data/events';
import { resale } from '../data/economy';
import { characterAt } from './bot';
import { settleRitual } from './events';
import { choices, enterFloor, finishFight, goTo, makeFloor, move, resumeFight, stepBack, walkPast, type FightResult, type FloorNode, type GameState } from './game';
import { baseOf, isFlask, type GearSlot, type Item, type Loot } from './items';
import { parseSave } from './save';
import { Rng } from './rng';

const eventStep = (nodes: FloorNode[]) => [...new Set(nodes.filter((n) => n.event).map((n) => n.layer))];
/** Making a character is slow, so each one is made once and copied. */
const made = new Map<string, GameState>();
const character = (floor: number, seed: number): GameState => {
  const key = `${floor} ${seed}`;
  if (!made.has(key)) made.set(key, characterAt(floor, 'pure', seed));
  return structuredClone(made.get(key)!);
};
/** Standing in front of a floor's event step. */
function atEvents(seed = 1, floor = 12): { g: GameState; events: FloorNode[] } {
  const g = character(floor, seed);
  enterFloor(g, floor);
  const d = g.delve!;
  const layer = eventStep(d.nodes)[0]!;
  const before = d.nodes.filter((n) => n.layer === layer - 1).sort((a, b) => b.next.length - a.next.length)[0]!;
  d.path = [before.id];
  return { g, events: choices(d) };
}
const won = (g: GameState, id: number, slot?: GearSlot, outcome: 'won' | 'lost' | 'fled' = 'won'): FightResult => {
  const f = goTo(g, id, slot)!;
  f.outcome = outcome;
  return finishFight(g, f);
};
/** Wins a certain event on a fresh floor. */
const play = (event: FloorEvent, seed = 1, slot?: GearSlot) => {
  const { g, events } = atEvents(seed);
  events[0]!.event = event;
  return { g, r: won(g, events[0]!.id, slot) };
};

describe('the event step', () => {
  it('is one whole step, never the first or the last, with different events and an elite elsewhere', () => {
    const depths = new Set<number>();
    for (let seed = 1; seed <= 600; seed++) {
      const nodes = makeFloor(new Rng(seed), 20);
      const steps = eventStep(nodes);
      const last = nodes[nodes.length - 1]!.layer - 1;
      expect(steps).toHaveLength(1);
      expect(steps[0]).toBeGreaterThan(0);
      expect(steps[0]).toBeLessThan(last);
      depths.add(steps[0]!);
      const row = nodes.filter((n) => n.layer === steps[0]);
      expect(row.every((n) => n.event && n.type === 'fight')).toBe(true);
      expect(new Set(row.map((n) => n.event!.kind)).size).toBe(row.length);
      expect(nodes.some((n) => n.type === 'elite' && !n.event)).toBe(true);
    }
    expect(depths.size).toBeGreaterThan(4);
  });
  it('can be refused, looked at again, and is over once you win one', () => {
    let seed = 1;
    while (atEvents(seed).events.length < 2) seed++;
    const { g, events } = atEvents(seed);
    const [a, b] = events as [FloorNode, FloorNode];
    a.event = { kind: 'ritual' };
    b.event = { kind: 'shrine', shrine: 'life' };
    expect(walkPast(g, a.id)).toBe(true);
    expect(g.delve!.fight).toBeNull();
    expect(choices(g.delve!).every((n) => a.next.includes(n.id))).toBe(true);
    stepBack(g);
    expect(a.cleared).toBe(false);
    won(g, b.id);
    stepBack(g);
    expect(goTo(g, a.id)).toBeNull();
    expect(g.delve!.path.at(-1)).toBe(a.id);
  });
  it('is a rare fight with a rare fight’s XP and Gold, and you can flee', () => {
    const { g, events } = atEvents();
    events[0]!.event = { kind: 'ritual' };
    const f = goTo(g, events[0]!.id)!;
    expect(f.spoils.map((s) => s.rank)).toEqual(['rare', 'normal']);
    expect(f.act({ kind: 'flee' })).toBe(true);
    const r = finishFight(g, f);
    expect([r.outcome, r.loot.length, r.offers]).toEqual(['fled', 0, undefined]);
    expect(g.delve).toBeNull();
  });
});

describe('what events give', () => {
  it('Lockbox: 2 items of its kind, or the Scraps of 2 Rares', () => {
    for (const box of BOX_IDS) for (let seed = 1; seed <= 12; seed++) {
      const { g, r } = play({ kind: 'lockbox', box }, seed);
      if (box === 'scraps') {
        expect([r.loot.length, r.purse.scraps, g.delve!.purse.scraps]).toEqual([0, 2 * resale('rare', 12), 2 * resale('rare', 12)]);
        continue;
      }
      expect(r.loot).toHaveLength(2);
      for (const x of r.loot as Loot[]) expect(isFlask(x) ? box === 'flask' : BOXES[box].kinds!.includes(baseOf(x).kind)).toBe(true);
    }
  });
  it('Ritual: 5 items, Magic or Rare, and only one is yours', () => {
    const { g, r } = play({ kind: 'ritual' });
    expect(r.loot).toHaveLength(5);
    expect((r.loot as Loot[]).every((x) => x.rarity !== 'common')).toBe(true);
    settleRitual(g);
    expect(r.loot).toHaveLength(5);
    g.bag = [];
    move(g, 'loot', 'bag', r.loot[2]!.id);
    settleRitual(g);
    expect([g.bag.length, r.loot.length, r.offers]).toEqual([1, 0, undefined]);
  });
  it('Shrine: its bonus lasts the next 3 fights, not its own, and ends with the floor', () => {
    const { g } = play({ kind: 'shrine', shrine: 'damage' });
    expect(g.delve!.shrine).toEqual({ id: 'damage', left: 3 });
    for (const left of [2, 1]) {
      const node = g.delve!.nodes.find((n) => n.layer > 0 && !n.cleared && n.type === 'fight')!;
      g.delve!.path = [g.delve!.nodes.find((n) => n.next.includes(node.id))!.id];
      const f = goTo(g, node.id)!;
      expect(f.setup.shrine).toBe('damage');
      expect(resumeFight(parseSave(JSON.stringify(g))!)!.setup.shrine).toBe('damage');
      f.outcome = 'won';
      finishFight(g, f);
      expect(g.delve!.shrine!.left).toBe(left);
    }
    enterFloor(g, 13);
    expect(g.delve!.shrine).toBeNull();
  });
  it('Shrine bonuses work: damage taken, speed, life per turn and drops', () => {
    const at = (shrine?: 'guard' | 'speed' | 'life') => {
      const { g, events } = atEvents();
      events[0]!.event = { kind: 'ritual' };
      if (shrine) g.delve!.shrine = { id: shrine, left: 1 };
      return goTo(g, events[0]!.id)!;
    };
    const plain = at();
    expect(at('guard').estimate(at('guard').packs[0]!)).toBeCloseTo(plain.estimate(plain.packs[0]!) * 0.75);
    expect(at('speed').time('attack')).toBeLessThan(plain.time('attack'));
    expect(at('speed').time('rageVortex')).toBeLessThan(plain.time('rageVortex'));
    expect(at('life').regenPerTurn - plain.regenPerTurn).toBeCloseTo(plain.stats.maxLife * 0.03);
    const { g } = play({ kind: 'shrine', shrine: 'drops' });
    const elite = g.delve!.nodes.find((n) => n.type === 'boss')!;
    g.delve!.path = [g.delve!.nodes.find((n) => n.next.includes(elite.id))!.id];
    expect(won(g, elite.id).loot.length).toBeGreaterThanOrEqual(6);
  });
  it('Gambler: half the time a copy that can’t be gambled, otherwise the item is gone', () => {
    let copies = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const { g, r } = play({ kind: 'gambler' }, seed, 'weapon');
      const { item, copied } = r.gamble!;
      expect(!!g.worn.weapon).toBe(copied);
      if (!copied) continue;
      copies++;
      const copy = r.loot[0] as Item;
      expect(copy).toMatchObject({ base: item.base, name: item.name, affixes: item.affixes, fixed: true });
      expect(copy.id).not.toBe(item.id);
      g.worn.weapon = copy;
      g.delve!.nodes[0]!.event = { kind: 'gambler' };
      g.delve!.nodes[0]!.cleared = false;
      g.delve!.path = [];
      expect(goTo(g, 0, 'weapon')).toBeNull();
    }
    expect(copies).toBeGreaterThan(18);
    expect(copies).toBeLessThan(42);
  }, 30000); // 60 characters, too slow for the usual limit on GitHub
  it('Gambler: the item is safe if you flee or die', () => {
    for (const outcome of ['fled', 'lost'] as const) {
      const { g, events } = atEvents();
      events[0]!.event = { kind: 'gambler' };
      expect(goTo(g, events[0]!.id)).toBeNull();
      const { weapon } = g.worn;
      won(g, events[0]!.id, 'weapon', outcome);
      expect(g.worn.weapon).toEqual(weapon);
    }
  });
});

it('a fight saved by an older build is dropped, not the save', () => {
  const { g, events } = atEvents();
  events[0]!.event = { kind: 'ritual' };
  goTo(g, events[0]!.id);
  const old = JSON.parse(JSON.stringify(g));
  old.delve.fight.v = 4;
  old.delve.fight.actions = [{ kind: 'flask', which: 'life' }];
  const now = parseSave(JSON.stringify(old))!;
  expect(now.delve!.fight).toBeNull();
  expect(now.delve!.path).toEqual(g.delve!.path);
});
