# Character and Build

> **Changed in 0.4:** levels slow down after 70 ([0.4/climb.md](0.4/climb.md)), and skills and supports are scrolls: any skill fits any place, with 5 supports in the first and 3 in the others ([0.4/skill-items.md](0.4/skill-items.md)).

> **Changed in 0.3:** the passive tree and the skills are shared by every class, and the first two trials are designed. See [0.3/](0.3/README.md).

Status: **approved** (2026-12-21), B1–B9 and P1–P6.

Each character is persistent (S1); a save can hold any number of characters (E7, E12). A build is a **main skill**, **supports**, **gear** and **passives** (S4).

## Classes (B1 a, B9 a)

- **3 classes** ("archetype" is now called **class**): **Vanguard**, **Skirmisher** and **Adept** (MV9 b, renaming SK1 a's Warrior, Rogue and Mage), picked **once per character**.
- Each has a **lean**: Vanguard melee and tough, Skirmisher fast and evasive, Adept ranged and fragile. Supports and passives can push any of them toward the others.
- Each class has its own **pool of main skills**, **secondary skills** and **passive tree**. Gear and supports are shared by all three.

## Attributes (B2 b)

Three attributes.

| Attribute | Each point gives (NU) |
|---|---|
| **Strength** | **0.5 max life**, **0.2% increased melee physical damage** |
| **Dexterity** (formerly Agility) | **2 accuracy rating**, **0.2% increased evasion rating** |
| **Intelligence** (formerly Intellect) | **0.5 max mana**, **0.1% increased max ward** |

- **That's all attributes give** (NU3 a). Action, attack and cast speed, crit chance, spell power and mana refill come only from **gear**, **passives** and **skill levels**.

- **Starting life: 50**, plus **12 max life per level** (NU).
- **Starting mana: 40**, plus **6 max mana per level**, before Intelligence (DF3).
- **Accuracy: 2 accuracy rating per level**, on top of Dexterity's (WE3, Path of Exile's value, like the life and mana above).
- **Base evasion: 15**, for every class.
- **Every class starts with 60 attributes** (Strength / Dexterity / Intelligence): **Vanguard 32 / 14 / 14**, **Skirmisher 14 / 32 / 14**, **Adept 14 / 14 / 32** (NU2 a).

- **No free points and no growth per level** (NU4 c, replacing B2's small growth). Beyond your starting 60, attributes come only from **gear** and the **passive tree**.

## Main skill (B3 d)

- Your class has a **pool of about 6 main skills**. They **unlock by leveling** (tiers at 1, 5, 10, 20, 35) and are **bought at the entrance shop**, level 1's included (SH4 c).
- You can **switch anytime outside fights**.
- You choose whether melee enemies start **close (0)** or **far (2)**, with your build and whatever your skills are (SD1 a, combat.md → Position).

## Supports (B4 a, changed)

- Supports are **bought at the entrance shop** (SH1 a) and slotted into the main skill. They change how it behaves (targets, element, effect, cost).
- **2 slots** at the start, more with levels, up to **5**: slots 3, 4 and 5 open at levels 10, 25 and 40. **Each secondary skill has its own support slots, the same as the main skill** (SP3). Its slots open at the same levels.
- Supports can be **moved and swapped anytime outside fights**.
- Supports stay slotted when you switch main skills; one that doesn't fit the new skill (for example a melee support on a spell) is shown as inactive.

## Passives (B5 a)

- A **passive tree** per class, with **one point per level**.
- A few big **keystones** change how you play.
- You can **refund points at the entrance** for a currency (Sheet 5).

## Levels (B6 b)

- Levels are **capped at 100**. After the cap, you grow only through gear, supports and passive refunds.
- Each level costs more XP than the last.
- **About one level per floor** at matching depth (XP1 a): each level needs about one floor's XP, roughly 6 fights of normal enemies, 1–2 elites and the boss.
- **XP per enemy** (XP2 a): a **normal pack gives 1 unit**, split between its members, a **rare member 1**, an elite **4** and a boss **15** (PC2 a). Gold follows the same units. The unit grows **×1.08 per enemy level**, matching the XP needed per level.
- **Enemies below your level** (XP3 a) give **−10% XP per level** below you, down to 20%. Enemies above you give no bonus.
- **Dying** (XP4 c) costs **10% of the current level's XP**. You never go down a level.
- Skills and supports gain XP from fights too (XP5–XP7, [gear.md](gear.md#damage-g15)).

## Utility actions (B7 c)

- **Using an item is instant** and doesn't cost an action (combat.md). The **normal attack** is the free fallback. The only move is **Advance**, to reach a ranged pack (RP1 a, [combat.md](combat.md)), and there's no defend action (W22): **blocking is fully passive**.
- **Two secondary skill slots**, filled from your class's pool. Secondary skills take supports in their own slots (SP3, replacing "no supports"), unlock by leveling like main skills, and can be swapped anytime outside fights.

## Recovery after a fight (B8 b)

- **There's no recovery after a fight** (HL5 d, AF4): no base amount, and no affix or passive for it. You heal with **flasks and life regeneration**. **Life regeneration between fights** (SR3): after each fight you get **5 turns' worth** of it.

## Aspects

- **Aspect** is the term for what were called prestige classes (PC1).

- At **level 50**, your class can take a **god's blessing**, which grants a **aspect**: **12 in total** (3 classes × 4 blessings).
- **The 4 blessings** (P1 e) are the domains from the archived first game: **Primal, Machina, Devotion and Umbra**, which are also the four elements (EL12). Each blesses every class, differently by class.
- **Every aspect has 2 designed builds** (24 in all): the skills, supports and passives are made for them, but **the player puts each build together themselves**. Synergies players discover beyond those are welcome.
- **12 gods** (EL13 a), from the archived first game: you pick a blessing, and the god who grants it depends on your class. Each aspect has its own god.

| Blessing | Vanguard | Skirmisher | Adept |
|---|---|---|---|
| **Primal** | Artio | Veles | Vayu |
| **Machina** | Tvashtar | Ptah | Kothar-wa-Khasis |
| **Devotion** | Nanshe | Pangu | Amaterasu |
| **Umbra** | Chernobog | Chhaya | Mictecacihuatl |

- **What it adds** (MV10 a, changing P5 b): a aspect **is only its second passive tree**. Its **signature mechanic lives in that tree as keystones**, changing how your existing skills behave. It adds **no skills**.
- **Second-tree points** (P3): from level 50, **1 point every 5 levels**, up to **4 points** at level 70 (levels 55, 60, 65 and 70). The main tree keeps its 1 point per level all the way to 100.

### Getting a blessing (P4 e, P6 b)

- The **4 blessings' shrines stand at the entrance from the start**, each showing your class's god and what its blessing gives you, so you can plan toward one. Gods don't appear in the maze.
- At level 50, you earn a blessing by winning a **trial fight** chosen by that god.
- The trial is fought at the god's shrine, outside the maze; you pick which god's trial to take. Losing it costs nothing but the attempt: no death penalty, and you can retry anytime. (A god-change trial costs Gold for each attempt, E10.)

### Changing gods (P2 b)

- You can change your blessing at the entrance: you pay **a large amount of Gold** to enter the new god's trial, and must win it (E6).
- **Second-tree progress is kept per god**, so returning to an earlier god restores its tree.
