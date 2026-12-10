/**
 * The bottom panel (right in landscape): the active unit, its actions, and the
 * preview with Confirm (designer, 2026-12-10: pick, preview, confirm).
 */

import type { Game, View } from "../../app/game";
import type { BattleCommand } from "../../core/battle/commands";
import type { BattleState } from "../../core/battle/types";
import { effMaxHp } from "../../core/battle/units";
import { previewCommand } from "./describe";
import { FORM_NAMES, STATUS_NAMES, unitName, weaponName } from "./names";
import { activeUnit } from "./options";
import { viewSelection } from "./selection";

function ActiveHeader({ battle }: { battle: BattleState }) {
  if (battle.phase === "deploy") return <div class="who">Deployment</div>;
  const u = activeUnit(battle);
  if (!u) return <div class="who">Minions: pick one to act, or end their turn</div>;
  const extra: string[] = [];
  if (u.kind === "ironclad") extra.push(`Pressure ${u.pressure}`);
  if (u.kind === "marrow") extra.push(`Blood ${u.blood}`);
  if (u.form) extra.push(FORM_NAMES[u.form]);
  else if (u.weapon) extra.push(weaponName(u.weapon.type));
  return (
    <div class="who">
      <b>{unitName(battle, u.id)}</b>
      <span>
        HP {u.hp}/{effMaxHp(u)}
      </span>
      <span class="ap">AP {u.ap}</span>
      {extra.map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  );
}

function choiceLabel(cmd: BattleCommand, i: number): string {
  if (cmd.type === "Ability" && cmd.status) return STATUS_NAMES[cmd.status];
  return `Option ${i + 1}`;
}

export function BattlePanel({ ctl, view }: { ctl: Game; view: View }) {
  const battle = view.battle;
  if (!battle) return null;
  const log = view.log.slice(-3);

  if (view.playing) {
    return (
      <div class="panel-body">
        <button type="button" class="wide" onClick={() => ctl.skip()}>
          Skip ▸▸
        </button>
        <Log lines={log} />
      </div>
    );
  }
  if (battle.phase === "won" || battle.phase === "lost") return <Log lines={view.log.slice(-6)} />;

  const sel = viewSelection(battle, view.selection);
  const preview = sel.command ? previewCommand(battle, sel.command) : null;
  let hint: string | null = null;
  if (!sel.command && sel.current?.needsTarget) {
    hint =
      sel.targets.length === 0
        ? "No targets."
        : view.selection.taps.length > 0
          ? "Now tap the second hex."
          : `${sel.current.label}: tap a lit hex.`;
  }

  return (
    <div class="panel-body">
      <ActiveHeader battle={battle} />
      <div class="actions">
        {sel.options.map((o) => (
          <button
            type="button"
            key={o.id}
            class={sel.current?.id === o.id ? "on" : ""}
            disabled={o.disabled !== null}
            onClick={() => ctl.tapOption(o.id)}
          >
            <span>
              {o.label}
              {o.ap !== null ? <i> {o.ap} AP</i> : null}
            </span>
            {o.disabled ? <small>{o.disabled}</small> : null}
          </button>
        ))}
      </div>
      <div class="preview">
        {hint ? <p class="hint">{hint}</p> : null}
        {preview ? (
          <>
            {sel.picked.length > 1 ? (
              <div class="choices">
                {sel.picked.map((c, i) => (
                  <button
                    type="button"
                    key={choiceLabel(c, i)}
                    class={sel.command === c ? "on" : ""}
                    onClick={() => ctl.chooseCommand(i)}
                  >
                    {choiceLabel(c, i)}
                  </button>
                ))}
              </div>
            ) : null}
            <ul>
              {preview.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <div class="confirm-row">
              <button
                type="button"
                class="primary"
                onClick={() =>
                  sel.command && ctl.dispatch({ type: "Battle", command: sel.command })
                }
              >
                Confirm
              </button>
              <button type="button" onClick={() => ctl.clearSelection()}>
                Cancel
              </button>
            </div>
          </>
        ) : null}
      </div>
      <Log lines={log} />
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
