# Handoff: Maze Crawler GDD

Last updated 2026-12-13. Read this first when picking the work back up.

## Where things stand

- The project was reset on 2026-12-13 ("Start over", `9ef55b9`). The old design is history only and should not be reused.
- The new GDD lives in `docs/gdd/`: a README (pitch, pillars, core loop, time model) and one file per system (`characters.md`, `combat.md`, `maze.md`, `items-economy.md`, `camp.md`, `ui.md`), plus `open-questions.md`.
- Commits so far: `3f2dd6b` (draft v0.1) and `dc5e783` (open questions 1–7 settled).
- **Uncommitted, but approved:** open question 8a: the god themes, strands and strand per follower, and replacing the God A–D placeholders with theme names. These touch `characters.md`, `camp.md` and `maze.md`. Ask the designer before committing.

## How the designer works

- Ask design questions as **lettered options**, with the full text being reviewed pasted above them. Free answers are welcome.
- **Never move on without explicit approval.** Answering the questions isn't approval. After writing the answers in, show the result and ask "Do you approve …, so we can move on to …?"
- **Never commit without explicit approval** for that change.
- **Mechanics before narrative.** Names, lore, backstories, bonds and the maze's goal or ending come last.
- If an answer is ambiguous or conflicts with an earlier decision, ask instead of guessing. Point out every place you filled a gap yourself.
- When the designer answers a menu of options with their own words, the options they named are replaced with their words. The rest are kept.

## Open questions

From `docs/gdd/open-questions.md`:

1–7. Resolved (recruitment, time model, recruit hints, changes during a run, decision stops, numbers, Forge).
8. **The gods' mechanics: in progress.**
   - **8a. Approved (uncommitted).** Themes are Devotion, Umbra, Machina and Primal. Each character has a unique **passive gimmick** (god theme × class attribute) plus **god-themed skills** in its class pool. Twists are fixed and don't grow, and there's no party-makeup bonus. Starter gods: Str = Primal, Agi = Machina, Int = Devotion. Umbra is the late god.
   - **8b. Current step:** design the 12 passive gimmicks, one character at a time, each approved before the next. The strand for each character is in the table in `characters.md` ("Strand per follower").
   - **8c. Next:** class skill pools, plus the god-themed skills.
   - **Held for 8b:** how guns work for Machina (old AL), what "machines instead of flesh" means in play (AM), how Umbra's summons work in combat (AN), and how Primal's Fate works (AO).
9. Region themes: 6–8 themes and their enemy families.
10. Engine / tech stack: deferred.

There's also a **Tuning** list in `open-questions.md`: values to set in play, not design questions.

## 8b order

1. Primal × Str: Hunger. **Sheet sent, waiting for answers** (below).
2. Machina × Agi: Guns
3. Devotion × Int: Brands
4. Umbra × Str: Rot (a cursed knight)
5. The rest in shrine-unlock order: Primal Agi (Beasts), Machina Int (Constructs), Devotion Str (Protection), Umbra Agi (Shadow), Primal Int (Fate), Machina Str (Machines instead of flesh), Devotion Agi (Sacrifice), Umbra Int (Summons).

When each gimmick is approved, add it to `characters.md` (a new "Gimmicks" section).

## Pending: Character 1 sheet (as sent, unanswered)

> **Passive: Hunger** (draft)
> - Gains **1 Hunger** each time they **deal or take a hit**.
> - Each stack gives **+3% physical power**. The maximum is **10 stacks**.
> - At the maximum, their next skill becomes a **Feast**: it spends all stacks, deals **+10% damage per stack** spent, and **heals for 20%** of the damage dealt.
> - Between fights, half the stacks fade (rounded down).
> - **Str tie-in:** every **20 Str** raises the maximum by 1.
>
> **Role:** front-liner who starts slow and gets stronger as the fight goes on. Taking hits feeds the hunger, and the Feast's heal keeps them standing.
>
> **Themed skills** draw on all 4 Primal strands, including Wild regen. They're designed in 8c.

- **A. What builds Hunger?** a. Dealing and taking hits (draft). b. Dealing hits only. c. Kills only.
- **B. What happens to stacks between fights?** a. Half carry over (draft). b. They reset every fight. c. All carry over until spent.
- **C. How is Hunger spent?** a. An automatic Feast at the maximum (draft). b. Never spent: a pure power ramp. c. The passive only builds, and certain Primal skills spend it.
- **D. What does Str do for Hunger?** a. Raises the maximum (draft). b. Raises the bonus per stack. c. Each stack also gives armor.
- **E. Starting numbers?** a. Use the drafts. b. Stronger but harder to fill. c. Weaker but faster.

## After 8

- 8c skill pools, then 9 region themes.
- Then the narrative pass: the maze's goal or ending, names and lore for gods, classes and characters, backstories, bonds, and event writing.
- Engine choice is deferred. The time model in the README (fixed steps, catch-up capped at 10 minutes) is engine-neutral.
