/**
 * The level-5 subclass screen's text (TECH.md: the subclass is granted
 * automatically in M1, with a screen showing what it does). Numbers come from
 * `tuning.ts`, so the text follows the balance pass. Pure, no DOM.
 */

import { type CharacterId, TUNING } from "../core/tuning";

export interface SubclassText {
  name: string;
  lines: string[];
}

const I = TUNING.ironclad;
const F = TUNING.feral;
const M = TUNING.marrow;

const SUBCLASSES: Partial<Record<CharacterId, SubclassText>> = {
  ironclad: {
    name: "Juggernaut",
    lines: [
      `Momentum: +1 attack power for every ${I.momentumPer} Pressure (+${I.momentumMax} at most).`,
      `Venting also pushes each adjacent enemy ${I.ventPush} hex.`,
      `A unit knocked into a wall, a pillar, the edge or another unit takes spell power − ${TUNING.combat.fixedDamageOffset} damage (both units do).`,
    ],
  },
  feral: {
    name: "Skinchanger",
    lines: [
      `Shift (${F.shiftAp} AP, once a turn) into a beast or back. A form drops his gear and has only its attack, its ability, Guard and Move.`,
      `Bear: tough, Move ${F.forms.bear.move}. Roar weakens adjacent enemies.`,
      `Wolf: fast, Move ${F.forms.wolf.move}. Pounce leaps up to ${F.pounce.range} hexes and bites.`,
      `Stag: Move ${F.forms.stag.move}. Bloom heals an ally ${F.bloom.heal}; Purify cleanses a debuff.`,
    ],
  },
  marrow: {
    name: "Dreadlord",
    lines: [
      `Raise (${M.raiseAp} AP) a zombie (${M.minions.zombie.blood} Blood) or a skeleton (${M.minions.skeleton.blood} Blood) next to it, up to ${M.maxMinions} at once.`,
      `Its minions within ${M.proximity.radius} hexes deal +${M.proximity.damage} damage and have +${M.proximity.defense} defense.`,
      `Each of their hits heals the Marrow ${M.proximity.healOnHit} HP.`,
    ],
  },
};

export function subclassText(id: CharacterId): SubclassText | null {
  return SUBCLASSES[id] ?? null;
}
