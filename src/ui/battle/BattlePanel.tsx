/**
 * The details panel (bottom; right in landscape): the card of the unit being
 * inspected, or of the one whose turn it is, and the log. Actions live in the
 * floating bar (designer, 2026-12-10).
 */

import type { Game, View } from "../../app/game";
import { unitCard } from "./inspect";
import { UnitCardView } from "./UnitCard";

export function BattlePanel({ ctl, view }: { ctl: Game; view: View }) {
  const battle = view.battle;
  if (!battle) return null;
  if (battle.phase === "won" || battle.phase === "lost") return <Log lines={view.log.slice(-6)} />;

  const living = (id: string | null) => battle.units.find((u) => u.id === id && u.alive);
  // While a batch plays the state is already ahead of the board, so only the log shows.
  const inspected = view.playing ? undefined : living(view.inspect);
  const shown = view.playing ? undefined : (inspected ?? living(battle.active));
  const other = inspected && inspected.id !== battle.active;

  return (
    <div class="panel-body">
      {shown ? (
        // Keyed, so a different unit's card starts scrolled to the top.
        <UnitCardView
          key={shown.id}
          card={unitCard(battle, shown)}
          onClose={other ? () => ctl.closeInspect() : null}
        />
      ) : view.playing ? null : (
        <p class="hint">Tap a unit to see its details.</p>
      )}
      <Log lines={view.log.slice(-3)} />
    </div>
  );
}

function Log({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <div class="log">
      {lines.map((l, i) => (
        // Lines repeat ("Brute 1 attacks…"), so the index is part of the key.
        <div key={`${i}:${l}`}>{l}</div>
      ))}
    </div>
  );
}
