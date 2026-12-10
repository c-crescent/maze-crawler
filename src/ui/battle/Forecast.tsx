/**
 * The forecast popup, top left over the board (designer, 2026-12-10: like Fire
 * Emblem). Information only: taps pass through it, and Confirm is in the bar.
 */

import type { View } from "../../app/game";
import { occupant } from "../../core/battle/state";
import { hasForecast } from "./actionBar";
import { previewCommand } from "./describe";
import { ABILITY_NAMES, unitName } from "./names";
import { viewSelection } from "./selection";

export function Forecast({ view }: { view: View }) {
  const battle = view.battle;
  if (!battle || view.playing || !battle.active) return null;
  const cmd = viewSelection(battle, view.selection).command;
  if (!cmd || !hasForecast(cmd)) return null;

  let target: string | undefined;
  if (cmd.type === "Attack") target = cmd.target;
  else if (cmd.type === "Ability") target = occupant(battle, cmd.target)?.id;
  const actor = unitName(battle, battle.active);
  const what = cmd.type === "Ability" ? ABILITY_NAMES[cmd.ability] : "Attack";

  return (
    <div class="forecast">
      <b>
        {actor}
        {target && target !== battle.active ? ` → ${unitName(battle, target)}` : ""}
      </b>
      <small>{what}</small>
      {previewCommand(battle, cmd).lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}
