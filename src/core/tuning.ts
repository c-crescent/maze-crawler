/**
 * Every placeholder number lives here (TECH.md "Tuning"), so balance changes
 * touch one file. Numbers marked PLACEHOLDER are drafts from the docs.
 */

export const TUNING = {
  maze: {
    /** M1's square room grid (GDD §6: 11×11 in the full game). */
    gridSize: 5,
    /** Rooms in the grid; the other cells are rock. PLACEHOLDER ("about 17"). */
    roomCount: 17,
    /** Extra loop doors as a % of the room count, rounded down (GDD §6: ~15%). */
    extraDoorPercent: 15,
    /** The entrance has at most this many doors (designer, 2026-12-10). */
    entranceMaxDoors: 2,
    /** Rooms this many steps or fewer from the entrance are band 1; farther is band 2. */
    band1MaxDistance: 3,
    /** M1 room mix besides the entrance, exit, and the one event (TECH.md). */
    restRooms: 2,
    emptyRoomsMin: 1,
    emptyRoomsMax: 2,
    /** Layout tries per seed before giving up (the maze test checks it never runs out). */
    generationAttempts: 200,
  },
  rest: {
    /** Each character heals this % of max HP, once per rest room. PLACEHOLDER. */
    healPercent: 50,
  },
} as const;
