# The Maze

## Structure

- A **branching node map**: rooms joined by paths, revealed as the party walks.
- The maze is a chain of **regions** of about **10 nodes**, each ending in a **boss**.
- **6–8 region themes** at launch. Themes appear in **random order**, and difficulty depends on depth, not on theme.
- **Depth** counts regions cleared in the current run, plus the start depth.
- The **depth record** is a persistent number you chase.

## The shift

The maze reshapes itself whenever a run ends, whether the party falls or you return. Each run starts with a new layout and a new theme order.

## Visibility

- You see **only as far as the next fork**. The types of the nodes beyond are hidden until you reach them.
- Forks are usually blind choices. Some hints may come from events, shrines or items (TBD).

## Node types

| Node | Effect |
|---|---|
| Fight | A normal encounter with the region's enemy family |
| Elite | A tougher fight with random modifiers and better loot |
| Boss | Ends the region. Beating it moves you to the next region |
| Treasure | A loot cache |
| Rest | Heals more than the regen between fights |
| Event | A text encounter with choices. May react to the party's gods |
| Shrine | Belongs to one of the 4 gods. Its effect depends on whether that god's followers are in the party |
| Merchant | A wandering trader buying and selling for Gold |
| Recruit hint | A clue tied to camp unlocks (see [camp.md](camp.md)) |

Node frequencies per region: TBD.

## Decision stops

The game runs on its own until one of these happens, then pauses (also in a background tab) and waits for you:

1. **Route fork:** choose a path.
2. **Boss or big threat:** confirm, or prepare first.
3. **Level-up:** spend points for the active 4.
4. **Event, or notable loot**, such as a unique.
5. **Full pack:** return to camp (the maze shifts) or keep going with new finds auto-salvaged.

Whether each stop type can be turned off in settings is TBD.

## Scaling

- **Stepped walls:** enemy stats are flat within a depth tier, then jump at each tier boundary, for example every 10 regions. A new tier demands upgrades or farming.
- Tier size and step multiplier: TBD.

## Onboarding

A new player should reach their **first fall and shift after about 15 minutes**, so the core loop is taught early.
