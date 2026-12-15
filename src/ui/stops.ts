// Decision stops in words: for the settings, the notification and the "while you were away" panel.
import type { Game, StopKey } from '../sim/game';
import { eventDef } from '../content/events';
import { GODS } from '../content/characters';
import { themeOf } from '../content/regions';

/** Each switch in the settings: its name, and what happens when it's off (maze.md → Turning stops off). */
export const STOP_INFO: Record<StopKey, { name: string; off: string }> = {
  fork: { name: 'Forks', off: 'takes a random path' },
  boss: { name: 'Bosses and Wardens', off: 'always fights' },
  levelup: { name: 'Level-ups', off: "spends points by each character's preset" },
  event: { name: 'Events and offerings', off: 'picks a random choice, and leaves an offering if it has the Gold' },
  merchant: { name: 'Merchants', off: 'walks past' },
  loot: { name: 'Notable finds', off: 'keeps the unique and walks on' },
  fullpack: { name: 'Full pack', off: 'keeps going and salvages new finds' },
};

/** What the party is waiting at, as the end of "The party is waiting…". Null when it isn't. */
export function waitingAt(g: Game): string | null {
  const st = g.s.stop;
  const theme = themeOf(g.s.run?.region.theme);
  switch (st?.kind) {
    case 'fork': return 'at a fork';
    case 'boss': return st.node === 'warden' ? `before a Warden: ${theme.warden}` : `before a boss: ${theme.boss}`;
    case 'levelup': return 'to spend level-up points';
    case 'event': return `at an event: ${eventDef(g.s.run?.event?.id ?? '')?.title ?? 'a choice'}`;
    case 'shrine': return `at a ${GODS[st.god].theme} shrine`;
    case 'merchant': return 'at a merchant';
    case 'loot': return 'with a unique it found';
    case 'fullpack': return 'with a full pack';
    case 'fallen': return 'to go back to camp: it has fallen';
    default: return null;
  }
}
