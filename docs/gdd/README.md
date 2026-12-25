# Game Design Document

Status: structure **approved** (2026-12-21), S1–S11 and Q1–Q5; S5, S8, Q2, Q3 and Q5 rebased by Sheet 4 (approved); entrance (Sheet 5), UI (Sheet 6), crafting (Sheet 7), edge cases (Sheet 8) narrative (Sheet 9) and elements (Sheet 10) approved. Details: [combat.md](combat.md), [character.md](character.md), [gear.md](gear.md), [enemies.md](enemies.md), [items.md](items.md), [maze.md](maze.md), [entrance.md](entrance.md), [ui.md](ui.md), [crafting.md](crafting.md), [edge-cases.md](edge-cases.md), [narrative.md](narrative.md), [elements.md](elements.md), [skills.md](skills.md) (draft), [mvp.md](mvp.md), [passives.md](passives.md), [events.md](events.md), [screens-0.2.md](screens-0.2.md). **The design of 0.3 is in [0.3/](0.3/README.md), and wins where they differ.** **The design of 0.4 is in [0.4/](0.4/README.md), and wins over both.**

Names of skills, supports, passive nodes, aspects and the like are written in **Title Case** (for example Thunder Maul, Support: Life Gain on Hit).

## Pitch

A browser fantasy RPG with low-key graphics. You are **one character**, delving into a 100-floor maze whose paths are rolled anew each time you enter a floor. You make the calls that matter: how your build grows and what you do every turn in a fight. There is no escape. The only way is down.

## Pillars

1. **One character, real decisions.** Every turn in a fight and every point in the build is a choice you make.
2. **A different floor every time.** Each floor's branching paths are rolled anew when you enter it.
3. **Down is the only way.** Progress is measured in depth, never in getting out.

## Structure

| # | Topic | Decision |
|---|---|---|
| S1 | Between runs | **One persistent character.** Death sends you back out of the maze; you keep levels and gear. A save can hold several characters who share a stash (E7). |
| S2 | Combat | **Turn-based on a timeline:** speed and action costs decide when you act next, so fast actions come back around sooner. |
| S3 | Starting character | **Pick a class** (a few, each with its own starting kit and skill pool); the build branches from there. |
| S4 | Builds | **A main skill, support skills that shape it, gear, and passive choices.** |
| S5 | Exploration | **100 floors of branching paths:** you pick your route node by node; a boss ends each floor (maze.md). |
| S6 | Goal | **No escape, only delve.** |
| S7 | Run length | **A delve lasts until you die.** You may also go back to the maze's entrance at any time. |
| S8 | The maze | **7 regions of 10 floors** on floors 1–70, fixed per save; random regions from floor 71 (RG4 a); each floor's map is rolled anew every time you enter it. |
| S9 | Look | **Minimal flat vector art:** silhouettes and simple shapes. |
| S10 | Devices and saves | **Desktop and phone from the start.** Local browser save with text export and import. |
| S11 | Time | **Only when you act.** No idle or real-time progress; the game waits for you. |
| Q1 | Cost of death | You lose everything picked up on this delve that isn't **equipped or carried back** to the entrance (loot, currency, consumables). Levels and equipped gear stay. |
| Q2 | Maze reroll | **A floor's map rolls anew every time you enter it**; the region order stays (M8). |
| Q3 | Bottom | The **heart** is floor 100, with the heart guardian. Beating it ends the game; you can play on for loot (M6). |
| Q4 | Skills in a fight | **One main skill** (signature attack or spell) with **supports slotted into it** that change how it behaves (targets, element, effect, cost). Around it, **secondary skills** and the normal attack: 3–5 real options a turn. **Using an item is instant** and doesn't cost an action. |
| Q5 | Going back | **Anytime outside fights, free.** It ends the delve; you keep what you carry, and the next delve starts at any floor whose boss you've beaten (M7). |

## Core loop

```
Entrance ──▶ pick a starting floor ──▶ nodes, fights, loot, level-ups ──▶ floor boss ──▶ next floor … ──▶ floor 100: the heart
   ▲                                                        │
   │    die: lose what you picked up and didn't equip       │
   │    go back (outside fights): keep what you carry ──────┘
```

- Levels and equipped gear are always kept. Loot you carry but haven't equipped is kept when you go back or flee, and lost when you die.
- The heart (floor 100) is the only "win"; after it you play on for loot.
