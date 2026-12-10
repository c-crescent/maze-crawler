/**
 * The rusted gate (TECH.md; GDD §6): pick who tries, with each one's % shown
 * and the best marked, then confirm; or walk away. After the roll, a saved
 * outcome card (designer, 2026-12-10) shows the roll, and on a success the XP
 * and any level-up.
 */

import { useState } from "preact/hooks";
import type { Game, View } from "../app/game";
import { GATE_TEXT } from "../content/gate";
import { characterStats } from "../core/battle/units";
import { gateOdds } from "../core/run/event";
import { type CharacterId, TUNING } from "../core/tuning";
import { cap, LevelUpGains, STAT_NAMES, WithSubclass, XpSummary } from "./Results";

export function GateEvent({ ctl, view }: { ctl: Game; view: View }) {
  const [picked, setPicked] = useState<CharacterId | null>(null);
  const { run } = view;
  if (run.phase.kind !== "event") return null;
  const g = TUNING.gate;
  const level = run.party.level;
  const living = run.party.members.filter((m) => m.alive);
  const odds = new Map(living.map((m) => [m.id, gateOdds(m.id, level)]));
  const best = Math.max(...odds.values());
  const pickedOdds = picked ? odds.get(picked) : undefined;

  return (
    <div class="overlay">
      <div class="card results event">
        <h2>{GATE_TEXT.title}</h2>
        <p>{GATE_TEXT.intro(run.maze.gate.dir)}</p>
        <p class="hint">
          {STAT_NAMES[g.stat]} check, {cap(g.tier)} · one try
        </p>
        <ul class="outcomes">
          <li>Success: the gate opens as a shortcut, +{g.xp} XP for the party</li>
          <li>Failure: the one who tries loses {g.failHp} HP, which can kill</li>
          <li>Walk away: no roll, and you can come back</li>
        </ul>
        <h3>Who tries?</h3>
        <div class="attempters">
          {living.map((m) => {
            const pct = odds.get(m.id) ?? 0;
            return (
              <button
                key={m.id}
                type="button"
                class={`attempter ${picked === m.id ? "picked" : ""}`}
                aria-pressed={picked === m.id}
                onClick={() => setPicked(m.id)}
              >
                <b>{cap(m.id)}</b>
                <span>
                  {STAT_NAMES[g.stat]} {characterStats(m.id, level)[g.stat]}
                </span>
                <span class="odds">{pct}%</span>
                {pct === best ? <span class="tag">best</span> : null}
                {m.hp <= g.failHp ? <span class="warn">{m.hp} HP: a failure kills</span> : null}
              </button>
            );
          })}
        </div>
        <div class="confirm-row">
          <button
            type="button"
            class="primary"
            disabled={!picked}
            onClick={() => picked && ctl.dispatch({ type: "AttemptCheck", member: picked })}
          >
            {picked ? `${cap(picked)} tries (${pickedOdds}%)` : "Pick who tries"}
          </button>
          <button type="button" onClick={() => ctl.dispatch({ type: "WalkAway" })}>
            Walk away
          </button>
        </div>
      </div>
    </div>
  );
}

export function GateOutcome({ ctl, view }: { ctl: Game; view: View }) {
  const { run } = view;
  const phase = run.phase;
  if (phase.kind !== "outcome") return null;
  const living = run.party.members.filter((m) => m.alive);
  const who = cap(phase.member);
  const hpNow = run.party.members.find((m) => m.id === phase.member)?.hp ?? 0;
  return (
    <WithSubclass
      living={living}
      fromLevel={phase.fromLevel}
      toLevel={phase.toLevel}
      onClose={() => ctl.dispatch({ type: "CloseOutcome" })}
    >
      {(end) => (
        <div class="overlay">
          <div class="card results">
            <h2>{phase.success ? "Success" : "Failure"}</h2>
            <p class="hint">
              {who} tries {STAT_NAMES[phase.stat]}: rolled {phase.roll}, needed {phase.odds} or
              less.
            </p>
            {phase.success ? (
              <>
                <p>{GATE_TEXT.opened(run.maze.gate.dir)}</p>
                <p>
                  <b>+{phase.xp} XP</b>
                </p>
                <XpSummary run={run} />
                <LevelUpGains living={living} fromLevel={phase.fromLevel} toLevel={phase.toLevel} />
              </>
            ) : (
              <>
                <p>
                  {GATE_TEXT.held}{" "}
                  {phase.died
                    ? `${who} loses ${phase.hpLost} HP and dies.`
                    : `${who} loses ${phase.hpLost} HP (${hpNow + phase.hpLost} → ${hpNow}).`}
                </p>
                {living.length === 0 ? <p>No one is left standing.</p> : null}
              </>
            )}
            {end}
          </div>
        </div>
      )}
    </WithSubclass>
  );
}
