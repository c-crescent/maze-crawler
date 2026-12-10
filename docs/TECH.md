# Maze Crawler — Technical Plan

> Status: DRAFT, waiting for the design pass. No code is written until the
> open systems in "Design pass" below are settled. See GDD §12 and §13.

## Stack
- TypeScript + Vite, Phaser 3 (maze and battle grids), HTML/CSS overlays
  (menus, forecasts, initiative timeline), Vitest for tests.
- Browser on desktop and mobile from day one; touch first (tap to select,
  tap to confirm, no hover-only info, readable on portrait phones).

## Architecture
The game is a function: `apply(state, command) → { newState, events }`.
- **Core** (`src/core/`) is pure TypeScript with no Phaser or DOM. All rules
  live here and are unit-tested.
- **State** is plain, serializable data, and the seeded RNG's state is part of it.
  - *Suspend save* writes the state out, so a reload can't reroll an outcome.
  - *Rewind* restores an earlier state snapshot; the battle's RNG stream position is part of the snapshot, so the same actions in the same order give the same results.
  - *Forecasts* run the same rules on a copy of the state, so the shown numbers
    are always the real ones.
  - *Tests* replay a seed plus a command list and check the result.
- **Render and UI** only read the state and animate the returned `events`.
  They never change the rules.
- **Content** (characters, enemies, rooms, events) is TypeScript data files,
  type-checked so a typo fails the build.
- **Tuning:** every placeholder number lives in `src/core/tuning.ts`, marked
  as a placeholder, so balance changes touch one file.

## Folder layout
```
src/
  core/
    rng.ts         seeded RNG
    tuning.ts      all placeholder numbers
    types.ts       RunState, BattleState, Unit, Room…
    commands.ts    player actions as data
    maze/          generation, movement, fog + adjacent peek, threat clock
    battle/        grid, initiative, AP, actions, triangle, counters,
                   forecast, intents, enemy AI, objectives
    checks/        skill-check odds and rolls
    progress/      XP, level-ups, stat growths, checkpoints (subclass pick)
    run/           run flow: start → room → result → win/lose
  content/         characters, enemies, rooms, event text
  render/          Phaser scenes: MazeScene, BattleScene
  ui/              timeline, forecast panel, event dialog, screens
  app/             bootstrap, screen routing, suspend save (localStorage)
tests/
```

## M1 scope
- **Characters:** Ironclad, Feral, Marrow, simplified (signature mechanic,
  one subclass each, no talents):
  - Ironclad → **Juggernaut** (Pressure-scaled armor, vents knock enemies
    into walls and hazards)
  - Feral → **Skinchanger** (bear, wolf, stag; the stag carries the starters'
    only healing)
  - Marrow → **Dreadlord** (close-range minions, proximity buffs)
- **Progression:** XP and level-ups with stat growths on every level;
  checkpoints every 5 levels. Level 5 = **subclass pick**. Growth mode:
  **Fixed** only. Talent checkpoints
  (10, 15, 20…) are left out of M1.
- **Maze:** tiny generated room grid, 4-way movement, fog with adjacent peek,
  corruption tick per move. Hunter is a stub.
- **Battle:** initiative timeline, AP, move/attack, force triangle,
  forecasts, counters once per round, locked enemy intents, the full
  status-effect list (GDD §5). Objective: defeat all.
- **One skill-check event**, with shown % odds.
- **Win and lose screens; suspend save.**
- **Left out:** rewind (supported by the architecture), battle fog, talent
  checkpoints, loot, recruits, Goals, the Hunter battle, real art.

## Build order
1. Tooling: project builds, empty Phaser canvas on desktop and phone, tests run.
2. Core skeleton: RNG, state types, command loop, save/load.
3. Maze: generation, movement, fog, corruption tick.
4. Battle rules.
5. Battle screen: rendering and touch overlays.
6. Progression: XP, levels, level-5 subclass checkpoint.
7. One skill-check event.
8. Win and lose screens; suspend on quit.

## Design pass (must be settled before code)
1. ~~Combat math~~ _Done 2026-12-10, in GDD §5._
2. ~~AP economy~~ _Done 2026-12-10, in GDD §5._
3. ~~Initiative~~ _Done 2026-12-10, in GDD §5._
4. ~~Skill checks~~ _Done 2026-12-10, in GDD §6._
5. ~~Maze generation~~ _Done 2026-12-10, in GDD §6 (M1 uses a 5×5 grid)._
6. ~~Corruption and the Hunter~~ _Done 2026-12-10, in GDD §6._
7. ~~Status effects~~ _Done 2026-12-10, in GDD §5._
8. ~~XP curve, stat growths, level cap~~ _Done 2026-12-10, in GDD §4._

**The design pass for M1 is complete (items 1–8).** Only item 9 remains, and
it isn't needed for M1.
9. Later, not M1:
   - 9a. ~~Recruiting~~ _Done 2026-12-10, in GDD §6._
   - 9b. ~~Run curses~~ _Done 2026-12-10, in GDD §4._
   - 9c. ~~Rewind~~ _Done 2026-12-10, in GDD §12._
   - 9d. ~~Equipment slots~~ _Done 2026-12-10, in GDD §8._
   - 9e. ~~Consumables and keys~~ _Done 2026-12-10, in GDD §8._
   - 9f. ~~Boons~~ _Done 2026-12-10, in GDD §4._

**Item 9 is complete. The whole design pass is done.**
