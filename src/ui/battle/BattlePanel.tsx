/**
 * The details panel (bottom; right in landscape): the card of the unit being
 * inspected, or of the one whose turn it is, and below it the history log, in
 * a box of its own (designer, 2026-12-10). Each scrolls by itself. Actions live
 * in the floating bar.
 */

import { useLayoutEffect, useRef } from "preact/hooks";
import type { Game, View } from "../../app/game";
import { unitCard } from "./inspect";
import { UnitCardView } from "./UnitCard";

export function BattlePanel({ ctl, view }: { ctl: Game; view: View }) {
  const battle = view.battle;
  if (!battle) return null;
  if (battle.phase === "won" || battle.phase === "lost") return <Log lines={view.log} />;

  const living = (id: string | null) => battle.units.find((u) => u.id === id && u.alive);
  // While a batch plays the state is already ahead of the board, so only the log shows.
  const inspected = view.playing ? undefined : living(view.inspect);
  const shown = view.playing ? undefined : (inspected ?? living(battle.active));
  const other = inspected && inspected.id !== battle.active;

  return (
    <>
      {/* Keyed, so a different unit's card starts scrolled to the top. */}
      <div class="details" key={shown?.id ?? ""}>
        {shown ? (
          <UnitCardView
            card={unitCard(battle, shown)}
            onClose={other ? () => ctl.closeInspect() : null}
          />
        ) : view.playing ? null : (
          <p class="hint">Tap a unit to see its details.</p>
        )}
      </div>
      <Log lines={view.log} />
    </>
  );
}

/** The whole history, newest at the bottom, where it opens and returns on each new line. */
function Log({ lines }: { lines: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);
  return (
    <div class="log" ref={box}>
      {lines.map((l, i) => (
        // Lines repeat ("Brute 1 attacks…"), so the index is part of the key.
        <div key={`${i}:${l}`}>{l}</div>
      ))}
    </div>
  );
}
