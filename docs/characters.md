# Characters

The roster has **12 characters**. Each one combines one **occult force** with one **pillar of power**, and every combination is used exactly once.

> **Status: all 12 sheets approved by the designer (2026-12-10).** The name, concept, and fighting style of each character are the designer's (typos fixed). Details still open are marked _draft_ or _TBD_.

## Roster Grid

| | Brutality | Agility | Arcana |
|---|---|---|---|
| **Machina** | #1 The Ironclad | #2 The Pyreman | #3 The Rustmancer |
| **Primal** | #4 The Ravager | #5 The Feral | #6 The Augur |
| **Umbra** | #7 The Obsidian | #8 The Stalker | #9 The Marrow |
| **Devotion** | #10 The Justiciar | #11 The Penitent | #12 The Zealot |

**Forces:** Machina > Primal > Umbra > Machina. Devotion sits outside the triangle; its abilities deal **divine** damage, strong against corruption, the Hunter, and undead (GDD §5).
**Pillars:** Brutality, Agility, and Arcana are a character's defining stat. The **secondary lean** can be any other stat, pillar stats included (reworked 2026-12-10). Leans: Dominion 5 (Pyreman, Rustmancer, Augur, Obsidian, Marrow), Brutality 3 (Feral, Stalker, Zealot), Vigor 2 (Ironclad, Justiciar), Agility 1 (Ravager), Arcana 1 (Penitent).
**Stats (GDD §4, _draft_):** level-1 stats total 35 (pillar 12, lean 9, the rest share 14); growths total 200% (pillar ~65%, lean ~60%); base HP by role (frontline 22, middle 16, back line 14); Move by build (3 heavy, 4 standard, 5 agile). Checked by `tests/balance.test.ts`.

---

## Roster Analysis

### Design rules
- **No Goal depends on another character.** Every Goal can be pursued with any party.
- **Healing is limited.** No character's main role is healing, but several characters have limited healing capabilities (so far: the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). More healing powers will be added. Most sustain comes from rest rooms, scarce items, lifesteal, and damage prevention (intercepts, Overpressure).
- **Cleansing is spread out.** In-battle debuffs can be cleansed by several kits. Run curses are removed by cleansing events, shrines (for a price), and the Zealot's Empowered Solace; the Penitent's Atone moves them. Curses from cursed gear end only when the item is taken off (GDD §8).
- **The Hunter is an established character** with a fixed identity. Their real name is revealed only in the epilogue of the ending where they are killed (the Stalker's Goal).

### Role coverage
| Role | Characters |
|---|---|
| Frontline / tank | Ironclad, Obsidian, Justiciar |
| Melee damage | Ravager, Penitent |
| Assassin (bow and daggers) | Stalker |
| Adaptation (shifts role by terrain, companion, or form) | Feral |
| Ranged damage | Pyreman, Zealot |
| Area damage | Marrow (Wraithcaller wraiths), Rustmancer (Swarmwright bomber bots), Zealot (Empowered Sear and Shackle) |
| Chaos Binder (random wheel effects) | Augur |
| Summoner | Rustmancer (long range: builds from afar), Marrow (close range: Dreadlord buffs its nearby summons) |
| Limited healing (never the main role) | Zealot (Chant: Mend brand), Feral (Skinchanger stag form only), Marrow (Dreadlord: summons near it heal it, self only) |
| Sustain without healing | Penitent (lifesteal), Obsidian (intercepts), Marrow (Bloodletting pays for summons) |
| Controller | Augur, Rustmancer |
| Support | Justiciar (Unyielding hallowed ground) |
| Cleanse | Zealot (Chant: Solace; Empowered Solace also removes a run curse, once per battle), Justiciar (Unyielding ground), Marrow (Bloodletting an ally), Feral (stag form), Penitent (Atone: moves run curses) |
| Maze utility | Feral (Scouting, Reclaim), Stalker (Light Fingers, Pickpocket), Justiciar (Unwavering), Zealot (Vigil) |
| Vision / reveal | Pyreman (Flare ammo), Rustmancer (lantern turret), Stalker (Farshot: Signal arrow) |

**Weapons and armor (GDD §8):** each character can use **2 weapon types** and starts with a basic weapon of the first. Range is exact: melee types (Gauntlets, Warhammer, Claws, Daggers, Sword & Shield, Hooks, Spear, Staff) hit at 1, ranged types (Dual Pistols, Wand, Focus (Orb), Tome) at 2, and Bow and Rifle at 3. Starting armor follows the pillar: Brutality Heavy, Agility Medium, Arcana Light (Medium needs Vigor + Brutality ≥ 10, Heavy ≥ 17, _draft_). Wand, Focus (Orb), and Tome basic attacks deal magical damage; Rifle, Dual Pistols, and Daggers add Agility to power instead of Brutality. Kit abilities work with either weapon type (only Farshot's extra range needs a Bow). Beast forms, summons, and companions use fixed stats from the sheet, not the equipped weapon.

**Starters:** Ironclad, Feral, and Marrow are unlocked from the start. They cover Machina, Primal, and Umbra, and Brutality, Agility, and Arcana, as a tank, an adapter, and a summoner. Only the Feral has any healing: limited, in stag form (Skinchanger). The other nine are met in the maze as recruits (GDD §6), and meeting one unlocks them.

### Goal web (thematic tension, no mechanical dependency)
- **What the maze is:** Rustmancer says it's a machine to repair, Feral says it's a parasite to kill, and Zealot says it's a god to serve. These three endings reveal contradictory truths, as the GDD intends.
- **The Hunter:** The Stalker's Goal is to kill them.
- **The maze's future:** The Feral would kill the maze and the Justiciar would contain it, while the Augur would unleash it on the world. The Rustmancer would repair it and the Zealot would serve it. Obsidian would slay its heart or devour it, the Penitent would reverse it, and the Marrow would make it home, a city of the dead.
- **Law and sin:** The Justiciar would put the maze itself under judgment. She condemns the Stalker's lies, the Ravager and the Marrow as abominations, and the Penitent's sect. The Penitent believes the maze is his own sin.

---

# Machina (beats Primal)

## #1 — The Ironclad · Machina × Brutality
**Concept:** Muted rage of hissing pistons.
**Fighting style:** Brutal close-quarters fighting with fists of steel; slow but explosive power.

**Combat role:** Frontline, melee
**Secondary lean:** Vigor
**Weapon types:** Gauntlets (starting weapon), Warhammer
**Starting armor:** Heavy
**Stats (_draft_):** Brutality 12 (65%) · Agility 5 (30%) · Dominion 4 (20%) · Vigor 9 (60%) · Arcana 5 (25%). Base HP 22 (40 max HP at level 1). Move 3.
**Core mechanic — *Pressure* (numbers _draft_):**
- **Gaining Pressure:** starts at 0 each battle. +1 for each **attack he makes** (basic attacks, not abilities or counters), and +1 for each **hit taken** (any enemy attack or spell that damages him; damage-over-time ticks don't count).
- **Scaling:** his abilities grow stronger with current Pressure (damage, knockback, attack power, depending on the ability).
- **Cap and vent:** the cap is **6**. Reaching it triggers an **automatic Vent** at once, even during an enemy's turn: steam hits every adjacent enemy for **spell power + Brutality** against physical defense (a spell, so it never misses; enemies only, like all area damage), and Pressure resets to 0.
- **Heavy Blows (_draft_):** his attacks, basic attacks and counters with either weapon, have power **weapon power + Brutality + 2** (1 AP like everyone's basic attack). They kill Skirmishers and Casters in 2 hits and Brutes in 2–3. _(Balance pass 2026-12-10: was 3 AP and +4; once basic attacks cost 1 AP, a 2–3 AP Heavy Blow was worse than a plain hit.)_
- **The tension:** sit near the cap for maximum scaling and risk an uncontrolled vent, or spend Pressure deliberately first. Enemies that keep hitting him push him toward a vent, so ganging up on the Ironclad is dangerous for them. The forecast shows how much Pressure a hit will add and whether it will trigger a Vent.

**Signature ability — *Piston Strike*:** A heavy blow whose damage and knockback scale with Pressure. It can be used at any level of Pressure, and **consumes it all**. **2 AP, adjacent target, no cooldown (_draft_).** Damage: **spell power + Brutality + 2 × Pressure** against physical defense; knockback: Pressure ÷ 2 tiles (0–3). It's a spell, so it never misses; crit 0. At full Pressure it one-shots a same-band Caster (a Skirmisher at bands 1–2), never a Brute.
**Base abilities (_draft_):** spells (they never miss).
- ***Haul:*** 1 AP, range 3 in a straight line, 2-round cooldown. A grapple piston pulls an enemy up to 2 tiles toward him; no damage. Sets up Piston Strike.
- ***Bulwark:*** 1 AP, 3-round cooldown. Adjacent allies (minions included) become **Guarded** until his next turn. He doesn't.
**Subclasses:**
- *A: Juggernaut.* **Momentum:** gains attack power that scales with Pressure, and venting knocks enemies into walls and hazards. _Draft:_ **+1 attack power per 3 Pressure** (+2 at most) on his attacks; the Vent pushes enemies 1 tile; a unit knocked into a wall, a pillar, the map edge, or another unit takes **spell power − 2 pure damage** (ignores defense), using the Ironclad's level (both units take it), and one knocked into a hazard suffers it. Rubble doesn't stop knockback.
- *B: Overheat.* A lower cap that fills faster. Vents deal much more damage, but each vent also burns the Ironclad for some HP. (Numbers _TBD_; not in M1.)

**Personality:** **Mute** and in constant, silent pain. The machinery grafted onto his body never stops hurting, and he can't voice it. The "muted rage" is pain with no outlet. He is controlled and enduring, with flashes of violence when the pressure gets too high.
**Says they're here for:** He can't say. He carries a worn contract naming him as hired muscle for an escort, and lets others assume that's the whole story. (_Draft:_ he communicates through gestures, scratched notes, and the pitch of his steam.)
**Hidden Goal:** **Replace his brain with a machine** so he will never feel pain again. Somewhere in the maze is a device rumored to do exactly that.
**Goal leads:** Deeper (Goal room: *The Quiet Engine* (draft name))
**Goal ending:** The procedure works and the pain stops forever. So does everything else: memory, fear, the rage, whatever was left of the man. The epilogue is told from a perfectly calm, empty machine that keeps walking. Was it peace or death? The game doesn't say.
**Goal boss:** *The Anesthetist* (draft), an automaton surgeon that guards the Quiet Engine and "operates" on anyone who reaches it. Earlier patients, emptied husks, fight alongside it.
**Conflicts with:** Penitent, who shares his wish to end the pain but insists on enduring it first, and calls the machine the easy way (thematic only).
**Bonds:** Rustmancer, who is fascinated by his machinery, offers to help build the machine brain, and listens to his steam as if it were speech.
**Availability:** Unlocked from start
**Notes:**
- **Pressure is his pain made mechanical:** every hit he takes builds it, and a Vent is the only scream he has.
- His barks are not speech: hisses, whistles, grinding gears. The pitch rises with Pressure.
- His Goal clues come through other means: notes he carries, medical schematics, and events where the party sees him suffering.

---

## #2 — The Pyreman · Machina × Agility
**Concept:** Geometry of oblivion.
**Fighting style:** Gunslinger who picks off enemies from a distance with great accuracy.

**Combat role:** Ranged damage
**Secondary lean:** Dominion
**Weapon types:** Rifle (starting weapon), Dual Pistols
**Starting armor:** Medium
**Stats (_draft_):** Brutality 5 (25%) · Agility 12 (65%) · Dominion 9 (60%) · Vigor 5 (25%) · Arcana 4 (25%). Base HP 16 (26 max HP at level 1). Move 4.
**Signature — *Hot Streak* (stacking crits):** Every crit adds a **Streak** stack, and each stack raises both crit chance and crit damage. The more he crits, the more he crits and the harder those crits land. A miss resets the Streak, stacks carry between turns but not between battles, and the forecast shows the current Streak and the crit % with it applied.

**Occult rounds:** He conjures occult projectiles rather than carrying ammo. Switching the loaded type is an action with a small AP cost, and nothing is used up. Each type adds a secondary effect to his shots, and Dominion scales the strength of those effects. His guns fire real powder; the occult part is the effect each round carries. Types:
- *Incendiary:* sets the target's tile burning (ties into the Pyreman name).
- *Piercing:* passes through the first target, or ignores cover.
- *Concussive:* knocks back and can **break a locked enemy intent**.
- *Scatter:* a short-range cone with lower damage per target.
- *Flare:* lights a radius around the impact point for 2 rounds. Tiles inside are revealed for good, and enemies inside, with their intents, stay visible while it burns. Dominion scales the radius or duration.
- **Starting set:** Incendiary, Piercing, and Flare.
- **More from talents:** some talent options (levels 10, 15, 20…) grant a new round type, chosen instead of the other options at that level. Concussive and Scatter come this way, as do any future types. Which talents grant which rounds is _TBD_.

**Subclasses:**
- *A: Ricochet.* Shots bounce **from one target to the next** nearby enemy, with no wall geometry needed. Each bounce rolls its own crit, so it builds Streak faster. Damage drops with each bounce, the number of bounces grows with level, and the forecast shows the whole chain.
- *B: Deadeye.* **Execute threshold:** a normal enemy hit while below a certain HP % is killed outright. Against **bosses**, which can't be executed, a hit below the threshold gains **+100% crit chance** instead. Combined with his base crit and Streak, this pushes him past 100% into **Red Crit** territory (see the GDD, §5). The threshold grows with Streak stacks, and the forecast marks targets in execute range.

**Personality:** Cold and precise. He counts everything (bullets, steps, odds) and speaks in probabilities.
**Says they're here for:** A bounty on someone who fled into the maze.
**Background:** A **bounty hunter**. A friendly bartender slipped him a tip: there's a fortune hidden in the maze, and a treasure map torn into five pieces to lead the way.
**Hidden Goal:** **Find the 5 pieces of a treasure map** scattered throughout the maze. The treasure is **purely money**.
**Goal mechanic:**
- The 5 map pieces are placed in random rooms each run, usually inside events, treasure rooms, or as battle rewards. Some are deep in the maze or in corrupted rooms.
- Map pieces are quest items _(draft)_: they don't use belt or bag slots.
- Each piece reveals part of the map. With all 5, the treasure's location appears as a Goal room on the parchment map.
- **The vault is a single room with the boss, with no mini-maze.** It stays hidden until all 5 pieces are found (GDD §6).
- This is a **collection Goal**, unlike the others, which rush toward a single room. It pulls the party across the whole maze while corruption and the Hunter close in.
- **Pieces are never lost:** a piece in a room that gets corrupted stays there, so pieces can only be missed.
**Goal leads:** Deeper (Goal room: *The Hoard*)
**Goal ending:** He finds the fortune and walks out of the maze rich. A deliberately simple ending, without cosmic truths or tragic transformation: in a grim world, one man got paid. The epilogue shows him back at the bar, buying the bartender a drink.
**Goal boss:** *A rival band of lost delvers* who followed the same rumor (the "lost delvers" faction). The band's makeup is _TBD_.
**Conflicts with:** Rustmancer, a rival collector of the maze's valuables; Augur, who trusts fate where he trusts odds (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).
**Notes:** Smells of cordite and ash. His shots leave lingering embers.

---

## #3 — The Rustmancer · Machina × Arcana
**Concept:** Weaver of scrap and steel.
**Fighting style:** Summons a horde of clockwork machines to do their bidding.

**Combat role:** Summoner, controller
**Secondary lean:** Dominion
**Weapon types:** Wand (starting weapon), Staff
**Starting armor:** Light
**Stats (_draft_):** Brutality 5 (20%) · Agility 4 (25%) · Dominion 9 (60%) · Vigor 5 (30%) · Arcana 12 (65%). Base HP 14 (24 max HP at level 1). Move 4.
**Signature ability — *Salvage*:** The Rustmancer carries a stock of scrap and assembles clockwork minions (turrets, walls, crawlers) from it **at the start of every battle; there's no building during battle.** Each minion costs scrap, so the stock limits how many can be fielded. The stock is fully refilled between battles. The minions act on the Rustmancer's initiative. Minions can be deployed anywhere in a long range around the Rustmancer and fight without them nearby, so they stay at the back.
- **Turrets never move** once built, for either subclass. Turrets counterattack at their own range; crawlers and walls don't.
- **Lantern turret:** a stationary minion with a light radius. Enemies can destroy it. Available to both subclasses, but it suits Fortress best.
**Subclasses:**
- *A: Swarmwright.* Many weak crawlers in **a variety of bot types**. Every bot can still make a normal attack, and each type also has one special:
  - **Bomber bot:** runs at an enemy and explodes in a small radius, destroying itself.
  - **Shock bot** (name _draft_): stuns a single target. Bosses and the Hunter take the usual −5 Agility instead.
  - **Rust bot** (name _draft_): strips a single target's armor, applying **Exposed**.
- *B: Fortress.* Turret-focused zone control. **Overwatch:** on the enemy's turn, each turret fires at the first enemy that moves into its range. **Walls** block movement and give heavy cover. Fortress turrets are **sturdier** and **upgrade to flamethrowers**: a range-1 cone (3 tiles) that applies Burning, keeping overwatch. Trades mobility for zone control.

**Personality:** Chatty, manic tinkerer and hoarder who talks to the machines more than to people.
**Says they're here for:** Salvage, since the maze is full of strange mechanisms.
**Hidden Goal:** Believes the maze **is a machine** that is broken, not evil, and that the corruption is a malfunction. Wants to reach the *Governor Engine* and repair it.
**Goal leads:** Deeper (Goal room: *The Governor Engine*)
**Goal ending:** The corruption stops and the maze runs perfectly. The Rustmancer becomes its new operator and never leaves. One of the contradictory truths about the maze.
**Goal boss:** *The Governor*, the maze's self-repair system, which treats the party as a fault.
**Conflicts with:** Feral, who wants the maze dead; Pyreman, who would strip the maze's mechanisms for coin, when the Rustmancer wants them kept running; Zealot, who would worship the maze rather than repair it.
**Bonds:** Ironclad, whose machinery the Rustmancer finds fascinating. The Rustmancer would help build the machine brain and understands the steam.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

# Primal (beats Umbra)

## #4 — The Ravager · Primal × Brutality
**Concept:** Hurricane of sinew and gore.
**Fighting style:** Close-quarters fighting with barbaric weaponry like claws and hooks.

**Combat role:** Melee damage
**Secondary lean:** Agility
**Weapon types:** Claws (starting weapon), Hooks
**Starting armor:** Heavy
**Stats (_draft_):** Brutality 12 (65%) · Agility 9 (60%) · Dominion 5 (20%) · Vigor 5 (35%) · Arcana 4 (20%). Base HP 22 (32 max HP at level 1). Move 4.
**Signature ability — *Frenzy*:** Each kill grants a stack of Frenzy (+damage, −defense), up to 5 stacks. She loses 1 stack at the end of any turn without a kill, and all stacks at battle end. The first kill each turn refunds 1 AP.
**Hook:** a kit ability, 1 AP, range 2–3 (_draft_), that pulls an enemy next to her. It works with Claws or Hooks equipped and does not chain. It's a spell, so it can't miss (GDD §5).
**Subclasses:**
- *A: Bloodhook.* The hook can pull the Ravager to a target instead of pulling the target to her.
- *B: Berserker.* Frenzy never decays during battle, but the first AP of every turn must be spent moving toward the closest enemy, or attacking an adjacent enemy if she's already next to one.

**Personality:** Speaks in an old tongue that most cannot decipher. In it for the thrill.
**Says they're here for:** The thrill.
**Hidden Goal:** She is in the maze searching for her **pack**, kin who wandered in and never came back. Their scent is still on the walls.
**Goal leads:** Deeper (Goal room: *The Den*)
**Goal ending:** The Ravager finds the pack, corrupted and feral. Two branches, chosen by the player at the end of the boss battle: she puts her kin to rest, or joins them in the dark.
**Goal boss:** *The Pack-Mother*, the Ravager's corrupted kin.
**Conflicts with:** Justiciar, who sees the Ravager as an abomination to be judged; Marrow, who would keep her corrupted pack in its city of the dead when she means to put them to rest (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## #5 — The Feral · Primal × Agility
**Concept:** Fangs of the Earth.
**Fighting style:** Nature-based hunter relying on fangs, teeth, and adaptation to the land.

**Combat role:** Adaptation
**Secondary lean:** Brutality
**Weapon types:** Bow (starting weapon), Claws
**Starting armor:** Medium
**Stats (_draft_):** Brutality 9 (60%) · Agility 12 (65%) · Dominion 5 (25%) · Vigor 5 (25%) · Arcana 4 (25%). Base HP 16 (26 max HP at level 1). Move 5.
**Signature ability — *Scouting*:** An out-of-combat-exclusive ability to pick up on points of interest in the maze (how far away, which direction, etc.). It detects everything worth finding (Goal rooms, loot, rest rooms, shops, events) but gives only direction and rough distance. The Feral has no combat passive; his subclasses carry his combat identity.
**Base abilities (_draft_):**
- ***Pinning Shot:*** 1 AP, 2-round cooldown. An **attack** (it fires the bow, GDD §5): rolls to hit, normal bow damage and range, can be countered. On a hit, the target is **Rooted**.
- ***Snare:*** a spell. 1 AP, range 3, 3-round cooldown, one snare at a time. He hides a trap on an empty tile; enemy intents don't see it. The first enemy to step on it (or be pushed or pulled onto it) stops there, takes **spell power − 2 pure damage** (ignores defense), and is **Rooted for 2 rounds** (through its next turn).
**Subclasses:**
- *A: Wildheart.* One bonded beast companion, a bear or a wolf, decided randomly once per run when the subclass is picked.
- *B: Skinchanger.* Can transform into various beasts: bear (tank), wolf (agile), or stag (spellcaster, can heal and cleanse debuffs in a limited capacity). Numbers _draft_:
  - **Shifting:** 1 AP, once per turn, from any form to another or back to himself. A form lasts until he shifts again or the battle ends.
  - **Forms ignore all gear:** no weapon, armor, or accessories. A form uses only his stats plus its own changes.
  - **Hides (_draft_):** instead of armor, each form has a natural hide that gives physical defense like that armor weight (GDD §8): **bear Heavy, wolf Medium, stag Light**. Hides carry **no hit penalty**.
  - **Form attacks:** an attack (rolls to hit) at range 1, with **spell power** (5 + level ÷ 3: 5 / 6 / 8 / 10 at levels 2 / 5 / 10 / 15, matching weapon power per band), since forms have no gear.

    | Form | Stat changes | Move | Attack adds | Form ability (a spell, never misses) |
    |---|---|---|---|---|
    | **Bear** | +2 Brutality, +4 Vigor (+8 max HP), −2 Agility | 3 | Brutality | **Roar:** 1 AP, 2-round cooldown. Adjacent enemies are Weakened for 2 rounds |
    | **Wolf** | +2 Agility | 6 | Agility | **Pounce:** 1 AP, 2-round cooldown. Leaps to any empty hex within 3 that he can see (units and rubble don't block it; pillars and walls block sight), then bites an adjacent enemy for spell power + Agility |
    | **Stag** | +4 Arcana | 5 | Brutality | **Bloom:** 1 AP, 2-round cooldown, range 3. Heals an ally **5** (flat). **Purify:** 1 AP, range 3, 2-round cooldown. Cleanses one debuff |
  - **Bear HP:** entering the bear raises his **max HP only**; leaving keeps his current HP, capped at his normal max (no free healing).

**Maze ability (out of combat) — *Reclaim*:** Purges corruption from the room he's in, returning it to normal. Its enemies weaken, and entering it no longer risks curses or boon strips. One use, recharged at rest rooms.

**Personality:** Calm and respectful to nature, but discerns that this maze is anything but natural.
**Says they're here for:** The land is sick, and he's following the sickness to its source.
**Hidden Goal:** The maze **swallowed the Feral's forest**, and its roots still drink the land outside. The Goal is to reach the *Root Heart* and sever it.
**Goal leads:** Deeper (Goal room: *The Root Heart*)
**Goal ending:** The maze withers and the forest returns. Anyone still inside dies with it, though the party escapes in the epilogue. Contradicts the Rustmancer's truth: here the maze was a parasite.
**Goal boss:** *The Root Heart*, a living organ that grows walls mid-battle.
**Conflicts with:** Rustmancer and Zealot, who both want the maze preserved; Augur, who would spread the maze's sickness across the world; Obsidian, when the mare dominates: she would feed on the sickness instead of cutting it out.
**Bonds:** None yet.
**Availability:** Unlocked from start

---

## #6 — The Augur · Primal × Arcana
**Concept:** Reads the entrails of dying stars.
**Fighting style:** Gathers unparseable knowledge and power from the heavens.

**Combat role:** Chaos Binder
**Secondary lean:** Dominion
**Weapon types:** Focus (Orb) (starting weapon), Staff
**Starting armor:** Light
**Stats (_draft_):** Brutality 4 (15%) · Agility 6 (35%) · Dominion 9 (60%) · Vigor 4 (25%) · Arcana 12 (65%). Base HP 14 (22 max HP at level 1). Move 4.
**Signature ability — *Omen*:** A wild-magic wheel of fate.
- **Each run** her wheel draws **12 segments** from the Omen pool of 24 (8 good, 8 mixed, 8 bad): 4 good, 4 mixed, and 4 bad.
- The player sees this run's wheel **when she joins the party**, and it stays on her sheet for the rest of the run.
- At the start of **her turn**, every round, the wheel spins and the result happens before she acts. It spins even while she's Stunned or Downed, and it stops if she dies (Classic).
- Omen effects are spells (GDD §5), so they never miss.
- Random picks only choose units the party can see.
- Nothing on the wheel reaches outside the current battle.

**Omen pool (_draft_):**

| Segment | Kind | Effect |
|---|---|---|
| **Conjunction** | Good | Every ally gains +1 AP on their next turn |
| **Second Dawn** | Good | She takes another full turn right after this one (no new spin) |
| **Moth Hex** | Good | A random visible enemy turns into a moth for 1 round: no attacks or spells, Move 1, and it keeps its HP. Bosses and the Hunter are Weakened instead |
| **Starborn Twin** | Good | A copy of a random ally appears next to them, with 1 HP and the ally's stats and weapon. It acts in her summon slot and fades after 2 rounds |
| **Starlight Aegis** | Good | Every ally gains Warded (absorbs 8 + Arcana ÷ 4) |
| **Comet Ride** | Good | She teleports to any tile she can see (the player picks) |
| **Wish** | Good | The player picks any other segment on this run's wheel, and it happens instead |
| **Lucky Star** | Good | The next attack against each ally before her next turn misses automatically (spells still land) |
| **Star-fall** | Mixed | A random visible tile is marked. At the start of her next turn it hits every unit within 1 tile, allies included, for 5 + Dominion against occult defense |
| **Scatter** | Mixed | Every visible unit, on both sides, teleports to a random empty tile within 3 tiles (never into a wall or a pit) |
| **Mirror** | Mixed | Two random visible units, from any side, swap places |
| **Amber** | Mixed | A random visible unit is frozen in time for 1 round: it skips its turn and can't be targeted or damaged. Bosses and the Hunter get the −5 Agility version |
| **Giant's Hour** | Mixed | A random visible unit grows huge for 2 rounds: +3 power, +3 defense, −1 Move |
| **Soul Swap** | Mixed | Two random visible units on the same side swap HP percentages. The side is random, and bosses and the Hunter are excluded |
| **Gravity Flip** | Mixed | Every visible unit is pushed 2 tiles straight away from her, into hazards too |
| **Wild Surge** | Mixed | Spin twice more and apply both results. Wild Surge can't trigger itself again |
| **Ill Omen** | Bad | She loses 1 AP this turn |
| **Moth Self** | Bad | She becomes a moth until her next turn: no attacks or spells, Move 1 |
| **Hex** | Bad | A random visible ally gets a random generic debuff |
| **Starspawn** | Bad | A weak enemy (one band lower) appears on a random visible edge tile and joins the enemy timeline. It gives no loot |
| **Blackout** | Bad | Every light radius goes out, and every ally's sight drops to 1, until her next turn |
| **Starburn** | Bad | She's Burning for 2 rounds (3 a turn) |
| **Shattered Orb** | Bad | She can't attack this turn |
| **Void Pull** | Bad | She's pulled 2 tiles toward the nearest visible enemy |

**Subclasses:**
- *A: Starseer.* Defies fate: at the start of the turn the wheel lands on two different segments, and the player chooses one. This replaces respinning, so the flow isn't disrupted.
- *B: Fatebinder.* Manipulates initiative order and redirects intents. It doesn't change the wheel.
- **Wheel growth:** talents at levels 10, 15, and 20 reshape the wheel, by removing bad segments or adding segments from the pool that weren't drawn this run. They're drafted with the talent pass.

**Personality:** Detached and uncommunicative. She has already seen so many fates severed and rewoven that nothing feels real.
**Says they're here for:** A prophecy led her here.
**Hidden Goal:** The Augur has **foreseen humanity's descent into degeneracy** and judged it a blight. The maze is the cure: the Augur means to **expand it beyond its walls** and let it consume and cleanse the world.
**Goal leads:** Deeper (Goal room: *The Observatory*, where the stars that govern the maze's bounds can be realigned)
**Goal mechanic (approved):** This route inverts the corruption threat. Clues and events ask the party to *feed* the maze, by letting corruption spread, walking corrupted rooms, and accepting curses, to empower the ritual. As a result the Hunter arrives sooner and enemies grow stronger.
**Goal ending:** The walls of the maze unfold across the land. The epilogue shows the world outside swallowed room by room, with the Augur watching from the Observatory. She treats it as a service but expects no appreciation. Possibly the bleakest ending in the game.
**Goal boss:** *The Last Light*, the stars themselves resisting realignment as a celestial guardian.
**Conflicts with:** Feral, who wants the maze dead; Justiciar, who wants it contained; Zealot, if the maze is the Zealot's god, since the Augur would use it as a tool, not worship it; Obsidian, who would kill or devour the corruption the Augur needs; Penitent, who would reverse the maze; Pyreman, who trusts odds where she trusts fate (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

# Umbra (beats Machina)

## #7 — The Obsidian · Umbra × Brutality
**Concept:** Pale Rider.
**Fighting style:** Inflicts curses on enemies through imbued weapons.
**Who they are:** Two entities: Obsidian the Black Mare and her rider, a female knight. The knight was exiled from her kingdom after her gender was ousted, and Obsidian came to her. The pair's personalities fused, and they now speak as one. Obsidian represents famine, like the black horse of the Apocalypse. In-game the pair is treated as one character and referred to as "she."

**Combat role:** Frontline, curser
**Secondary lean:** Dominion
**Weapon types:** Sword & Shield (starting weapon), Spear
**Starting armor:** Heavy
**Stats (_draft_):** Brutality 12 (65%) · Agility 5 (20%) · Dominion 9 (60%) · Vigor 5 (35%) · Arcana 4 (20%). Base HP 22 (32 max HP at level 1). Move 3.
**Signature ability — *Famine's Mark*:** Each hit curses the enemy with Hunger, which stacks and drains the enemy's AP or damage.
**Subclasses:**
The subclasses are the choice of which personality dominates.
- *A: Vowkeeper.* The knight dominates: chivalrous. Protects allies and curses whoever attacks them.
- *B: Gloom Blade.* The mare dominates: vengeful and starving. ***Devour:*** she consumes all of an enemy's Hunger stacks for burst damage that scales with the stacks, and gains a short **Fed** damage bonus. The consumed stacks then **spread**: they are split among enemies adjacent to the target, rounded down. Devour is an ability with a cooldown (draft), so chains have to be timed.

**Personality:** The knight and the mare speak as one. The knight's side is chivalrous; the mare's is vengeful. The mare's vengeance shows in her voice and barks, not her mechanics.
**Says they're here for:** An exile with nowhere else to go; the maze doesn't ask where she came from.
**Hidden Goal:** Changes with the subclass. **Vowkeeper (knight):** slay the heart of the corruption. **Gloom Blade (mare):** feast on it.
**Goal leads:** Deeper (Goal room: *The Heart of the Corruption*)
**Goal ending:** Knight: the heart is slain and the corruption recedes; the knight rides out, fused with the mare forever. Mare: Famine devours the corruption and grows stronger, and the pair leaves the maze as something worse than what entered.
**Goal boss:** *The Blighted Heart*, the source of the corruption, the same fight on both routes.
**Conflicts with:** Augur, who wants the corruption to spread, not die or be eaten; Feral (Gloom Blade only), who would cut out the heart she means to eat (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## #8 — The Stalker · Umbra × Agility
**Concept:** Crimson blades of grass.
**Fighting style:** Silent assassin who prefers stealth and precise takedowns, fighting with bows and daggers.

**Combat role:** Assassin
**Secondary lean:** Brutality
**Weapon types:** Bow (starting weapon), Daggers
**Starting armor:** Medium
**Stats (_draft_):** Brutality 9 (60%) · Agility 12 (65%) · Dominion 5 (25%) · Vigor 4 (20%) · Arcana 5 (30%). Base HP 16 (24 max HP at level 1). Move 5.
**Signature ability — *Blur*:** Becomes invisible if far enough from an enemy. Breaking Blur to attack can Red Crit: it adds crit chance, but not as much as the Pyreman's. Numbers _draft_:
- **Entering Blur:** at the end of any of her turns, if **no enemy is within 4 tiles** (one beyond her bow's range of 3).
- **While Blurred:** enemies can't see or target her, and their intents never pick her. **Moving doesn't break Blur**, even right next to an enemy.
- **Breaking Blur:** attacking, casting a spell, or taking damage.
- **Ambush:** an attack that breaks Blur gets **+60% crit**. Like any attack from invisibility, it **can't be countered** (GDD §5). Red Crit needs crit gear, a Keen boon, or talents.
**Subclasses:**
- *A: Farshot.* Leans into the bow: significantly further attack range. (The signature covers the stealth.) **Signal arrow:** a shot that lights a radius around where it lands (draft: smaller radius than the Pyreman's Flare, longer range).
- *B: Throatcutter.* Leans into the daggers: teleports from enemy to enemy.

**Maze abilities (out of combat):**
- ***Light Fingers:*** she opens locked doors without using a key (GDD §8), and gets a big bonus to lock and trap checks inside events.
- ***Pickpocket:*** extra loot from events, and one extra option in post-battle reward choices (pick 1 of 4 instead of 1 of 3).

**Personality:** Playful, charming, and cruel underneath. Unreliable, and lies for fun.
**Says they're here for:** A thief after treasure.
**Hidden Goal:** **Kill the Hunter.** Years ago the Hunter was the only one who ever caught the Stalker, and it left a mark that has been slowly spreading through her. The Goal is to find the Hunter's *Lair*, its origin room, to learn how it can be truly killed, then kill it for good.
**Goal leads:** Other: visit the Lair, then defeat the Hunter. This is the only Goal tied to the "Hunter is killable" rule.
**Goal ending:** The Hunter falls and the mark fades. In the epilogue the Hunter's **real name** is revealed, the only place in the game where it is.
**Goal boss:** *The Hunter, unmasked.* A stronger form only fought on this route.
**Conflicts with:** None.
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## #9 — The Marrow · Umbra × Arcana
**Concept:** Unlife architect.
**Fighting style:** Raises the dead to do its bidding.

**Combat role:** Summoner, caster
**Secondary lean:** Dominion
**Weapon types:** Focus (Orb) (starting weapon), Wand
**Starting armor:** Light
**Stats (_draft_):** Brutality 4 (15%) · Agility 5 (30%) · Dominion 9 (60%) · Vigor 5 (30%) · Arcana 12 (65%). Base HP 14 (24 max HP at level 1). Move 4.
**Undead:** the Marrow counts as undead, so divine damage does extra to it (GDD §5).
**Signature ability — *Bloodletting*:** Summoning requires health. The Marrow drains the life from an enemy, or from an ally as a desperate option when it is low, to pay for its summons. Draining an ally also pulls out that ally's debuffs. Numbers _draft_:
- **Blood:** a battle resource, starting at 0 and capped at **18** (3 drains). Blood and summons don't carry over between battles.
- **Draining an enemy:** 1 AP, range 3, 1-round cooldown (once per round); a spell, so it never misses. Damage: **half of (spell power + Dominion − magical defense)**, rounded down, minimum 0 (about half an attack, so the Marrow chooses between damage now and minions later). It gains **6 Blood**.
- **Draining an ally:** 1 AP, range 3, same cooldown as draining an enemy. The ally loses **5 HP** (never below 1), the Marrow gains **6 Blood**, and **all of the ally's debuffs** are removed.
- **Short on Blood:** the Marrow pays the rest with its own HP, 1 HP per Blood, never dropping below 1.
**Base abilities (_draft_; Arcana pillar, so 3):** spells (they never miss).
- ***Hex of Rot:*** 1 AP, range 3, 2-round cooldown. The target is **Exposed** for 2 rounds; no damage.
- ***Blood Ward:*** 1 AP, range 3, **costs 6 Blood**, 3-round cooldown. An ally becomes **Warded** for 8 + Arcana ÷ 4. Gives Blood a use before Dreadlord; the cooldown stops a drain-ally-then-ward loop that would act as unlimited healing.
- ***Grave Grasp:*** 1 AP, range 3, 3-round cooldown. Hands grip one enemy: **Rooted** for 1 round (through its next turn) and **half of (spell power + Dominion − magical defense)** damage, rounded down, minimum 0 (4 to a band 1 Brute). The root is the point; the damage is a bonus.
**Subclasses:**
- *A: Dreadlord.* Summons a variety of zombies or skeletons: mindless minions. No corpse source is needed, because the maze is littered with them. **Proximity buffs:** its own summons within **2 tiles** of the Marrow gain **+2 damage** and **+2 physical and magical defense**, and each of their hits **heals the Marrow 1 HP** (limited healing). The Dreadlord is a **close-range summoner** that fights in the middle of its horde. Numbers _draft_:
  - **Raising:** 2 AP. The minion appears on an empty tile next to the Marrow and acts in its summon slot that same round. **Up to 3 minions** at once.
  - **Minions are full units:** Umbra and undead, enemies can target them, they counter at range 1, and the player picks their order within the summon slot. **If the Marrow dies, its minions crumble.**
  - **Minion attacks:** an attack (rolls to hit) at range 1, with spell power (5 + level ÷ 3, the Marrow's level), since minions have no gear.

    | Minion | Blood | HP | Stats (L = Marrow's level) | Move | Attack adds |
    |---|---|---|---|---|---|
    | **Zombie** | 12 (2 drains) | 10 + L | Brutality 4 + L÷2, Vigor 3 + L÷2, Agility and Arcana 2 + L÷4 | 3 | Brutality |
    | **Skeleton** | 6 (1 drain) | 6 + L | Agility 5 + L÷2, Brutality 3, Vigor and Arcana 2 + L÷4 | 4 | Agility |
- *B: Wraithcaller.* Summons wraiths, which cast **area spells**, making the Wraithcaller the party's main area caster. Draft spells: ***Wail*** (damage in a cone) and ***Grave-chill*** (damage in a radius that also slows).

**Personality:** Talks with the dead more than the living. Gentle and melancholic.
**Says they're here for:** The dead here are restless, and someone should listen to them.
**Hidden Goal:** The Marrow **died long ago** and is held together only by will and stolen craft, and that is failing. The *Wellspring of Unlife* in the depths could make its unlife permanent.
**Goal leads:** Deeper (Goal room: *The Wellspring*)
**Goal ending:** The Marrow drinks and becomes undying. It stays to build a city of the dead inside the maze, which becomes a new power in the dark.
**Goal boss:** *The Wellspring's Keeper*, a necromancer who drank before it and never stopped.
**Conflicts with:** Justiciar and Zealot, who see unlife as an abomination; Ravager, who means to put her corrupted pack to rest when the Marrow would welcome them into its city of the dead (thematic only).
**Bonds:** None yet.
**Availability:** Unlocked from start

---

# Devotion (neutral; strong vs. corruption & the Hunter)

## #10 — The Justiciar · Devotion × Brutality
**Concept:** Blindness of sanctity.
**Fighting style:** Smite the weak, enforce the law.

**Combat role:** Frontline, support
**Secondary lean:** Vigor
**Weapon types:** Sword & Shield (starting weapon), Warhammer
**Starting armor:** Heavy
**Stats (_draft_):** Brutality 12 (65%) · Agility 4 (20%) · Dominion 5 (30%) · Vigor 9 (60%) · Arcana 5 (25%). Base HP 22 (40 max HP at level 1). Move 2 (Unflinching).
**Signature ability — *Unflinching*:** Enemy spells (anything that isn't an attack, GDD §5) deal her **80% damage** and **can't inflict debuffs** on her. The cost is speed: her Move is 2 instead of 3. All of her features follow the Un-x-ing naming format.
**Subclasses:**
- *A: Unyielding.* More supportive: summons hallowed ground, which grants protection to allies. Hallowed ground also clears one debuff per turn from each ally standing on it.
- *B: Unbending.* Becomes an avatar, granting herself significantly boosted stats.

**Maze ability (out of combat) — *Unwavering*:** Consecrates the room she's in, and corruption can't spread into it for a few moves (draft: 3). Her Goal in miniature: the maze held under law. One use, recharged at rest rooms.

**Personality:** Rigid and righteous. Literally blindfolded, and judges by voice and deed. She does not believe in deception: she has no reason to lie and simply states her intention outright.
**Says they're here for:** Her Goal, stated outright. She is the special case with no cover story.
**Goal (not hidden):** The Justiciar intends to **put the maze itself on trial** at the *Tribunal* in its depths, for every soul it has taken.
**Goal leads:** Deeper (Goal room: *The Tribunal*)
**Goal ending:** The Justiciar binds the maze under law. Corruption is contained, the maze is sealed, and the Justiciar walks out.
**Goal boss:** *The Accused*, the maze's champion, which speaks in the voices of the dead.
**Conflicts with:** Stalker, a liar, and she has no tolerance for deception (one-sided: the Stalker doesn't care about her); Ravager; Marrow; Penitent, who serves the same gods through a sect the Justiciar would condemn; Augur, who would set the maze loose instead of letting it face judgment; Zealot, who kneels to the thing she came to judge (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## #11 — The Penitent · Devotion × Agility
**Concept:** Ascetic of unrealized sins.
**Fighting style:** Salvation through pain; stronger the more hurt he is.

**Combat role:** Melee damage, self-harm sustain (_draft_)
**Secondary lean:** Arcana
**Weapon types:** Daggers (starting weapon), Hooks
**Starting armor:** Medium
**Stats (_draft_):** Brutality 5 (25%) · Agility 12 (65%) · Dominion 4 (20%) · Vigor 5 (30%) · Arcana 9 (60%). Base HP 16 (26 max HP at level 1). Move 5.
**Signature ability — *Mortification*:** Can spend HP instead of AP. Damage and speed scale with missing HP. Can be good synergy with the Marrow's Bloodletting.
**Subclasses:**
- *A: Flagellant.* Self-damage spreads to adjacent enemies, and he lifesteals on kills.
- *B: Martyr.* Can force an enemy's health to be as low as his, as a percentage of max HP.

**Maze ability (out of combat) — *Atone*:** He takes one ally's run curse onto himself. One use, recharged at rest rooms. He can't take one if he already has 3, and curses from cursed gear can't be moved.

**Personality:** Quiet, kind, and self-punishing. Apologizes to the enemies he kills.
**Backstory:** The Penitent was a religious child, of the same gods as the Justiciar. As part of a disparate sect, he was routinely whipped as a boy. His suffering was so great that it manifested the maze, or so he thinks.
**Says they're here for:** Pilgrimage, to atone.
**Hidden Goal:** He must continue to suffer in an attempt to reverse the maze. The *Reliquary* in the depths is where his suffering first took shape, and enduring enough there could undo it.
**Goal leads:** Deeper (Goal room: *The Reliquary*)
**Goal ending:** His mind finally finds peace, and he cannot know if it's real or not.
**Goal boss:** *The Sin*, his younger, whipped self given form by the maze.
**Conflicts with:** Ironclad: both want the pain gone, but the Ironclad would cut it out with a machine. The Penitent sees that as the easy way; pain must be endured until it can be undone. Augur, who wants the maze to grow while he wants it reversed; Justiciar, who serves the same gods but would condemn the Penitent's sect; Zealot, who worships what he believes is his own sin given form (thematic only).
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## #12 — The Zealot · Devotion × Arcana
**Concept:** Pray for submission. Pray for punishment.
**Fighting style:** Passes judgment from afar to enforce his gods' teachings (the same gods as the Justiciar and the Penitent).

**Combat role:** Ranged caster
**Secondary lean:** Brutality
**Weapon types:** Staff (starting weapon), Tome
**Starting armor:** Light
**Stats (_draft_):** Brutality 9 (60%) · Agility 5 (25%) · Dominion 5 (25%) · Vigor 4 (25%) · Arcana 12 (65%). Base HP 14 (22 max HP at level 1). Move 4.
**Brands:** The Zealot's skills are brands cast on a unit, each lasting several turns. Brands are **spells** (GDD §5): they **always land**, cost **1 AP**, and have **range 4** (_draft_). Each applies one generic status and uses its numbers and duration; recasting refreshes the duration. Arcana ÷ 4 is added to Ward's shield and Sear's Burning tick (spell potency); Mend's healing stays flat. Brands deal no direct damage: his direct damage comes from his Staff, where his Brutality lean pays off.

| Brand | Unlocked | Status | Empowered |
|---|---|---|---|
| **Sear** | Level 1 | Burning (3 a turn, 2 rounds) | **Area:** the target and every enemy within 1 tile |
| **Ward** | Level 1 | Warded (absorbs 8, 3 rounds) | **Upgraded:** absorbs 16 (_draft_) |
| **Mend** | Chant (level 5) | Regenerating (heals 3 a turn, 3 rounds) | **Upgraded:** heals 6 a turn (_draft_) |
| **Solace** | Chant (level 5) | Cleanses one debuff | Also removes one run curse (not a curse from cursed gear), **once per battle** |
| **Shackle** | Purge (level 5) | Slowed (−2 Move, 2 rounds) | **Area:** the target and every enemy within 1 tile |
| **Judgment** | Purge (level 5) | Exposed (−3 defense, 2 rounds) | **Double strength:** −6 defense, single target |

Empower doubles a brand's **base** number; Arcana potency is added after.
**Signature ability — *Empower Brand*:** **1 AP, 2-round cooldown (_draft_).** Enhances the next brand cast, as listed in the table. Only Sear and Shackle become area brands; supportive brands upgrade instead of spreading.
**Subclasses:**
- *A: Chant.* Supportive brands: adds **Mend** and **Solace**. Talent pool brands (names _draft_): **Zeal** (Hastened) and **Halo** (lights a radius of 2 around the branded ally for 3 rounds).
- *B: Purge.* Offensive brands: adds **Shackle** and **Judgment**. Talent pool brands (names _draft_): **Penance** (Weakened) and **Blind** (Blinded).

**Maze ability (out of combat) — *Vigil*:** He prays to the voice in the maze, and it quiets: the corruption clock doesn't tick for a few moves (draft: 2). He sees it as worship, not resistance. One use, recharged at rest rooms.

**Personality:** Fervent, commanding, and genuinely compassionate to believers. Merciless to everyone else.
**Says they're here for:** A missionary bringing light to the darkness.
**Hidden Goal:** A voice **from inside the maze** speaks to the Zealot, claiming to be one of his gods. He must reach the *Sanctum* and commune.
**Goal leads:** Deeper (Goal room: *The Sanctum*)
**Goal ending:** The god is the maze, or something wearing it. The Zealot becomes its prophet and leaves to spread its word. A third contradictory truth: the maze as divinity.
**Goal boss:** *The Voice*, a test of faith in which the Zealot's own allies are briefly turned against him.
**Conflicts with:** Rustmancer and Augur, who would use the maze as a tool rather than worship it; Justiciar, who would put his god on trial; Penitent, who claims his suffering made his god, which is blasphemy.
**Bonds:** None yet.
**Availability:** Locked at start. Unlocked by entering the recruit room where the party meets them (GDD §6).

---

## Open Questions
1. The Hunter's identity. The designer will decide later; it's needed before lore fragments are written.
