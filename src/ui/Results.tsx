/**
 * The battle results screen (GDD §4; designer, 2026-12-10): the XP gained, an
 * XP bar, and on a level-up each living character's gains. Passing level 5
 * adds one more card listing the three subclasses. Its data is the run's
 * saved `results` phase, so a reload comes back here. The pieces are shared
 * with the skill-check outcome card.
 */

import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { Game, View } from "../app/game";
import { characterMaxHp } from "../core/battle/units";
import { levelGains, reachesSubclass, xpProgress } from "../core/progress/xp";
import { STATS, type Stat, TUNING } from "../core/tuning";
import type { Member, RunState } from "../core/types";
import { subclassText } from "./subclasses";
import { XpBar } from "./XpBar";

export const STAT_NAMES: Record<Stat, string> = {
  bru: "Brutality",
  agi: "Agility",
  dom: "Dominion",
  vig: "Vigor",
  arc: "Arcana",
};

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The XP bar and where the party stands in its level. */
export function XpSummary({ run }: { run: RunState }) {
  const progress = xpProgress(run.party.xp);
  return (
    <>
      <XpBar xp={run.party.xp} />
      <p class="hint">
        {progress.need > 0
          ? `Level ${progress.level}: ${progress.into} / ${progress.need} XP to level ${progress.level + 1}`
          : `Level ${progress.level}, the most there is for now`}
      </p>
    </>
  );
}

/** Each living character's gains over one or more level-ups. */
export function LevelUpGains(props: { living: Member[]; fromLevel: number; toLevel: number }) {
  const { living, fromLevel, toLevel } = props;
  if (toLevel <= fromLevel) return null;
  return (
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
  );
}

/** The level-5 card: one section per living character's subclass. */
export function SubclassCard({ living, close }: { living: Member[]; close: ComponentChildren }) {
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

/**
 * A card that may be followed by the subclass card: the Next button shows
 * when the levels passed level 5 and anyone is alive to take a subclass.
 */
export function WithSubclass(props: {
  living: Member[];
  fromLevel: number;
  toLevel: number;
  onClose: () => void;
  children: (end: ComponentChildren) => ComponentChildren;
}) {
  const [page, setPage] = useState<"main" | "subclass">("main");
  const close = (
    <button type="button" class="primary" onClick={props.onClose}>
      Continue
    </button>
  );
  if (page === "subclass") return <SubclassCard living={props.living} close={close} />;
  const next =
    reachesSubclass(props.fromLevel, props.toLevel) && props.living.length > 0 ? (
      <button type="button" class="primary" onClick={() => setPage("subclass")}>
        Next
      </button>
    ) : (
      close
    );
  return <>{props.children(next)}</>;
}

export function Results({ ctl, view }: { ctl: Game; view: View }) {
  const { run } = view;
  const phase = run.phase;
  if (phase.kind !== "results") return null;
  const { xp, fromLevel, toLevel } = phase;
  const living = run.party.members.filter((m) => m.alive);
  return (
    <WithSubclass
      living={living}
      fromLevel={fromLevel}
      toLevel={toLevel}
      onClose={() => ctl.closeResults()}
    >
      {(end) => (
        <div class="overlay">
          <div class="card results">
            <h2>Victory</h2>
            <p>
              The room is clear. <b>+{xp} XP</b>
            </p>
            <XpSummary run={run} />
            <LevelUpGains living={living} fromLevel={fromLevel} toLevel={toLevel} />
            {end}
          </div>
        </div>
      )}
    </WithSubclass>
  );
}
