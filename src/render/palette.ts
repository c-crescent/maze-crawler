/** Colors for the shapes-only M1 look (TECH.md: no image files). */

import type { Force } from "../core/tuning";

export const COLORS = {
  background: 0x111318,
  floor: 0x262b35,
  floorEdge: 0x3a4150,
  rubble: 0x4a3f33,
  rubbleDot: 0x6e5d49,
  pillar: 0x0b0c10,
  pillarEdge: 0x55505f,
  party: 0x8fd3ff,
  enemy: 0xff6b5b,
  active: 0xffd75e,
  move: 0x4fa3d9,
  hostile: 0xd95a4f,
  friendly: 0x5fbf6a,
  picked: 0xffffff,
  /** The keyboard's hex cursor, by mode (browse, control, aim). */
  cursorBrowse: 0xffffff,
  cursorControl: 0xffd75e,
  cursorAim: 0xff7be0,
  intent: 0xff6b5b,
  hpBack: 0x000000,
  hpParty: 0x5fd17a,
  hpEnemy: 0xe0574a,
  snare: 0xc9a640,
  text: "#e8e6e3",
  damage: "#ff7a6b",
  heal: "#7be08f",
  loss: "#c792ea",
  info: "#ffd75e",
} as const;

/** Token fill: the unit's force (the triangle), so matchups read at a glance. */
export const FORCE_COLORS: Record<Force, number> = {
  machina: 0xb0763a,
  primal: 0x5e9a4e,
  umbra: 0x7d5aa6,
  devotion: 0xc9a640,
};

export const ROOM_COLORS = {
  entrance: 0x2f4a6b,
  exit: 0x8a7428,
  battle: 0x6b2f2f,
  event: 0x4b3a6b,
  rest: 0x2f5b3c,
  empty: 0x2a2e36,
} as const;
