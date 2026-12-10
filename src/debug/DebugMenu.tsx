/** The dev build's debug menu (TECH.md): seed, jump to a battle, level, reveal, heal, copy the run log. */

import { render } from "preact";
import { useState } from "preact/hooks";
import type { Game } from "../app/game";
import type { RoomShape } from "../core/maze/grid";
import type { EnemyKind } from "../core/tuning";
import { TUNING } from "../core/tuning";
import {
  goToEvent,
  healParty,
  jumpToBattle,
  revealMap,
  runWithSeed,
  SHAPE_DOORS,
  setLevel,
} from "./ops";

type Slot = EnemyKind | "random" | "none";
const SLOT_CHOICES: Slot[] = ["none", "random", "brute", "skirmisher", "caster"];

function Menu({ ctl, close }: { ctl: Game; close: () => void }) {
  const [seed, setSeed] = useState("");
  const [band, setBand] = useState(1);
  const [shape, setShape] = useState<RoomShape>("chamber");
  const [slots, setSlots] = useState<Slot[]>(["random", "random", "random", "none", "none"]);
  const [level, setLevelInput] = useState(ctl.view.get().run.party.level);
  const [message, setMessage] = useState("");
  const [log, setLog] = useState<string | null>(null);

  const done = (action: () => void) => () => {
    action();
    close();
  };

  return (
    <div class="debug-card">
      <h3>Debug</h3>
      <p class="muted">Seed {ctl.seed}</p>

      <section>
        <input
          value={seed}
          placeholder="Seed (blank: random)"
          onInput={(e) => setSeed((e.target as HTMLInputElement).value)}
        />
        <button
          type="button"
          onClick={() =>
            runWithSeed(ctl, seed) ? close() : setMessage("Not a valid seed (8 characters).")
          }
        >
          New run
        </button>
      </section>

      <section>
        <label>
          Band{" "}
          <select
            value={band}
            onChange={(e) => setBand(Number((e.target as HTMLSelectElement).value))}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
        </label>
        <label>
          Map{" "}
          <select
            value={shape}
            onChange={(e) => setShape((e.target as HTMLSelectElement).value as RoomShape)}
          >
            {(Object.keys(SHAPE_DOORS) as RoomShape[]).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <div class="slots">
          {slots.map((s, i) => (
            <select
              key={i}
              value={s}
              onChange={(e) => {
                const next = [...slots];
                next[i] = (e.target as HTMLSelectElement).value as Slot;
                setSlots(next);
              }}
            >
              {SLOT_CHOICES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ))}
        </div>
        <button
          type="button"
          onClick={done(() => {
            const enemies = slots.filter((s): s is EnemyKind | "random" => s !== "none");
            jumpToBattle(ctl, { band, shape, enemies });
          })}
        >
          Jump to battle
        </button>
        <p class="muted">
          All slots "none": the band's usual {TUNING.enemies.countByBand[band] ?? 3}, all random.
        </p>
      </section>

      <section>
        <label>
          Level{" "}
          <input
            type="number"
            min={1}
            max={TUNING.levelCap}
            value={level}
            onInput={(e) => setLevelInput(Number((e.target as HTMLInputElement).value))}
          />
        </label>
        <button
          type="button"
          onClick={() =>
            level >= 1 && level <= TUNING.levelCap
              ? done(() => setLevel(ctl, level))()
              : setMessage(`Level 1 to ${TUNING.levelCap}.`)
          }
        >
          Set level
        </button>
        <p class="muted">Level 5 and up gets the subclass. A battle in progress keeps its units.</p>
      </section>

      <section>
        <button type="button" onClick={done(() => revealMap(ctl))}>
          Reveal map
        </button>
        <button type="button" onClick={done(() => goToEvent(ctl))}>
          Go to the gate
        </button>
        <button type="button" onClick={done(() => healParty(ctl, false))}>
          Heal party
        </button>
        <button type="button" onClick={done(() => healParty(ctl, true))}>
          Revive + heal
        </button>
      </section>

      <section>
        <button
          type="button"
          onClick={() => {
            const text = ctl.exportLog();
            navigator.clipboard.writeText(text).then(
              () => setMessage("Run log copied."),
              () => setLog(text),
            );
          }}
        >
          Copy run log
        </button>
      </section>
      {log !== null ? <textarea readOnly value={log} rows={6} /> : null}
      {message ? <p class="muted">{message}</p> : null}
      <button type="button" class="primary" onClick={close}>
        Close
      </button>
    </div>
  );
}

function DebugRoot({ ctl }: { ctl: Game }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" class="debug-toggle" onClick={() => setOpen(!open)}>
        Debug
      </button>
      {open ? (
        <div class="overlay">
          <Menu ctl={ctl} close={() => setOpen(false)} />
        </div>
      ) : null}
    </>
  );
}

export function mountDebugMenu(ctl: Game): void {
  const root = document.createElement("div");
  root.id = "debug";
  document.body.appendChild(root);
  render(<DebugRoot ctl={ctl} />, root);
}
