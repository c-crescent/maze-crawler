# Maze Crawler — Technical Plan

> Status: the design pass and the M1 gap review are done (2026-12-10). M1 is
> ready to build, starting at step 1 of "Build order". See GDD §12 and §13.

## Stack
- TypeScript + Vite, Phaser 4 (latest 4.x, pinned at build step 1; maze and battle grids), HTML/CSS overlays
  (menus, forecasts, initiative timeline), Vitest for tests.
- Browser on desktop and mobile from day one; touch first (tap to select,
  tap to confirm, no hover-only info, readable on portrait phones).

## Architecture
The game is a function: `apply(state, command) → { newState, events }`.
- **Core** (`src/core/`) is pure TypeScript with no Phaser or DOM. All rules
  live here and are unit-tested.
- **State** is plain, serializable data, and the seeded RNG's state is part of it.
  - *RNG streams:* separate seeded streams for maze generation, events, and
    each battle (derived from the run seed and the room), so the same seed
    always makes the same maze and a battle can be replayed on its own.
  - *Suspend save* writes the state out, so a reload can't reroll an outcome.
    Saves carry a version number; a save from another version is discarded
    with a notice (no migrations until there are real players).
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
- **Balance tests:** the checks in `tools/balance_check.py` are ported to
  Vitest tests that read `tuning.ts` and use the real combat code; the Python
  script is then retired.
- **Debug menu:** dev builds only, left out of release builds. Seed entry,
  jump to any battle (band, map, enemies), grant XP or levels, reveal the map,
  heal the party.
- **Phone testing:** builds are deployed to GitHub Pages and opened on the
  phone (the dev server in WSL isn't reachable from the phone by default).

## Folder layout
```
src/
  core/
    rng.ts         seeded RNG
    tuning.ts      all placeholder numbers
    types.ts       RunState, BattleState, Unit, Room…
    commands.ts    player actions as data
    maze/          generation, movement, fog + adjacent peek (threat clock after M1)
    battle/        grid, initiative, AP, actions, triangle, counters,
                   forecast, intents, enemy AI, objectives
    checks/        skill-check odds and rolls
    progress/      XP, level-ups, stat growths, checkpoints (subclass pick)
    run/           run flow: start → room → result → win/lose
  content/         characters, enemies, rooms, event text
  render/          Phaser scenes: MazeScene, BattleScene
  ui/              timeline, forecast panel, event dialog, screens
  app/             bootstrap, screen routing, suspend save (localStorage)
  debug/           dev-only debug menu
tests/
```

## M1 scope
- **Characters:** Ironclad, Feral, Marrow, simplified (signature mechanic,
  one subclass each, no talents):
  - Ironclad → **Juggernaut** (Pressure-scaled attack power, vents knock enemies
    into walls and hazards)
  - Feral → **Skinchanger** (bear, wolf, stag; the stag carries the starters'
    only healing)
  - Marrow → **Dreadlord** (close-range minions, proximity buffs)
- **Progression:** XP and level-ups with stat growths on every level;
  checkpoints every 5 levels. Level 5 = **subclass pick**. Growth mode:
  **Fixed** only. Talent checkpoints
  (10, 15, 20…) are left out of M1.
- **Maze:** 5×5 generated room grid (square), 4-way movement between rooms,
  fog with adjacent peek. No corruption and no Hunter.
- **Battle:** flat-top hex grid, initiative timeline, AP, move/attack, force triangle,
  forecasts, counters once per round, locked enemy intents, the full
  status-effect list (GDD §5). Objective: defeat all.
- **One skill-check event**, with shown % odds.
- **Win and lose screens; suspend save.**
- **Left out:** rewind (supported by the architecture), battle fog, talent
  checkpoints, loot, recruits, Goals, the Hunter, corruption and the threat
  clock, Reclaim and Scouting, divine damage sources, real art.

## Build order
1. Tooling: project builds, empty Phaser canvas on desktop and phone (via a
   GitHub Pages deploy), tests run.
2. Core skeleton: RNG streams, state types, command loop, versioned save/load.
3. Maze: generation, movement, fog.
4. Battle rules, with the balance checks ported to Vitest.
5. Battle screen: rendering and touch overlays; debug menu.
6. Progression: XP, levels, level-5 subclass checkpoint.
7. One skill-check event.
8. Win and lose screens; suspend on quit.

## M1 done checklist
- A full run from start to the exit, with no debug tools, on desktop and on
  a phone (GitHub Pages build).
- Losing all three characters shows the lose screen; reaching the exit shows
  the win screen.
- Quitting mid-run and reloading resumes the same state; an old-version save
  is discarded with a notice.
- The same seed makes the same maze.
- All tests pass, including the ported balance checks.

**Playtest questions**
- Does a run take about 15–25 minutes?
- Does Heavy Blows (the Ironclad) matter in play?
- Do players reach level 5 and the subclass?
- How do Brutes fare against the Feral (hit % and threat)?
- Are forecasts readable and easy to use on touch?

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

## M1 clarifications (2026-12-10)
Approved by the designer, first in the M1 clarifications pass and then in the
M1 gap review. Numbers marked _draft_ live in `tuning.ts`.

**Maze**
- **Grid:** 5×5 square grid of rooms; about **17** of the 25 cells are rooms, the rest rock. Entrance at the center.
- **Bands:** M1 uses only bands 1–2. Rooms 1–3 steps from the entrance are band 1; 4 or more steps are band 2. The exit is in band 2.
- **Room mix:** 1 event (the rusted gate), 2 Rest, 1–2 Empty, the rest Battle (about 11). The first room past the entrance is never a battle.
- **Rest rooms:** heal each character 50% of max HP, once per room (_draft_).
- **Exit:** no Hunter. Entering the exit room wins the run.
- **No corruption in M1:** no threat clock, no corrupted rooms, no Reclaim or Scouting. (The 5×5 map would be mostly corrupted by mid-run, with band-3 enemies against a level 3–5 party.)
- **Revisiting:** cleared rooms stay cleared.
- **The event:** the rusted gate (GDD §6, Brutality, Medium). It blocks an extra door. Success opens it as a shortcut (a loop in the maze) and gives 25 XP to the whole party. Failing costs the attempter 5 HP (_draft_). Walking away leaves it shut.

**Battle grid and maps**
- **Hexes:** flat-top hex grid. 6 neighbors per hex; "adjacent" means those 6; ranges count hex steps; a straight line is one of the 6 hex directions (GDD §5).
- **Maps (_draft_):** the same columns × rows on the hex layout: chamber 7×7, corridor 4 wide × 10 tall, bend an L-shape 4 hexes wide, hall 9×9. About 10% of hexes are pillars (block movement and line of sight) or rubble (light cover, difficult terrain).
- **Line of sight and cover:** pillars and walls block line of sight; units and rubble don't. Cover is tile-based: a unit on rubble has light cover against every attack and spell, melee included. Nothing in M1 gives heavy cover.
- **Deployment:** the party is auto-placed on the side it entered from; the player can swap units before round 1. Enemies deploy on the far side.
- **Moving through units:** units pass through allies (but can't stop on them), never through enemies.
- **Move undo:** a move can be undone until that unit does anything else (no dice rolled, nothing revealed).
- **Ending a turn:** an always-visible End turn button. At 0 AP the turn doesn't end by itself; the button highlights.
- **No retreat:** every M1 battle is fought to the end (objective: defeat all).

**Enemies**
- **Count:** 3 per battle in band 1, 4 in band 2. Each is a random archetype with a random force (Primal, Umbra, Machina), basic attacks only.
- **Loadouts (GDD §9):** Brute Warhammer (range 1), Move 3; Skirmisher Bow (range 3), Move 4; Caster Focus (range 2), Move 4.
- **Turns:** the usual 3 AP; they plan to **move once (1 AP), then attack (2 AP)**.
  - *Target:* the intent locks onto a unit it can reach with one move plus its weapon range: Marked first, then whoever it can hurt most (forecast damage, ignoring hit %); ties go to the lowest HP. Minions are valid targets.
  - *Already in reach:* it attacks without moving.
  - *Where it moves:* it prefers a hex where its target can't counter, then the nearest one.
  - *No one in reach:* the intent is "advance"; it spends all its AP moving toward the nearest party unit.
  - *Target leaves its reach:* it moves toward the target and doesn't attack, so dodging works.
  - *First intents* lock at deployment. *If the target dies* before the enemy acts, it moves toward the nearest party unit and doesn't attack; a shown intent never changes.

**Combat rules**
- **Damage types (GDD §5):** physical (armor), magical (Arcana; was "occult"), pure (ignores all defense, including Guard and Exposed; cover, triangle, Unflinching, and crit still apply: Snare, collisions), divine (Arcana; ×1.5 vs corrupted, the Hunter, undead; nothing deals it in M1). The Marrow and its minions are undead.
- **Counters:** only attacks trigger them, never spells. Stunned units can't counter; Rooted units can. Order: the attack lands → Pressure gain and any Vent → the counter, if the attacker lives.
- **Weapons:** starting weapons use power **5 + level ÷ 3** as a stand-in for loot (_draft_). Spell power uses the same formula (GDD §5), so in M1 the two match. Crit and hit by type (_draft_, checked by `tools/balance_check.py`):

  | Type | Crit | Hit |
  |---|---|---|
  | Gauntlets (Ironclad) | 5 | +5 |
  | Bow (Feral; Skirmisher) | 5 | 0 |
  | Claws (the Feral's spare) | 10 | 0 |
  | Focus (Marrow; Caster) | 0 | +5 |
  | Warhammer (Brute) | 10 | 0 |
- **The Feral's Claws:** he starts with basic Claws in the party bag; swapping in battle costs 1 AP (GDD §8).
- **Armor:** physical defense only (GDD §8). Player armor: Light = 4 + 2 × (level ÷ 4), Medium +2, Heavy +4, as a stand-in for loot (_draft_). Enemies use their band's value (Light 2 + 2 × band). Beast forms use their hides (no hit penalty); summons get none.
- **Forced movement:** Haul, knockback, and Pounce work on Rooted units, and a unit pushed or pulled onto a Snare triggers it.
- **Collisions:** walls, pillars, the map edge, and other units stop knockback and deal the collision damage (pure); rubble doesn't. M1 has no hazards.
- **Stun and Pressure:** a Stunned Ironclad gains no Pressure from his skipped turn.
- **Minions:** Umbra and undead, targetable, counter at range 1, act in the order the player picks, and crumble if the Marrow dies.
- **Pounce:** leaps to any empty hex within 3 steps that is in line of sight (units and rubble don't block; pillars and walls do), then bites an adjacent enemy.
- **Blinded:** only the −30 hit applies in M1 (no battle fog, so the sight part does nothing).
- **After battle:** all statuses, shields, forms, Blood, Pressure, and minions end. HP carries over.

**Characters and run**
- **Party order:** the player sets it at run start and can change it outside battle. It breaks Agility ties.
- **Base abilities:** the trio's base abilities (characters.md) are in M1: Ironclad Haul and Bulwark; Feral Pinning Shot and Snare; Marrow Hex of Rot, Blood Ward, and Grave Grasp.
- **XP:** all XP goes to the whole party; the party always shares one XP total and level (GDD §4). Battles give XP only (no other rewards).
- **Growth:** Fixed mode; each stat's running total starts at 0.
- **Level-ups:** current HP rises by the same amount as max HP.
- **Level 5:** the subclass is granted automatically, with a screen showing what it does.
- **Difficulty:** Classic only. Losing all three characters ends the run.
