---
name: balance-pass
description: Run one Maze Crawler balance pass item: tune a character kit, an
  enemy archetype, armor/weapons, or any combat number against the GDD
  kill-speed targets, using tools/balance_check.py. Use this whenever the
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
- Run `python3 tools/balance_check.py -q` and confirm it passes before you
  change anything, so new failures are clearly yours.

The GDD and the script are the source of truth for formulas; read them
rather than relying on memory, because they change often.

**Once M1 build step 4 lands**, the checks move to Vitest tests that read
`src/core/tuning.ts` and `balance_check.py` is retired (TECH.md). This
skill must then be rewritten around `tuning.ts` and the Vitest balance
tests. The script doesn't model pure or divine damage yet; add it the first
time an item uses them.

## 2. Model it in the scratchpad, not in the repo
Write the experiment as a scratch script that imports `balance_check` and
overrides what it needs (functions, knobs, sheet values), then calls
`run_checks()` and reads `FAILS`. Search small grids of candidate values
instead of guessing one. The real script changes only after approval.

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
- `tools/balance_check.py`: new knobs at the top with a comment pointing at
  the doc; new checks with failure messages that read as targets. Run
  `python3 tools/balance_check.py -q`, then delete `tools/__pycache__/`.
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
