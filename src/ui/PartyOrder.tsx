/**
 * The party order card (TECH.md: set at run start, changed outside battle;
 * designer, 2026-12-10: tap two to swap, opened from the maze panel). The
 * same card is the new run's order screen and the maze's reorder card.
 */

import { useState } from "preact/hooks";
import { characterMaxHp, characterStats } from "../core/battle/units";
import type { CharacterId } from "../core/tuning";
import type { Member } from "../core/types";
import { cap } from "./Results";

const PLACES = ["1st", "2nd", "3rd"];

export function PartyOrder({
  title,
  members,
  level,
  doneLabel,
  onDone,
  onCancel,
}: {
  title: string;
  /** In the current order. */
  members: Member[];
  level: number;
  doneLabel: string;
  onDone: (order: CharacterId[]) => void;
  onCancel: () => void;
}) {
  const [order, setOrder] = useState<CharacterId[]>(() => members.map((m) => m.id));
  const [picked, setPicked] = useState<number | null>(null);

  const tap = (i: number) => {
    if (picked === null) setPicked(i);
    else if (picked === i) setPicked(null);
    else {
      const next = [...order];
      [next[picked], next[i]] = [next[i] as CharacterId, next[picked] as CharacterId];
      setOrder(next);
      setPicked(null);
    }
  };

  return (
    <div class="overlay">
      <div class="card order">
        <h2>{title}</h2>
        <p class="hint">
          {picked === null
            ? "Tap two characters to swap them."
            : `Now tap where ${cap(order[picked] ?? "")} goes.`}
        </p>
        <div class="order-rows">
          {order.map((id, i) => {
            const m = members.find((x) => x.id === id);
            const max = characterMaxHp(id, level);
            return (
              <button
                key={id}
                type="button"
                class={`order-row ${picked === i ? "picked" : ""} ${m?.alive === false ? "dead" : ""}`}
                onClick={() => tap(i)}
              >
                <span class="place">{PLACES[i]}</span>
                <b>{cap(id)}</b>
                <span>Agility {characterStats(id, level).agi}</span>
                <span>{m?.alive === false ? "fallen" : `${m?.hp ?? max}/${max} HP`}</span>
              </button>
            );
          })}
        </div>
        <p class="hint small">
          1st starts a battle in the middle of the party's side (you can still swap places before it
          begins). When Agility ties, the one higher in the order acts first.
        </p>
        <div class="confirm-row">
          <button type="button" class="primary" onClick={() => onDone(order)}>
            {doneLabel}
          </button>
          <button type="button" onClick={onCancel}>
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
