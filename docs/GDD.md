# Maze Crawler — Game Design Document

> Status: DRAFT v0.1 — being filled in through Q&A. Sections marked _TBD_ still need decisions.

## 1. Overview
- **Working title:** Maze Crawler (_TBD_)
- **Genre:** Turn-based tactical RPG / roguelike dungeon crawler
- **Platform:** Browser, desktop and mobile from day one. The UI must work with touch: tap to select and confirm, no hover-only info, readable on portrait phones.
- **Influences:** Fire Emblem (grid tactics, weapon triangle, permadeath?), D&D (dice, classes, ability checks), roguelikes (procedural runs, meta-progression)
- **Elevator pitch (draft):** A small band of doomed strangers enters a living labyrinth, and each of them has a secret reason for being there. Pick your path room by room while corruption devours the maze behind you and something hunts you through it. Fight tactical, initiative-driven grid battles where every blow is forecast. Then make the real choice: escape together, or follow one companion's Goal into the dark.

## 2. Design Pillars (draft)
1. **Every choice is informed.** Forecasts, visible initiative, and shown skill-check odds mean losses come from decisions, not hidden math.
2. **The maze pushes back.** Corruption and the Hunter make time a resource, so dawdling is never safe.
3. **Characters are the content.** Pre-made characters with fixed kits and hidden Goals (the Justiciar is the one exception: he states his Goal outright) make party selection both a tactical and a story choice.
4. **Short runs, deep replay.** 30–60 minutes per run, with many endings to uncover across runs.

## 3. Core Loop
- **Moment-to-moment (battle):** Read the initiative timeline → spend AP moving and attacking → check forecasts (triangle, counters) → resolve.
- **Moment-to-moment (maze):** Choose an adjacent room → the clock ticks (corruption spreads, the Hunter moves) → resolve the room (battle, event/skill check, loot, recruit, rest).
- **Per-run:** Pick 2–3 characters → explore and grow stronger (XP, loot, recruits, boons/curses) → uncover Goals → choose to escape or pursue one Goal's room → ending.
- **Meta (between runs):** Unlock characters, fill the codex with Goals, endings, and lore, and buy small perks → start a new run with new party options.

## 4. Party & Characters
- **Party size:** Small adventuring party of 3–5 units, moved as a single token through the maze and deployed individually on battle maps.
- **Characters = classes:** Each pre-made character has a fixed, unique class kit, like a Fire Emblem unit. Subclass picks at set levels branch from that kit. All names are original, not D&D's. Roster _TBD_.
- **Full party (5):** When you meet a recruit with a full party, either decline them or dismiss a current member, who is gone for the rest of the run along with their Goal. There is no reserve bench.
- **Party selection:** At the start of a run, pick 2–3 characters from the ones you've unlocked. The remaining slots (up to 5) are filled by recruiting other pre-made characters you meet in the maze.
- **Stats (5):** Each stat drives both combat math and skill checks. The combat and skill-check uses below are drafts.
  | Stat | Meaning | Combat role (draft) | Skill checks (draft) |
  |---|---|---|---|
  | **Brutality** | Might | Physical damage | Force doors, break objects, intimidate |
  | **Agility** | Speed | Initiative, hit %, evasion, crit % | Dodge traps, sneak, climb |
  | **Dominion** | Occult compatibility | Force-aligned damage, triangle effects | Commune with occult phenomena, resist corruption |
  | **Vigor** | Constitution | Max HP, physical defense | Endure hazards, resist poison/exhaustion |
  | **Arcana** | Knowledge | Ability potency/accuracy, occult resistance | Read lore, solve puzzles, identify items, detect secrets |
- **In-run progression:** All four channels are used.
  - **XP and level-ups (shape approved; numbers are placeholders in `tuning.ts`):**
    - *Sources:*
      | Source | XP |
      |---|---|
      | Battle, band 1 / 2 / 3 / 4 | 60 / 80 / 100 / 120 |
      | Goal boss (any mini-maze) | 250 |
      | Escaping the Hunter / killing it | 50 / 500 |
      | Event, passed skill check | 25, to the attempter only |
    - *Everyone in the party gets the full battle XP*: it isn't split, and there's no last-hit bonus. On Story difficulty, Downed units still get it.
    - *Curve:* going from level *n* to *n + 1* costs **50 + 10 × (n − 1)** XP (50, 60, 70...). **Level cap: 20.**
      | Level | XP for that level | Total XP | Roughly when (about 18 battles per run) |
      |---|---|---|---|
      | 5 (subclass) | 80 | 260 | after about 4 battles |
      | 10 (talent 1) | 130 | 810 | after about 10 battles |
      | 15 (talent 2) | 180 | 1,610 | the end of a typical run |
      | 20 (talent 3) | 230 | 2,660 | rare: long Goal runs that clear mini-maze rooms |
    - *Every level-up gives stat growths. Every 5th level is a checkpoint:* level 5 is the subclass pick, and 10, 15, and 20 each offer a talent pick (choose 1 of 3 from the character's pool). Level-ups and checkpoint picks happen on the battle results screen.
    - *Stat growths:* each character has a growth % for each of the 5 stats. A **Growth mode** setting, chosen at the start of each run and locked for that run, decides how they apply:
      - *Random:* each stat rolls once per level (seeded) and gains +1 on a success; at least 1 stat always grows.
      - *Fixed:* each stat adds its growth % to a running total every level, and gains +1 each time the total passes 100% (the remainder carries over). There's no randomness.
    - *Max HP = the character's base HP + 2 × Vigor*, so HP grows whenever Vigor does.
    - *Recruits* join at the party's **average level, rounded down**, and make any checkpoint picks they've passed when they join.
    - *Summons* scale with their summoner's level.
    - Levels don't carry over between runs.
  - Loot and equipment found in rooms.
  - Recruiting new units in the maze to fill or replace party slots.
  - Roguelike boons and curses as run modifiers, often with trade-offs. A run curse can be moved between characters (the Penitent's *Atone*), but only specific events can remove one completely.
- **Difficulty (2 tiers):**
  - *Story:* Units are Downed instead of killed. They return after battle with penalties (e.g. an injury debuff, or max-HP loss until rested). The run ends only on a full party wipe, and Goals stay open.
  - *Classic:* Permadeath for the run. A dead character's Goal is closed.

## 5. Combat
- **Battle mode:** Separate tactical battle maps. Making contact with an enemy in the maze transitions to a dedicated arena generated from the local room/corridor context.
- **Red Crits (crit chance above 100%):** Crit chance is not capped at 100%. When it exceeds 100%, the hit is a guaranteed crit, and the **excess % is rolled as a chance for a separate, additional crit**. For example, 140% crit chance means a guaranteed crit plus a 40% chance of a second crit. Landing both is a **Red Crit**, and the forecast shows it in red. The second crit is a **separate crit hit**: the attack deals its crit damage twice, as two distinct hits. Each hit applies on-hit effects and can trigger anything that reacts to crits (such as Pyreman's Streak). Any character with enough crit sources can reach this, but the Pyreman's kit is built around it.
- **Combat math (shape approved; every number is a placeholder in `tuning.ts`):**
  - *Scale:* small numbers, like Fire Emblem: stats around 5–30, HP around 20–60, hits for 5–25.
  - *Two kinds of damage:*
    | | Attacker's power | Target's defense |
    |---|---|---|
    | **Physical** (weapon attacks, most melee) | weapon power + Brutality | Vigor + gear physical defense |
    | **Occult** (abilities tied to a force) | ability power + Dominion | Arcana + gear occult defense |
  - *Damage = power − defense*, minimum 1. No random spread, so the forecast shows exact numbers. Items can add physical or occult defense.
  - *Hit %:* physical uses 75 + 4 × (attacker Agility − target Agility); occult uses 75 + 4 × (attacker Arcana − target Agility). Then cover (light −15, heavy −30) and the triangle (±15) apply. The result is clamped to 5–100%.
  - *Crit %:* weapon or ability crit + Agility ÷ 2. There's no crit avoidance. **A crit deals ×2 damage.** Over 100%, the Red Crit rule applies, and a Red Crit lands two separate ×2 hits.
  - *Triangle:* advantage gives +15 hit and ×1.2 damage; disadvantage gives −15 hit and ×0.8 damage. Dominion has no effect on the triangle; it only powers occult damage.
  - *Devotion:* ×1.5 damage against corrupted enemies and the Hunter.
  - *Order:* power − defense (minimum 1) → triangle → Devotion → crit, rounded down once at the end.
  - *Example:* the Ironclad (Machina; Brutality 12, Agility 5; fists with power 5) punches a Primal beast (Vigor 4, no defense gear, Agility 7). Damage is (5 + 12 − 4) × 1.2 = 15.6 → **15**, and a crit does 13 × 1.2 × 2 = 31.2 → **31**. Hit is 75 − 8 + 15 = **82%**. Crit is 5 ÷ 2 → **2%**.
- **Turn structure (shape approved):**
  - *Rounds:* every unit acts exactly once per round, in initiative order. Fast units don't get extra turns.
  - *Initiative = Agility.* There is no roll; the order is fixed for the whole battle.
  - *Ties:* the player's unit goes before an enemy. Two allies tied with each other go in party order; two enemies go in spawn order.
  - *Summons* take one shared slot right after their summoner. Summons created mid-battle join that slot at once.
  - *Units joining mid-battle* (reinforcements, a freed NPC) are slotted in by Agility, starting next round.
  - *Changes to the order:* only statuses and abilities can move a unit on the timeline, and the change takes effect next round, so the shown order for the current round never changes.
  - *No delaying:* a unit acts on its slot or ends its turn. Guard is the "wait" option.
  - *Timeline display:* shows the **next 8 turns**, across round boundaries, with a marker where a new round starts. Enemy portraits carry their intent icons.
  - *Surprise:* no side gets a free round. An ambush or a Hunter contact only changes deployment positions.
  - *Example:* the Ironclad (Agility 5), Feral (9), and Marrow (6) against two beasts (7). The order is **Feral (9) → beast A (7) → beast B (7) → Marrow (6) → Marrow's summons → Ironclad (5)**, every round.
- **Resolution:** Fire Emblem–style forecasts. Before committing, the player sees hit %, crit %, and exact damage for both sides. RNG only on hit/crit rolls.
- **View:** Top-down grid, chosen for touch readability and simpler art.
- **Terrain:**
  - *Battle fog:* There are two layers.
    - **Fog of war** hides unexplored terrain. Any tile that comes within a unit's **sight** or a **light radius** is revealed for the rest of the battle.
    - **Sight and light** show what is happening right now. Enemy and neutral units, their actions, and their intents are only visible inside an ally's sight or an active light radius. Revealed terrain outside them stays visible but shows no units.
    - Braziers, flares, and some abilities create light radii.
  - *Cover and line of sight:* walls and pillars block ranged attacks, and cover lowers hit %.
  - *Hazards:* corruption pools, fire, pits, and traps.
  - *Destructible and interactive objects:* doors, levers, collapsing pillars, braziers (e.g. light braziers to push back fog).
  - There is no elevation.
- **Positioning:** No flanking, facing, or zone-of-control bonuses. The tactics come from terrain, the force triangle, initiative order, and counter management.
- **Enemy intents:** Like Into the Breach, each visible enemy shows its planned target or action. Enemies outside sight or light show nothing, even on revealed terrain, which gives fog its tactical weight. An intent is **locked at the end of the enemy's previous turn**, so it is telegraphed a full round ahead and the player can dodge it, block it, or kill the enemy before it acts.
- **Action economy (shape approved; numbers are placeholders in `tuning.ts`):**
  - *AP pool:* **3 AP for every unit**, every turn. Statuses, abilities, and gear can change it; no base stat does. This includes summons.
  - *Movement:* each unit has a **Move** value on its sheet (draft: 3 heavy, 4 standard, 5 agile). **Spending 1 AP lets it move up to its Move value in tiles**, and it can do this as many times as it has AP. Difficult terrain (rubble, shallow corruption pools) costs 2 tiles of Move per tile. A move can't be split: it ends when the unit does anything else, and unused tiles are lost.
  - *Costs:*
    | Action | AP |
    |---|---|
    | Move (up to Move tiles) | 1 |
    | Basic attack | 2 |
    | Ability | 2–3, set per ability (strong ones also have a cooldown) |
    | Use an item | 1 |
    | Interact (door, lever, brazier) | 1 |
    | **Guard** | 1, once per turn: +3 physical and occult defense until the unit's next turn |
    | Counterattack | free, once per round |
  - *Unspent AP is lost* at the end of the turn. The **Ironclad** is the exception: he converts it into Pressure.
  - *Summons* act together in one timeline slot right after their summoner, with their own 3 AP. They don't spend the summoner's AP.
  - *Example turns:* move + attack · move + move + Guard · a 3-AP ability · attack + Guard · move three times (dash).
- **Counterattacks:** Fire Emblem–style. A defender in range strikes back automatically, and the forecast shows the full exchange. Each unit can counter **once per round**, and further attacks against it that round go uncountered, which rewards focus fire. Because AP already allows multiple attacks, there is no speed-based doubling.
- **Occult forces (4):** **Primal**, **Umbra**, and **Machina** form the advantage triangle: **Machina > Primal > Umbra > Machina**. Industry tames nature, nature's vitality burns away shadow, and shadow corrupts machines. **Devotion** sits outside the triangle and is neutral against all three. It deals bonus damage to corrupted enemies and the Hunter, and Devotion abilities may cleanse curses and debuffs. Triangle advantage changes hit and damage, and the forecast shows it. **Every enemy has a force too**, so party coverage matters in every fight. Each character has **one fixed force**, so the party you build determines your coverage.
- **Battle maps:** Size and shape come from the room in the maze. Corridors produce narrow strip maps, while halls and caverns produce large open maps. Maze geometry directly shapes the tactics.
- **Abilities:** Every ability costs AP, and stronger ones also have a cooldown measured in rounds. Cooldowns reset between battles.
- **Area damage hits enemies only**, never allies. Self-damage, such as Overheat's vent burn, still applies.
- **Battle objectives:** Varied. Examples include defeat all enemies, defeat the leader, survive N rounds, protect a unit or NPC, seize an altar or tile, and escape by reaching exit tiles. Escape matters most in Hunter encounters.
- **Battle rewards:** XP and coin, sometimes loot, plus a **pick 1 of 3** reward choice (e.g. an item, extra coin, or healing).
- **Battle length:** 2–4 minutes for a typical fight, so a run has many battles. Goal bosses and the Hunter may run longer.
- **Attrition:** HP carries over between rooms. **Healing is limited**, so the party's health is a resource for the whole run. No character's main role is healing, but several have limited healing capabilities (so far the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). Healing also comes from rest rooms and scarce items. Other kits rely on lifesteal, armor, and damage prevention instead.
- **Status effects (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Two layers:* generic statuses (below) can be applied by any ability, hazard, or item. Kit-specific statuses and resources (Hunger, Fed, Pressure, Streak, Blur) live on the character sheets.
  - *Brands use generic statuses:* Sear = Burning, Shackle = Slowed, Judgment = Exposed, Ward = Warded, Mend = Regenerating. Empower Brand changes their strength, radius, or duration.
  - *Duration:* counted in rounds; it ticks down at the **end of the affected unit's own turn**. Damage and healing over time trigger at the **start** of its turn.
  - *Reapplying* refreshes the duration with no stacking. **Poisoned is the exception: it stacks** (see its row). Kit stacks like Hunger also stack.
  - *Bosses and the Hunter* aren't stunned: **Stunned lowers their Agility on their next turn** instead (see its row). Every other status works on them normally.
  - *Shown everywhere:* icons on the unit and the timeline, details on tap, and the forecast lists the statuses an attack will apply.
  - *Run curses* are a separate, run-long system and aren't statuses.

    | Status | Type | Effect | Duration |
    |---|---|---|---|
    | **Burning** | Debuff | 3 damage at the start of its turn | 2 rounds |
    | **Poisoned** | Debuff, **stacks** | 1 damage per stack at the start of its turn. Each application adds 1 stack and refreshes the duration to 4 rounds, **up to 10 stacks** | 4 rounds |
    | **Slowed** | Debuff | −2 Move (minimum 1) | 2 rounds |
    | **Rooted** | Debuff | Can't move, but can still act | 1 round |
    | **Stunned** | Debuff | Loses its next turn. **Bosses and the Hunter:** −5 Agility on their next turn instead (lower hit, evasion, and crit; the timeline order doesn't change) | 1 turn |
    | **Exposed** | Debuff | −3 physical and occult defense | 2 rounds |
    | **Weakened** | Debuff | −3 to the power of its attacks and abilities | 2 rounds |
    | **Blinded** | Debuff | −30 hit, and its sight radius drops to 1 | 1 round |
    | **Guarded** | Buff | +3 physical and occult defense (the Guard command) | until its next turn |
    | **Warded** | Buff | A shield that absorbs the next 8 damage | 3 rounds or until used up |
    | **Regenerating** | Buff | Heals 3 at the start of its turn (limited healing) | 3 rounds |
    | **Hastened** | Buff | +2 Move | 2 rounds |
    | **Injured** | Run-long debuff | Story difficulty only: −20% max HP until the next rest room | until rested |

  - *M1 builds the full list.*

## 6. The Maze (Exploration)
- **Map structure:** Grid of rooms. Each floor is a procedurally generated grid of room cells (a dungeon floor plan). The party moves room to room in 4 directions; dead ends, loops, and backtracking are possible. Each room is a node with a type (combat, event, treasure, rest, shop, boss, etc.).
- **Exploration vs combat:** Combat rooms load a separate tactical grid battle map.
- **Visibility:** Fog of war with an adjacent peek. You see the rooms you've visited, plus the outlines of rooms next to them, but a room's type stays hidden until you enter it.
- **Room types:**
  - *Battle:* a tactical fight with a varied objective.
  - *Event / skill check:* a narrative encounter resolved with D&D-style checks (lockpick, persuade, detect traps, etc.), showing each party member's % chance (see *Skill checks* below).
  - *Rest / camp:* heal, and sometimes trigger conversations between characters that reveal Goal clues.
  - *Merchant / shrine:* buy gear with currency, or make a pact for a boon that comes with a curse or cost.
  - *Traps & puzzles:* hazard rooms, secret doors, and locked passages that need keys.
  - *Recruit:* a pre-made character is met (possibly combined with an event or battle).
  - *Goal rooms:* the entrance to each character's **Goal mini-maze**, which ends in that Goal's boss and its ending. Sealed (a lore room) when the character isn't in the party.
- **Skill checks (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Odds = 40 + 3 × stat − difficulty penalty*, clamped to **5–100%**.
    | Tier | Penalty | At stat 10 | At stat 20 |
    |---|---|---|---|
    | Easy | 0 | 70% | 100% |
    | Medium | 15 | 55% | 85% |
    | Hard | 30 | 40% | 70% |
    | Deadly | 45 | 25% | 55% |
  - *Who attempts:* the player picks any party member. Each one's % is shown, with the best marked. **The outcome can differ by attempter**: the success or failure can hit that character specifically, and some characters react in their own way (barks, Goal clues).
  - *One attempter, one stat;* other party members can't help.
  - *One try:* a check can't be retried. The seeded RNG fixes its result, so quitting and reloading won't change it.
  - *Shown up front:* every option shows its outcome type (for example "Success: loot · Failure: lose HP"), and every event has a "walk away" option with no roll.
  - *Failure always costs something*: HP, a run curse, a corruption tick, or a fight. "Nothing happens" is never a failure result.
  - *Success or failure only;* there are no degrees.
  - *Kit abilities* can add a bonus or turn a check into an automatic success (for example, the Stalker's Light Fingers on locks and traps), as listed on each character's sheet.
  - *Corrupted rooms* raise every check's difficulty by one tier.
  - *Example:* a rusted gate, Brutality, Medium. The Ironclad (Brutality 12) has 40 + 36 − 15 = **61%**, and the Marrow (Brutality 4) has **37%**. On a failure, the gate's spikes cost the attempter HP.
- **Exit:** Hidden somewhere in the fog. Clues from events and lore point toward it. Escaping is a race against corruption and the Hunter. If the Hunter is still alive, it guards the exit. **The exit battle's objective is escape:** reach the exit tiles while the Hunter blocks the way; killing it is optional. Before the corruption threshold, the Hunter waits at the exit. After the threshold, it leaves to hunt the party, and if it's still hunting when the party reaches the exit, it catches up and joins the battle partway through.
- **Bosses:** Every **Goal mini-maze** ends in a climactic boss battle. **The exit is guarded by the Hunter**, unless it has been killed.
- **Scale:** A single large labyrinth per run (no floors). Difficulty rises with distance from the entrance; regions or biomes inside the maze are _TBD_. A run ends at the hidden exit, **which the Hunter guards unless it has been killed**, or at the end of a Goal mini-maze (with a boss).
- **Generation (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Grid:* **11×11**, about 90 rooms; the other cells are solid rock. M1 uses 5×5.
  - *Layout:* a random spanning tree plus about 15% extra doors for loops. Every room is reachable.
  - *Entrance:* **the center of the grid**. The exit and the Goal rooms can lie in any direction.
  - *Distance:* steps along the shortest path from the entrance. It sets the difficulty in **4 bands**, from the center outward.
  - *Exit:* random in band 3 or 4, in any direction.
  - *Goal rooms:* **all 12 placed every run**, in band 4, as dead ends with one door, at least 2 steps apart, and none of them next to the exit.
  - *Room mix (non-special rooms):* Battle 60% · Event 13% · Traps & puzzles 7% · Treasure 6% · Rest 7% · Merchant/shrine 5% · Empty 2%.
  - *Guarantees:* the first room past the entrance is never a battle; there's a merchant within band 1–2; every room has a rest room within 5 steps; recruit rooms go in bands 2–3 (count set with recruiting).
  - *Room shape from doors:* 1 door is a chamber, 2 in a line a corridor, 2 at a corner a bend, and 3–4 a hall or cavern.
  - *Exit clues:* events give its band or direction, and the Feral's Scouting points to it.
- **Goal mini-mazes:** a Goal room is the entrance to a **3×3 mini-maze (about 6–8 rooms)**, made by the same generator with a themed room pool for that Goal: its own enemies and events, Goal clue events, and no merchants. The **Goal boss** waits in the room farthest from the entrance.
  - *Sealed unless the character is in the party.* If the character isn't in the party (never met, not yet recruited, dismissed, or dead on Classic), the entrance is sealed and the room is a **lore room** with a codex fragment.
  - *The main maze's clock pauses inside:* corruption doesn't spread and the Hunter doesn't move. Clearing a mini-maze's rooms for XP and loot is a valid strategy; its themed enemies are the cost.
  - *Backing out:* the party can leave the way they came, until they enter the boss room. After that, it's the boss or nothing.
- **Encroaching threat (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Corruption* starts at the entrance (the center) and **spreads outward, behind the party**. Goal rooms (band 4) are reached last, so pursuing a Goal means pushing through corruption.
  - *Spread:* each room move corrupts **1 random frontier room** (a room connected by a door to a corrupted one). Also, **5 moves after a room is corrupted, it corrupts all its door-connected neighbors**, so the spread speeds up as the run goes on. Resting in a rest room counts as a move for the clock. Battles and events don't tick it, and it pauses inside Goal mini-mazes.
  - *Shown on the whole map:* the stain covers fog too, frontier rooms are marked, and each corrupted room shows a countdown to when it will spread.
  - *Corrupted rooms:* enemies one difficulty band stronger; a **15% chance of a run curse** on entering, shown before the move; skill checks one tier harder. They stay passable.
  - *The Hunter* waits at the exit until **move 16**, with a countdown shown, and then leaves to hunt the party. It moves one room per party move along the shortest path and is **always shown on the map** once out. Contact in either direction starts a battle. The objective is to escape by reaching the exit tiles or to kill it.
  - *After an escape:* the party ends up in the room next door that the exit tiles led to, and **the Hunter retreats to the exit**. It's released again **after 8 more party moves**, with a countdown shown. **Damage dealt to it carries over;** it doesn't heal while it waits, so it can be worn down across several fights.
  - *Exit battle:* if the Hunter is out hunting when the party reaches the exit, it **joins at round 3**, shown on the timeline.
  - *Killing it* is very hard, and the reward (a secret ending or an unlock) is _TBD_.
  - *Holding it back:* the Justiciar's *Unwavering* holds a room, the Feral's *Reclaim* cleanses one, and the Zealot's *Vigil* pauses the clock; each recharges at rest rooms. Items and events can also delay it (_content TBD_).

## 7. Roguelike Structure
- **Run length:** 30–60 minutes.
- **What persists between runs:**
  - *Character unlocks:* characters you meet or recruit become pickable at the start of future runs.
  - *Codex:* discovered Goals, endings seen, and lore fragments.
  - *Small perks:* starting items or minor boosts bought with a run currency. These stay small so runs still depend on skill.
- Randomization (loot, encounters, events): _TBD_

## 8. Items & Economy
- **Equipment:** Each character has full slots: weapon, armor, and accessories (slot count _TBD_). Gear cannot change a character's force.
- **Currencies:**
  - *Coin* is earned and spent during a run at merchants. It is lost when the run ends.
  - A separate *meta currency* (name _TBD_) carries over between runs and buys small perks.
- Consumables and keys: _TBD_

## 9. Enemies & Bosses
- **Factions (2–3), each with distinct tactics.** Draft concepts:
  - *Maze-spawn horrors:* things the maze itself produces.
  - *Lost delvers:* other people trapped inside, human and tactical.
  - *The corrupted:* delvers or creatures twisted by corruption. They are more common in corrupted rooms.
- **Bosses:** One for each Goal (at the end of its mini-maze), plus the Hunter (see §6), which also guards the exit.

## 10. Narrative & Setting
- **Tone:** Dark/grim fantasy. Oppressive, dangerous, eerie labyrinth.
- **The maze:** Its true nature is deliberately left mysterious. Different Goal endings reveal partial, contradictory truths, and piecing them together in the codex is part of the meta.
- **The Hunter:** A former delver who pursued their own Goal and was consumed by the maze. It foreshadows what a Goal can cost. The Hunter is an established character with a fixed identity. Lore hints at who they were, but their **real name is revealed only in the epilogue of the Stalker's ending**, the route where the Hunter is killed. The designer will decide their identity later.
- **Storytelling channels:**
  - Camp conversations in rest rooms.
  - Character-specific Goal clue events that only appear while that character is in the party.
  - Battle barks.
  - Ending epilogues showing what became of each survivor.
- **Premise: pre-made characters with personal goals.** Every party member is a hand-authored character with their own reason for entering the maze, a personal **Goal**.
- **Endings:**
  - *Escape ending (default win):* The party finds the exit and leaves the maze.
  - *Goal endings (unlockable):* Each character's Goal opens its own ending. Following one usually means turning away from the exit and going deeper into the maze, which brings more danger, more corruption pressure, and a different final encounter.
- **Design implications:**
  - Party composition decides which endings a run can reach, so it doubles as story selection.
  - Goals can conflict with each other or with survival (for example, one character wants out while another wants the heart of the maze). This creates tension inside the party.
  - Recruits met in the maze are also pre-made characters with their own Goals.
  - Seeing every ending is a natural reason to replay and fits the meta-progression.
- **Goal locations:** Each Goal starts at a Goal room on the main maze grid (band 4) and leads into its own **mini-maze**, which ends in the Goal boss. The mini-maze is sealed unless that character is in the party. These rooms usually sit deep inside or beyond the corruption.
- **Goal loss:** Only true death (permadeath difficulties) closes a character's Goal for the run. Being downed on easier difficulties does not. Escaping is always still possible.
- **Goal discovery:** Goals are revealed inside the maze through clues, events, and character moments, so a first run with a character feels mysterious. Once a Goal has been discovered, it is recorded in the meta-progression codex and can be tracked in later runs (tracking UX _TBD_).
- **One Goal per run:** Completing a Goal ends the run with that character's ending. Choosing whose Goal to pursue, or whether to simply escape, is the central dramatic decision.
- **Roster:** 12 pre-made characters at launch. Each one combines one occult force (Machina, Primal, Umbra, Devotion) with one **pillar of power** (Brutality, Agility, Arcana), and all 4 × 3 combinations are used exactly once. Each has a unique class kit and a Goal ending. See `docs/characters.md`. M1 uses 2–3 of them.
- **Roster (draft):** Ironclad, Pyreman, Rustmancer, Ravager, Feral, Augur, Obsidian, Stalker, Marrow, Justiciar, Penitent, Zealot. Starters: Ironclad, Feral, Marrow; only the Feral has any healing: limited, in stag form (Skinchanger). Full sheets and the web of Goal conflicts are in `docs/characters.md`.
- **Goal independence:** No Goal depends on another character being in the party. Every Goal can be pursued with any party.

## 11. Art, Audio & UI
- **Maze map:** An illustrated, aged parchment map that inks itself in as rooms are explored. Corruption spreads across it like a stain or rot.
- Battle visuals, audio, and UI layout: _TBD_

## 12. Technical Plan
- **Stack (recommended):** TypeScript + Vite. Phaser 3 for the battle grid and maze rendering, and HTML/CSS overlays for menus, forecasts, and the initiative timeline. Game logic (combat rules, generation, RNG) lives in a pure-TS core with no rendering dependencies, so it can be unit-tested and uses a seeded RNG for reproducible runs.
- **Art (recommended):** Low-res pixel art in a muted, desaturated palette to suit the grim tone. Placeholder shapes until the systems are proven.
- **Save system:** Suspend only. The run auto-saves when you quit, so you can't reload to undo outcomes. Battles also have a **limited rewind**, a few uses per run (count _TBD_, possibly more on Story), that lets you undo recent turns. Because the RNG is seeded, rewinding never rerolls an outcome.
- Architecture notes: see `docs/TECH.md`.

## 13. Scope & Milestones
- **M1: Thin full loop (vertical slice).** A tiny generated room grid; movement plus the threat clock; one battle type (initiative, forecasts, triangle) with 2–3 placeholder classes; one skill-check event; win and lose screens. Placeholder art. Detailed scope and build order: see `docs/TECH.md`.
- M2+: _TBD_

## 14. Open Questions
- Names for the three occult forces, and which characters align with which.
- Recruiting rules: how recruits are found and how often.
- The 10–12 characters and their Goals.
- Art direction details, audio, and save/resume.
