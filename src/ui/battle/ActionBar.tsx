/** The floating action bar over the bottom of the board (see actionBar.ts). */

import type { ComponentChildren } from "preact";
import type { Game, View } from "../../app/game";
import type { BattleCommand } from "../../core/battle/commands";
import { barKind, hasForecast, menuOptions } from "./actionBar";
import { previewCommand } from "./describe";
import { STATUS_NAMES } from "./names";
import type { ActionOption } from "./options";
import { viewSelection } from "./selection";

function choiceLabel(cmd: BattleCommand, i: number): string {
  if (cmd.type === "Ability" && cmd.status) return STATUS_NAMES[cmd.status];
  return `Option ${i + 1}`;
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const UNDO = "M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6";
const END = "M5 5l9 7-9 7zM18 5v14";

function OptionButton({ o, on, onClick }: { o: ActionOption; on: boolean; onClick: () => void }) {
  return (
    <button type="button" class={on ? "on" : ""} disabled={o.disabled !== null} onClick={onClick}>
      <span>
        {o.label}
        {o.ap !== null ? <i> {o.ap} AP</i> : null}
      </span>
      {o.disabled ? <small>{o.disabled}</small> : null}
    </button>
  );
}

function Bar({ caption, children }: { caption?: string | null; children: ComponentChildren }) {
  return (
    <div class="action-bar">
      {caption ? <p class="caption">{caption}</p> : null}
      <div class="buttons">{children}</div>
    </div>
  );
}

export function ActionBar({ ctl, view }: { ctl: Game; view: View }) {
  const battle = view.battle;
  if (!battle) return null;
  if (view.playing) {
    return (
      <Bar>
        <button type="button" onClick={() => ctl.skip()}>
          Skip ▸▸
        </button>
      </Bar>
    );
  }
  if (battle.phase === "won" || battle.phase === "lost") return null;

  const sel = viewSelection(battle, view.selection);
  const option = (id: string) => sel.options.find((o) => o.id === id);
  const pick = (id: string) => () => ctl.tapOption(id);
  const kind = barKind(battle, view);

  switch (kind) {
    case "hidden":
      return null;
    case "confirm": {
      const cmd = sel.command as BattleCommand;
      // Moves show their path and forecasts have their popup; the rest say what happens here.
      const caption =
        cmd.type === "Move" || hasForecast(cmd)
          ? null
          : previewCommand(battle, cmd).lines.join(" · ");
      return (
        <Bar caption={caption}>
          {sel.picked.length > 1
            ? sel.picked.map((c, i) => (
                <button
                  type="button"
                  key={choiceLabel(c, i)}
                  class={cmd === c ? "on" : ""}
                  onClick={() => ctl.chooseCommand(i)}
                >
                  {choiceLabel(c, i)}
                </button>
              ))
            : null}
          <button
            type="button"
            class="primary"
            onClick={() => ctl.dispatch({ type: "Battle", command: cmd })}
          >
            Confirm
          </button>
          <button type="button" onClick={() => ctl.cancelPick()}>
            Cancel
          </button>
        </Bar>
      );
    }
    case "menu": {
      const picked = view.selection.option;
      let caption: string | null = null;
      if (picked && sel.current) {
        caption =
          sel.targets.length === 0
            ? "No targets."
            : view.selection.taps.length > 0
              ? "Now tap the second hex."
              : `${sel.current.label}: tap a lit hex.`;
      }
      return (
        <Bar caption={caption}>
          {menuOptions(sel.options, view.menu ?? "attack").map((o) => (
            <OptionButton key={o.id} o={o} on={picked === o.id} onClick={pick(o.id)} />
          ))}
          <button type="button" onClick={() => ctl.closeMenu()}>
            Cancel
          </button>
        </Bar>
      );
    }
    case "deploy":
      return view.selection.taps.length > 0 ? (
        <Bar caption="Tap a second ally to swap places.">
          <button type="button" onClick={() => ctl.clearSelection()}>
            Cancel
          </button>
        </Bar>
      ) : (
        <Bar>
          <button type="button" class="primary" onClick={pick("begin")}>
            Begin battle
          </button>
        </Bar>
      );
    case "summons":
      return (
        <Bar caption="Minions: tap one to act.">
          <button type="button" onClick={pick("endTurn")}>
            End summons
          </button>
        </Bar>
      );
    default: {
      const spells = menuOptions(sel.options, "spells");
      return (
        <Bar>
          <button
            type="button"
            class="icon"
            aria-label="Undo move"
            title="Undo move"
            disabled={!option("undo")}
            onClick={() => ctl.undo()}
          >
            <Icon path={UNDO} />
          </button>
          <button type="button" class="main" onClick={() => ctl.openMenu("attack")}>
            Attack
          </button>
          <button
            type="button"
            class="main"
            disabled={spells.length === 0}
            onClick={() => ctl.openMenu("spells")}
          >
            Spells
          </button>
          <button
            type="button"
            class="icon"
            aria-label="End turn"
            title="End turn"
            onClick={pick("endTurn")}
          >
            <Icon path={END} />
          </button>
        </Bar>
      );
    }
  }
}
