# The Maze

## Structure

- A **branching node map**: rooms joined by paths, revealed as the party walks.
- The maze is a chain of **regions** of about **10 nodes**, each ending in a **boss**.
- **6 region themes** at launch (see [Region themes](#region-themes)). Themes appear in **random order**, and difficulty depends on depth, not on theme.
  - **Theme deck (0.3, Q2 a):** themes come as a shuffled deck. Each theme appears once before any repeats, and a new deck never starts with the theme that ended the last one. The deck carries on through a run. The scripted first run stays in Lowmere (Q3 a).
- **Depth** counts regions cleared in the current run, plus the start depth.
- The **depth record** is a persistent number you chase.

## The shift

The maze reshapes itself whenever a run ends, whether the party falls or you return. Each run starts with a new layout and a new theme order.

## Visibility

- You see **only as far as the next fork**. The types of the nodes beyond are hidden until you reach them.
- **Once you choose a path**, its rooms up to the next fork are shown.
- **Forks are blind:** a fork shows only how many paths there are, not what is down them. Hints from shrines, events and the Foresight affix can reveal a path's first room (see [Fork hints](#fork-hints)).

## Region themes

- **Region rule:** each theme has **one rule** that applies to **both sides** in every fight there.
- **Enemy family (fixed roles):**

| Role | Row | Job |
|---|---|---|
| **Bruiser** | Front | Steady physical damage |
| **Tank** | Front | High HP and armor. It protects the back row |
| **Caster** | Back | Magic damage or control, which can't be evaded |
| **Archer** | Back | Physical ranged damage |
| **Special** ×1–2 | Either | The family's own twist |

- Plus **elites** (any role with random modifiers) and **one boss** per theme.
- **Counters are very soft.** A theme can lean against a character, but only a little (as a rough guide, **no more than about 10–15%** on any one thing). The region rule, applying to both sides, is the main way a theme leans.

### The 6 themes

Names are final since 0.8 (see [narrative.md](narrative.md#regions-and-enemies-sheet-5)); flavor comes in 0.9. Each theme is designed one at a time (rule, family, elites, boss), and the details are in [regions.md](regions.md).

- Each theme also has one **elite modifier** that its elites always get, on top of the random ones.

| # | Region | Region rule (both sides) | Enemy family idea |
|---|---|---|---|
| 1 | **Lowmere** | Damage over time **+25%** | Poisoners and bleeders|
| 2 | **Cinderhall** | Armor **+20%** | Armored machines|
| 3 | **Hollowmarch** | Healing **−30%** | Undead that wear the party down|
| 4 | **Greenmaw** | Haste **+15%** | Fast beasts that hunt in packs|
| 5 | **Vesperhold** | **Judgment:** every 10 s, the top damage dealer on each side is stunned for 1 s | Temple guards who punish control and big hitters|
| 6 | **Nightwell** | Crit chance **+15%** | Evasive shadow things|

## Node types

| Node | Effect |
|---|---|
| Fight | A normal encounter with the region's enemy family |
| Elite | A tougher fight with random modifiers and better loot |
| Boss | Ends the region. Beating it moves you to the next region. The last region of a tier ends in a **Warden** instead (see [Scaling](#scaling)) |
| Treasure | A loot cache |
| Rest | Heals more than the regen between fights |
| Event | A text encounter with choices. May react to the party's domains |
| Shrine | Belongs to one of the 4 domains. Its effect depends on whether that domain's followers are in the party |
| Merchant | A wandering trader buying and selling for Gold |
| Recruit hint | Shows its domain. Gives a hint that lowers that domain's next shrine level cost, or a few Shards once the domain's shrine is complete (see [camp.md](camp.md#recruitment)) |

### Shrines, events and rests

Settled 2026-12-14 (open question 14). All writing comes in the narrative pass.

- **Shrine, with that domain's follower in the party:** a **blessing** for the rest of the region.
  - **Primal:** +10% max HP, and regen in fights is doubled.
  - **Machina:** +15% armor and magic resistance.
  - **Devotion:** each fight starts with a party-wide ward worth **10% of max HP**.
  - **Umbra:** +10% crit chance.
- **Shrine, without a follower:** an **offering**: pay **20 × tier Gold** for the blessing at **half strength**, or walk on.
- **Shrine details** (0.5 sheet 2, Q5 a):
  - The shrine's **domain** is rolled when the region is made, at random among the 4, and shown on the node (like recruit hints).
  - **Stacking:** blessings from different domains stack. The same domain's blessing twice doesn't: the **stronger one is kept** (a full blessing replaces a half-strength one).
  - The **offering is a decision stop**, counted as an Event stop. With Event stops off, the default is to **pay if you have the Gold** (Q9 a).
  - A blessing ends when the **region ends** (after the boss) or the **run ends**.
  - A region with 2 shrines rolls a domain for **each**.
  - A visit (blessing or offering) **lifts one curse**, the **oldest** one (B7 a), and **reveals the next fork**. Walking on does neither.
- **Event:** **2–3 choices**, built from shared parts.
  - **Gains:** Gold, an item, healing, a region-long blessing, or (rarely) a Relic Shard.
  - **Costs:** HP, Gold, a fight, or a region-long **curse** (a small debuff).
  - Some choices **appear only** with a certain **domain's follower** or **class** in the party, and these are usually the best.
  - **At launch: 20 events** (8 general, plus 2 per region theme). The list is in [events.md](events.md).
- **Curses** (Q6 a; numbers are starting values): region-long debuffs from events.
  1. **Frail:** −10% max HP.
  2. **Sluggish:** −10% haste. It's a plain penalty: it **adds** to slows (which don't add to each other) and can't be cleansed (B8 a).
  3. **Exposed:** −15% armor and magic resistance.
  4. **Unlucky:** −5% crit chance (never below 0).
  5. **Weary:** the heal after each fight is halved.
  6. **Haunted:** enemies start each fight with a ward worth 10% of their max HP.
  - Different curses stack; the same curse twice does nothing more. None of them can be cleansed. A curse ends with the **region**, when a **shrine lifts it**, or when the **run ends**.
  - Curses and blessings show as **chips under the Maze view's region banner**.
- **Event blessings** (Q7 a): an event's "region-long blessing" is one of:
  - one of the **4 domain blessings at full strength** (no follower needed; the event names the domain), or
  - one of **4 event-only boons**: **Fortune** (+25% Gold), **Bounty** (+25% XP), **Keen Eye** (every fork reveals each path's first room), **Vigor** (the heal after each fight is doubled).
  - Same stacking and duration rules as shrine blessings.
- **Filled in for 0.5 (approved 2026-12-15):** Fortune adds to the Quartermaster's Gold bonus, and both count for event Gold. Weary and Vigor together cancel out. A random blessing or curse prefers one the party doesn't have. The Devotion blessing's ward goes on top of max ward, like a shield.
- **Rest:** heals **40%** of max HP (see [combat.md](combat.md#hp-and-attrition)).

### Node frequencies

Starting values (Tuning 5), to adjust in play. Each node before the boss rolls its type from this table (a region has about 9).

| Node | Chance | Typical region |
|---|---|---|
| Fight | 47% | about 4–5 |
| Elite | 18% | about 1–2 |
| Event | 10% | about 1 |
| Treasure | 8% | about 1 |
| Shrine | 6% | about 1 every 2 regions |
| Rest | 5% | about 1 every 2 regions |
| Merchant | 4% | about 1 every 3 regions |
| Recruit hint | 2% | about 1 every 5 regions |

- **EV a:** Elite raised from 15% to 18% (Fight from 50% to 47%), because the no-two-Elites rule rejects some Elite rolls. Measured: about 1.1 Elites and 4.4 Fights per region.
- **Recruit hint's domain (0.2):** rolled when the region is made, at random among the 4 domains, and shown on the node in the Ahead bar.
- **Guarantees:** the **first node** of a region is always a **Fight**. **No two Elites in a row.** **At most one** Merchant and one Recruit hint per region. A fork's paths never start with the **same type**.
- **Before the boss:** the last fork is always a **Rest or a Merchant**, to prepare. Which side is which is random (0.5; Rest used to be always on the left).
- **Shape:** **2–3 regular forks** per region (a 3rd one **1 time in 3**), each with **2 paths of 2 rooms** that merge into one room, then the **last fork** (Rest or Merchant) before the boss. That makes **8 or 11 rooms** before the boss, **about 9** on average (EU a).

### Fork hints

Settled 2026-12-15 (0.5 sheet 2, Q8 a).

- A revealed fork shows the **type of each path's first room**, and the domain for a Shrine or Recruit hint.
- **Sources:**
  1. **Shrines:** a visit reveals the **next fork**.
  2. **Events:** some choices give **Scout ahead** (the next **2 forks**); the **Keen Eye** boon reveals every fork for the rest of the region. Scout ahead past the region's last fork **carries into the next region** (B10 a).
  3. **Items:** the trinket-only affix **Foresight**: a **25% chance per fork** to reveal it. The party's chances add up, to at most 100% (see [items-economy.md](items-economy.md#rarity-and-affixes)). Each fork is rolled once, when it comes into view.
- With fork stops off, the default is still a random path.

## Travel

Walking from one room to the next takes **3–4 s** (random). Fights take up most of the time.

## Decision stops

The game runs on its own until one of these happens, then pauses (also in a background tab) and waits for you:

1. **Route fork:** choose a path.
2. **Boss or big threat:** confirm, or prepare first.
3. **Level-up:** spend points for the active 4.
4. **Event, or notable loot**, such as a unique.
5. **Full pack:** return to camp (the maze shifts) or keep going with new finds auto-salvaged.

### Turning stops off

Each stop type can be turned off in the Menu (0.6). **All are on for a new player.** A stop that is off is replaced by a default action:

| Stop | Default action when off |
|---|---|
| Route fork | Take a random path |
| Boss or Warden (one switch, H3) | Always fight |
| Level-up | Spend points by each character's preset |
| Event | Pick one of the choices at random. Shrine offerings share this switch: pay if the party has the Gold |
| Merchant (C4 a) | Walk past without buying |
| Notable loot | Keep it in the pack (uniques are never auto-salvaged) |
| Full pack | Keep going, and auto-salvage new finds |

- **Defeat** can't be turned off (H1).
- **A respec** always opens the point-spending card, even with Level-up stops off (H2).
- Turning a stop off doesn't answer one that is already showing (H4).
- The switches are part of the save, and New game turns them all back on (H5).

## Scaling

- A **tier** is **10 regions** (about 100 nodes).
- **Growth within a tier (K2 a and S1 a, 0.7; was flat):** enemy HP and damage grow **+13%** of the tier's numbers per region, so region 10 has ×2.17. The growth starts over in the next tier. Armor, evasion and magic resistance still step only with tiers.
- **Run length (K1 a; Q2 d, 0.7):** a mixed party's **second run** should last **about 90 minutes** (was about 60; the game already gives 89–96 after the balance pass).
- **Additive steps:** each tier adds **+100% of base stats**, so tier *n* = base × *n*. Tier 20 is 20 times the base (FA b; was +50%). Gear grows only **+50% per tier** (see [items-economy.md](items-economy.md#weapons-and-base-stats)), so the party's power has to come from levels, skills and gear rarity too.
- **Wardens:** the last region of each tier ends in a **Warden** instead of a normal boss. A Warden is a tougher boss, and beating it breaks through to the next tier.
- The **depth factors** for armor and evasion step with the tiers, so gear keeps its value within a tier (formula in [combat.md](combat.md#armor-and-evasion)).
- **Waygate shortcuts** start you at the beginning of a tier (see [camp.md](camp.md#shortcuts-waygate)).

## Onboarding

A new player should reach their **first fall and shift after about 5 minutes**, at about **level 9**, so the core loop is taught early (EW c: the target now matches what the scripted run gives).

- **The first run is scripted.** At **depth 2**, the run ends at a **Warden the party can't beat**. It shows the tier wall early, and the party falls there. The first-run Warden gets an **extra ×3 HP**, and its time-limit mechanic (such as the Drowned Suitor's Rising Water) **starts at once**. It's a real fight, just nearly impossible.
- **The scripted run repeats until the first fall.** If you return to camp before falling, the next run is scripted again, so the Warden and the first-fall reward can't be skipped.
- The Warden ends the **2nd region** of the run (shown as Depth 2). If the party falls earlier on run 1 (for example to the first boss), that still counts as the first fall.
- **If the party beats that Warden (V6 a),** the script is over: the run goes on as a normal one, with themes from the deck and Wardens at their normal strength. The first-fall reward still waits for the first fall.
- That first fall gives the one-time **Relic Shard reward** for the Umbra shrine's first level (see [camp.md](camp.md#recruitment)).
- From the second run on, the maze follows the normal rules: tiers of 10 regions, with a Warden at the end of each.
