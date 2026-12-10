/** Temporary art for action buttons (npm run art): abilities and actions, plus unit art for Raise and Shift. */

import { ABILITY_ART, UNIT_ART } from "../../render/art.generated";
import type { ActionOption } from "./options";

const url = (dir: string, file: string) => `${import.meta.env.BASE_URL}art/${dir}/${file}`;

/** The image URL for a unit: its form's art, else its kind's, else null (a disc). */
export function unitArtUrl(u: { kind: string; form?: string | null }): string | null {
  for (const name of [u.form, u.kind]) {
    if (name && UNIT_ART[name]) return url("units", UNIT_ART[name]);
  }
  return null;
}

/** The image URL for an ability or action by its name (piston, guard, attack), or null. */
export function abilityArtUrl(name: string): string | null {
  return ABILITY_ART[name] ? url("abilities", ABILITY_ART[name]) : null;
}

/** The image URL for this button, or null (the button keeps its text). */
export function optionArt(o: ActionOption): string | null {
  const [head, arg] = o.id.split(":");
  const action = abilityArtUrl;
  const unit = (name: string | undefined) => (name ? unitArtUrl({ kind: name }) : null);
  switch (head) {
    case "ability":
      return action(arg ?? "");
    case "attack":
      return (o.label === "Heavy Blow" ? action("heavyBlow") : null) ?? action("attack");
    case "guard":
    case "swapWeapon":
      return action(head);
    case "raise":
    case "shift":
      return unit(arg);
    default:
      return null;
  }
}
