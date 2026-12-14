# Tech

Decided 2026-12-14 (open question 10). Nothing is built yet.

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
- **A headless balance runner** that plays thousands of automated fights per party and tier, to check the starting values in play. Examples: the first fall at about 15 minutes, the haste cap, the combos kept in Tuning 4.

## First playable build (vertical slice)

- A **simple camp**.
- The **3 starting characters** (Ravager, Pistoleer, Zealot) **plus the 4th** (the Obsidian, from the Umbra shrine's first level), each with full class and god skills.
- **One region theme** (the Mire), plus a **Warden**.
- Forks, nodes, decision stops and level-ups.
- Basic gear drops.
- Saving, with text export and import.
  - A fight in progress isn't saved. On load, the party **restarts that fight** from its pre-fight HP, with a fresh enemy roll.

## Hosting

- **GitHub Pages** (free and static), deployed by a **GitHub Actions** workflow on every push to `main`, from 0.1 on (see [ROADMAP.md](../ROADMAP.md)).
