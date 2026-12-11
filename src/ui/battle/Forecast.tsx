/**
 * The forecast popup, top left over the board (designer, 2026-12-10: like Fire
 * Emblem). Information only: taps pass through it. Confirming is the bar's Confirm button (wheel) or a key (list).
 */

import type { View } from "../../app/game";
import { occupant } from "../../core/battle/state";
import { hasForecast } from "./actionBar";
import { abilityArtUrl, unitArtUrl } from "./artUrl";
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

  const find = (id: string | undefined) => battle.units.find((u) => u.id === id);
  const actorArt = unitArtUrl(find(battle.active) ?? { kind: "" });
  const targetArt =
    target && target !== battle.active ? unitArtUrl(find(target) ?? { kind: "" }) : null;
  const moveArt = abilityArtUrl(cmd.type === "Ability" ? cmd.ability : "attack");
  const arts = [actorArt, moveArt, targetArt].filter((a): a is string => a !== null);

  return (
    <div class="forecast">
      {arts.length > 0 ? (
        <div class="arts">
          {arts.map((a, i) => (
            <img key={i} src={a} alt="" />
          ))}
        </div>
      ) : null}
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
