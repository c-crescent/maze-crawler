/**
 * The action buttons (see actionBar.ts): round buttons at the board's bottom
 * right, for the right thumb (designer, 2026-12-10). End turn is the hub and
 * the other buttons fan out around it in rings (middle right in landscape).
 */

import { type ComponentChildren, toChildArray } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Game, View } from "../../app/game";
import type { BattleCommand } from "../../core/battle/commands";
import { barKind, hasForecast, menuOptions } from "./actionBar";
import { optionArt } from "./artUrl";
import { BlockBadge } from "./BlockBadge";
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
const GUARD = "M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z";
const CLOSE = "M6 6l12 12M18 6 6 18";
const SHOW =
  "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z";
const HIDE = "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 20 20 4";
const SKIP = "M4 6l8 6-8 6zM13 6l8 6-8 6z";

/** A small round button with only an icon, named for screen readers and hover. */
function IconButton({
  label,
  path,
  on,
  disabled,
  onClick,
  children,
}: {
  label: string;
  path: string;
  on?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children?: ComponentChildren;
}) {
  return (
    <button
      type="button"
      class={on ? "icon on" : "icon"}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon path={path} />
      {children}
    </button>
  );
}

function OptionButton({ o, on, onClick }: { o: ActionOption; on: boolean; onClick: () => void }) {
  const art = optionArt(o);
  return (
    <button
      type="button"
      class={`${on ? "on" : ""}${art ? " art" : ""}`}
      aria-label={art ? o.label : undefined}
      title={art ? o.label : undefined}
      disabled={o.disabled !== null}
      onClick={onClick}
    >
      {art ? <img src={art} alt="" draggable={false} /> : <span>{o.label}</span>}
      {o.disabled ? <BlockBadge reason={o.disabled} /> : o.ap !== null ? <i>{o.ap} AP</i> : null}
    </button>
  );
}

/**
 * End turn takes two taps on the same button (designer, 2026-12-10). The first
 * arms it; a press anywhere else cancels, then does whatever it would have done.
 */
function EndButton({ ctl, armed, name }: { ctl: Game; armed: boolean; name: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!armed) return;
    const cancel = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) ctl.clearSelection();
    };
    // Capture, so the cancel lands before the board or another button reacts.
    window.addEventListener("pointerdown", cancel, true);
    return () => window.removeEventListener("pointerdown", cancel, true);
  }, [ctl, armed]);
  const label = armed ? `Tap again: ${name}` : name;
  return (
    <button
      ref={ref}
      type="button"
      class={armed ? "icon on" : "icon"}
      aria-label={label}
      title={label}
      aria-pressed={armed}
      onClick={() => ctl.tapOption("endTurn")}
    >
      <Icon path={END} />
    </button>
  );
}

interface BarProps {
  caption?: string | null;
  /** The hub the other buttons fan out from. */
  corner?: ComponentChildren;
  /** An extra small button, last on the fan (Undo, Cancel). */
  above?: ComponentChildren;
  children?: ComponentChildren;
}

const HUB_GAP = 82; // hub centre to the first ring, px
const RING_GAP = 64; // between rings
const NEED = 62; // centre to centre of neighbours on a ring, px

function useLandscape(): boolean {
  const query = "(orientation: landscape)";
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const f = () => setOn(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return on;
}

/**
 * Lay items on rings around the hub: a quarter circle up and to the left in
 * portrait (hub in the corner), a half circle to the left in landscape (hub at
 * the middle of the right edge). Returns each item's angle and radius.
 */
export function fan(count: number, landscape: boolean): { ang: number; r: number }[] {
  const span = landscape ? 180 : 90;
  const centre = landscape ? 180 : 135;
  const out: { ang: number; r: number }[] = [];
  let left = count;
  for (let ring = 0; left > 0; ring++) {
    const r = HUB_GAP + ring * RING_GAP;
    const step = (2 * Math.asin(NEED / 2 / r) * 180) / Math.PI;
    const n = Math.min(left, Math.floor(span / step) + 1);
    for (let i = 0; i < n; i++) out.push({ ang: centre + (i - (n - 1) / 2) * step, r });
    left -= n;
  }
  return out;
}

function Bar({ caption, corner, above, children }: BarProps) {
  const landscape = useLandscape();
  // Portrait only: the board's bottom corner can be freed to tap what's beneath.
  const [folded, setFolded] = useState(false);
  const away = folded && !landscape;
  const items = [...toChildArray(children), ...toChildArray(above)];
  // With no corner button, the first one sits on the hub.
  const hub = corner ?? items.shift();
  const places = fan(items.length, landscape);
  return (
    <div class="action-bar">
      {landscape ? null : (
        <button
          type="button"
          class="toggle"
          aria-label={away ? "Show actions" : "Hide actions"}
          title={away ? "Show actions" : "Hide actions"}
          aria-pressed={away}
          onClick={() => setFolded(!away)}
        >
          <Icon path={away ? SHOW : HIDE} />
        </button>
      )}
      {caption && !away ? <p class="caption">{caption}</p> : null}
      <div class="hub" hidden={away}>
        {hub}
        {items.map((item, i) => {
          const at = places[i] ?? { ang: 135, r: HUB_GAP };
          return (
            <div class="node" key={i} style={{ "--ang": `${at.ang}deg`, "--r": `${at.r}px` }}>
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActionBar({ ctl, view }: { ctl: Game; view: View }) {
  const battle = view.battle;
  if (!battle) return null;
  if (view.playing) {
    return <Bar corner={<IconButton label="Skip" path={SKIP} onClick={() => ctl.skip()} />} />;
  }
  if (battle.phase === "won" || battle.phase === "lost") return null;

  const sel = viewSelection(battle, view.selection);
  const option = (id: string) => sel.options.find((o) => o.id === id);
  const pick = (id: string) => () => ctl.tapOption(id);
  const kind = barKind(battle, view);
  // Armed End turn: say what ending the turn does, if anything (Pressure, a Vent).
  const ending = sel.command?.type === "EndTurn" ? sel.command : null;
  const effects = ending
    ? previewCommand(battle, ending).lines.filter((l) => l !== "End the turn")
    : [];
  const endCaption = effects.join(" · ") || null;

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
        <Bar
          caption={caption}
          corner={<IconButton label="Cancel" path={CLOSE} onClick={() => ctl.cancelPick()} />}
        >
          <button
            type="button"
            class="primary big"
            onClick={() => ctl.dispatch({ type: "Battle", command: cmd })}
          >
            Confirm
          </button>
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
      const options = menuOptions(sel.options, view.menu ?? "attack");
      // Cancel takes End turn's place on the hub; the options fill the rings.
      const guard = options.find((o) => o.id === "guard");
      return (
        <Bar
          caption={caption}
          corner={<IconButton label="Cancel" path={CLOSE} onClick={() => ctl.closeMenu()} />}
        >
          {options
            .filter((o) => o !== guard)
            .map((o) => (
              <OptionButton key={o.id} o={o} on={picked === o.id} onClick={pick(o.id)} />
            ))}
          {guard ? (
            <IconButton
              label={`Guard (${guard.disabled ?? `${guard.ap} AP`})`}
              path={GUARD}
              on={picked === guard.id}
              disabled={guard.disabled !== null}
              onClick={pick(guard.id)}
            >
              {guard.disabled ? <BlockBadge reason={guard.disabled} /> : <i>{guard.ap} AP</i>}
            </IconButton>
          ) : null}
        </Bar>
      );
    }
    case "deploy":
      return view.selection.taps.length > 0 ? (
        <Bar
          caption="Tap a second ally to swap places."
          corner={<IconButton label="Cancel" path={CLOSE} onClick={() => ctl.clearSelection()} />}
        />
      ) : (
        <Bar>
          <button type="button" class="primary big" onClick={pick("begin")}>
            Begin battle
          </button>
        </Bar>
      );
    case "summons":
      return (
        <Bar
          caption={ending ? endCaption : "Minions: tap one to act."}
          corner={<EndButton ctl={ctl} armed={!!ending} name="End summons" />}
        />
      );
    default: {
      const spells = menuOptions(sel.options, "spells");
      return (
        <Bar
          caption={endCaption}
          corner={<EndButton ctl={ctl} armed={!!ending} name="End turn" />}
          above={
            <IconButton
              label="Undo move"
              path={UNDO}
              disabled={!option("undo")}
              onClick={() => ctl.undo()}
            />
          }
        >
          <button type="button" class="big" onClick={() => ctl.openMenu("attack")}>
            Attack
          </button>
          <button
            type="button"
            class="big"
            disabled={spells.length === 0}
            onClick={() => ctl.openMenu("spells")}
          >
            Spells
          </button>
        </Bar>
      );
    }
  }
}
