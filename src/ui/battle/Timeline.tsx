/** The top strip: this round's initiative order (GDD §5: shown order never changes mid-round). */

import { useEffect, useRef } from "preact/hooks";
import { intendedAttacks } from "../../core/battle/ai";
import type { BattleState, Slot, UnitId } from "../../core/battle/types";
import { effMaxHp } from "../../core/battle/units";
import { unitArtUrl } from "./artUrl";
import { unitName } from "./names";

function slotKey(s: Slot): string {
  return s.kind === "unit" ? s.unit : `summons:${s.owner}`;
}

interface Props {
  battle: BattleState;
  onInspect: (unit: UnitId) => void;
}

export function Timeline({ battle, onInspect }: Props) {
  const row = useRef<HTMLDivElement>(null);
  // The strip scrolls sideways on a phone: keep the acting unit's chip in view.
  useEffect(() => {
    row.current
      ?.querySelector(".chip.now")
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [battle.round, battle.slot, battle.phase]);
  if (battle.phase === "deploy") {
    return <div class="timeline-note">Deploy: swap places if you like, then Begin.</div>;
  }
  return (
    <div class="timeline" ref={row}>
      <span class="round">R{battle.round}</span>
      {battle.order.map((slot, i) => {
        const past = i < battle.slot;
        const now = i === battle.slot;
        if (slot.kind === "summons") {
          return (
            <span
              key={slotKey(slot)}
              class={`chip party ${past ? "past" : ""} ${now ? "now" : ""}`}
            >
              <b>Minions</b>
            </span>
          );
        }
        const u = battle.units.find((x) => x.id === slot.unit);
        if (!u) return null;
        const art = unitArtUrl(u);
        const intent = battle.intents[u.id];
        const aim =
          u.side === "enemy" && u.alive && intent
            ? intent.kind === "attack"
              ? `→ ${unitName(battle, intent.target)} ×${intendedAttacks(battle, u)}`
              : "advancing"
            : null;
        return (
          <button
            type="button"
            key={slotKey(slot)}
            class={`chip ${u.side} ${past ? "past" : ""} ${now ? "now" : ""} ${u.alive ? "" : "dead"}`}
            disabled={!u.alive}
            onClick={() => onInspect(u.id)}
          >
            {art ? <img class="portrait" src={art} alt="" /> : null}
            <span class="txt">
              <b>{unitName(battle, u.id)}</b>
              <small>
                {u.alive ? `${u.hp}/${effMaxHp(u)}` : "dead"}
                {aim ? ` ${aim}` : ""}
              </small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
