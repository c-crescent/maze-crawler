# The maze

> **Changed in 0.4:** floors 71-100 are in [0.4/climb.md](0.4/climb.md), and their bosses in [0.4/bosses.md](0.4/bosses.md) and [0.4/heart.md](0.4/heart.md).

Status: **approved** (2026-12-21), M1–M15.

## Floors and levels

- The maze has **100 floors**. The floor number **is** the enemy level and the item level of what drops there.
- **Enemy level** (M9 a): normal enemies = floor number, **elites +2**, the **floor boss +3**. Nothing scales to your character.
- Item level = the floor number, for every drop on the floor, elites and bosses included.
- **Regions** (RG4 a, replacing M10 a): **7 regions of 10 floors** on floors 1–70, shuffled once per save. **From floor 71, every floor is a random region with a separate pool of bosses**, usually remixed from older ones; floors 1–70 are the early game, and the climb slows down gradually after them (the designer's words, 0.4). A region is **only its enemy list and its boss pool** (RG1 b): no element focus, no region rule and no stat bonuses.

## A floor

- A floor is a **map of branching paths** (M1 b): a few lanes of nodes that split and join, leading to the floor's boss. You **may step back** along the path you came, one node at a time (U11 a).
- Visited nodes stay cleared; stepping back is free and gives nothing new.
- **Size** (M2 a): about **8–12 nodes** from start to boss, across **3–4 lanes**.
- **Node types** (M3): **fight, elite, event**, plus the **boss** at the end. No treasure, rest or merchant nodes.
- **You see only the next step** (M4): the nodes you can move to next, with their types. There's no floor map (U4 b); a **back** choice sits among the next choices (U11 a).
- Moving between nodes costs nothing; time passes only in fights (S11).

## Recovery, loot and events

- **Beating a floor boss heals you fully** (M12 a). Events can offer healing. There are no rest rooms.
- **Loot drops only from fights** (M13 a): elites drop more, bosses drop the most, and events can give items. Buying happens at the entrance.
- **An event is a fight, modified in some way, and you can always refuse it** (2026-12-23, replaces M14 a). Exactly one on every path. See [events.md](events.md).

## Bosses

- **Every floor ends in a boss** drawn from the **region's boss pool** (M5 a).
- **Every 10th floor** (the last floor of a region) has a **set-piece guardian**.
- **Floor 100** has the **heart guardian**. Beating it is the end of the game; after that you **play on for loot** (M6 b).

## Delves

- **Where a delve starts** (M7 b): at **any floor whose boss you've beaten**; you replay that floor and its boss, then go on deeper. You can't skip straight to the next floor (M15 a): replaying the boss is a warm-up, and it gives loot and the full heal. A new save, with no boss beaten yet, starts at floor 1.
- **Rerolls** (M8 a): a floor's **map is rolled anew every time you enter it**. The **region order** for floors 1–70 is **fixed per save**.
- **Going back or fleeing mid-floor** (M11 c): next time you **restart that floor** with a new map.
