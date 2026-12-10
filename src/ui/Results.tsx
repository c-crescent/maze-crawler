/**
 * The battle results screen (GDD §4; designer, 2026-12-10): the XP gained, an
 * XP bar, and on a level-up each living character's gains. Passing level 5
 * adds one more card listing the three subclasses. Its data is the run's
 * saved `results` phase, so a reload comes back here.
 */

import { useState } from "preact/hooks";
import type { Game, View } from "../app/game";
import { characterMaxHp } from "../core/battle/units";
import { levelGains, reachesSubclass, xpProgress } from "../core/progress/xp";
import { STATS, type Stat, TUNING } from "../core/tuning";
import { subclassText } from "./subclasses";
import { XpBar } from "./XpBar";

export const STAT_NAMES: Record<Stat, string> = {
  bru: "Brutality",
  agi: "Agility",
  dom: "Dominion",
  vig: "Vigor",
  arc: "Arcana",
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Results({ ctl, view }: { ctl: Game; view: View }) {
  const [page, setPage] = useState<"results" | "subclass">("results");
  const { run } = view;
  const phase = run.phase;
  if (phase.kind !== "results") return null;
  const { xp, fromLevel, toLevel } = phase;
  const living = run.party.members.filter((m) => m.alive);
  const subclass = reachesSubclass(fromLevel, toLevel);
  const close = (
    <button type="button" class="primary" onClick={() => ctl.closeResults()}>
      Continue
    </button>
  );

  if (page === "subclass") {
    return (
      <div class="overlay">
        <div class="card results">
          <h2>Level {TUNING.subclassLevel}: subclasses</h2>
          {living.map((m) => {
            const text = subclassText(m.id);
            if (!text) return null;
            return (
              <section key={m.id} class="gains">
                <h3>
                  {cap(m.id)} becomes a {text.name}
                </h3>
                <ul>
                  {text.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            );
          })}
          {close}
        </div>
      </div>
    );
  }

  const progress = xpProgress(run.party.xp);
  return (
    <div class="overlay">
      <div class="card results">
        <h2>Victory</h2>
        <p>
          The room is clear. <b>+{xp} XP</b>
        </p>
        <XpBar xp={run.party.xp} />
        <p class="hint">
          {progress.need > 0
            ? `Level ${progress.level}: ${progress.into} / ${progress.need} XP to level ${progress.level + 1}`
            : `Level ${progress.level}, the most there is for now`}
        </p>
        {toLevel > fromLevel ? (
          <>
            <h3 class="level-up">
              Level up! {fromLevel} → {toLevel}
            </h3>
            {living.map((m) => {
              const g = levelGains(m.id, fromLevel, toLevel);
              const grew = STATS.filter((st) => g.stats[st]);
              return (
                <section key={m.id} class="gains">
                  <h3>{cap(m.id)}</h3>
                  <p>
                    {grew.length > 0
                      ? grew.map((st) => `+${g.stats[st]} ${STAT_NAMES[st]}`).join(" · ")
                      : "No stat grew this time"}
                  </p>
                  {g.maxHp > 0 ? (
                    <p class="hint">
                      Max HP {characterMaxHp(m.id, fromLevel)} → {characterMaxHp(m.id, toLevel)}
                    </p>
                  ) : null}
                </section>
              );
            })}
          </>
        ) : null}
        {subclass && living.length > 0 ? (
          <button type="button" class="primary" onClick={() => setPage("subclass")}>
            Next
          </button>
        ) : (
          close
        )}
      </div>
    </div>
  );
}
