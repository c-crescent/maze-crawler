# Handoff: Maze Crawler GDD

Last updated 2026-12-14. Read this first when picking the work back up.

## Where things stand

- The project was reset on 2026-12-13 ("Start over", `9ef55b9`). The old design is history only and should not be reused.
- The new GDD lives in `docs/gdd/`: a README (pitch, pillars, core loop, time model) and one file per system (`characters.md`, `combat.md`, `maze.md`, `items-economy.md`, `camp.md`, `ui.md`), plus `open-questions.md`.
- Commits so far: `3f2dd6b` (draft v0.1), `dc5e783` (1–7), `e59cb0b` (8a), `44faf7d` (8b gimmicks), `444a6bb` (8c skills), region themes (9).
- Uncommitted: the god-skill fill-out (enemy map, 6+6 for all 12). Ask before committing.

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
8. **The gods' mechanics: done for now** (fill-out to 6+6 god skills later).
   - **8a. Approved and committed.** Themes are Devotion, Umbra, Machina and Primal. Each character has a unique **passive gimmick** (god theme × class attribute) plus **god-themed skills** in its class pool. Twists are fixed and don't grow, and there's no party-makeup bonus. Starter gods: Str = Primal, Agi = Machina, Int = Devotion. Umbra is the late god.
   - **8b. Done (2026-12-14):** the 12 passive gimmicks, each approved one at a time. The strand for each character is in the table in `characters.md` ("Strand per follower").
   - **8c. First set done (2026-12-14):** skill structure in `combat.md` → Skills; 36 class skills (full 6+6) and 72 god skills (3+3 per character) in `skills.md`. Filling god skills out to 6+6 comes later.
   - **Held for 8b:** all settled (AL Pistoleer, AM Ironclad, AN Marrow, AO Augur).
9. **Region themes: done (2026-12-14).** Structure in `maze.md` → Region themes; all 6 themes (Mire, Foundry, Crypt, Wildwood, Sanctum, Abyss) in `regions.md`. Each has a both-sides rule, a fixed-role family, an elite modifier and a boss.
10. Engine / tech stack: deferred.

There's also a **Tuning** list in `open-questions.md`: values to set in play, not design questions.

## 8b order

1. Primal × Str: Hunger. **Approved 2026-12-14** (subclass name: Ravager). Written to `characters.md` → Gimmicks.
2. Machina × Agi: Guns. **Approved 2026-12-14** (Pistoleer). Settles held question AL. Gun rule added to `items-economy.md`.
3. Devotion × Int: Brands. **Approved 2026-12-14** (Zealot). Brands are typed skills; built-in ignite skill (noted in `combat.md`).
4. Umbra × Str: Rot (a cursed knight). **Approved 2026-12-14** (Obsidian).
5. Primal × Agi: Beasts. **Approved 2026-12-14** (Wildwalker). Forms Bear/Wolf/Stag as skills; enemy rows added to `combat.md`.
6. Machina × Int: Constructs. **Approved 2026-12-14** (Rustmancer). Turrets back row, automatons front, both targetable.
7. Devotion × Str: Protection. **Approved 2026-12-14** (Justiciar).
8. Umbra × Agi: Shadow. **Approved 2026-12-14** (Stalker). Blur: untargetable, crit + back-row reach out of Blur.
9. Primal × Int: Fate. **Approved 2026-12-14** (Augur). Wheel of Fate, 8 results. Settles AO.
10. Machina × Str: Machines instead of flesh. **Approved 2026-12-14** (Ironclad). Pressure → Vent/Overclock. Settles AM.
11. Devotion × Agi: Sacrifice. **Approved 2026-12-14** (Penitent). No ward; HP-cost skills.
12. Umbra × Int: Summons. **Approved 2026-12-14** (Marrow). Settles AN.

**8b is complete.** All 12 gimmicks are in `characters.md` → Gimmicks.

When each gimmick is approved, add it to `characters.md` (a new "Gimmicks" section).

## After 8

- All mechanics questions (1–9) are answered. **Now (designer's pick, 2026-12-14): the god-skill fill-out**, one character at a time in the 8b order, starting with the Ravager. The **enemy map** (20 skills giving enemy mechanics a player version or soft counter, 1–2 per character, cleanse = Zealot's Purify) is approved and recorded in `skills.md` → Later; each character's sheet includes its map skills. Ravager filled out. Pistoleer filled out. Zealot filled out. Obsidian filled out (her horse is flavor, and its own unit in Nightmare Steed). Wildwalker filled out (new skills change with forms). Rustmancer filled out. Justiciar filled out. Stalker filled out (has an execute that works on bosses at a lower threshold). Augur filled out. Ironclad filled out. Penitent filled out. Marrow filled out (she/her, per the designer). **The fill-out is done: 180 skills.** A consistency pass followed (renames: Cooldown Cycle, Surge Field, Brand of Wrath, Toll of Silence, Stalwart, Lucky Streak; new rules for allies, taunts, damage over time and Dread; Coolant Purge fires on its own when stunned or silenced). After that: narrative pass, Tuning list, engine (10).
- Then the narrative pass: the maze's goal or ending, names and lore for gods, classes and characters, backstories, bonds, and event writing.
- Engine choice is deferred. The time model in the README (fixed steps, catch-up capped at 10 minutes) is engine-neutral.

- **Tuning pass (designer's pick, 2026-12-14):** one item at a time, starting values to adjust in play. Order: 1 damage formula (done) → 2 armor K and evasion vs accuracy → 3 row targeting and back-row melee penalty → 4 gimmick numbers and flagged combos → 5 node frequencies → 6 Quartermaster, Waygate and prices. Tuning 2 done. Tuning 3 done. Tuning 4 written (haste is a direct cut capped at 75%, the designer's pick over the recommendation). Tuning 4 approved (Overclock capped at +50%). Tuning 5 approved (harsher mix: Fight 50%, Elite 15%, Rest 5%). Tuning 6 approved. **The Tuning list is done.** Next is the designer's pick: narrative pass, engine (10), or a full GDD revision.
- **Engine (10) decided 2026-12-14** and written to `gdd/tech.md`: TypeScript + Vite + Preact, pure deterministic sim core, Vitest + headless balance runner, vertical slice (Ravager, Pistoleer, Zealot, Obsidian; the Mire plus a Warden), GitHub Pages. **The designer said: don't build yet.** Committed.
- **Full GDD revision (2026-12-14):** stale wording fixed across all files; decisions: every cooldown cut counts as haste, Venom Blade is a bleed, root removed, Penitent takes other healing normally, Sanctum Bruiser renamed Temple Guard. New open questions 11–15 (status rules, enemy base stats, weapons and affixes, shrine/event/rest effects, 2× speed), asked **one at a time**. 11 resolved. 12 resolved. 13 resolved (any one-handed weapon can dual-wield at 50%; guns stay Pistoleer-only). 14 resolved. 15 resolved (2× after the first fall). **The revision is done**; all open mechanics questions (1–15) are resolved. Remaining: the narrative pass, or building (the designer said not to build until asked). Uncommitted.
- **Roadmap approved 2026-12-14** and written to `docs/ROADMAP.md`: 0.1 vertical slice → 1.0 release, narrative design and writing in 0.8–0.9. GitHub Actions deploys to Pages from 0.1 (for the designer to test); public link shared from 0.4. 0.1 plan agreed in chat (11 steps: scaffold+Actions, sim foundation, combat core, skills, Mire, maze loop, camp/onboarding, UI, saving, balance runner, tag). Decisions: unready node types are stubs marked "Not ready yet"; **Claude builds all of 0.1 in one go, then the designer reviews** (still ask before each commit/push); the designer must set Settings → Pages → Source = GitHub Actions. Mire Warden (the Drowned Titan) approved and written to regions.md. **0.1 built 2026-12-14, awaiting the designer's review** (uncommitted; ask before commit/push/tag). `npm test` 28/28, `npm run build` OK, checked in headless Chromium (desktop + phone). Open items for the designer:
  - **Balance:** first fall at ~5 min, level ~8 (target 15 min, level 10). After run 1 the party never falls (depth ~66 in 2 h): attributes (+2 power per point, 4 points/level) outscale the +50%/tier enemy steps. Tuning is roadmap 0.7, but 0.1 testers will notice. **DR a: left for 0.7**, with a tester note in the Camp tab. DQ b: committed locally, not pushed, not tagged. DS b: going through the placeholders one at a time. Decided: DT a (enemy crit flat 5%, in combat.md); DU d (XP per won fight: 150/300/600/1,500 × depth factor, in characters.md); DV d (travel 3–4 s, in maze.md); DX d (item requirement flat 10 in its attribute, Rare +5, Epic +10, tier doesn't matter; in items-economy.md). DY b (party wand/staff basic attacks are magic but evadable; combat.md). DZ a (net haste/slow also scales the basic attack interval; combat.md). EA c (fights at 300 s are a loss, no escalation; combat.md Time limit). EB a (mid-fight save restarts the fight, fresh roll; tech.md). EC a (Deadly Rhythm reworded: +3% haste per crit for 4 s, up to 10 stacks; skills.md). ED a, EE a (first-run Warden ends region 2; any run-1 fall counts as the first fall; maze.md). EF b (forks fully blind; hints in 0.5 reveal the first room; maze.md). EG a (fallen members rise after a won fight with the post-fight heal; combat.md). EH a (Scrap counted from 0.1: 1/2/4/8 by rarity × item tier; Discard became Salvage; items-economy.md). EI b (Mire numbers accepted, Mire Mother softened: Flood 1.0/stack, Leech cap 6 enemies; all in regions.md). EJ d (Flood starts below 30% HP). EK c+d (boss multipliers now ×6 HP, ×1.5 damage; combat.md). All placeholders reviewed; these changes are uncommitted.
  - **Placeholders I chose (not in the GDD):** enemy crit 5%; XP per enemy 50 × depth factor (elite ×3, boss ×10, Warden ×20); travel 6–8 s per node; item requirement 10 × depth factor; Int weapons' basic attacks are magic; haste also speeds basic attacks; stalemate escalation after 180 s; a mid-fight save restarts that fight; Deadly Rhythm cuts cooldowns directly; first-run Warden ends the 2nd region; forks show each path's first node; fallen members get back up after a won fight with the post-fight heal; salvage just deletes items until Scrap exists (0.2); the Mire Mother's Flood and the Titan's Toxin tick at 1.5 × depth factor per stack; Leech Swarm and Bloater stats.
  - **Pulled forward from 0.6:** 2× speed after the first fall, a phone-friendly layout, the `(!)` title + favicon marker, the catch-up summary (all small).
- **0.1 implementation revision (2026-12-14, designer's request):** code audited against the GDD. Fixed (uncommitted, tests 31/31): Deep Ward's +25% now fills at fight start; Thick Hide's +15% max HP now counts (HP carries between fights as a share of max HP); Dominion's −15% armor also reaches enemies that join mid-fight; the "while you were away" summary adds up repeated catch-ups in a hidden tab. Balance re-run (seeds 1–3): run 1 falls at 2.5–4.3 min, level 5–8, and 2 of 3 seeds fall to the Mire Mother at depth 1 before the scripted Warden; run 2 reaches depth ~93 in 2 h. Questions EL–ES all answered **a** and built (tests 35/35), GDD updated: EL the scripted first run repeats until the first fall (maze.md, camp.md); EM timed boss abilities are skills, so Leech Call and Engulf can be silenced, slowed and delayed by Toll (combat.md Status effects, regions.md); EN twin volley only with a gun in each hand (characters.md, items-economy.md); EO a chosen path shows its rooms (maze.md); EP Gnash's +3 Hunger comes from its bites (skills.md); EQ overflow loot is still salvaged; ER 2% Shard per Fight/Elite from tier 3 (items-economy.md); ES skill-use rules written to combat.md → Skill use. Uncommitted; ask before committing.
- **Balance tooling (ET a, 2026-12-14):** built and described in `gdd/tech.md` → Balance tooling. Every system starting value moved to `src/sim/tuning.ts` (simulation verified identical by a before/after fingerprint); `npm run balance` now plays with a sensible policy (builds, gear upgrades, salvage) and prints targets, runs, fights, party sources, threats and caps; `--set` overrides any value. Tests 41/41. First report (8 games × 3 runs): first fall 4.7 min at level 8 (target 15 min, level 10); 88% of first falls at the scripted Warden; level-1 4-enemy fight 17.4 s (target met); fights only 37% of run time once overleveled; Gold 81 and Shards 13.8 per tier-1 region (met); **region shape gives 8 rooms before the boss, 3.9 Fights and 0.96 Elites, against the GDD's about 9 rooms, 4–5 Fights and 1–2 Elites**; Ravager does 65% of the party's damage, Pistoleer 8%. Uncommitted; ask before committing.
- **EU a (2026-12-14):** a region has 2–3 regular forks (a 3rd one 1 time in 3, `maze.thirdForkChance` in tuning.ts), so 8 or 11 rooms before the boss, about 9 on average (maze.md → Node frequencies). Also fixed: the room after a fork could be an Elite right after a path ending in an Elite. Re-run: 9.0 rooms, 4.5 Fights (targets met), 0.98 Elites (just under the 1–2 target, because of the no-two-Elites rule); first fall 5.1 min at level 9, all 8 at the scripted Warden. Uncommitted, together with the balance tooling.
- **EV a (2026-12-14):** Elite 15% → 18%, Fight 50% → 47% so the table still totals 100% (maze.md → Node frequencies). Measured: 1.14 Elites, 4.4 Fights, 9.0 rooms per region; tier-1 Gold rose to 90, the top of its 75–90 target. Committed locally with the balance tooling and EU (not pushed).
