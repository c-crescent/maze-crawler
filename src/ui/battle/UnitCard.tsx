/** The unit card: the details panel's view of one unit. */

import type { UnitCard } from "./inspect";

interface Props {
  card: UnitCard;
  /** null: this is the acting unit's card, with nothing to close back to. */
  onClose: (() => void) | null;
}

/** One gem per AP: lit while unspent, an empty socket once used. */
function ApPips({ left, total }: { left: number; total: number }) {
  return (
    <div class="ap-pips" role="img" aria-label={`${left} of ${total} AP`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} class={i < left ? "gem full" : "gem"} />
      ))}
    </div>
  );
}

export function UnitCardView({ card, onClose }: Props) {
  const side = card.side === "Ally" ? "ally" : "enemy";
  return (
    <div class={`unit-card ${side}`}>
      <div class="head">
        {card.art ? <img class="portrait" src={card.art} alt="" /> : null}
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
      {card.ap ? <ApPips {...card.ap} /> : null}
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
