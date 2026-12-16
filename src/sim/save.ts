// Versioned saves (tech.md: Saving). The save is the GameState as JSON, base64-wrapped for export.
// A fight in progress isn't saved: on load, the party re-enters that fight from its pre-fight HP.
import { allStops, newGame, nothingSeen, SAVE_VERSION, type GameState } from './game';
import { rollShrineGods } from './maze';
import { noEffects } from '../content/effects';
import { GOD_IDS } from '../content/shrines';
import { THEMES, type ThemeId } from '../content/regions';
import { UNIQUES } from '../content/uniques';
import { AFFIXES, bases, itemName } from './items';

export const SAVE_KEY = 'maze-crawler-save';

/** Upgrades older saves step by step. Add one entry per version bump. */
const MIGRATIONS: Record<number, (s: any) => any> = {
  // 1 → 2 (0.2): affixes on items, shrine levels per god, hints, buildings, auto-salvage, Wardens beaten,
  // the start tier, and free respecs per character.
  1: (s) => {
    const fixItem = (it: any) => { if (it && !Array.isArray(it.affixes)) it.affixes = []; };
    for (const it of s.pack ?? []) fixItem(it);
    for (const h of Object.values<any>(s.heroes ?? {})) {
      for (const it of Object.values<any>(h.gear ?? {})) fixItem(it);
      // The first respec, plus one per skill slot opened beyond the first active slot.
      const lv = s.level ?? 1;
      const opened = [5, 15, 30, 10, 20, 40].filter((n) => lv >= n).length;
      h.freeRespecs = h.freeRespecs ?? 1 + opened;
    }
    for (const it of s.run?.merchant ?? []) fixItem(it);
    const zero = () => ({ primal: 0, machina: 0, devotion: 0, umbra: 0 });
    s.shrines = { ...zero(), umbra: s.umbraShrine ?? 0 };
    delete s.umbraShrine;
    s.hints = zero();
    s.buildings = { forge: 0, quartermaster: 0, waygate: 0 };
    s.salvageBelow = 0;
    s.wardensBeaten = [];
    s.startTier = 1;
    s.v = 2;
    return s;
  },
  // 2 → 3 (0.3): runs carry a theme deck (Q2 a). A run in progress keeps its Lowmere region and draws from a new deck.
  2: (s) => {
    if (s.run) s.run.themeDeck = s.run.themeDeck ?? [];
    s.v = 3;
    return s;
  },
  // 3 → 4 (0.5): region effects, revealed forks, gods on Shrine rooms, events, uniques ever found, event stops.
  3: (s) => {
    const found = new Set<string>();
    for (const it of [...(s.pack ?? []), ...Object.values<any>(s.heroes ?? {}).flatMap((h) => Object.values<any>(h.gear ?? {}))]) if (it?.unique) found.add(it.unique);
    s.uniquesFound = [...found];
    s.eventStops = true;
    const run = s.run;
    if (run) {
      let n = (s.rng?.s ?? 0) >>> 0; // any fixed start will do: it only spreads the gods around
      run.region.shrineGods = rollShrineGods(run.region.steps, () => GOD_IDS[n++ % GOD_IDS.length]);
      // A fork's paths never start with the same type, so the first room tells which one was taken.
      const st = run.region.steps[run.stepIdx];
      run.pathChoice = run.path && st?.t === 'fork' ? Math.max(0, st.paths.findIndex((p: string[]) => p[0] === run.path[0])) : 0;
      Object.assign(run, { effects: noEffects(), revealed: [], foreseen: [], scoutCarry: 0, eventsSeen: [] });
    }
    s.v = 4;
    return s;
  },
  // 4 → 5 (0.6): a switch per decision stop, and what the Codex has seen. An old save starts the
  // Codex with what it can prove: Wardens beaten, the first run's Lowmere, and the run in progress.
  4: (s) => {
    s.stops = { ...allStops(), event: s.eventStops ?? true };
    delete s.eventStops;
    const seen = nothingSeen();
    const add = (list: string[], id?: string) => { if (id && !list.includes(id)) list.push(id); };
    if ((s.runs ?? 0) > 0) add(seen.theme, 'mire');
    for (const key of s.wardensBeaten ?? []) {
      const theme = String(key).split(':')[0] as ThemeId;
      if (!THEMES[theme]) continue;
      add(seen.theme, theme);
      add(seen.enemy, THEMES[theme].warden);
    }
    const run = s.run;
    if (run) {
      add(seen.theme, run.region.theme);
      for (const e of run.eventsSeen ?? []) add(seen.event, e);
      for (const g of Object.keys(run.effects?.blessings ?? {})) add(seen.effect, `bless:${g}`);
      for (const e of [...(run.effects?.boons ?? []), ...(run.effects?.curses ?? [])]) add(seen.effect, e);
    }
    s.seen = seen;
    s.v = 5;
    return s;
  },
  // 5 → 6 (0.7): the affix rework. Requirements are worked out from each item, uniques take their new fixed
  // affixes, and affixes that no longer exist are dropped (only Foresight's key and today's 18 stats carry over).
  5: (s) => {
    const fix = (it: any) => {
      if (!it) return;
      delete it.req;
      if (it.unique && UNIQUES[it.unique]) it.affixes = UNIQUES[it.unique].affixes.map(([k, roll]) => ({ k, roll }));
      else it.affixes = (it.affixes ?? []).filter((a: any) => a && a.k in AFFIXES);
    };
    for (const it of s.pack ?? []) fix(it);
    for (const it of s.run?.merchant ?? []) fix(it);
    for (const h of Object.values<any>(s.heroes ?? {})) for (const it of Object.values<any>(h.gear ?? {})) fix(it);
    s.v = 6;
    return s;
  },
};

/** The Codex remembers enemies by name, and 0.8 renamed some: an older save's entries move to the new names. */
const RENAMED_ENEMIES: Record<string, string> = {
  'Bog Brute': 'Drowner', 'Thorn Archer': 'Quillspitter', 'Mire Mother': 'The Leech Mother', 'The Drowned Titan': 'The Drowned Suitor',
  'Hammer Drone': 'Mauler', 'Bulwark Engine': 'Wallwright', 'Repair Bot': 'Patcher', 'Scrap Golem': 'Slag Golem', 'The Iron Colossus': 'The Iron Brow',
  'Lich Acolyte': 'Cantor', 'Grave Archer': 'Culler', 'The Pale Sovereign': 'The First Dead',
  'Dire Wolf': 'Packwolf', 'Shadow Panther': 'Leaper', 'The Thorn Matriarch': 'The Tiger King',
  'Temple Guard': 'Wrathguard', 'Iron Saint': 'Graven Saint', 'The High Inquisitor': 'The Scribe',
  'Void Seer': 'Gazer', 'Shade Archer': 'Nightbow', 'The Void Maw': 'The Destroyer',
};

export function serialize(s: GameState): string {
  return JSON.stringify({ ...s, savedAt: Date.now() });
}

export function deserialize(json: string): GameState {
  let s = JSON.parse(json);
  if (typeof s !== 'object' || s === null || typeof s.v !== 'number') throw new Error('Not a Maze Crawler save');
  if (s.v > SAVE_VERSION) throw new Error(`This save is from a newer version (v${s.v})`);
  while (s.v < SAVE_VERSION) {
    const m = MIGRATIONS[s.v];
    if (!m) throw new Error(`No upgrade path from save v${s.v}`);
    s = m(s);
  }
  // Fill any field a hand-edited save is missing, so loading never crashes.
  const fresh = newGame(1);
  for (const k of Object.keys(fresh) as (keyof GameState)[]) if (s[k] === undefined) s[k] = fresh[k];
  s.stops = { ...fresh.stops, ...s.stops };
  s.seen = { ...fresh.seen, ...s.seen };
  s.seen.enemy = [...new Set<string>(s.seen.enemy.map((n: string) => RENAMED_ENEMIES[n] ?? n))];
  fixItems(s as GameState);
  return s as GameState;
}

/**
 * Item ids must be unique, and new ones must start past the highest in use. Up to 0.4, a follower's
 * starting gear wasn't counted, so after a reload later finds could share its ids.
 * Items also take their current name: uniques can be renamed (0.8: Vesper), and since 0.9 others are named after their affixes.
 */
function fixItems(s: GameState): void {
  const items = [
    ...s.pack, ...(s.run?.merchant ?? []),
    ...Object.values(s.heroes).flatMap((h) => Object.values(h.gear)),
  ].filter((it) => !!it);
  let next = Math.max(s.itemSeq, ...items.map((it) => (Number.isFinite(it.id) ? it.id + 1 : 1)));
  const seen = new Set<number>();
  for (const it of items) {
    if (!Number.isFinite(it.id) || seen.has(it.id)) it.id = next++;
    seen.add(it.id);
    const known = it.unique ? it.unique in UNIQUES : bases().some((b) => b.base === it.base) && it.affixes.every((a) => a.k in AFFIXES);
    if (known) it.name = itemName(it);
  }
  s.itemSeq = next;
}

export function exportSave(s: GameState): string {
  return btoa(unescape(encodeURIComponent(serialize(s))));
}

export function importSave(text: string): GameState {
  const t = text.trim();
  const json = t.startsWith('{') ? t : decodeURIComponent(escape(atob(t)));
  return deserialize(json);
}
