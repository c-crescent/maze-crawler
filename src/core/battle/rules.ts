/** The battle as a rule set for the command loop (engine.ts). */

import type { Rules } from "../engine";
import { legalCommands, resolveCommand } from "./actions";
import type { BattleCommand, BattleEvent } from "./commands";
import type { BattleState } from "./types";

export const battleRules: Rules<BattleState, BattleCommand, BattleEvent> = {
  legalCommands,
  resolve: resolveCommand,
};
