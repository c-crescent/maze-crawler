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
  | **Agility** | Speed | Initiative, AP/movement, evasion | Dodge traps, sneak, climb |
  | **Dominion** | Occult compatibility | Force-aligned damage, triangle effects | Commune with occult phenomena, resist corruption |
  | **Vigor** | Constitution | Max HP, physical defense | Endure hazards, resist poison/exhaustion |
  | **Arcana** | Knowledge | Ability potency/accuracy, occult resistance | Read lore, solve puzzles, identify items, detect secrets |
  - **Agility** governs hit %.
- **In-run progression:** All four channels are used.
  - XP and level-ups, with FE-style stat growths. **Every level offers a talent pick** (choose 1 of 3 from the character's pool), and the subclass is a major pick at a set level.
  - Loot and equipment found in rooms.
  - Recruiting new units in the maze to fill or replace party slots.
  - Roguelike boons and curses as run modifiers, often with trade-offs. A run curse can be moved between characters (the Penitent's *Atone*), but only specific events can remove one completely.
- **Difficulty (2 tiers):**
  - *Story:* Units are Downed instead of killed. They return after battle with penalties (e.g. an injury debuff, or max-HP loss until rested). The run ends only on a full party wipe, and Goals stay open.
  - *Classic:* Permadeath for the run. A dead character's Goal is closed.

## 5. Combat
- **Battle mode:** Separate tactical battle maps. Making contact with an enemy in the maze transitions to a dedicated arena generated from the local room/corridor context.
- **Red Crits (crit chance above 100%):** Crit chance is not capped at 100%. When it exceeds 100%, the hit is a guaranteed crit, and the **excess % is rolled as a chance for a separate, additional crit**. For example, 140% crit chance means a guaranteed crit plus a 40% chance of a second crit. Landing both is a **Red Crit**, and the forecast shows it in red. The second crit is a **separate crit hit**: the attack deals its crit damage twice, as two distinct hits. Each hit applies on-hit effects and can trigger anything that reacts to crits (such as Pyreman's Streak). Any character with enough crit sources can reach this, but the Pyreman's kit is built around it.
- **Turn structure:** Individual initiative (D&D-style). Each unit, ally or enemy, acts in a speed-based order shown on a visible timeline.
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
- **Action economy:** Action points. Each turn a unit gets an AP pool to spend on movement (per tile) and actions (attacks, abilities, items) in any mix. Values are _TBD_.
- **Counterattacks:** Fire Emblem–style. A defender in range strikes back automatically, and the forecast shows the full exchange. Each unit can counter **once per round**, and further attacks against it that round go uncountered, which rewards focus fire. Because AP already allows multiple attacks, there is no speed-based doubling.
- **Occult forces (4):** **Primal**, **Umbra**, and **Machina** form the advantage triangle: **Machina > Primal > Umbra > Machina**. Industry tames nature, nature's vitality burns away shadow, and shadow corrupts machines. **Devotion** sits outside the triangle and is neutral against all three. It deals bonus damage to corrupted enemies and the Hunter, and Devotion abilities may cleanse curses and debuffs. Triangle advantage changes hit and damage, and the forecast shows it. **Every enemy has a force too**, so party coverage matters in every fight. Each character has **one fixed force**, so the party you build determines your coverage.
- **Battle maps:** Size and shape come from the room in the maze. Corridors produce narrow strip maps, while halls and caverns produce large open maps. Maze geometry directly shapes the tactics.
- **Abilities:** Every ability costs AP, and stronger ones also have a cooldown measured in rounds. Cooldowns reset between battles.
- **Area damage hits enemies only**, never allies. Self-damage, such as Overheat's vent burn, still applies.
- **Battle objectives:** Varied. Examples include defeat all enemies, defeat the leader, survive N rounds, protect a unit or NPC, seize an altar or tile, and escape by reaching exit tiles. Escape matters most in Hunter encounters.
- **Battle rewards:** XP and coin, sometimes loot, plus a **pick 1 of 3** reward choice (e.g. an item, extra coin, or healing).
- **Battle length:** 2–4 minutes for a typical fight, so a run has many battles. Goal bosses and the Hunter may run longer.
- **Attrition:** HP carries over between rooms. **Healing is limited**, so the party's health is a resource for the whole run. No character's main role is healing, but several have limited healing capabilities (so far the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). Healing also comes from rest rooms and scarce items. Other kits rely on lifesteal, armor, and damage prevention instead.
- Status effects: _TBD_

## 6. The Maze (Exploration)
- **Map structure:** Grid of rooms. Each floor is a procedurally generated grid of room cells (a dungeon floor plan). The party moves room to room in 4 directions; dead ends, loops, and backtracking are possible. Each room is a node with a type (combat, event, treasure, rest, shop, boss, etc.).
- **Exploration vs combat:** Combat rooms load a separate tactical grid battle map.
- **Visibility:** Fog of war with an adjacent peek. You see the rooms you've visited, plus the outlines of rooms next to them, but a room's type stays hidden until you enter it.
- **Room types:**
  - *Battle:* a tactical fight with a varied objective.
  - *Event / skill check:* a narrative encounter resolved with D&D-style checks (lockpick, persuade, detect traps, etc.), showing a % chance based on the party's best relevant stat.
  - *Rest / camp:* heal, and sometimes trigger conversations between characters that reveal Goal clues.
  - *Merchant / shrine:* buy gear with currency, or make a pact for a boon that comes with a curse or cost.
  - *Traps & puzzles:* hazard rooms, secret doors, and locked passages that need keys.
  - *Recruit:* a pre-made character is met (possibly combined with an event or battle).
  - *Goal rooms:* the destination for each character's Goal ending.
- **Exit:** Hidden somewhere in the fog. Clues from events and lore point toward it. Escaping is a race against corruption and the Hunter, with no boss.
- **Bosses:** Only Goal rooms have a climactic boss battle, so going deeper always means a fight.
- **Scale:** A single large labyrinth per run (no floors). Difficulty rises with distance from the entrance; regions or biomes inside the maze are _TBD_. The goal is a hidden exit/core that is guarded by the final boss.
- **Encroaching threat (both forms):**
  - *Corruption* spreads from the maze edges/entrance. Each room the party moves ticks the clock. Corrupted rooms hold stronger enemies, and entering one risks picking up curses. Corrupted rooms stay passable; they get more dangerous but never block the way.
  - *The Hunter* emerges once corruption crosses a threshold. It is a powerful entity that paths toward the party across the room grid, one room per party move. Contact forces a brutal battle. The Hunter **can be killed**, but it's very hard. Escaping by reaching exit tiles is always an option. Killing it gives a large reward (secret ending or unlock _TBD_).
  - Tuning targets: spread rate, threshold, and how the Hunter can be delayed (items, events) are _TBD_. Corruption can be held back by the Justiciar (*Unwavering*), the Feral (*Reclaim*), and the Zealot (*Vigil*); each recharges at rest rooms.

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
- **Bosses:** One for each Goal room, plus the Hunter (see §6).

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
- **Goal locations:** Each Goal ends at a special destination room placed on the same maze grid. These rooms usually sit deep inside or beyond the corruption.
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
- Architecture notes: _TBD_

## 13. Scope & Milestones
- **M1: Thin full loop (vertical slice).** A tiny generated room grid; movement plus the threat clock; one battle type (initiative, forecasts, triangle) with 2–3 placeholder classes; one skill-check event; win and lose screens. Placeholder art.
- M2+: _TBD_

## 14. Open Questions
- Names for the three occult forces, and which characters align with which.
- Hit/damage/crit formulas built on the 5 stats.
- AP values: pool size, movement cost, attack cost; whether unspent AP carries over.
- Room-type mix and generation rules for the maze grid; where the exit and Goal rooms are placed.
- Corruption spread rate, Hunter threshold, and ways to delay them.
- Status effects list.
- Recruiting rules: how recruits are found and how often.
- The 10–12 characters and their Goals.
- Art direction details, audio, and save/resume.
