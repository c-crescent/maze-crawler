/** Party changes shared by battles and events. */

import { characterMaxHp } from "../battle/units";
import type { GameEvent } from "../commands";
import { levelForXp, reachesSubclass } from "../progress/xp";
import type { RunState } from "../types";

/** Gives the whole party XP; a level-up raises current HP by the max HP gained (TECH.md). */
export function gainXp(draft: RunState, amount: number): GameEvent[] {
  const party = draft.party;
  const from = party.level;
  party.xp += amount;
  const to = levelForXp(party.xp);
  const events: GameEvent[] = [{ type: "XpGained", amount, total: party.xp }];
  if (to === from) return events;
  for (const m of party.members) {
    if (m.alive) m.hp += characterMaxHp(m.id, to) - characterMaxHp(m.id, from);
  }
  party.level = to;
  events.push({ type: "LeveledUp", from, to, subclass: reachesSubclass(from, to) });
  return events;
}
