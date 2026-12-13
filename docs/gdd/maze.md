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
| Boss | Ends the region. Beating it moves you to the next region. The last region of a tier ends in a **Warden** instead (see [Scaling](#scaling)) |
| Treasure | A loot cache |
| Rest | Heals more than the regen between fights |
| Event | A text encounter with choices. May react to the party's gods |
| Shrine | Belongs to one of the 4 gods. Its effect depends on whether that god's followers are in the party |
| Merchant | A wandering trader buying and selling for Gold |
| Recruit hint | Shows its god. Gives a hint that lowers that god's next shrine level cost, or a few Shards once the god's shrine is complete (see [camp.md](camp.md#recruitment)) |

Node frequencies per region: TBD.

## Decision stops

The game runs on its own until one of these happens, then pauses (also in a background tab) and waits for you:

1. **Route fork:** choose a path.
2. **Boss or big threat:** confirm, or prepare first.
3. **Level-up:** spend points for the active 4.
4. **Event, or notable loot**, such as a unique.
5. **Full pack:** return to camp (the maze shifts) or keep going with new finds auto-salvaged.

### Turning stops off

Each stop type can be turned off in settings. **All are on for a new player.** A stop that is off is replaced by a default action:

| Stop | Default action when off |
|---|---|
| Route fork | Take a random path |
| Boss or big threat | Always fight |
| Level-up | Spend points by each character's preset |
| Event | Pick one of the choices at random |
| Notable loot | Keep it in the pack, subject to auto-salvage rules |
| Full pack | Keep going, and auto-salvage new finds |

## Scaling

- A **tier** is **10 regions** (about 100 nodes).
- **Stepped walls:** enemy stats are **flat within a tier**, then jump at each boundary.
- **Additive steps:** each tier adds **+50% of base stats**, so tier *n* = base × (1 + 0.5 × (n − 1)). Tier 20 is about 10.5 times the base.
- **Wardens:** the last region of each tier ends in a **Warden** instead of a normal boss. A Warden is a tougher boss, and beating it breaks through to the next tier.
- The **depth factors** for armor and evasion step with the tiers, so gear keeps its value within a tier.
- **Waygate shortcuts** start you at the beginning of a tier (see [camp.md](camp.md#shortcuts-waygate)).

## Onboarding

A new player should reach their **first fall and shift after about 15 minutes**, so the core loop is taught early.

- **The first run is scripted.** At **depth 2**, the run ends at a **Warden the party can't beat**. It shows the tier wall early, and the party falls there.
- That first fall gives the one-time **Relic Shard reward** for the Umbra shrine's first level (see [camp.md](camp.md#recruitment)).
- From the second run on, the maze follows the normal rules: tiers of 10 regions, with a Warden at the end of each.
