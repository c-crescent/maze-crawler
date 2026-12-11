/**
 * The action list (list layout, landscape default): one numbered row per
 * skill for the hex under the keyboard cursor, with the keys that work now.
 * Rows are buttons too, so a mouse can use them. Blocked rows stay in place
 * with their reason. What the highlighted (or hovered) row would do is
 * written under the list, from the same rules the forecast uses.
 */

import { useState } from "preact/hooks";
import type { Game, View } from "../../app/game";
import type { BattleCommand } from "../../core/battle/commands";
import { occupant } from "../../core/battle/state";
import type { BattleState } from "../../core/battle/types";
import { optionArt } from "./artUrl";
import { BlockBadge } from "./BlockBadge";
import { previewCommand } from "./describe";
import { aimStep, controlled, rowCommand, rowsAt } from "./keys";
import { STATUS_NAMES, unitName } from "./names";
import { optionsFor } from "./selection";

/** The key that picks row `i`: 1 to 9, then 0. */
const keyOf = (i: number) => String((i + 1) % 10);

function choiceLabel(cmd: BattleCommand, i: number): string {
  if (cmd.type === "Ability" && cmd.status) return STATUS_NAMES[cmd.status];
  return `Option ${i + 1}`;
}

interface Line {
  key: string;
  label: string;
  art: string | null;
  /** AP cost text, or a reason the row is blocked. */
  ap: number | null;
  blocked: string | null;
  /** What it would do, worked out only when shown. */
  describe: () => string;
  /** Row clicked. */
  onPick: () => void;
}

function describeCommand(battle: BattleState, cmd: BattleCommand | null): string {
  return cmd ? previewCommand(battle, cmd).lines.join(" · ") : "";
}

const HINTS = {
  browse: "Arrows move the cursor · Z or C commands the active unit",
  control: "Arrows pick a target · Z uses it · 1–0 use a row · X back",
  list: "Up/Down scroll · Z uses the row · 1–0 jump · X back",
  hex: "Arrows move to a highlighted hex · Z picks it · X back",
  choice: "Up/Down choose · Z uses it · X back",
} as const;

export function ActionList({ ctl, view }: { ctl: Game; view: View }) {
  const [hover, setHover] = useState<number | null>(null);
  const battle = view.battle;
  if (!battle) return null;
  if (view.playing) {
    return (
      <div class="action-list">
        <p class="hint">Z or X skips</p>
        <button type="button" class="foot" onClick={() => ctl.skip()}>
          Skip
        </button>
      </div>
    );
  }
  if (battle.phase === "won" || battle.phase === "lost") return null;

  const { kb } = view;
  const fight = controlled(battle) !== null;
  const options = optionsFor(battle);
  const endOption = options.find((o) => o.id === "begin" || o.id === "endTurn");
  const undoOption = options.find((o) => o.id === "undo");

  let title = "Browsing";
  let hint: string = HINTS.browse;
  let lines: Line[] = [];
  let highlight = -1;
  let strong = false;

  if (!fight) {
    hint =
      battle.phase === "deploy"
        ? "Z on a unit, then on another, swaps their places · Enter begins"
        : "Z on a minion picks it · Enter ends the summons";
  } else if (kb.cursor !== null && (kb.mode === "control" || kb.mode === "list")) {
    const there = occupant(battle, kb.cursor);
    title = there ? unitName(battle, there.id) : "Empty hex";
    hint = kb.mode === "list" ? HINTS.list : HINTS.control;
    highlight = kb.row;
    strong = kb.mode === "list";
    lines = rowsAt(battle, kb.cursor).map((row, i) => ({
      key: keyOf(i),
      label: row.option.label,
      art: optionArt(row.option),
      ap: row.option.ap,
      blocked: row.blocked,
      describe: () => row.blocked ?? describeCommand(battle, rowCommand(battle, row)),
      onPick: () => ctl.pressKey({ digit: (i + 1) % 10 }),
    }));
  } else if (kb.mode === "aim" && kb.aim) {
    const aim = kb.aim;
    const option = options.find((o) => o.id === aim.option);
    title = option?.label ?? "Aim";
    const step = aimStep(battle, aim);
    if (step?.kind === "choice") {
      hint = HINTS.choice;
      highlight = aim.choice;
      strong = true;
      lines = step.commands.map((c, i) => ({
        key: keyOf(i),
        label: choiceLabel(c, i),
        art: null,
        ap: null,
        blocked: null,
        describe: () => describeCommand(battle, c),
        onPick: () => ctl.pressKey({ digit: (i + 1) % 10 }),
      }));
    } else {
      hint = HINTS.hex;
    }
  }

  // Ending the turn is one press now, so what it does (Pressure, a Vent) is written beside it.
  const endCommand = endOption?.commands[0];
  const endEffects =
    endCommand?.type === "EndTurn"
      ? previewCommand(battle, endCommand).lines.filter((l) => l !== "End the turn")
      : [];

  const shown = hover ?? (highlight >= 0 ? highlight : null);
  const text = shown !== null ? (lines[shown]?.describe() ?? "") : "";

  return (
    <div class="action-list">
      <h3>{title}</h3>
      <p class="hint">{hint}</p>
      <ul onMouseLeave={() => setHover(null)}>
        {lines.map((l, i) => (
          <li key={`${title}:${l.key}:${l.label}`}>
            <button
              type="button"
              class={`row${i === highlight ? (strong ? " on" : " sel") : ""}`}
              disabled={l.blocked !== null}
              onClick={l.onPick}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
            >
              <kbd>{l.key}</kbd>
              {l.art ? <img src={l.art} alt="" draggable={false} /> : <span class="noart" />}
              <span class="name">{l.label}</span>
              {l.blocked ? (
                <BlockBadge reason={l.blocked} />
              ) : l.ap !== null ? (
                <i>{l.ap} AP</i>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {text ? <p class="desc">{text}</p> : null}
      {endEffects.length > 0 ? <p class="desc">Ending the turn: {endEffects.join(" · ")}</p> : null}
      <div class="foot">
        {undoOption ? (
          <button
            type="button"
            disabled={undoOption.commands.length === 0}
            onClick={() => ctl.undo()}
          >
            <kbd>R</kbd> Undo
          </button>
        ) : null}
        <button type="button" onClick={() => ctl.setHelpOpen(true)}>
          <kbd>H</kbd> Keys
        </button>
        {endOption ? (
          <button
            type="button"
            class="primary"
            disabled={endOption.commands.length === 0}
            onClick={() => ctl.endTurn()}
          >
            <kbd>Enter</kbd> {endOption.label}
          </button>
        ) : null}
      </div>
    </div>
  );
}
