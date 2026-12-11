# Maze Crawler — Technical Plan

> Status: the design pass, the M1 gap review, and the tech gap review are done
> (2026-12-10). M1 is ready to build, starting at step 1 of "Build order".
> See GDD §12 and §13.

## Stack
- TypeScript + Vite, Phaser 4 (maze and battle grids), **Preact** for the
  HTML/CSS overlays (menus, forecasts, initiative timeline), Vitest for tests,
  **Biome** for linting and formatting.
- **Pinned versions:** exact pins, lockfile committed. Node 22 (`.nvmrc` and
  `engines`; Vite 8 needs 22.12 or later), npm, Phaser 4.2.1, Vite 8.4,
  Vitest 5.1, TypeScript 7.0, Biome 2.6. (Biome rather than ESLint because
  typescript-eslint only supports TypeScript up to 6.0.)
- **Strict TypeScript** everywhere (`strict`, `noUncheckedIndexedAccess`).
- Browser on desktop and mobile from day one; touch first (tap to select,
  tap to confirm, no hover-only info, readable on portrait phones). Targets:
  current iOS Safari and Android Chrome.
- **Phone basics:** the browser's own pinch and double-tap zoom are off (the
  battle board has its own pinch zoom), the layout respects notch safe areas,
  text renders at the device pixel ratio, and portrait and landscape layouts
  both work.
- **Nothing extra in M1:** shapes and text drawn by Phaser, no image files, no
  audio, no offline mode.

## Architecture
The game is a function: `apply(state, command) → { newState, events }`.
- **Core** (`src/core/`) is pure TypeScript with no Phaser or DOM. All rules
  live here and are unit-tested.
  - *Enforced, not just written:* core has its own tsconfig with no DOM types,
    and Biome bans importing Phaser and calling `Math.random` or `Date.now`
    inside `src/core/`.
  - *Legal commands:* one `legalCommands(state)` function lists every legal
    action. The UI highlights, the enemy AI, and the fuzz test all use it, so
    they can't disagree.
  - *Illegal commands* return an error and leave the state unchanged; core
    never throws on bad input, so a UI bug can't corrupt a save.
  - *Whole-number math:* multipliers are stored as whole percentages (triangle
    120 / 80, divine 150, Unflinching 80, crit 200) and the result is rounded
    down once at the end (GDD §5). Floating point would get it wrong: in
    JavaScript, `floor(15 × 1.2 × 1.5)` gives 26, not 27.
  - *Hex coordinates:* positions are axial (q, r). Maps are written as
    columns × rows and converted on load. Ranges count hex distance, not
    walking distance; attacks and spells at range 2 or more need line of
    sight. Pathfinding costs 2 per rubble hex and passes through allies.
  - *Line-of-sight ties:* a line that runs exactly along the edge between two
    hexes is blocked only if both hexes block it.
- **State** is plain, serializable data, and the seeded RNG's state is part of it.
  - *RNG streams:* separate seeded streams for maze generation, events, and
    each battle, so the same seed always makes the same maze and a battle can
    be replayed on its own. The generator is sfc32 (128-bit state). Each
    stream's seed is a hash of the run seed plus the stream's name (`maze`,
    `events`, `battle:<room>`; one battle per room, since cleared rooms stay
    cleared). The run seed is shown as a short string.
  - *Save after every command,* so a reload can't reroll an outcome. (Phone
    browsers don't reliably report that a page is closing, so saving "on
    quit" would lose progress.) One localStorage key. Saves carry
    `SAVE_VERSION`, a number bumped by hand when the state's shape changes
    (not the build ID, so a redeploy doesn't wipe a phone save); a save from
    another version is discarded with a notice (no migrations until there are
    real players). The save also holds the run seed and the command list, for
    bug reports.
  - *Rewind* restores an earlier state snapshot; the battle's RNG stream position is part of the snapshot, so the same actions in the same order give the same results.
  - *Forecasts* run the same rules on a copy of the state, so the shown numbers
    are always the real ones.
  - *Tests* replay a seed plus a command list and check the result.
- **Render and UI** only read the state and animate the returned `events`.
  They never change the rules.
  - *Events* are a typed list (Moved, Attacked, Missed, Crit, Damaged,
    StatusApplied, Knockback, Died…). The screen plays them in order and
    ignores input until they finish. A reload mid-animation just shows the
    final state.
  - *Board camera:* the battle map starts fitted to the screen. Pinch to zoom
    (from fitted up to 2×, _draft_) and drag to pan when zoomed in. A touch
    that moves more than about 10 px is a pan, not a tap.
- **Content** (characters, enemies, rooms, events) is TypeScript data files,
  type-checked so a typo fails the build.
- **Tuning:** every placeholder number lives in `src/core/tuning.ts`, marked
  as a placeholder, so balance changes touch one file.
- **Balance tests:** `tests/balance.test.ts` reads `tuning.ts` and checks
  the numbers with the real combat code (ported from the retired
  `tools/balance_check.py` in build step 4). `npm run balance` also prints
  the per-band tables.
- **More tests:**
  - *Maze test:* over 1,000 seeds, every room is reachable, there are about 17
    rooms, the exit is in band 2, the first room past the entrance is never a
    battle, and the room mix holds.
  - *Fuzz test:* bots play 200 seeded runs with random legal commands. The
    test fails on a crash, a stuck state (no legal command and no end), or a
    save that doesn't load back to the same state.
- **Debug menu:** the desktop dev build only (`import.meta.env.DEV`); never in
  GitHub Pages builds, so the phone has none. Seed entry, jump to any battle
  (band, map, enemies), grant XP or levels, reveal the map, heal the party,
  copy the run log (seed and command list).
- **Checks and deploy:** a GitHub Actions workflow runs on every push to
  `main`: type check, Biome, tests, build, then deploy to GitHub Pages. Vite's
  base path is `/maze-crawler/`. The repo is public, so Pages is free. One-time
  manual step: the designer sets Pages' source to "GitHub Actions" in the repo
  settings (the `gh` CLI isn't installed).
- **Phone testing:** Pages builds only, opened on the phone (the dev server in
  WSL isn't reachable from the phone by default).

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
  ui/              Preact: timeline, forecast panel, event dialog, screens
  app/             bootstrap, screen routing, save after every command (localStorage)
  debug/           dev-only debug menu
tests/             unit, balance, maze, and fuzz tests
.github/workflows/ checks and the GitHub Pages deploy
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
  (10, 15, 20…) are left out of M1, so **M1 caps the party at level 9**.
  Battle XP stays at the GDD values (60 / 80): a full clear (about 11 battles
  and the event, about 805 XP) would reach level 9, so the difficulty of band 2
  is judged in playtests.
- **Screens:** title (New run, Continue), party order at run start, maze,
  battle, battle results (XP and level-ups, GDD §4), the level-5 subclass
  screen, the event dialog, win and lose.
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
1. Tooling: Vite + Phaser + Preact project builds with pinned versions;
   strict type checks, Biome, and Vitest run; the GitHub Actions workflow
   checks and deploys to Pages; an empty Phaser canvas shows on desktop and
   on the phone.
2. Core skeleton: RNG streams, state types, command loop with
   `legalCommands` and error results, versioned save after every command.
3. Maze: generation, movement, fog; the maze test.
4. Battle rules (hex geometry, line of sight, pathfinding, whole-number damage
   math), with the balance checks ported to Vitest. Then retire
   `tools/balance_check.py` and rewrite the balance-pass skill around
   `tuning.ts` and Vitest.
5. Battle screen: rendering, event playback, pinch zoom and pan, touch
   overlays; the debug menu (desktop dev build). _Added by the designer
   (2026-12-10): a simple maze screen, so a Pages build plays a run end to
   end._
6. Progression: XP, levels (cap 9), the battle results screen, the level-5
   subclass screen.
7. One skill-check event.
8. Title screen (New run, Continue), party order, win and lose screens; the
   fuzz test over full runs.

## M1 done checklist
- A full run from start to the exit, with no debug tools, on desktop and on
  a phone (GitHub Pages build).
- Losing all three characters shows the lose screen; reaching the exit shows
  the win screen.
- Quitting mid-run and reloading resumes the same state; an old-version save
  is discarded with a notice.
- The same seed makes the same maze.
- All tests pass, including the ported balance checks, the maze test, and the
  fuzz test.

**Playtest questions**
- Does a run take about 15–25 minutes?
- Does band 2 feel too easy for a party at level 7–9 (M1 keeps full battle
  XP)?
- Do pinch zoom and pan get in the way of tapping, or does the fitted map
  do the job on its own?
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
- **Undo (2026-12-11):** a party unit's turn can be taken back step by step (moves, attacks, abilities, everything) to the start of that turn, and no further. Each step saves the whole battle state, including the random stream, so redoing a step gives the same result. Ending the turn closes the history; enemy turns have none.
- **Ending a turn:** an always-visible End turn button. At 0 AP the turn doesn't end by itself; the button highlights.
- **No retreat:** every M1 battle is fought to the end (objective: defeat all).

**Enemies**
- **Count:** 3 per battle in bands 1 and 2 (band 2 was 4; changed in the 2026-12-10 difficulty pass). Each is a random archetype with a random force (Primal, Umbra, Machina), basic attacks only.
- **Loadouts (GDD §9):** Brute Greatsword (range 1), Move 3; Skirmisher Bow (range 3), Move 4; Caster Focus (range 2), Move 4.
- **Turns:** the usual 3 AP; they **spend all 3 AP: moves as needed (1 AP each) to reach the target, then every AP left on attacks**. The intent only locks on a target they can attack this turn.
  - *Target:* the intent locks onto a unit it can attack this turn (up to two moves, keeping one attack back) within its weapon range: Marked first, then whoever it can hurt most (forecast damage, ignoring hit %); ties go to the lowest HP. Minions are valid targets.
  - *Already in reach:* it attacks without moving.
  - *Where it moves:* it prefers a hex where its target can't counter, then the nearest one.
  - *No one in reach:* the intent is "advance"; it spends all its AP moving toward the nearest party unit.
  - *Target leaves its reach:* it moves toward the target and doesn't attack, so dodging works.
  - *First intents* lock at deployment. *If the target dies* before the enemy acts, it moves toward the nearest party unit and doesn't attack; a shown intent never changes.

**Combat rules**
- **Damage types (GDD §5):** physical (armor), magical (Arcana; was "occult"), pure (ignores all defense, including Guard and Exposed; cover, triangle, Unflinching, and crit still apply: Snare, collisions), divine (Arcana; ×1.5 vs corrupted, the Hunter, undead; nothing deals it in M1). The Marrow and its minions are undead.
- **Counters:** only attacks trigger them, never spells. Stunned units can't counter; Rooted units can. Order: the attack lands → Pressure gain and any Vent → the counter, if the attacker lives.
- **Weapons:** starting weapons use power **5 + level ÷ 3** as a stand-in for loot (_draft_). Spell power uses the same formula (GDD §5), so in M1 the two match. Crit and hit by type (_draft_, checked by `tests/balance.test.ts`):

  | Type | Crit | Hit |
  |---|---|---|
  | Gauntlets (Ironclad) | 5 | +5 |
  | Bow (Feral; Skirmisher) | 5 | 0 |
  | Claws (the Feral's spare) | 10 | 0 |
  | Focus (Marrow; Caster) | 0 | +5 |
  | Warhammer (the Ironclad's spare) | 10 | 0 |
  | Greatsword (Brute; enemy only, designer 2026-12-11: was the Warhammer, same numbers) | 10 | 0 |
- **Spare weapons:** the Feral starts with basic Claws in the party bag, and the Ironclad with a basic Warhammer (designer, 2026-12-11); swapping in battle costs 1 AP (GDD §8). The Feral can't swap while in a form.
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
- **Level cap:** 9 in M1 (level 10 is a talent checkpoint, and talents aren't in M1). XP past the cap is kept but does nothing.
- **Level 5:** the subclass is granted automatically, with a screen showing what it does.
- **Difficulty:** Classic only. Losing all three characters ends the run.
