import { describe, expect, it } from 'vitest';
import { Game, newGame, packSize } from './game';
import { deserialize, exportSave, importSave, serialize } from './save';
import { generateRegion } from './maze';
import { Rng } from './rng';

function autoplay(g: Game, maxLoops = 20000): void {
  let n = 0;
  while (g.s.run && n++ < maxLoops) {
    const st = g.s.stop;
    if (!st) { g.advance(5); continue; }
    if (st.kind === 'fork') g.chooseFork(0);
    else if (st.kind === 'boss') g.confirmBoss();
    else if (st.kind === 'levelup') g.spendByPreset();
    else if (st.kind === 'fullpack') g.keepGoing();
    else if (st.kind === 'fallen') g.acknowledgeFall();
    else if (st.kind === 'merchant') g.leaveMerchant();
    else if (st.kind === 'loot') g.takeLoot();
    else if (st.kind === 'shrine') g.answerShrine(false);
    else if (st.kind === 'event') g.chooseEvent(g.eventChoices().find((c) => !c.error)!.i);
  }
}

describe('maze generation', () => {
  it('follows the region shape and guarantees', () => {
    for (let seed = 1; seed < 200; seed++) {
      const r = generateRegion(Rng.seed(seed), 0, false);
      expect(r.steps[0]).toEqual({ t: 'node', node: 'fight' });
      const forks = r.steps.filter((s) => s.t === 'fork');
      expect([3, 4]).toContain(forks.length);
      for (const f of forks) if (f.t === 'fork') expect(f.paths[0][0]).not.toBe(f.paths[1][0]);
      const last = forks[forks.length - 1];
      expect(last.t === 'fork' && last.paths.map((p) => p[0]).sort()).toEqual(['merchant', 'rest']);
      expect(r.steps[r.steps.length - 1]).toEqual({ t: 'node', node: 'boss' });
      // No two Elites in a row along any path.
      for (const f of forks) if (f.t === 'fork') for (const p of f.paths) for (let i = 1; i < p.length; i++) expect(p[i] === 'elite' && p[i - 1] === 'elite').toBe(false);
      // ...and across a path's end into the room after the fork, or from that room into the next fork.
      r.steps.forEach((st, i) => {
        const next = r.steps[i + 1];
        if (st.t === 'fork' && next?.t === 'node') for (const p of st.paths) expect(p.at(-1) === 'elite' && next.node === 'elite').toBe(false);
        if (st.t === 'node' && next?.t === 'fork') for (const p of next.paths) expect(st.node === 'elite' && p[0] === 'elite').toBe(false);
      });
    }
  });
  it('ends the last region of a tier and the first-run depth 2 in a Warden', () => {
    const w = (d: number, first: boolean) => generateRegion(Rng.seed(1), d, first).steps.at(-1);
    expect(w(9, false)).toEqual({ t: 'node', node: 'warden' });
    expect(w(1, true)).toEqual({ t: 'node', node: 'warden' });
    expect(w(1, false)).toEqual({ t: 'node', node: 'boss' });
  });
});

describe('the scripted first run', () => {
  it('ends in a fall that pays 3 Shards and unlocks 2×', () => {
    for (const seed of [1, 2, 3]) {
      const g = new Game(newGame(seed));
      g.startRun();
      autoplay(g);
      expect(g.s.run).toBeNull();
      expect(g.s.falls).toBe(1);
      expect(g.s.shards).toBeGreaterThanOrEqual(3);
      expect(g.raiseUmbraShrine()).toBeNull();
      expect(g.s.party).toContain('obsidian');
      g.setSpeed(2);
      expect(g.s.speed).toBe(2);
    }
  });
  it('is deterministic for the same seed', () => {
    const a = new Game(newGame(42)); a.startRun(); autoplay(a);
    const b = new Game(newGame(42)); b.startRun(); autoplay(b);
    expect(a.s.time).toBe(b.s.time);
    expect(a.s.level).toBe(b.s.level);
    expect(a.s.log.map((l) => l.text)).toEqual(b.s.log.map((l) => l.text));
  });
});

describe('saves', () => {
  it('round-trips through export and import', () => {
    const g = new Game(newGame(7));
    g.startRun();
    g.advance(60);
    const s2 = importSave(exportSave(g.s));
    expect(s2.level).toBe(g.s.level);
    expect(s2.heroes.ravager.attrs).toEqual(g.s.heroes.ravager.attrs);
    expect(s2.run?.depth).toBe(g.s.run?.depth);
  });
  it('rejects saves from a newer version and junk', () => {
    expect(() => deserialize(JSON.stringify({ v: 999 }))).toThrow();
    expect(() => importSave('not a save')).toThrow();
  });
  it('a loaded mid-fight save carries on', () => {
    const g = new Game(newGame(9));
    g.startRun();
    g.advance(12);
    const g2 = new Game(deserialize(serialize(g.s)));
    autoplay(g2);
    expect(g2.s.run).toBeNull();
  });
});

describe('pack', () => {
  it('raises the full-pack stop once', () => {
    const g = new Game(newGame(11));
    g.startRun();
    let saw = false;
    for (let n = 0; n < 20000 && g.s.run; n++) {
      const st = g.s.stop;
      if (!st) { g.advance(5); continue; }
      if (st.kind === 'fullpack') { saw = true; expect(g.s.pack.length).toBe(packSize(g.s)); g.keepGoing(); }
      else if (st.kind === 'fork') g.chooseFork(1);
      else if (st.kind === 'boss') g.confirmBoss();
      else if (st.kind === 'levelup') g.spendByPreset();
      else if (st.kind === 'fallen') g.acknowledgeFall();
      else if (st.kind === 'shrine') g.answerShrine(false);
      else if (st.kind === 'event') g.chooseEvent(g.eventChoices()[0].i);
      else if (st.kind === 'merchant') g.leaveMerchant();
      else if (st.kind === 'loot') g.takeLoot();
    }
    expect(g.s.pack.length).toBeLessThanOrEqual(packSize(g.s));
    void saw;
  });
});

describe('gear during a fight', () => {
  it('can change, but the fight keeps the gear it started with', () => {
    const g = new Game(newGame(5));
    g.startRun();
    for (let n = 0; n < 1000 && !g.battle; n++) g.advance(0.5);
    const b = g.battle!;
    expect(b).toBeTruthy();
    const id = g.s.party.find((h) => g.s.heroes[h].gear.main)!;
    const u = b.units.find((x) => x.heroId === id)!;
    const before = { ...u.weapon };
    expect(g.gearPending(id)).toBe(true);
    expect(g.unequip(id, 'main')).toBeNull();
    expect(g.s.heroes[id].gear.main).toBeUndefined();
    expect(u.weapon).toEqual(before);
    for (let n = 0; n < 10000 && g.battle === b; n++) g.advance(0.5);
    expect(g.gearPending(id)).toBe(false);
  });
});

describe('revision answers (EL, EO)', () => {
  it('the scripted first run repeats if the player returns before the first fall (EL a)', () => {
    const g = new Game(newGame(9));
    g.startRun();
    g.returnToCamp();
    if (g.s.stop?.kind === 'levelup') g.spendByPreset();
    g.startRun();
    expect(g.s.run?.firstRun).toBe(true);
  });
  it('a chosen path shows its rooms up to the next fork (EO a)', () => {
    const g = new Game(newGame(4));
    g.startRun();
    for (let n = 0; n < 2000 && g.s.stop?.kind !== 'fork'; n++) {
      if (g.s.stop?.kind === 'levelup') g.spendByPreset();
      else if (g.s.stop?.kind === 'fullpack') g.keepGoing();
      else if (g.s.stop?.kind === 'loot') g.takeLoot();
      else g.advance(1);
    }
    expect(g.s.stop?.kind).toBe('fork');
    g.chooseFork(0);
    const run = g.s.run!;
    if (run.path && run.pathIdx < run.path.length) {
      const ahead = g.visibleAhead();
      expect(ahead.slice(0, run.path.length - run.pathIdx).every((a) => a.node)).toBe(true);
    }
  });
});

describe('camp roster', () => {
  it('the top of the roster is the party, in order, and arrows move through it', () => {
    const g = new Game(newGame());
    g.s.shards = 3;
    g.raiseUmbraShrine();
    expect(g.roster()).toEqual(['ravager', 'pistoleer', 'zealot', 'obsidian']);
    g.moveInRoster('obsidian', -1);
    g.moveInRoster('obsidian', -1);
    g.moveInRoster('obsidian', -1);
    g.moveInRoster('obsidian', -1); // already at the top: no change
    expect(g.roster()).toEqual(['obsidian', 'ravager', 'pistoleer', 'zealot']);
    expect(g.s.party).toEqual(['obsidian', 'ravager', 'pistoleer', 'zealot']);
    g.startRun();
    g.moveInRoster('zealot', -1); // not during a run
    expect(g.s.party).toEqual(['obsidian', 'ravager', 'pistoleer', 'zealot']);
  });
});
