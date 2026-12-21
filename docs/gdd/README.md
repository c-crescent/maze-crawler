# Game Design Document

Status: **draft, structure only** (2026-12-21). Answers S1–S11 and Q1–Q5. Items marked *(to approve)* are Claude's gap-fills.

## Pitch

A browser fantasy RPG with low-key graphics. You are **one character**, delving into a maze that is rolled anew each time. You make the calls that matter: how your build grows and what you do every turn in a fight. There is no escape. The only way is down.

## Pillars

1. **One character, real decisions.** Every turn in a fight and every point in the build is a choice you make.
2. **A different maze every time.** Size, layout, regions, and where the depths lie change with each roll.
3. **Down is the only way.** Progress is measured in depth, never in getting out.

## Structure

| # | Topic | Decision |
|---|---|---|
| S1 | Between runs | **One persistent character.** Death sends you back out of the maze; you keep levels and gear. |
| S2 | Combat | **Turn-based on a timeline:** speed and action costs decide when you act next, so fast actions come back around sooner. |
| S3 | Starting character | **Pick an archetype** (a few, each with its own starting kit and skill pool); the build branches from there. |
| S4 | Builds | **A main skill, support skills that shape it, gear, and passive choices.** |
| S5 | Exploration | **A grid of rooms on a map you uncover:** you pick the door, rooms hold encounters, the layout is generated. |
| S6 | Goal | **No escape, only delve.** |
| S7 | Run length | **A delve lasts until you die.** You may also go back to the maze's entrance at any time. |
| S8 | The maze | **Rolled from a few dimensions:** size, layout style, which regions appear, and where the way down lies. Varied but readable. |
| S9 | Look | **Minimal flat vector art:** silhouettes and simple shapes. |
| S10 | Devices and saves | **Desktop and phone from the start.** Local browser save with text export and import. |
| S11 | Time | **Only when you act.** No idle or real-time progress; the game waits for you. |
| Q1 | Cost of death | You lose everything picked up on this delve that isn't **equipped or carried back** to the entrance (loot, currency, consumables). Levels and equipped gear stay. |
| Q2 | Maze reroll | **Every return to the entrance**, by death or by choice: a new delve means a new maze. |
| Q3 | Bottom | Each maze has a **heart** at its deepest point, with a final guardian. Reaching it completes the maze, and the next one rolls bigger and harder. |
| Q4 | Skills in a fight | **One main skill** (signature attack or spell) with **supports slotted into it** that change how it behaves (targets, element, status, cost). Around it, a few **utility actions** (defend, move, item, a secondary skill): 3–5 real options a turn. |
| Q5 | Going back | **Anytime outside fights, free.** It ends the delve; you keep what you carry, and the next delve starts at the top. |

## Core loop

```
Entrance ──▶ new maze ──▶ rooms, fights, loot, level-ups ──▶ deeper ──▶ the heart
   ▲                                                   │                 │
   │    die: lose what you picked up and didn't equip  │                 │
   │    go back (outside fights): keep what you carry ─┘                 │
   └──────────────── the maze is complete; the next one is bigger and harder
```

- Levels and equipped gear are always kept. *(to approve: carried-but-unequipped loot is kept only when you go back, not when you die)*
- The heart is the only "win"; each completed maze makes the next one bigger and harder.
