# Tech

Decided 2026-12-14 (open question 10). In use since 0.1.

## Stack

- **TypeScript + Vite + Preact.** Small, typed, and it builds to static files.
- No game engine: the game is text and icons (see [README](README.md)), so the hard part is the simulation, not rendering.

## Architecture

- **A pure simulation core, kept apart from the UI.**
  - It runs the fixed-step time model (see [README](README.md#time-model)) and is **deterministic**, with a **seeded random number generator**, so catch-up gives the same result as live play.
  - The UI only reads the simulation's state and sends the player's decisions at decision stops.
- **Content is typed data:** skills, gimmicks, enemies, regions and items are data files checked by the TypeScript compiler.
- The same core runs **headless** for tests and balance.

## Testing and balance

- **Unit tests** (Vitest) for the formulas: damage, armor and evasion, targeting, stacking limits.
- **A headless balance runner** that plays thousands of automated fights per party and tier, to check the starting values in play. Examples: the first fall at about 5 minutes, the haste cap, the combos kept in Tuning 4.

### Balance tooling (ET a, built in 0.1)

- **One tuning file**, `src/sim/tuning.ts`, holds every system starting value: scaling, combat, attributes, levels, recovery, rewards, economy, item bases, node chances, enemy stats and every Lowmere number. Skill and gimmick numbers stay next to their text in `src/content`, so the two can't drift apart.
- **`npm run balance`** plays whole games headless and prints a report:
  - **Targets:** the GDD's numbers checked as pass or fail (first fall at about 5 minutes and level 9, a level-1 fight of 15–20 s, Gold and Shards per region, rooms per region, the 300 s limit; from 0.7 also the second run's length and, with `--parties`, how two more mixed parties compare). The pass ranges around "about" values are the runner's tolerance.
  - **Runs:** depth, level, minutes, and where the party fell.
  - **Normal fights around each Warden** (0.7): how long fights take early, midway and late in each tier.
  - **Lab by level** (0.7): each character's damage share at levels 15, 30 and 45.
  - **Fights** by type and tier: count, win rate, typical and long durations, time-limit losses.
  - **Party:** each member's damage share, damage, healing and ward per second, damage taken, deaths, and which skills the numbers come from.
  - **Threats:** which enemies deal the damage and which kill party members.
  - **Caps:** how close the haste, "deals less" and "takes less" totals come to their caps, and how often the caps bind.
- **Options:** `--games`, `--runs`, `--seed`, `--minutes` (run cap), `--set path=value` to try any tuning value without editing code (`--list` shows every path), `--json` to save every number, `--policy naive` for the old way of playing, `--parties` (0.7) to also play two more parties, so all 12 characters are in one and each party has every attribute, `--contribution` (0.7) to only measure what each character adds to a party (characters.md → Balance), checked at level 35 against the goal, `--builds <character>` (0.7) to look for a better test build for one character, one swap at a time (it only reports).
- **How the runner plays (policy "sensible"):** a fixed build per character (in `tools/balance/policy.ts`), the best tier of the same item in each gear slot, salvage for anything nobody can use, upgrades bought from merchants, useless affixes rerolled (0.7), random paths at forks, always fight, points by preset, Umbra shrine as soon as it's affordable.

## First playable build (vertical slice)

- A **simple camp**.
- The **3 starting characters** (Ravager, Pistoleer, Inquisitor) **plus the 4th** (the Obsidian, from the Umbra shrine's first level), each with full class and domain skills.
- **One region theme** (Lowmere), plus a **Warden**.
- Forks, nodes, decision stops and level-ups.
- Basic gear drops.
- Saving, with text export and import.
  - A fight in progress isn't saved. On load, the party **restarts that fight** from its pre-fight HP, with a fresh enemy roll.

## Hosting

- **GitHub Pages** (free and static), deployed by a **GitHub Actions** workflow on every push to `main`, from 0.1 on (see [ROADMAP.md](../ROADMAP.md)).
