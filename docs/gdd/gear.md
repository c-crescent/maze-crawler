# Gear and Loot

Status: **approved** (2026-12-21), G1–G16. Gear and supports are shared by all classes (character.md).

## Slots (G1 c)

**10 slots:** weapon, offhand, helmet, chest, gloves, boots, belt, amulet, and 2 rings.

## Weapons and skills (G2)

- **Attack skills need a weapon.** Each attack skill lists the weapon types it can use: its own subset, not a generic family (a cleave might take an axe, sword or mace).
- **Spells need no weapon.**
- **Supports are either attack supports or spell supports**, and work only in a main skill of that kind.
- An attack skill without a fitting weapon can't be used; the normal attack (combat.md) always can.

### Damage (G15)

- **Attack skills** deal a share of the **weapon's damage**. The **skill's level** sets how big that share is.
  - **The share is 190% at level 1 and about 600% at level 20** (WD3). **Cleave is the attack benchmark** (VN1): other attacks are set relative to it.
  - It grows by the same factor each level (about ×1.06), so it's about 310% at level 9 (floor 30).
- **Flat added damage** (for example "adds 5–10 physical damage") **is easier to get on attacks than on spells** through affixes. It makes up the gap between attacks and spells.
  - **Each skill has its own added damage effectiveness** (WD5 c): a percentage of flat added damage that the skill uses. **It's usually the same as the skill's attack share**, with some exceptions.
  - **Spells list their own effectiveness** (WD7 a). It's **not usually lower** than an attack's.
- **Spells** have their own **base damage**, which grows with the **spell's level**.
  - **Benchmark spell damage:** **10–15 at level 1**, **1,900–2,900 at level 20**.
  - **A level-20 spell is expected around the depth where item level 70 weapons drop** (about floor 70).
  - Levels in between grow by the same factor each level (about ×1.32), so the damage doubles about every 2.5 levels. Level 21 (from an event) takes one more step at the same rate (SD1 a).
  - This is a benchmark for a typical damaging spell. Each spell lists its own numbers around it: area spells are lower and single-target spells are higher (SD2 a).
- **Expected skill level rises steadily with depth** (WD4 a): level 1 at floor 1, about **level 9 at floor 30** (the end of MVP 0.1) and **level 20 at floor 70**. Enemies are tuned to this pace.
- **Weapon bases have set base damage** (WD6 a). Each weapon type has **several bases**, and **better bases drop only from higher item levels**. Beyond that, item level only raises **affix tiers**.
- **Benchmark weapon damage**, for the best base available at each item level (before affixes):

  | Weapon | Item level 1 | Item level 70 |
  |---|---|---|
  | One-handed | 5–10 | 40–80 |
  | Two-handed | 8–16 | 67–112 |

  - The best base's damage grows by the **same factor each item level** (WD1 b, about ×1.03). It stays low for longer and rises fast after item level 50: one-handed is about 12–24 at item level 30, two-handed about 20–36.
  - Bases come in **steps**: the curve gives each new base's damage at the item level where it starts dropping.
  - **Past item level 70, no better bases drop.** Only affix tiers keep scaling.
  - These are **benchmarks**. Each weapon type sets its own numbers around them, for example a dagger lower and a mace higher (WD2 a).
- **Affixes** can improve either: weapon damage or spell damage.
- **Skills level up like supports** (G16 a): **only by use in fights** (SH2 b). Skills and supports **don't drop**; they're **bought at the entrance shop** (SH1 a).
  - **Every skill and support you own gets XP from every fight**, equipped or not, used or not (XP6 b, widened): the **same XP as the character** (XP2 units, with the below-level penalty), on its own curve tuned to the pace below (XP5 a).
  - **No catch-up rule** (XP7): a skill bought late starts at level 1, but early levels need little XP, so it **catches up naturally**.
- Secondary skills follow the same rule: attacks list their weapon types, spells need none.

## Item bases

- Items come in **base types** (sword, bow, helmet, ring…), and each base type has **specific bases** (for example several kinds of sword).
- A **specific base** has its own **innate effect** and sets the item's **base requirements**.

### Depth (G12)

- **Deeper delves drop better and more special bases.**
- **Item level** comes from the depth where the item dropped. **Higher item levels let affixes roll higher tiers.**

## Rarity and affixes (G3 a)

| Rarity | Affixes |
|---|---|
| **Common** | None |
| **Magic** | 1–2 random |
| **Rare** | 3–6 random (CR14) |
| **Unique** | Hand-made, with a build-changing effect |

## Drops (DR)

- **One loot roll per fight** (DR1 b), not per enemy. A **normal fight** has a **60% chance of 1 item**, an **elite fight drops 1–2 items** and a **boss 3 items** (DQ3 a), each rolled with the chances below.
- **Rarity chances** (DR2): **Common 69% / Magic 25% / Rare 5% / Unique 1%**. **Elites double all the non-Common chances** (Common 38% / Magic 50% / Rare 10% / Unique 2%). **Bosses double the elite Rare and Unique chances** (DQ1 a): Common 0% / Magic 76% / Rare 20% / Unique 4%.
- **In MVP 0.1 the Unique chance is added to Rare** (DQ2 a): Rare 6% from normal fights, 12% from elites and 24% from bosses.
- **Flasks**: **4% per enemy** (DR3).

## Requirements (G4 c)

- Gear asks for **attributes**, not a character level. The **specific base** sets the requirement, and it **never changes** (G13 a).
- **Attributes from gear count**, including those on the item itself (G14 b).
- Attributes come from your class's starting 60, gear and the passive tree (character.md), so wearing gear outside your lean means investing in it.

## The bag (G5)

- **About 20 slots** (to be tuned).
- When it's full you must drop, use or salvage something.
- Everything in it is **lost if you die**, and **kept if you go back or flee** (Q1, Q5, C11).

## Stash (G6 b)

- An **unlimited stash** at the entrance holds everything you bring back.

## Supports (G7 a + d)

- Supports are **bought at the entrance shop** once their tier unlocks (SH1 a). They **don't drop**.
- A support **levels up only by being used in fights** (SH2 b). A higher level means a stronger effect and a higher cost.

## Flasks (G8)

- **5 consumable slots.**
- They **refill only on a kill or after a fight** (DF4, replacing "over time"), and are **fully refilled after each fight**.
- Using one is **instant and doesn't cost an action** (combat.md).
- What goes in a slot is a **flask**, found as loot: each has an effect (heal, mana, cleanse, a resistance…), a charge cost per use and a max number of charges.
- **Flasks heal or restore flat amounts that rise with their item level**, like other gear (DF4 b).
  - A **life flask** heals about **70% of the expected life of a Strength character** at its item level (about 46 at item level 1, 1,060 at item level 30 and 2,450 at item level 70, using expected life with gear and passives, LF1 a). A **mana flask** restores about **70% of the expected mana of an Intelligence character** (about 39 at item level 1, 160 at item level 30). It uses **base** mana, since there's no expected-mana curve with gear.
  - **Each flask has its own charge cost per use and its own max charges.** **Each kill rewards 1 charge.**
  - A typical flask holds **3 uses** (for example 6 max charges at 2 charges per use, so 2 kills earn back a use). The kill charge goes to **every flask**.
  - You start with a life flask and a mana flask (E8 a's "a few flasks").
- The flask slots are **separate from the belt**, which is an ordinary gear slot with stats (G11 a).

## Crafting (G9 c)

- **Full crafting:** add, remove and reroll affixes, using the currencies below.
- Crafting is done **at the entrance**, and **Uniques can't be crafted**. Details: [crafting.md](crafting.md).

## Currencies (G10 c)

| Currency | Source | Spent on |
|---|---|---|
| **Gold** | Drops, selling (E3) | Buying (gear, skills and supports), single passive refunds, changing gods, rerolling, random removal, skill and support resets (E5, E6, crafting.md) |
| **Scraps** | Salvaging items | Adding affixes, random removal (crafting.md) |
| **A rare boss material** | Bosses, salvaging Uniques | Chosen removal, locking an affix, full passive resets (crafting.md, E5) |
