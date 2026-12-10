---
name: balance-pass
description: Run one Maze Crawler balance pass item: tune a character kit, an
  enemy archetype, armor/weapons, or any combat number against the GDD
  kill-speed targets, using src/core/tuning.ts and the Vitest balance tests.
  Use this whenever the
  designer asks to balance, tune, retune, rework, or "put numbers on" a kit,
  ability, stat, armor, enemy, or formula, says "next balance item", or
  picks something from the HANDOFF balance pass list (e.g. Obsidian's Hunger
  and Devour, Rustmancer scrap, the other 9 characters' base abilities, or
  replacing the M1 weapon crit/hit stand-ins), even if
  they don't say "balance pass".
---

# Balance pass

One item at a time: model it, show the designer a full draft with numbers,
get explicit approval, then write the docs, the script checks, and the log.
The designer decides; Claude does the math and lays out options.

## 1. Load the context
- `docs/HANDOFF.md`: "Rules the designer has set", "Balance check" (past
  decisions; later entries supersede earlier ones), "Next steps" item 2,
  and the leftover items list.
- The item's sheet in `docs/characters.md`, and the GDD sections it touches:
  §4 (stats, HP), §5 (combat math, spell power, AP), §8 (weapons, armor),
  §9 (enemy baselines and **kill-speed targets**).
- Run `npm run balance` and confirm it passes before you change anything,
  so new failures are clearly yours. It runs `tests/balance.test.ts` and
  prints the per-band tables (damage and hits to kill).

- Run `npm run sim` for the battle simulation (`tests/support/simBot.ts`):
  a naive and a smart bot play whole M1-trio battles at levels 1/3/5/8 and
  report win rate, party HP lost, deaths, rounds, and the Ironclad's
  Pressure. Targets (designer, HANDOFF "Difficulty"): wins about 90% or
  better and at most 40% HP lost in the correct band; a real player lands
  between the bots. Judge changes that move damage, HP, AP, enemy counts or
  enemy turns with it, and import `simulate` in a scratch test to compare
  candidates (change `TUNING` fields, then set them back).

Where the numbers live:
- `src/core/tuning.ts`: every knob and sheet (stats, growths, weapons,
  armor, enemy archetypes, statuses, kits), each with a comment pointing at
  its doc.
- `src/core/battle/units.ts` (sheets → units, spell power, armor defense,
  forms) and `src/core/battle/math.ts` (attack and spell numbers: hit, crit,
  triangle, divine, Unflinching, cover). This is the game's real combat code,
  not a model of it.
- `tests/balance.test.ts`: the GDD worked examples, the §4 framework, and
  the §9 kill-speed targets per band.

The GDD and the code are the source of truth for formulas; read them rather
than relying on memory, because they change often. Pure and divine damage
are modeled (`spellNumbers` kinds); kits are in `src/core/battle/actions.ts`.

## 2. Model it in the scratchpad, not in the repo
Write the experiment as a scratch Vitest file that imports the real code
(by absolute path, e.g. `/home/v/maze-crawler/src/core/battle/math`) and tries
candidates on copies: build units with `characterUnit` / `enemyUnit`, change their stats,
weapon power, or armor on the copy, and read `attackNumbers` /
`spellNumbers` / `hitsToKill`. Search small grids of candidate values
instead of guessing one, and print a table with `console.log`. Keep the file
in the scratchpad; Vitest only runs files under `tests/`, so copy it to
`tests/zz-scratch.test.ts`, run `npx vitest run tests/zz-scratch.test.ts
--silent=false`, and delete the copy right after. TUNING is a plain object:
a scratch test may change a field and set it back. Neither `tuning.ts` nor
the tests change until approval.

- **Keep every existing check passing.** If a change breaks one, that's a
  cost to show the designer, not a check to quietly drop or loosen.
- **When nothing passes**, find out which constraint blocks every candidate
  (count the failures across the grid, or split enemy→party damage from
  party→enemy HP). Explain the structural reason in plain words. It usually
  leads to a better option than relaxing a target.
- **New mechanics need new checks**: write down what the designer's intent
  means in numbers (e.g. "Casters counter the Ironclad" → Casters kill him
  in fewer hits than any physical regular) and test that too.

## 3. Present the draft
Follow the designer's format:
- **The full text** that would go in each file (sheet lines, GDD rows,
  tables), with anything Claude invented marked _draft_ or _TBD_.
- **Results tables per band** (1–4): damage and hits to kill for the
  matchups that matter.
- **Costs and trade-offs**: what got worse, what else moved.
- **Lettered questions** (continue the letters from earlier in the
  conversation), each with 2–3 options; the first is "(Recommended)" with a
  one-line reason. Say that unanswered questions get the recommended option.
- **The approval question in its own last paragraph**, naming each change
  and its file in plain words.

## 4. Answers are not approval
When the designer answers the questions, apply the answers (and the
recommended option for any they skipped, saying so), then present the
**final version** and ask for approval again. Write only after an explicit
"approved" or equivalent. If they redirect ("Vigor should only give HP"),
re-model from step 2.

## 5. Write it (after approval only)
- Docs: the sheet in `characters.md`, the GDD sections, and `docs/TECH.md`
  if the item is in M1 scope (the trio: Ironclad, Feral, Marrow).
- `src/core/tuning.ts`: the new or changed knobs, each with a comment
  pointing at the doc (mark stand-ins PLACEHOLDER). A new mechanic may need
  code in `src/core/battle/` too; keep the core pure (no DOM, no
  `Math.random`).
- `tests/balance.test.ts`: new checks whose names read as targets (e.g.
  "Casters kill the Ironclad in fewer hits than any physical regular").
  Run `npm run balance`, then `npm run check` (typecheck, Biome, every test,
  build).
- `docs/HANDOFF.md`: a "Balance check" entry (the decision, the numbers,
  what was considered and dropped, and the designer's words for key calls);
  strike through the item in "Next steps" or the leftover list.
- **Consequences found while writing** (stale text elsewhere, a claim that
  is no longer true) become new lettered questions in the report. Don't
  fix them unapproved.
- Don't commit unless asked; commits go on main, never pushed.

## 6. Report
List what changed in each file, confirm the checks pass, raise the
consequence questions, and name the next item on the balance list. Then stop.

## Order
Mechanics first. Bonds, conflicts, and concrete character narrative come
last; if a balance item drifts into story, park it.
