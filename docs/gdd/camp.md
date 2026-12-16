# Camp

A camp of tents and fires at the maze entrance. It grows into a settlement as you upgrade it.

At camp you choose the 4 for the next run, equip gear, set formation and skills, respec, and pick a start depth.

## Buildings

| Building | Does |
|---|---|
| **Forge** | Rerolls affixes and tempers gear with Scrap. It doesn't craft new items (see [items-economy.md](items-economy.md#forge)) |
| **Waygate** | Unlocks shortcut depth tiers |
| **Quartermaster** | More pack slots, better regen between fights, more Gold |
| **Shrines ×4** | One per domain. Each level calls on the domain's next god and unlocks that god's follower (Shards only) |

Per-level effects (Tuning 6, starting values):

- **Quartermaster:** each level gives **+5 pack slots**, **+2% post-fight healing** and **+10% Gold** from every source.
- **Waygate:** level *n* unlocks the shortcut to the **start of tier n + 1** (depth 10 × n), once your depth record has reached it.
- **Forge:** see [items-economy.md](items-economy.md#forge).

Costs: see [Costs](#costs).

## Recruitment

- Each **shrine level** unlocks the next follower of that domain, in a **fixed order**.
- Shrines do **only** this. A shrine is complete once all its followers are unlocked.
- Shrine levels cost **Relic Shards only**: a flat **10 Shards** per level. The Umbra shrine's first level costs **3**.
- **Start:** Str/Primal, Agi/Machina and Int/Devotion. Umbra has no followers yet.
- **The 4th member:** The Umbra shrine's first level is cheap, so you can buy it after run 1, and your first full party has all 4 domains.
- **Run 1 pays for it:** the first run always ends in a fall at a scripted Warden at depth 2 (see [maze.md](maze.md#onboarding)). Returning to camp early doesn't skip it: the scripted run repeats until the first fall. That **first fall** gives enough Shards for the Umbra shrine's first level, once, as a tutorial reward.
- **Recruit hints** (found at recruit-hint nodes in the maze) make shrine levels cheaper:
  - Each hint belongs to **one domain**, shown on the node.
  - Each hint **lowers the Shard cost** of that domain's next shrine level. Hints for the same domain stack: **−20% each, at most −60%** (3 hints) per level. Any further hints for that domain carry over to the level after.
  - Hints come home **like loot**. They don't take a pack slot, and because a fall keeps the pack, a found hint is never lost.
  - Once a domain's followers are all unlocked, that domain's hint nodes give **a few Relic Shards** instead. (0.2 placeholder: **2**.)
- **Until every follower exists (Q1 a, 0.2):** a shrine level whose follower isn't in the game yet can't be raised. Its card says when the follower arrives (0.3 or 0.4); Shards and hints wait.

### Unlock order

| Shrine | Start | Level 1 | Level 2 | Level 3 |
|---|---|---|---|---|
| Primal | Str | Agi | Int | — |
| Machina | Agi | Int | Str | — |
| Devotion | Int | Str | Agi | — |
| Umbra | — | Str | Agi | Int |

- Level 1 of the Primal, Machina and Devotion shrines covers all 3 classes, one each, so every class gets a second option early.
- Umbra's first follower is **Str**, so the first full party has a second front-liner.
- This makes 11 shrine levels in total.

## Shortcuts (Waygate)

- Shortcuts match the **difficulty tiers**: depth 10, 20, 30 and so on, each the start of a tier (see [maze.md](maze.md#scaling)). Each is unlocked by Waygate level and gated by your depth record.
- **Shortcut cost per run:** starting **2 or more tiers below** your deepest unlocked shortcut tier is **free**. Starting closer to it costs **2 × the starting tier** in Shards.
  - Example: with shortcuts up to tier 5, starting at tier 2 or 3 is free, tier 4 costs 8 and tier 5 costs 10.
- Starting at depth 0 is always free.

## Costs

| Building | Level *n* costs | Also needs |
|---|---|---|
| Forge | 100 × n² Gold | 20 × n Scrap |
| Quartermaster | 150 × n² Gold | — |
| Waygate | 200 × n² Gold | Your depth record must have reached that tier |

| Other | Cost |
|---|---|
| Shrine level | 10 Shards (Umbra shrine level 1: 3), minus up to 60% from recruit hints |
| Shortcut | See [Shortcuts](#shortcuts-waygate) |
| Respec | First is free. Then 10 × roster level in Gold, except that one respec is free each time a new skill slot opens (active: levels 5, 15, 30; passive: levels 10, 20, 40) |

**Respec (filled in for 0.2):** free respecs are counted **per character**: each starts with one, and every new skill slot gives each character another. A respec gives back all free attribute points (2 per level after the first), which are spent again on the level-up card. Only at camp.

## Bench

Characters not in the party wait at camp. Because levels are shared, they still gain full XP.
