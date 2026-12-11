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
3. **Characters are the content.** Pre-made characters with fixed kits and hidden Goals (the Justiciar is the one exception: she states her Goal outright) make party selection both a tactical and a story choice.
4. **Short runs, deep replay.** 30–60 minutes per run, with many endings to uncover across runs.

## 3. Core Loop
- **Moment-to-moment (battle):** Read the initiative timeline → spend AP moving and attacking → check forecasts (triangle, counters) → resolve.
- **Moment-to-moment (maze):** Choose an adjacent room → the clock ticks (corruption spreads, the Hunter moves) → resolve the room (battle, event/skill check, loot, recruit, rest).
- **Per-run:** Pick 2–3 characters → explore and grow stronger (XP, loot, recruits, boons/curses) → uncover Goals → choose to escape or pursue one Goal's room → ending.
- **Meta (between runs):** Unlock characters, fill the codex with Goals, endings, and lore, and buy small perks → start a new run with new party options.

## 4. Party & Characters
- **Party size:** Small adventuring party of 3–5 units, moved as a single token through the maze and deployed individually on battle maps.
- **Characters = classes:** Each pre-made character has a fixed, unique class kit, like a Fire Emblem unit. Subclass picks at set levels branch from that kit. Each character also has **base abilities** outside its signature and subclasses, all known from level 1: **2**, or **3** for the Arcana-pillar characters (Rustmancer, Augur, Marrow, Zealot) (_draft_). All names are original, not D&D's. Roster _TBD_.
- **Full party (5):** When you meet a recruit with a full party, either decline them or dismiss a current member, who is gone for the rest of the run along with their Goal. There is no reserve bench.
- **Party selection:** At the start of a run, pick 2–3 characters from the ones you've unlocked. The remaining slots (up to 5) are filled by recruiting other pre-made characters you meet in the maze.
- **Stats (5):** Each stat drives both combat math and skill checks. The combat and skill-check uses below are drafts.
  | Stat | Meaning | Combat role (draft) | Skill checks (draft) |
  |---|---|---|---|
  | **Brutality** | Might | Physical damage | Force doors, break objects, intimidate |
  | **Agility** | Speed | Initiative, attack hit %, evasion against attacks, attack crit % | Dodge traps, sneak, climb |
  | **Dominion** | Occult compatibility | Magical damage | Commune with occult phenomena, resist corruption |
  | **Vigor** | Constitution | Max HP | Endure hazards, resist poison/exhaustion |
  | **Arcana** | Knowledge | Magical attack accuracy, spell potency (shields and damage over time), magical and divine resistance | Read lore, solve puzzles, identify items, detect secrets |
- **In-run progression:** All four channels are used.
  - **XP and level-ups (shape approved; numbers are placeholders in `tuning.ts`):**
    - *Sources:*
      | Source | XP |
      |---|---|
      | Battle, band 1 / 2 / 3 / 4 | 60 / 80 / 100 / 120 |
      | Goal boss (any mini-maze) | 250 |
      | Escaping the Hunter / killing it | 50 / 500 |
      | Event, passed skill check | 25, to the whole party |
    - *The party levels together:* every member always has the same XP and level. All XP (battles, events, bosses) goes to the whole party in full; it isn't split, and there's no last-hit bonus. On Story difficulty, Downed units still get it.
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
      - *Fixed:* each stat adds its growth % to a running total every level, and gains +1 each time the total passes 100% (the remainder carries over). The running total starts at 0. There's no randomness.
    - *Max HP = the character's base HP + 2 × Vigor*, so HP grows whenever Vigor does.
    - *Starting numbers (_draft_, checked by `tests/balance.test.ts`):*
      - **Level-1 stats total 35:** the pillar is 12, the secondary lean 9, and the other three share 14 (about 4–5 each). The lean can be any non-pillar stat.
      - **Growths total 200%** (about 2 stat points per level): pillar about 65%, lean about 60%. A typical run (level 1 → 15) adds about 28 points.
      - **Base HP by role:** frontline 22, middle 16, back line 14.
      - **Move by build:** 3 heavy, 4 standard, 5 agile.
    - *Recruits* join at the party's shared level and XP, and make any checkpoint picks they've passed when they join.
    - *Summons* scale with their summoner's level.
    - Levels don't carry over between runs.
  - Loot and equipment found in rooms.
  - Recruiting new units in the maze to fill or replace party slots.
  - **Boons and curses** are run modifiers, often with trade-offs. Boons and run curses are both described below.
  - **Run curses (shape approved; numbers are placeholders in `tuning.ts`):**
    - *Each curse belongs to one character* and lasts until removed or the run ends. It leaves with its character (death or dismissal). The Penitent's *Atone* moves one to himself.
    - *Gained from:* entering a corrupted room (15%, a random party member, seeded); a failed skill check (the attempter); a shrine pact (the character who makes it).
    - *Limits:* no duplicates on one character (a repeat rolls a different curse); **at most 3 per character**. A curse that would go over the limit goes to the next character in party order, and if everyone is full, it's lost.
    - *Removal:* rare **cleansing events** (1–2 per run, for example a holy spring or a confessor); **shrines**, for a price (coin or max HP); and an **Empowered Solace** from the Zealot, which removes one run curse from its target (once per battle), in addition to its normal cleanse. Rest rooms don't remove curses.
    - *Shown* as icons on the character, on the map and in battle, with details on tap.
  - **Boons (shape approved; numbers are placeholders in `tuning.ts`):**
    - *Each boon belongs to one character*, the same as curses: **at most 3 per character**, no duplicates, and it leaves with its character. Shown as icons.
    - *Gained from:* a **shrine pact** (see 3 boons and pick 1; the pact maker also gets a random run curse, so a character with 3 curses can't make a pact); **rare events** (a boon with no cost, 1–2 per run); and sometimes a **battle reward**, where one of the pick 1 of 3 options is a boon (rate _TBD_) and the player gives it to any party member with a free boon slot.
    - *Lost:* entering a corrupted room makes a **separate 15% roll (seeded)**, apart from the curse roll, that strips one boon from a random party member who has one. If nobody has a boon, nothing happens. Nothing else removes boons.
    - *Draft boon table:*

      | Boon | Effect |
      |---|---|
      | Hale | +10% max HP |
      | Fleet | +1 Move |
      | Steadfast | Starts each battle Warded for 1 round |
      | Keen | +10 crit |
      | Blessed | Healing received ×1.5 |
      | Unseen | Enemies prefer other targets |
      | Venomous | Physical hits apply 1 Poisoned stack |
      | Lucky | +15 check odds |

      | Curse | Effect |
      |---|---|
      | **Withering** | −10% max HP |
      | **Leaden** | −1 Move |
      | **Dread** | Starts each battle Exposed for 1 round |
      | **Ill-starred** | −10 crit chance |
      | **Hollow** | Healing received is halved |
      | **Marked** | Enemies prefer this character when choosing intents |
      | **Rot** | Starts each battle with 2 stacks of Poisoned |
      | **Clouded** | −15 on this character's skill-check odds |
- **Difficulty (2 tiers):**
  - *Story:* Units are Downed instead of killed. They return after battle with penalties (e.g. an injury debuff, or max-HP loss until rested). The run ends only on a full party wipe, and Goals stay open.
  - *Classic:* Permadeath for the run. A dead character's Goal is closed.

## 5. Combat
- **Battle mode:** Separate tactical battle maps. Making contact with an enemy in the maze transitions to a dedicated arena generated from the local room/corridor context.
- **Red Crits (crit chance above 100%):** Crit chance is not capped at 100%. When it exceeds 100%, the hit is a guaranteed crit, and the **excess % is rolled as a chance for a separate, additional crit**. For example, 140% crit chance means a guaranteed crit plus a 40% chance of a second crit. Landing both is a **Red Crit**, and the forecast shows it in red. The second crit is a **separate crit hit**: the attack deals its crit damage twice, as two distinct hits. Each hit applies on-hit effects and can trigger anything that reacts to crits (such as Pyreman's Streak). Any character with enough crit sources can reach this, but the Pyreman's kit is built around it.
- **Combat math (shape approved; every number is a placeholder in `tuning.ts`):**
  - *Scale:* small numbers, like Fire Emblem: stats around 5–30, HP around 20–60, hits for 5–25.
  - *Two sources, four damage types.* Every hit comes from an **attack** or a **spell** (see below), and separately it has one of four **damage types**:
    | Type | Reduced by | Used by |
    |---|---|---|
    | **Physical** | armor physical defense | most weapons, beast forms, minions, Piston Strike, Vent |
    | **Magical** | Arcana (armor adds none) | Wand, Focus, and Tome attacks; Caster enemies; the Marrow's drains and Grave Grasp |
    | **Pure** | nothing (ignores all defense) | fixed-damage spells: Snare, Juggernaut collisions |
    | **Divine** | Arcana | Devotion abilities (brands, hallowed ground); ×1.5 against corrupted enemies, the Hunter, and undead |

    **Pure damage ignores the target's whole defense number:** armor, Arcana, and every defense buff or debuff (Guard, Exposed, the Dreadlord's minion bonus). Everything else still applies: cover against spells, the triangle, Unflinching, crit, and Warded shields. **Undead** are the Marrow, its minions, and undead enemies. Divine power per ability is set with the Devotion kits (_TBD_; nothing in M1 deals divine damage).
  - *Attacks scale with the weapon; spells scale with level.* **Spell power = 5 + level ÷ 3**, rounded down (_draft_; 5 / 6 / 8 / 10 at levels 2 / 5 / 10 / 15, the same as weapon power per band).
    | | Attacks | Spells | Target's defense |
    |---|---|---|---|
    | **Physical** | weapon power + Brutality (Agility for Rifle, Dual Pistols, Daggers) | spell power + Brutality | armor physical defense |
    | **Magical** | weapon power + Dominion (Wand, Focus, Tome) | spell power + Dominion | Arcana (armor adds none) |

    **Beast forms and summons have no gear, so their attacks use spell power** as their natural weapon. Spells that deal fixed damage deal **pure** damage equal to **spell power − 2** (Snare, Juggernaut collisions; _draft_). Status ticks such as Burning don't use spell power (Arcana ÷ 4 already adds to them).
  - *Damage = power − defense*, minimum 0: a hit can do no damage. No random spread, so the forecast shows exact numbers. Items can add physical or magical defense.
  - *Attacks and spells:* an **attack** is a basic weapon attack, including Wand, Focus, and Tome attacks, counters, and anything else that uses the weapon (shots, turret fire, bot attacks). A **spell** is anything that isn't an attack: abilities, brands, summons' spells, a Hook. **Spells never miss; they can only be mitigated**, by defense, Guard, Warded, the triangle's damage multiplier, cover, and Unflinching.
  - *Hit % (attacks only):* physical attacks use 75 + 3 × (attacker Agility − target Agility); magical attacks use 75 + 3 × (attacker Arcana − target Agility). Add the weapon's hit modifier (§8). Then cover (light −15, heavy −30), the triangle (±15), and the target's armor weight (Medium +5, Heavy +10; see §8) apply. The result is clamped to 5–100%.
  - *Spell potency:* Arcana ÷ 4 is added to a spell's shields and damage-over-time ticks. Healing from spells stays flat (healing is limited). Summons don't gain potency; they scale with their summoner's level (§4).
  - *Cover against spells:* light cover −2 damage, heavy cover −4, applied right after defense. Blinded's −30 hit doesn't affect spells.
  - *Crit %:* attacks use weapon crit + Agility ÷ 2. **Spells crit only from the ability's own crit value** (no stat adds to it). There's no crit avoidance. **A crit deals ×2 damage.** Over 100%, the Red Crit rule applies, and a Red Crit lands two separate ×2 hits.
  - *Triangle:* advantage gives +15 hit (attacks only) and ×1.2 damage; disadvantage gives −15 hit (attacks only) and ×0.8 damage. Dominion has no effect on the triangle; it only powers magical damage.
  - *Divine:* ×1.5 damage against corrupted enemies, the Hunter, and undead. This replaces the old Devotion force bonus: Devotion weapon attacks deal plain physical or magical damage.
  - *Order:* power − defense − cover (spells only), minimum 0 → triangle → divine bonus → Unflinching ×0.8 (spells against the Justiciar) → crit, rounded down once at the end. Pure damage skips only the defense step (it isn't divine, so no divine bonus).
  - *Example:* the Obsidian (Umbra; Brutality 12, Agility 5; sword with power 5) strikes a Machina construct (band 1 Light armor, physical defense 4, Agility 7). Damage is (5 + 12 − 4) × 1.2 = 15.6 → **15**, and a crit does 13 × 1.2 × 2 = 31.2 → **31**. Hit is 75 − 6 + 15 = **84%**. Crit is 5 ÷ 2 → **2%**.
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
  - *Example:* the Ironclad (Agility 5), Feral (12), and Marrow (5) against two beasts (7). The order is **Feral (12) → beast A (7) → beast B (7) → Ironclad (5) → Marrow (5) → Marrow's summons**, every round. The Ironclad and the Marrow tie, so party order puts the Ironclad first.
- **Resolution:** Fire Emblem–style forecasts. Before committing, the player sees hit %, crit %, and exact damage for both sides. RNG only on hit/crit rolls.
- **View:** Top-down **flat-top hex grid**, chosen for touch readability and simpler art. (The maze map stays a square grid of rooms; only battle maps are hexes.)
- **Hex geometry:** every hex has **6 neighbors**; "adjacent" means those 6. Ranges and distances count hex steps. A "straight line" (Haul, knockback) runs in one of the 6 hex directions. Battle maps keep their columns × rows sizes on the hex layout.
- **Terrain:**
  - *Battle fog:* There are two layers.
    - **Fog of war** hides unexplored terrain. Any tile that comes within a unit's **sight** or a **light radius** is revealed for the rest of the battle.
    - **Sight and light** show what is happening right now. Enemy and neutral units, their actions, and their intents are only visible inside an ally's sight or an active light radius. Revealed terrain outside them stays visible but shows no units.
    - Braziers, flares, and some abilities create light radii.
  - *Cover and line of sight:* walls and pillars block line of sight for ranged attacks and spells; units and rubble don't. **Cover is tile-based:** a unit standing on rubble has **light cover** against every attack and spell, melee included. Pillars only block sight; no M1 tile gives heavy cover (the value stays for later tiles). Cover lowers attack hit % and reduces spell damage (see Combat math).
  - *Hazards:* corruption pools, fire, pits, and traps.
  - *Destructible and interactive objects:* doors, levers, collapsing pillars, braziers (e.g. light braziers to push back fog).
  - There is no elevation.
- **Positioning:** No flanking, facing, or zone-of-control bonuses. The tactics come from terrain, the force triangle, initiative order, and counter management.
- **Enemy intents:** Like Into the Breach, each visible enemy shows its planned target or action. Enemies outside sight or light show nothing, even on revealed terrain, which gives fog its tactical weight. An intent is **locked at the end of the enemy's previous turn**, so it is telegraphed a full round ahead and the player can dodge it, block it, or kill the enemy before it acts. **First intents lock at deployment**, so round 1 is telegraphed too. **A shown intent never changes:** if its target dies before the enemy acts, the enemy moves toward the nearest party unit and doesn't attack.
- **Action economy (shape approved; numbers are placeholders in `tuning.ts`):**
  - *AP pool:* **3 AP for every unit**, every turn. Statuses, abilities, and gear can change it; no base stat does. This includes summons.
  - *Movement:* each unit has a **Move** value on its sheet (draft: 3 heavy, 4 standard, 5 agile). **Spending 1 AP lets it move up to its Move value in tiles**, and it can do this as many times as it has AP. Difficult terrain (rubble, shallow corruption pools) costs 2 tiles of Move per tile. A move can't be split: it ends when the unit does anything else, and unused tiles are lost.
  - *Design intent (designer, 2026-12-10):* every character should do **something interesting every turn**. At 3 AP the shape of a turn is **1 AP to move into position, 1 AP to do something cool, 1 AP to attack and reap the reward of that cool thing**. So 1 AP is the default for everything, and a **2 or 3 AP action must be very cool and impactful**, because it gives up that much of the power budget (a 2 AP action replaces the cool thing or the attack; a 3 AP action replaces the whole turn).
  - *Costs:*
    | Action | AP |
    |---|---|
    | Move (up to Move tiles) | 1 |
    | Basic attack | 1 |
    | Ability | 1 by default; **2 only for very strong attacks** (Piston Strike, raising a minion); nothing costs 3. Strong ones also have a cooldown |
    | Use an item | 1 |
    | Interact (door, lever, brazier) | 1 |
    | **Guard** | 1, once per turn: +3 physical and magical defense until the unit's next turn |
    | Counterattack | free, once per round |
  - *Enemy turns:* an enemy has the same 3 AP and spends it all: it moves as many times as it takes (1 AP each) to reach its target, then attacks with every AP it has left. Its target is anyone it can attack this turn with at least one attack kept back. Intents show the attacks promised ("×3" adjacent, "×2" after one move, "×1" after two). Counters stay once per round, so later hits aren't countered.
  - *Unspent AP is lost* at the end of the turn.
  - *Summons* act together in one timeline slot right after their summoner, with their own 3 AP. They don't spend the summoner's AP.
  - *Example turns:* move + attack · move + move + Guard · move + ability + attack · attack + attack + Guard · a 2-AP strong attack + attack · move three times (dash).
- **Counterattacks:** Fire Emblem–style. A defender **whose weapon range matches the attacker's distance** strikes back automatically (range is exact; see §8), and the forecast shows the full exchange. Each unit can counter **once per round**, and further attacks against it that round go uncountered, which rewards focus fire. Because AP already allows multiple attacks, there is no speed-based doubling. **Attacks from invisibility can't be countered** (any source: Blur, abilities, items). **Only attacks trigger counters; spells never do.** Stunned units can't counter; Rooted units can. **Order:** the attack lands → reactions to the hit (the Ironclad's Pressure gain and any Vent) → the counter, if the attacker is still alive.
- **Occult forces (4):** **Primal**, **Umbra**, and **Machina** form the advantage triangle: **Machina > Primal > Umbra > Machina**. Industry tames nature, nature's vitality burns away shadow, and shadow corrupts machines. **Devotion** sits outside the triangle and is neutral against all three. Its abilities deal **divine** damage (bonus against corrupted enemies, the Hunter, and undead), and Devotion abilities cleanse debuffs, and the Zealot's **Empowered** Solace can also remove run curses (see §4). Triangle advantage changes hit and damage, and the forecast shows it. **Every enemy has a force too**, so party coverage matters in every fight. Each character has **one fixed force**, so the party you build determines your coverage.
- **Battle maps:** Size and shape come from the room in the maze. Corridors produce narrow strip maps, while halls and caverns produce large open maps. Maze geometry directly shapes the tactics.
- **Abilities:** Every ability costs AP, and stronger ones also have a cooldown measured in rounds. Cooldowns reset between battles.
- **Area damage hits enemies only**, never allies. Self-damage, such as Overheat's vent burn, still applies. **Exception:** the Augur's Star-fall (Omen) hits everyone in its area, allies included; it's telegraphed a turn ahead.
- **Battle objectives:** Varied. Examples include defeat all enemies, defeat the leader, survive N rounds, protect a unit or NPC, seize an altar or tile, and escape by reaching exit tiles. Escape matters most in Hunter encounters.
- **Battle rewards:** XP and coin, sometimes loot, plus a **pick 1 of 3** reward choice (e.g. an item, extra coin, or healing).
- **Battle length:** 2–4 minutes for a typical fight, so a run has many battles. Goal bosses and the Hunter may run longer.
- **Attrition:** HP carries over between rooms. **Healing is limited**, so the party's health is a resource for the whole run. No character's main role is healing, but several have limited healing capabilities (so far the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). Healing also comes from rest rooms and scarce items. Other kits rely on lifesteal, armor, and damage prevention instead.
- **Status effects (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Two layers:* generic statuses (below) can be applied by any ability, hazard, or item. Kit-specific statuses and resources (Hunger, Fed, Pressure, Streak, Blur) live on the character sheets.
  - *Brands use generic statuses:* Sear = Burning, Shackle = Slowed, Judgment = Exposed, Ward = Warded, Mend = Regenerating; talent brands Zeal = Hastened, Penance = Weakened, Blind = Blinded. Brands always land (they're spells). What Empower Brand does to each is on the Zealot's sheet.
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
    | **Exposed** | Debuff | −3 physical and magical defense | 2 rounds |
    | **Weakened** | Debuff | −3 to the power of its attacks and abilities | 2 rounds |
    | **Blinded** | Debuff | −30 hit on attacks (spells are unaffected), and its sight radius drops to 1 | 1 round |
    | **Guarded** | Buff | +3 physical and magical defense (the Guard command) | until its next turn |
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
  - *Recruit:* a pre-made character met in the maze (see *Recruiting*).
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
- **Goal mini-mazes:** a Goal room is the entrance to a **3×3 mini-maze (about 6–8 rooms)**, made by the same generator with a themed room pool for that Goal: its own enemies and events, Goal clue events, and no merchants. The **Goal boss** waits in the room farthest from the entrance. **Exception:** the Pyreman's Goal room (*The Hoard*) is a single boss room with no mini-maze, hidden until all 5 map pieces are found.
  - *Sealed unless the character is in the party.* If the character isn't in the party (never met, not yet recruited, dismissed, or dead on Classic), the entrance is sealed and the room is a **lore room** with a codex fragment.
  - *The main maze's clock pauses inside:* corruption doesn't spread and the Hunter doesn't move. Clearing a mini-maze's rooms for XP and loot is a valid strategy; its themed enemies are the cost.
  - *Backing out:* the party can leave the way they came, until they enter the boss room. After that, it's the boss or nothing.
- **Recruiting (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Pool:* **any of the 12 characters not in the starting party**, locked or unlocked, **all equally likely**. Chosen when the maze is generated.
  - *Count:* **4–5 recruit rooms per run**, in bands 2–3.
  - *Meeting types, mixed:* **talk** (an event, no risk); **rescue** (a battle with a "protect the unit" objective, and if they die, they're lost); **persuade** (a skill check, and on a failure they refuse, with the usual failure cost).
  - *One try:* a failed rescue or persuade check loses the recruit for the run.
  - *Joining:* they join at the party's shared level and XP, and introduce themselves with their "Says they're here for" line. Their hidden Goal is discovered in play.
  - *Full party:* decline, or dismiss a current member (gone for the run, with their Goal).
  - *Declining:* they **wait in their room**, so the party can come back later with space.
  - *Corruption:* if corruption reaches a recruit's room before the party does, the recruit is **gone from the run**. The room becomes a normal corrupted room.
  - *Unlocking:* **entering a recruit's room counts as meeting them** and unlocks a locked character for future runs, whether they join, are declined, refuse, or die in a failed rescue. A recruit lost to corruption before the party arrives was never met, so they stay locked.
  - *Conflicts never block recruiting.* Characters with conflicting Goals join without trouble; the tension shows up in camp conversations and barks.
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
- **Equipment:** Each character has **1 weapon, 1 armor, and 2 accessory slots**. Gear cannot change a character's force.
  - *Weapons* have one of **14 types**. Each character can use **2 types** (listed on their sheet), and characters who share a type can share its weapons. Every character starts with a basic weapon of the first type on their list. A weapon sets **power, crit, hit, and range**; hit is a modifier (default 0) added to hit % (§5). **Wand, Focus (Orb), and Tome** basic attacks deal **magical** damage (power + Dominion against Arcana, hit from Arcana); every other type deals physical damage. Crit and hit by type: M1 stand-in values are in `docs/TECH.md`. **Rifle, Dual Pistols, and Daggers** add **Agility** to power instead of Brutality; the other physical types add Brutality.
  - *Range is exact and set by type:* a weapon attacks and counters only at its listed distance.

    | Class | Types | Range |
    |---|---|---|
    | Melee | Gauntlets, Warhammer, Claws, Daggers, Sword & Shield, Hooks, Spear, Staff | 1 |
    | Ranged | Dual Pistols, Wand, Focus (Orb), Tome | 2 |
    | Long ranged | Bow, Rifle | 3 |

    Enemies can carry types outside these 14: the Brute's **Greatsword** (melee, range 1; designer, 2026-12-11) is enemy-only.

    Bow and Rifle users can't attack or counter at 1 or 2, which is their real weakness. Some specific weapons cover more than one distance (for example, a 1–2 spear), at the cost of lower power or hit. Ability ranges are set per ability, not by the weapon.
  - *Kits:* kit abilities work with either of a character's weapon types. Beast forms, summons, and companions use fixed stats from the sheet, not the equipped weapon.
  - *Armor* comes in three weights. **Physical defense comes from armor, not Vigor** (Vigor gives HP only), and it improves by band, like weapon power. Heavier armor gives more defense but makes the wearer easier to hit:

    | Weight | Penalty | Requirement |
    |---|---|---|
    | Light | none | none |
    | Medium | enemies get +5 hit % against the wearer | Vigor + Brutality ≥ 10 (_draft_) |
    | Heavy | enemies get +10 hit % against the wearer | Vigor + Brutality ≥ 17 (_draft_) |

    Physical defense by band (_draft_): **Light = 2 + 2 × band, Medium = Light + 2, Heavy = Light + 4.**

    | Band | Light | Medium | Heavy |
    |---|---|---|---|
    | 1 | 4 | 6 | 8 |
    | 2 | 6 | 8 | 10 |
    | 3 | 8 | 10 | 12 |
    | 4 | 10 | 12 | 14 |

    An armor piece carries its band's value; enemies use their band's value. **Armor never adds magical defense.** Spellcasters are the counter to heavily armored units.

    Summons get no armor defense. Beast forms get a natural hide instead: **Bear as Heavy, Wolf as Medium, Stag as Light** (_draft_; the hide gives defense only, with **no hit penalty**).

    The penalty is part of the hit % formula (§5), applies to attacks only (spells never miss), and shows in the forecast. Thresholds live in `tuning.ts`. Starting armor follows the character's pillar: **Brutality Heavy, Agility Medium, Arcana Light**. The thresholds let every character wear their starting armor; `tests/balance.test.ts` checks this.
  - *Accessories* are open to everyone and hold the unusual effects: +1 Move, +AP once per battle, resistance to one status, +stat, and so on (list _TBD_).
  - *Rarity:* Common, Rare, and Relic. Relics are unique, each has one named effect, and none appears twice in a run.
  - *Cursed gear:* strong items that put a named run curse (§4) on the wearer while equipped. It counts toward the 3-curse limit, so a character with 3 curses can't equip it. Taking it off removes the curse.
  - *Swapping:* free outside battle. In battle, swapping one item between a character and the bag costs 1 AP. Items can't be handed to allies.
  - *Party bag:* unequipped gear goes into a shared bag with no size limit. Merchants buy gear for half its price.
  - *Death or dismissal:* all of the character's gear goes into the bag, including the weapon, which can be sold or used by another character of the same type.
  - *Run end:* gear is lost. Starting items from meta perks are the only gear that carries in.
- **Currencies:**
  - *Coin* is earned and spent during a run at merchants. It is lost when the run ends.
  - A separate *meta currency* (name _TBD_) carries over between runs and buys small perks.
- **Consumables:** single-use and always identified.
  - *Categories* (examples _TBD_):

    | Category | Effect |
    |---|---|
    | Healing | Salve: heal a flat 15 HP (number in `tuning.ts`) |
    | Cleanse | Remove one debuff status |
    | Tonic | Apply a buff status (Warded, Regenerating…) |
    | Throwable | Damage or a debuff at range 4 (fire flask → Burning, net → Slowed) |
    | Maze utility | Reveal nearby rooms, delay the Hunter, and so on |
  - *Using:* 1 AP in battle (§5), on self or an adjacent ally; throwables work at range. Free outside battle.
  - *Belts:* each character has a **belt with 3 slots, one item per slot** (no stacking). In battle, a character can only use what's on their own belt.
  - *Overflow:* extra consumables go into the party bag (no limit). They can be moved onto a belt only outside battle.
  - *Death or dismissal:* the character's belt items go into the bag, the same as gear.
  - *Sources:* battle loot, the pick 1 of 3, treasure rooms, and merchants.
- **Keys:** generic keys open any locked door and are used up. They have their own party counter and don't take belt space.
  - *Locked doors need a key*, with no pick or force check. The exception is the Stalker's **Light Fingers**: the Stalker opens locked doors without using a key, and it still helps with locks and traps inside events.
  - *Behind locks:* treasure rooms, shortcuts, and some events.
- **Run end:** gear, consumables, and keys are lost, except starting items from meta perks.

## 9. Enemies & Bosses
- **Factions (2–3), each with distinct tactics.** Draft concepts:
  - *Maze-spawn horrors:* things the maze itself produces.
  - *Lost delvers:* other people trapped inside, human and tactical.
  - *The corrupted:* delvers or creatures twisted by corruption. They are more common in corrupted rooms.
- **Enemy baselines (_draft_, checked by `tests/balance.test.ts`):** enemies use the player stats, formulas, and armor weights.
  - *Archetypes:*

    | Archetype | Pillar / lean | Armor | Attacks | Weapon (range) | Move |
    |---|---|---|---|---|---|
    | Brute | Brutality / Vigor | Heavy | physical | Greatsword (1) | 3 |
    | Skirmisher | Agility / Brutality | Medium | physical | Bow (3) | 4 |
    | Caster | Arcana / Dominion | Light | magical | Focus (2) | 4 |
  - *Stats in band b:* pillar 10 + 3(b − 1), lean 7 + 2(b − 1), others 4 + (b − 1). HP = 12 + 2(b − 1) + 2 × Vigor.
  - *Brutes (_draft_):* HP = 8 + 2(b − 1) + 2 × Vigor (normal lean Vigor), since Heavy armor raises their defense.
  - *Magic and armor (designer, 2026-12-10):* a Brute has **2 less Arcana** than the formula (heavy armor, thin spirit), so magical attackers (Wand, Focus, Tome) kill it in 2 hits and out-damage every physical attacker, Heavy Blows included. Casters get **+1 weapon power**: they are the fastest regular against every Medium or Heavy character (the Penitent's Arcana excepted). Physical attackers stay the right answer to Casters. The aim: it is always correct to target the lower resistance, so neither damage type becomes universal.
  - *Enemies per battle:* 3 in bands 1 and 2 (band 2 was 4).
  - *Weapon power by band:* 5 / 6 / 8 / 10, the same as the party's expected gear. **Brutes use 4 / 4 / 4 / 6**, so the back line survives three Brute hits until band 4.
  - *Expected party level by band:* 2 / 5 / 10 / 15.
  - *Difficulty intent (designer, 2026-12-10):* a battle in its correct band should be on the easy side. Battles chain with no guaranteed recovery, an early run end isn't fun, and not everyone will drop a difficulty. Attrition, bosses and off-band rooms carry the challenge.
  - *Kill-speed targets* (neutral triangle, before misses): a same-band regular dies in 2–3 player hits (4 for an off-matchup, such as the Feral against a Brute); a regular kills a back-liner in about 3 hits (never fewer than 2) and a tank in 4 or more. The caster mirror is deliberate: high Arcana resists magical attacks, so casters fall to physical attackers.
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
- **Stack (recommended):** TypeScript + Vite. Phaser 4 for the battle grid and maze rendering, and HTML/CSS overlays (Preact) for menus, forecasts, and the initiative timeline. Game logic (combat rules, generation, RNG) lives in a pure-TS core with no rendering dependencies, so it can be unit-tested and uses a seeded RNG for reproducible runs.
- **Art (recommended):** Low-res pixel art in a muted, desaturated palette to suit the grim tone. Placeholder shapes until the systems are proven.
- **Save system:** Suspend only. The run auto-saves after every action, so you can't reload to undo outcomes. Saves carry a version number; until there are real players, a save from another version is discarded with a notice rather than migrated.
- **Rewind (shape approved; numbers are placeholders in `tuning.ts`):**
  - *Charges per run:* **Classic 3, Story unlimited.** Shown in the battle UI. They don't refill during a run.
  - *How far back:* to the start of any **player turn in the current round**, picked from the timeline. One rewind costs one charge.
  - *Battles only,* in **every battle**, including Goal bosses and the Hunter. Maze moves, events, and skill checks can't be rewound.
  - *RNG:* separate seeded streams for maze generation, events, and each battle (derived from the run seed and the room), so the same seed always makes the same maze. Within a battle, one **sequential seeded stream**. Rewinding restores the stream to that point, so repeating the same actions in the same order gives the same results. Doing something different first shifts which roll each action gets. This is accepted: on Story, unlimited rewinds let a player retry until the odds go their way.
- Architecture notes: see `docs/TECH.md`.

## 13. Scope & Milestones
- **M1: Thin full loop (vertical slice).** A 5×5 generated room grid with movement (no corruption or Hunter); hex battles (initiative, forecasts, triangle) with the starting trio (Ironclad, Feral, Marrow); one skill-check event; win and lose screens. Placeholder art. Detailed scope and build order: see `docs/TECH.md`.
- M2+: _TBD_

## 14. Open Questions
- The Hunter's identity (the designer will decide; a Devotion character's tie to the Hunter waits on it).
- Divine damage power per ability (with the Devotion kits).
- Art direction details, audio, and battle UI layout.
- M2+ scope.
