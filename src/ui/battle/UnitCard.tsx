/** The unit card: the details panel's view of one unit. */

import type { UnitCard } from "./inspect";

interface Props {
  card: UnitCard;
  /** null: this is the acting unit's card, with nothing to close back to. */
  onClose: (() => void) | null;
}

export function UnitCardView({ card, onClose }: Props) {
  const side = card.side === "Ally" ? "ally" : "enemy";
  return (
    <div class={`unit-card ${side}`}>
      <div class="head">
        <b>{card.name}</b>
        <span class="side">
          {card.side} · {card.force}
        </span>
        {onClose ? (
          <button type="button" class="close" aria-label="Close unit card" onClick={onClose}>
            ✕
          </button>
        ) : null}
      </div>
      <p>{card.vitals.join(" · ")}</p>
      <dl>
        {card.stats.map((s) => (
          <div key={s.name}>
            <dt>{s.name}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
      <p>{card.defense}</p>
      <p>{card.attack}</p>
      {card.statuses.map((s) => (
        <p key={s.name}>
          <b>{s.name}:</b> {s.effect}
        </p>
      ))}
      {card.notes.map((n) => (
        <p key={n} class="note">
          {n}
        </p>
      ))}
    </div>
  );
}
