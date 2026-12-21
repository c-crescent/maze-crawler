# Handoff: Maze Crawler

Last updated 2026-12-21. Read this first when picking the work back up.

## Where things stand

- **The game is built and playable** (TypeScript, Vite, Preact): 12 characters, 6 regions, the camp, the Codex. Latest version **0.8.1** (2026-12-16: item names from affixes).
- **0.1–0.8 are done and approved** ([ROADMAP.md](ROADMAP.md)). **0.9 is in progress:** skill management and the UI review below; the narrative writing is next.
- **Design docs:** `docs/gdd/` (one file per system), `docs/drafts/` (affix and affix-name reference), `docs/ROADMAP.md`, `docs/mockups/` (HTML samples for the 0.9 UI work). The GDD describes the design as built; this file holds only the working state.
- **Checks:** `npx vitest run`, `npx tsc --noEmit`, `npm run build`, `npm run balance` (options in [tech.md](gdd/tech.md#balance-tooling)). Standard full run: `--games 8 --runs 3 --minutes 240 --parties` at seeds 1, 101 and 201.
- **Pushing:** the designer pushes, and a push to `main` deploys to GitHub Pages.
- **History:** the full decision log of 0.1–0.8 (every lettered question and answer, the balance measurements, the naming sheets) was pruned from this file on 2026-12-21. Code comments still cite its codes (`FA b`, `U2`, `Q5 d`…); look them up with `git show f62d7b5:docs/HANDOFF.md`. What shipped is in [CHANGELOG.md](../CHANGELOG.md).

## 0.9: skill management (in progress)

Approved 2026-12-16 (designer: "all a"). Samples: https://claude.ai/artifact/SggLb7HEFRiL1KjFdRTQ7r (private to the designer).

- **L1 a:** slots on top, all the character's skills below as cards. **L2 a:** every skill is visible from level 1, and locked slots can be planned; a planned skill turns on when its slot opens. **L3 a:** a percent is followed by its result before enemy armor, "250% (185)". **L4 a:** passives show what they change for this character.
- **M1 a:** a boss card shows the boss's abilities only once you've met that boss, like the Codex. **M2 a:** every maze stop gets the new style, including shrine offerings, merchants, finds, full pack and defeat.

**Steps, one at a time with the designer's OK before each:**
1. The new Skills tab: icons, tags, "waits for" lines, filters, reordering (`src/content/skillInfo.ts`, `src/ui/SkillsTab.tsx`). **Done** (2026-12-16).
2. Planning ahead: skills in locked slots (`setSkill` refuses them today).
3. Real numbers in all skill texts, with tests against real hits. Also the Ravager gimmick text: it says "15% lower", but code and GDD are 15% higher.
4. The level-up card: styled attribute picker, "Take back" a point until Go on (to confirm before step 4), and the new slot.
5. Maze stops in the same style, with the party's HP in view.
6. GDD, CHANGELOG, version.

Not included: changing skills in combat (its own 0.9 item).

## 0.9: UI review (in progress, 2026-12-17)

Done and approved, rules in [ui.md](gdd/ui.md), **not in the CHANGELOG yet** (skill management step 6):

- **Small fixes** (commit `ad9356f`): red ally deaths in the log, phone Tent arrows, gold dot on upgrades, text contrast, wrapping item stats.
- **Gear comparison** (GC1–GC4 a): `src/sim/compare.ts`, `src/ui/Compare.tsx`.
- **Compact Pack** (PK1 a, PK2 c, PK3 d, PK4 d, PK5 a, PK6 a): `PackPane` in `src/ui/App.tsx`, the identity block in `CharacterSheet.tsx`.
- **Phone fights** (PF1–PF5 a): `CompactCard` and `SummonChip` (`src/ui/Cards.tsx`), `FoeArea` and the slim header (`src/ui/MazeView.tsx`), `usePhone.ts`.
- **Defeat summary** (DS1–DS6 a): `src/sim/defeat.ts` (+ test), `src/ui/DefeatCard.tsx`, `RunState.tally` and `GameState.lastDefeat` (no save version change). It listens through `Battle.observer`; the balance tools replace it with their own listener, so their defeats have no details.

**Next, not started:** log filters.

## 0.9: narrative writing (next)

Event, shrine and region text, Codex lore, the beats and the last line, bonds and conflicts; the build items are in [narrative.md](gdd/narrative.md#build-items-for-09).

## Notes for the code

- **Internal ids keep their working names** (`zealot`, `mire`, `bogBrute`, the `god` field and so on). The Codex stores enemies by name, so `save.ts` (`RENAMED_ENEMIES`) moves old names to new ones on load.
- **Per-character dials:** `characters.<id>.dmg` in the tuning is applied by `hero.ts` for everyone; don't apply it again in a character's hooks. The Mend code reads `heal` for any character.
- **Balance runner:** the starters keep their old builds until the first fall (`FIRST_RUN_BUILDS`), so the scripted first Warden still wins. The lab's `Pool` uses cores − 2 workers, so it's slow on 4 cores; `contributionLab(run, { info: [] })` skips levels 20 and 45.
- **Item names:** Gear tab rows grow instead of a fixed height; the tier tag shows from tier 2; logs and dropdowns write the tier as "(tier 2)".

## How the designer works

- Ask design questions as **lettered options**: a recommendation plus 4 alternatives, a–e, with the full text being reviewed pasted above them. Prefix the letters per topic (for example GC1, PK2). Free answers are welcome.
- When the designer answers a menu with their own words, the options they named are replaced with their words; the rest are kept.
- **Never move on without explicit approval.** Answering the questions isn't approval. After writing the answers in, show the result and ask "Do you approve …, so we can move on to …?"
- **Never commit without explicit approval** for that change. (A Stop hook in this environment asks for a commit and push after each change; check with the designer which they want.)
- If an answer is ambiguous (for example numbers that could match two question sets) or conflicts with an earlier decision, ask instead of guessing.
- **Always list the gaps Claude filled**, and mark Claude's own text "to approve" until approved.
- **Mechanics before narrative.**
- **Gods and myth echoes:** few Greek and Norse; more from Asia (Indian, Persian, Vietnamese, Chinese, Japanese). The designer passed on name echoes (Hephaestus for Hephaion, Bhaga for Bhagya, Ashur for Ashur).
