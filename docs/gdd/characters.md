# Characters

## Cast

- **12 characters** = 3 classes × 4 gods. Each pairing of a class and a god exists exactly once.
- Each character's god is **fixed**: their blessing is part of who they are.
- **4 go into the maze per run.** The party is locked at camp when the run starts. Gear can change at any time.
- Nobody dies permanently. A fall sends the party back to camp, and characters keep levels, skills and gear.

|            | Primal | Machina | Devotion | Umbra |
|------------|-------|-------|-------|-------|
| **Str class** | 1 | 2 | 3 | 4 |
| **Agi class** | 5 | 6 | 7 | 8 |
| **Int class** | 9 | 10 | 11 | 12 |

The names of the classes, gods and characters come in the narrative pass.

## Classes (base)

| Class | Main attribute | Role sketch |
|---|---|---|
| Str class | Str | Heavy melee, natural front-liner |
| Agi class | Agi | Fast hits, ranged or light melee, works from either row |
| Int class | Int | Casters and support, natural back-liner |

**Vit** is shared by all classes and is the survival stat.

## Gods (subclass layer)

- The 4 gods' themes are **Devotion, Umbra, Machina and Primal**. Gods' names and lore come in the narrative pass.
- A god's blessing gives a **playstyle twist** in two ways:
  - **A passive gimmick** that combines the god's theme with the class's attribute. Each of the 12 characters has its own unique gimmick (for example, Devotion × Str is different from Devotion × Int).
  - **Themed skills.** Each god adds its own skills to each class's skill pool.
- Each god twists all 3 classes in its own direction, so the 4 followers of one class feel different from each other.
- A twist is **fixed**: it doesn't grow over the game. Growth comes from levels, skill slots and gear.
- There's **no bonus for party makeup**: no reward for stacking one god or for mixing all four.
- **Gods matter in the maze too.** Shrines and events check which gods' followers are in the party (see [maze.md](maze.md)).

### Theme cores

Each theme has several **strands**: sub-themes that its passives and skills draw on. **Each follower's passive gimmick is built on one strand**. A god's themed skills can draw on all its strands. Primal has 4 strands, so one of them appears only in its themed skills.

| Theme | Strands |
|---|---|
| **Devotion** | **Protection:** ward for allies, guarding, heals · **Sacrifice:** spends its own HP or ward for power · **Brands:** area control effects (stuns, slows, roots on groups) |
| **Umbra** | **Shadow:** evasion feeds crits · **Rot:** curses and damage over time that spread · **Summons:** ghosts and ghouls |
| **Machina** | **Constructs:** turrets and automatons · **Dual-wielded guns** · **Machines instead of flesh** |
| **Primal** | **Hunger:** stacks that build up during a fight · **Beasts:** companions and shapeshifting · **Wild regen:** heavy regeneration, stronger at low HP · **Fate:** manipulating fate |

- **Starter gods:** Str = Primal, Agi = Machina, Int = Devotion.
- **Umbra is the late god.** Its Str follower is the cheap 4th party member after run 1.
- 
### Strand per follower

|            | Primal | Machina | Devotion | Umbra |
|---|---|---|---|---|
| **Str** | Hunger | Machines instead of flesh | Protection | Rot (a cursed knight: attacks lay spreading curses and damage over time) |
| **Agi** | Beasts | Guns | Sacrifice | Shadow |
| **Int** | Fate | Constructs | Brands | Summons |

- Primal's **Wild regen** appears only in its themed skills.

TBD: the 12 gimmicks (8b).

## Attributes

| Attribute | Gives |
|---|---|
| Str | Physical power, armor |
| Agi | Crit chance, evasion |
| Int | Magic power, ward |
| Vit | Max HP, regen |

- **Ward** is a shield. Each character starts every fight with their **own** ward shield, sized by their own Int, which absorbs damage before HP.
- **Regen** works both ways: a small trickle during fights, plus recovery between fights.
- **Haste** (faster cooldowns) comes only from gear affixes and skills. No attribute gives it.
- **No main-attribute damage bonus.** Str powers physical damage and Int powers magic damage. Agi characters get their damage from crit, weapons and their skills.

- **Magic resistance** comes only from gear affixes. Armor doesn't reduce magic damage.

## Number scale

- **Numbers start small and grow slowly.** Long-term growth comes mostly from **percentages**, not from ever-bigger raw numbers. Tens of thousands late in the game is fine. No suffixes (K, M) or scientific notation are needed.
- **Armor uses a ratio scaled by depth:** reduction = armor / (armor + K × depth factor). Old armor loses value as you go deeper.
- **Crit chance has no cap.** Past 100%, every hit crits, and the extra chance rolls an **overcrit** (a double crit) for even more damage. For example, 130% crit gives a 30% overcrit chance on every hit.
- **Evasion has no cap**, but it is kept in check two ways:
  - Enemies gain **accuracy** with depth, and evasion is measured against it as a ratio (like armor), so it never reaches 100%.
  - Some attacks **can't be evaded**: boss slams, area attacks and spells.

### Per-point values

| Attribute | Per point |
|---|---|
| Str | +2 physical power, +1 armor |
| Agi | +0.5% crit chance, +1 evasion rating |
| Int | +2 magic power, +3 ward |
| Vit | +10 max HP, +0.5% regen |

**Starting values:** about 100 HP, 10 in each attribute, and about 15 in the class's main attribute.

## Levels

- **The roster shares one level.** Bench characters get the party's full XP, so all 12 are always the same level.
- Levels are **uncapped**.
- **Each level gives 4 points** per character:
  - **+1** in the class's main attribute (fixed),
  - **+1 Vit** (fixed),
  - **2 free points.**
- **XP curve:** gentle (draft: XP to next level = 50 × level^1.2). Enemies give **XP scaled by depth**, so going deeper is the fast way to level.
- **Pacing target:** a new player reaches about **level 10** by their first fall (about 15 minutes). Every level-up stops the game, even early: the first session is meant to be hands-on.
- **Spending points:** every character follows a **spend preset** by default. The active 4 can be spent manually at the level-up stop (see [maze.md](maze.md#decision-stops)), and bench characters use their presets automatically.
- **Respec** is done at camp. The **first respec is free**. After that, each costs **10 × roster level** in Gold, except that one respec is free each time a new skill slot opens (levels 5, 15, 30).
- **Skill slots** open at levels **1, 5, 15 and 30** (4 at most; see [combat.md](combat.md#skills)).

## Starting roster

- You start with **3 characters**: Str/Primal, Agi/Machina, Int/Devotion.
- The **4th** is Umbra's Str follower. The Umbra shrine's first level is cheap enough to buy after run 1, so the first full party has all 4 gods.
- The other 8 unlock in a fixed order per shrine (see [camp.md](camp.md#unlock-order)).
