# Maze Crawler — Game Design Document

Status: draft v0.2 (2026-12-14; tuning revised in the 0.7 balance pass, 2026-12-16). Mechanics, tuning and tech are settled; narrative is deliberately left for last. The build plan is in [ROADMAP.md](../ROADMAP.md).

## Pitch

A browser idle RPG in dark fantasy. A party of four descends into a maze that rearranges itself every time they come home. You don't steer each step: you choose who goes, where they stand, what they equip, and which way to turn at the forks. The rest runs itself.

## Pillars

1. **Discovery.** The maze is never the same twice. Every run reveals new layouts, regions, events and secrets.
2. **Builds.** 12 characters (3 classes × 4 domains), attribute points, growing skill slots, random-affix gear and formation.
3. **Big numbers.** Uncapped levels, stepped difficulty walls, camp growth and a depth record.
4. **Attachment.** A fixed cast of 12 you keep for the whole game. Nobody dies permanently.

## Scope and platform

- Free hobby game, played in the browser.
- **No offline progress.** The game only advances while the page is open (see [Time model](#time-model)).
- Saves are local to the browser, with text export and import.
- Text and icons, in the style of *A Dark Room* or *Kittens Game*. No audio at launch.
- Tech: TypeScript + Vite + Preact, with a deterministic simulation core (see [tech.md](tech.md)).

## Core loop

```
Camp ──▶ choose 4, gear, formation, start depth ──▶ Maze run
  ▲                                                     │
  │   fights, events, loot (auto)                       │
  │   stops at: forks, bosses, level-ups, events/loot   │
  │                                                     ▼
  └──── run ends: party falls OR you return (pack full) ─┘
        → loot is banked, the maze shifts, levels and gear are kept
```

- **Session rhythm:** a few check-ins a day of 2–10 minutes each. In a background tab the game keeps playing until it reaches a decision stop, then waits.
- **What a run costs:** a run ends when the party falls or when you choose to return. Either way the maze shifts, so you lose your position and the explored map. You keep everything else: levels, gear, and the loot in your pack.
- **Farming is allowed.** Players who never fall can farm safely. Better loot, camp upgrades and secrets are found only deeper, and that is what pulls them on.

## Time model

- The game runs in **fixed steps** (100 ms as a draft) driven by the clock time that has actually passed, not by browser timers.
- Whenever the page gets to run, it plays through every step it missed. Results are the same whether the tab is visible, hidden or slowed down by the browser.
- **Catch-up stops at the next decision stop**, like normal play.
- **Catch-up is capped at 10 minutes** (tunable). Longer gaps, such as a sleeping laptop or a tab left open overnight, play at most 10 minutes and drop the rest. This keeps a forgotten tab from acting as offline progress.
- The cap counts **real time**: at 2× speed, 10 minutes of catch-up covers 20 minutes of game time.
- **A closed page doesn't catch up (V1 a):** loading a save picks up exactly where it left off. Only missed time while the page stays open counts.
- After a catch-up you see a "while you were away" summary (see [ui.md](ui.md#catch-up-summary)).

## Documents

| File | Covers |
|---|---|
| [characters.md](characters.md) | Cast, classes, domains, gimmicks, attributes, levels |
| [combat.md](combat.md) | Real-time cooldown combat, formation, skills, HP |
| [skills.md](skills.md) | Class and domain skills |
| [maze.md](maze.md) | Node map, regions, nodes, decision stops, scaling |
| [regions.md](regions.md) | The 6 region themes in detail |
| [items-economy.md](items-economy.md) | Gear, rarity, salvage, currencies, pack |
| [camp.md](camp.md) | Buildings, recruitment, shortcuts |
| [ui.md](ui.md) | Layout, combat view, speed, saving |
| [tech.md](tech.md) | Stack, architecture, testing, first playable build, hosting |
| [narrative.md](narrative.md) | World, premise and story (0.8, in progress) |
| [open-questions.md](open-questions.md) | Unresolved items and the narrative backlog |
