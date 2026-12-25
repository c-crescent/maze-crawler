# Gear and Loot

> **Changed in 0.4:** affix tiers go on to item level 86 ([0.4/items-71-86.md](0.4/items-71-86.md)), and skills and supports drop again as scrolls ([0.4/skill-items.md](0.4/skill-items.md)).

> **Changed in 0.3:** affixes and bases go up to item level 70, and Uniques drop. See [0.3/items-31-70.md](0.3/items-31-70.md) and [0.3/uniques.md](0.3/uniques.md).

Status: **approved** (2026-12-21), G1–G16. Gear and supports are shared by all classes (character.md).

## Slots (G1 c)

**10 slots:** weapon, offhand, helmet, chest, gloves, boots, belt, amulet, and 2 rings.

## Weapons and skills (G2)

- **Attack skills need a weapon.** Each attack skill lists the weapon types it can use: its own subset, not a generic family (a cleave might take an axe, sword or sceptre).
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
- **Benchmark weapon damage**, for the best base available at each item level (before affixes). It matches Path of Exile's bases (WB1 a, replacing WD1 b's fixed growth factor):

  | Item level | One-handed | Two-handed |
  |---|---|---|
  | 1 | 5–10 | 8–16 |
  | 10 | 9–19 | 16–26 |
  | 20 | 15–31 | 24–40 |
  | 30 | 23–45 | 38–62 |
  | 50 | 37–75 | 65–109 |
  | 70 | 51–103 | 105–175 |

  - Between these levels, damage rises in a straight line.
  - Bases come in **steps**: the curve gives each new base's damage at the item level where it starts dropping.
  - **Past item level 70, no better bases drop.** Only affix tiers keep scaling.
  - These are **benchmarks**. Each weapon type sets its own numbers around them, for example a dagger lower and a sceptre higher (WD2 a).
- **Weapon base crit chance** (WC1 a, Path of Exile's numbers). A few special bases go higher: a sword up to 6.5%, a sceptre up to 8%, a dagger up to 9%.

  | Weapon | Base crit chance |
  |---|---|
  | Dao, sword, axe, hammer, flail, rifle | 5% |
  | Longbow, hand crossbow | 5.5% |
  | Sceptre, pistol | 7% |
  | Staff, spear, wand | 8% |
  | Dagger | 8.5% |

- **Weapon attack speed** (WS1 a). 100 is the baseline, equal to 1.33 attacks per second in Path of Exile. Each base varies by **up to ±10** around its type's speed: harder-hitting bases are slower.

  | One-handed | Speed | Two-handed | Speed |
  |---|---|---|---|
  | Wand | 110 | Sword | 105 |
  | Dagger | 110 | Longbow | 100 |
  | Dao | 105 | Axe | 95 |
  | Hand crossbow | 105 | Staff | 95 |
  | Sceptre | 100 | Spear | 95 |
  | Pistol | 100 | Hammer | 90 |
  | Flail | 95 | Rifle | 90 |

  - The skill's own speed **multiplies** with the weapon's: Crushing Blow (85%) with a hammer (90) takes about 131 time. "Increased attack speed" adds up as usual on top.
  - Skills that need no weapon ignore weapon speed.
  - **Dual wielding** (DW):
    - Attacks **alternate** between the two weapons, one per attack; every fight starts with the main hand (DW1 a). **Cleave** still hits with both, at 60% each.
    - They use the **average speed of both weapons**, with **10% more attack speed** (DW2 a).
    - **Both weapons must fit the skill** (DW3 a).
    - A weapon's own affixes, life per enemy hit included, count only for that weapon's hits; increased attack speed is averaged with the base speeds.
    - Dual-wielded Cleave rolls to hit, crit and cause effects separately for each weapon, but counts as one attack for rage.
    - It gives 15% attack block ([combat.md](combat.md)).
  - **Matched types:** a spear uses the staff's numbers, a rifle the hammer's and a pistol the sceptre's. A **hand crossbow** is to a longbow as a one-handed axe is to a two-handed axe: about **57%** of its damage.

- **Benchmark armour** (AR1 a), for the best strength base available at each item level, before affixes. It matches Path of Exile's bases and comes in steps, like weapons; past item level 70, no better bases drop.

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 23 | 11 | 8 | 8 | 10 |
  | 10 | 78 | 44 | 38 | 37 | 42 |
  | 20 | 198 | 104 | 44 | 73 | 104 |
  | 30 | 302 | 140 | 86 | 86 | 248 |
  | 50 | 540 | 254 | 164 | 176 | 307 |
  | 70 | 834 | 406 | 260 | 260 | 562 |

  - **Evasion, ward and mixed bases** (WE1 a) use Path of Exile's numbers too; ward is its energy shield. The item level 1 row uses the first base of each kind (level 2–4 in Path of Exile).

  **Evasion**

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 35 | 23 | 16 | 16 | 17 |
  | 10 | 113 | 61 | 38 | 16 | 59 |
  | 20 | 199 | 114 | 38 | 73 | 139 |
  | 30 | 306 | 161 | 80 | 83 | 182 |
  | 50 | 535 | 249 | 156 | 177 | 330 |
  | 70 | 918 | 409 | 260 | 265 | 513 |

  **Ward**

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 17 | 9 | 6 | 6 | 7 |
  | 10 | 17 | 14 | 10 | 10 | 13 |
  | 20 | 48 | 23 | 12 | 17 | 17 |
  | 30 | 66 | 31 | 21 | 19 | 27 |
  | 50 | 109 | 52 | 35 | 37 | 45 |
  | 70 | 184 | 86 | 53 | 55 | 72 |

  **Armour / evasion**

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 33 / 33 | 16 / 16 | 11 / 11 | 15 / 15 | 16 / 16 |
  | 10 | 56 / 56 | 16 / 16 | 11 / 11 | 15 / 15 | 16 / 16 |
  | 20 | 109 / 109 | 46 / 46 | 33 / 33 | 39 / 39 | 52 / 52 |
  | 30 | 168 / 168 | 72 / 72 | 56 / 56 | 59 / 59 | 94 / 94 |
  | 50 | 300 / 300 | 131 / 131 | 96 / 96 | 83 / 83 | 167 / 167 |
  | 70 | 409 / 513 | 175 / 251 | 130 / 130 | 136 / 136 | 225 / 225 |

  **Armour / ward**

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 33 / 11 | 19 / 6 | 17 / 5 | 13 / 4 | 22 / 6 |
  | 10 | 56 / 15 | 19 / 6 | 17 / 5 | 13 / 4 | 22 / 6 |
  | 20 | 109 / 25 | 46 / 11 | 41 / 9 | 29 / 7 | 73 / 17 |
  | 30 | 168 / 37 | 69 / 16 | 41 / 9 | 58 / 13 | 73 / 17 |
  | 50 | 279 / 58 | 131 / 27 | 85 / 18 | 94 / 19 | 157 / 33 |
  | 70 | 470 / 81 | 241 / 35 | 130 / 27 | 136 / 28 | 231 / 47 |

  **Evasion / ward**

  | Item level | Body | Helmet | Gloves | Boots | Shield |
  |---|---|---|---|---|---|
  | 1 | 33 / 11 | 16 / 5 | 13 / 4 | 15 / 5 | 16 / 5 |
  | 10 | 62 / 16 | 34 / 9 | 13 / 4 | 15 / 5 | 16 / 5 |
  | 20 | 115 / 27 | 54 / 13 | 35 / 8 | 35 / 8 | 63 / 15 |
  | 30 | 168 / 37 | 83 / 18 | 35 / 8 | 54 / 12 | 68 / 15 |
  | 50 | 284 / 59 | 131 / 27 | 96 / 20 | 90 / 19 | 153 / 32 |
  | 70 | 459 / 100 | 223 / 40 | 130 / 27 | 199 / 20 | 260 / 53 |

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

## Affix values (AF)

For MVP 0.1, up to item level 30. Values and item levels are Path of Exile's (AF1 a); lowest tier → best tier.

**Weapon prefixes**

- Increased physical damage: 40–49% → 65–84%
- Physical damage and accuracy: 15–19% and +16–20 → 25–34% and +47–72
- Added physical: two-handed 2 to 4–5 → 13–17 to 28–32; one-handed 1 to 2–3 → 8–12 to 17–20
- Added fire: two-handed 3–5 to 6–7 → 32–44 to 65–76; one-handed 1–2 to 3–4 → 17–24 to 35–41
- Added cold, two-handed: 2–3 to 6–7 → 29–40 to 58–68
- Added lightning: two-handed 2 to 10–11 → 4–5 to 76–88; one-handed 1 to 5–6 → 2 to 41–48

**Weapon suffixes**

- Attack speed: 5–7% → 14–16%
- Crit chance: 10–14% → 20–24%. Crit damage: +10–14% → +20–24%
- Life per enemy hit: 2–3 → 7–10
- Mana per kill (AF5 a): 4–6 → 7–10
- Lifesteal: 2–2.4%, from item level 20

**Armour and jewellery prefixes**

- Life, every slot: 3–9 → 70–84
- Armour, armour pieces: +6–12 → +83–101, or 15–26% → 43–55% increased
- Armour and stun recovery, armour pieces: 6–13% and 6–7% → 21–26% and 10–11%
- Added to attacks, gloves, rings and amulets: physical 1 to 2 → 4–6 to 9–10; fire 1 to 2 → 7–10 to 15–18
- Mana, belts, rings and amulets: 15–19 → 35–39
- Increased armour, amulets (AF5 a): 4–8% → 14–18%
- Shields: block 40–45% → 46–51% increased; spell block 4–5% → 6–7%, from item level 16

**Armour and jewellery suffixes**

- Strength, Dexterity or Intelligence: 8–12 → 18–22
- Primal, Devotion or Machina resistance: 6–11% → 18–23%
- Umbra resistance: 5–10% → 11–15%, from item level 16
- Life regeneration per turn: 1–2 → 8–16
- **Stun recovery** (AF2), body armour, shields, helmets, boots and belts: 11–13% → 17–19%
- Accuracy, gloves, helmets, rings and amulets: 50–100 → 100–165
- Attack speed, gloves: 5–7% → 11–13%
- Flask charges gained, belts: 5–10% → 11–16%
- Life per kill, gloves, rings and amulets: 7–10 → 12–18
- Added by AF5 a:
  - Mana per kill, gloves, rings and amulets: 4–6 → 7–10
  - Mana regeneration, rings and amulets: 10–19% → 30–39%
  - Crit, amulets: chance 10–14% → 20–24%; damage +8–12% → +13–19%
  - All attributes, rings and amulets: 1–4 → 9–12
  - Primal, Devotion and Machina resistance together, shields, rings and amulets: 3–5% → 6–8%, from item level 12

**Rules**

- **Every affix the slot allows is equally likely, and so is every tier its item level allows** (AF3 e).
- Path of Exile's fire, cold and lightning resistances become Primal, Devotion and Machina; chaos becomes Umbra. "Per second" becomes "per turn".
- Damage, attack speed, crit chance and accuracy on a weapon apply to that weapon only.
- **Evasion and ward affixes** (prefixes):
  - Evasion pieces get the same values as armour pieces; rings up to +36–60 evasion; amulets 4–8% → 14–18% increased.
  - Ward pieces: +3–5 → +24–30, or 11–28% → 43–55% increased; rings and belts +1–3 → +16–19; amulets 2–4% → 8–10% increased.
- Left out: movement speed, light radius, reflected damage.

## Drops (DR)

- **One loot roll per fight** (DR1 b), not per enemy. A **normal fight** has a **60% chance of 1 item**, an **elite fight drops 1–2 items** and a **boss 3 items** (DQ3 a), each rolled with the chances below.
- **Rarity chances** (DR2): **Common 69% / Magic 25% / Rare 5% / Unique 1%**. **Elites double all the non-Common chances** (Common 38% / Magic 50% / Rare 10% / Unique 2%). **Bosses double the elite Rare and Unique chances** (DQ1 a): Common 0% / Magic 76% / Rare 20% / Unique 4%.
- **In MVP 0.1 the Unique chance is added to Rare** (DQ2 a): Rare 6% from normal fights, 12% from elites and 24% from bosses.
- **Flasks**: **4% per pack** (PC3 a); an elite or a boss counts as one pack.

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
- They **refill only from kills** (PC6 a, replacing the full refill after each fight). **Charges carry over between fights**, and flasks refill fully **at the entrance and after a boss**. You can drink between fights.
- Using one is **instant and doesn't cost an action** (combat.md).
- What goes in a slot is a **flask**, found as loot: each has an effect (heal, mana, cleanse, a resistance…), a charge cost per use and a max number of charges.
- **Flasks heal or restore flat amounts that rise with their item level**, like other gear (DF4 b).
  - A **life flask** heals about **70% of the expected life of a Strength character** at its item level (about 46 at item level 1, 175 at 10, 770 at 30 and 2,450 at 70, using expected life with gear and passives, LF1 a). A **mana flask** restores about **70% of the expected mana of an Intelligence character** (about 39 at item level 1, 160 at item level 30). It uses **base** mana, since there's no expected-mana curve with gear.
  - **Each flask has its own charge cost per use and its own max charges.** **Charges per kill** (PC1 a): normal pack member **1**, rare member **3**, elite **6**, boss **11**.
  - A typical flask holds **3 uses**: **24 max charges at 8 per use**. A normal fight earns about 1–2 uses. Kill charges go to **every flask**.
  - You start with a life flask and a mana flask (E8 a's "a few flasks").
- The flask slots are **separate from the belt**, which is an ordinary gear slot with stats (G11 a).

## Crafting (G9 c)

- **Full crafting:** deterministic, reroll and random, with the currencies below and rare currencies that drop as items (CS1 c).
- Crafting is done **at the entrance**, and **Uniques can't be crafted**. Details: [crafting.md](crafting.md).

## Currencies (G10 c)

| Currency | Source | Spent on |
|---|---|---|
| **Gold** | Drops, selling (E3) | Buying (gear, skills and supports), single passive refunds, changing gods, rerolling, random removal, skill and support resets (E5, E6, crafting.md) |
| **Scraps** | Salvaging items | Adding affixes, random removal (crafting.md) |
| **A rare boss material** | Bosses, salvaging Uniques | Holding prefixes or suffixes (CS6), full passive resets (crafting.md, E5) |

- **Boss material drops** (GL7 a): **guardians always drop 1**, other floor bosses **20%** of the time, and only bosses **within 10 floors of your deepest beaten floor** drop it.
