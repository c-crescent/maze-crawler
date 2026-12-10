/**
 * The rusted gate's text (M1's one event). Plain placeholder wording: the
 * narrative pass comes after the mechanics.
 */

import type { Dir } from "../core/maze/grid";

export const DIR_NAMES: Record<Dir, string> = { N: "north", E: "east", S: "south", W: "west" };

export const GATE_TEXT = {
  title: "The rusted gate",
  intro: (dir: Dir) =>
    `A gate rusted shut blocks the ${DIR_NAMES[dir]} door. Forced open, it would make a shortcut.`,
  opened: (dir: Dir) => `The gate grinds open: a new way through to the ${DIR_NAMES[dir]}.`,
  held: "The gate holds.",
};
