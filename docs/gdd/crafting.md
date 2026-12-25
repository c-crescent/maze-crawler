# Crafting

> **Changed in 0.4:** skills and supports are never reset (CO1 a), and Soul Cores are in ([0.4/past-level-20.md](0.4/past-level-20.md)).

Status: **approved** (2026-12-23), CS1–CS7, RC1–RC6 and the designer's own words. It replaces CR1–CR3, CR6 and CR12. Costs: see [Costs and drop rates](#costs-and-drop-rates).

Crafting is done **at the entrance**; **Uniques can't be crafted** (G9 c). The specific base never changes (G13 a).

## Rules for every kind

- **Rarity follows the number of affixes** (CR4 a, CR14 a, kept by CS3 b): none is Common, 1–2 Magic, 3–6 Rare.
- **Prefixes and suffixes** (CR10, CR14 a): a Rare holds at most **3 of each**, a Magic item **1 of each**. Which is which: [gear.md](gear.md#affix-values-af).
- **Flat costs, no limit** (CR5 b): crafting the same item again doesn't cost more, but **higher item levels cost more** (CR11 a).
- **No failure** (CR7 a): an action always does what it says; luck lies only in the random rolls.
- **Flasks** are Common, Magic or Unique, never Rare (the designer's words).
- Any gear you own can be crafted, worn included. Results are final. Random affixes and tiers have the same odds as drops. The bench shows every affix the item could get, with its tiers.

## 1. Deterministic

- You add **an affix you choose**. It's **cheaper** than random crafting, from a **limited pool**, with **lower tiers than drops can have**, and **only 1 per item**. **Replacing it costs the same as adding it** (the designer's words).
- **Its tier is two below the best the item level allows** (CS4 b), or the lowest tier when there are fewer than three.
- It counts as a normal affix: it needs a free prefix or suffix, and it can change the item's rarity.

**The pool** (CS5): Path of Exile's Crafting Bench, cut down to affixes this game has. Each only goes where it can already drop.

| Prefixes | Item level 30: crafted (best drop) |
|---|---|
| Life | 40–54 (70–84) |
| Mana | 25–29 (35–39) |
| Flat armour or evasion | 36–63 (83–101) |
| Flat ward | 12–16 (24–30) |
| Increased armour, evasion or ward, on armour pieces | 15–26% (43–55%) |
| Increased physical damage, on weapons | 40–49% (65–84%) |
| Added physical damage, two-handed | 6–8 to 12–15 (13–17 to 28–32) |
| Added fire damage, two-handed | 14–20 to 29–33 (32–44 to 65–76) |

Added cold and lightning damage, and added damage on one-handed weapons, gloves, rings and amulets, follow the same rule.

| Suffixes | Item level 30: crafted (best drop) |
|---|---|
| Strength, Dexterity or Intelligence | 8–12 (18–22) |
| Primal, Devotion or Machina resistance | 6–11% (18–23%) |
| Umbra resistance | 5–10% (11–15%) |
| Primal, Devotion and Machina resistance together | 3–5% (6–8%) |
| Attack speed, on weapons | 8–10% (14–16%) |
| Attack speed, on gloves | 5–7% (11–13%) |
| Crit chance | 10–14% (20–24%) |
| Crit damage, on weapons | 10–14% (20–24%) |
| Accuracy | 50–100 (100–165) |
| Mana regeneration | 10–19% (30–39%) |

**Also in the pool, and new as drops** (the designer's words): spell damage, cast speed and increased damage of one type: Primal, Devotion, Machina or Umbra, each its own affix (RC6 b). **Lifesteal** is in the pool too; crafted, it's 1–1.5%, below the 2–2.4% that drops. Movement speed stays out.

Item level 30, crafted (best drop). Values and item levels are poedb's.

| New affix | Sceptres | Staves | Rings and amulets |
|---|---|---|---|
| Spell damage (prefix) | 10–19% (30–39%) | 18–34% (53–69%) | amulets only: 3–7% (8–12%) |
| Increased damage of one type (prefix; suffix on rings and amulets) | 10–19% (30–39%) | 18–34% (53–69%) | 10–12% (13–15%) |
| Cast speed (suffix) | 5–8% (13–16%) | 8–13% (20–25%) | 5–8% (13–16%) |

- Daggers get none of these: on poedb, only rune daggers do.
- poedb has fire, cold and lightning versions, but none for chaos on these items. All four types here, Umbra included, use the fire numbers.

**Bench options that aren't an affix** (CS6: these replace chosen removal and the lock).

| Option | What it does |
|---|---|
| **Hold Prefixes** | Reroll, Strip and Wipe can't touch the prefixes. It takes a **suffix** place. |
| **Hold Suffixes** | The same for suffixes. It takes a **prefix** place. |
| **Clear** | Removes the item's deterministic affix. |

- A hold **is** the item's one deterministic affix, so it can't be combined with another. It stays until it's cleared, replaced or removed by a random action.
- Example: Hold Prefixes, then Wipe, removes every suffix, the hold included, and keeps the prefixes.

## 2. Reroll

- The item **keeps its rarity** and is otherwise random, as if it had **just dropped** (the designer's words). The number of affixes changes too.
- The base and its innate effect stay. A deterministic affix is lost. Sealed affixes and held sides stay, and count toward the new total.

## 3. Random

From Path of Exile's currency list, cut down to what applies here (CS2 a). **Common ones are bench actions; rare ones drop as items** (CS1 c). The split is the designer's: only the listed items drop, and the rest are paid with standard currency.

| Name | In Path of Exile | What it does | Flasks |
|---|---|---|---|
| **Bench actions** | | | |
| Kindle | Transmutation | Common becomes Magic, with 1–2 affixes | yes |
| Fill | Augmentation | Adds an affix to a Magic item with 1 | yes |
| Promote | Regal | Adds an affix to a Magic item with 2, which makes it Rare | no |
| Forge | Alchemy | Common becomes Rare, with 3–6 affixes | no |
| Gamble | Chance | Common becomes Magic or Rare; Unique too, from 0.3 | Magic; Unique from 0.3 |
| Wipe | Scouring | Removes all affixes | yes |
| Retouch | Blessed | Rerolls the innate effect's number | no innate effect |
| Extend | Exalted | Adds an affix to a Rare | no |
| Strip | Annulment | Removes a random affix | yes |
| Tune | Divine | Rerolls the affixes' numbers within their tiers | yes |
| **Dropped items** | | | |
| Seal | Fracturing | Locks a random affix for good, on a Rare with 4 or more | no |
| Foresee | Hinekora's Lock | Shows the item's next random result before you commit | yes |
| Copy | Mirror | Makes a copy that can't be crafted | yes |
| Halve | Reflecting Mist | Splits a Rare ring or amulet into two with the same affixes. Each affix is **doubled on one and negative on the other**, at random. Neither can be crafted again (RC2 a) | no |
| Ascend | Orb of Dominance | Removes a random affix and raises another random one by a tier. One at its best tier goes **one step beyond what drops** (RC3 a) | no |
| Grand Extend | the upgraded Exalted Orbs | Adds an affix to a Rare, at **one of the best two tiers** its item level allows (RC4 a) | no |

- Strip can turn a Rare with 3 affixes into a Magic item with 2 of one kind. It keeps both.
- Wipe leaves a sealed affix in place.
- Dropped items stack, take no bag space, and are shared by the save like the other currencies. Those found on a delve are lost if you die.
- **Corrupt** (Path of Exile's Vaal Orb) is left for a later version (CS7 e), and so are the upgraded Vaal Orb and the Tainted Divine Teardrop, which need it.
- **Temper** (the Tempering Orb) waits until enchantments are designed (RC1 b).
- **Ascend** needs at least 2 affixes. The step beyond is as big as the last step between tiers: life 55–69, 70–84, then 85–99. It can raise a sealed affix, but not remove it.
- **Soul Cores** wait for 0.4, because they need a level 20 skill. **Refracting Fog** is out: it only works on Cluster Jewels.

## Salvage

- **Scraps depend on rarity and item level**; salvaging a **Unique** gives a little **boss material** (CR8 a). Salvage works anywhere (E3 a).

## Costs and drop rates

Status: **approved** (2026-12-23), GL1 a, GL2 a, CP1 a, CP2 a, CP3 b, CP4 b. Every price rises 8% per item level, like Gold drops.

- **Selling** (Gold) and **salvaging** (Scraps) give the same number: Common or flask 1, Magic 3, Rare 10 at item level 1; 9, 28 and 93 at item level 30.

| Action | Item level 1 | 10 | 20 | 30 |
|---|---|---|---|---|
| Deterministic: add or replace | 8 Scraps | 16 Scraps | 35 Scraps | 75 Scraps |
| Clear | 2 Scraps | 4 Scraps | 9 Scraps | 19 Scraps |
| Reroll, Magic | 10 Gold | 20 Gold | 43 Gold | 93 Gold |
| Reroll, Rare | 40 Gold | 80 Gold | 173 Gold | 373 Gold |
| Kindle | 4 Scraps | 8 Scraps | 17 Scraps | 37 Scraps |
| Fill | 4 Scraps | 8 Scraps | 17 Scraps | 37 Scraps |
| Promote | 10 Scraps | 20 Scraps | 43 Scraps | 93 Scraps |
| Forge | 20 Scraps | 40 Scraps | 86 Scraps | 186 Scraps |
| Extend | 25 Scraps | 50 Scraps | 108 Scraps | 233 Scraps |
| Gamble | 10 Gold | 20 Gold | 43 Gold | 93 Gold |
| Strip | 20 Gold + 10 Scraps | 40 Gold + 20 Scraps | 86 Gold + 43 Scraps | 186 Gold + 93 Scraps |
| Wipe | 5 Gold + 5 Scraps | 10 Gold + 10 Scraps | 22 Gold + 22 Scraps | 47 Gold + 47 Scraps |
| Tune | 60 Gold | 120 Gold | 259 Gold | 559 Gold |
| Retouch | 15 Gold | 30 Gold | 65 Gold | 140 Gold |
| Hold Prefixes or Hold Suffixes | 1 boss material | 1 | 1 | 1 |

- **Gamble** gives a Magic item 80% of the time and a Rare 20%. A flask always turns Magic.

**Rare currencies** drop at most once per fight won, on top of other loot: 0.5% from normal fights, 2.5% from elites, 10% from floor bosses, 25% from guardians (CP3 b), about 5 in a run to floor 30. Like boss material, only from floors within 10 of your deepest beaten floor.

| Which one | Share |
|---|---|
| Grand Extend | 38.2% |
| Seal | 25.4% |
| Ascend | 19.1% |
| Halve | 16.5% |
| Copy | 0.4%, about 1 in 50 runs to floor 30 (CP4 b) |
| Foresee | 0.4%, the same rarity as Copy (the designer's words) |

## Filled while building (approved)

Claude's own rules, built and approved on 2026-12-23.

1. **A hold counts as an affix** for the item's rarity and its places, and it needs at least one affix to hold. Ascend can remove a hold, and isn't stopped by one, because only Reroll, Strip and Wipe are named.
2. **Which places are free** depends on the rarity the item would have afterwards. A Magic item with 1 prefix can't get a second one; a Magic item with 1 of each can get either, and becomes Rare.
3. **Sealed affixes:** one per item. Tune doesn't change their numbers. If the sealed affix is the one you chose, it can't be cleared or replaced, and no other can be chosen.
4. **Ascend** goes one tier up, even past the item level, but never more than one step past the best tier that level drops. Lifesteal has a single tier, so its step starts where it ends: 2.4–2.8%.
5. **Lifesteal you choose** needs item level 20, like the one that drops.
6. **Halve:** the negative half is the same number below zero, not doubled. The innate effect stays the same on both. A hold is lost. One half stays where the item was, the other goes to the stash.
7. **Negative affixes can't push a total below zero:** added damage, life or mana per kill, regeneration, ward, evasion and accuracy stop at 0, and life at 1.
8. **Copies** go to the stash. Copies and halves can't be copied or halved either, and Foresee doesn't work on them.
9. **Foresee** stays on the item until something at the bench changes it. Meanwhile you can look at every random action, and each always shows the same result. Actions with nothing random also use it up.
10. **Names:** an item that becomes Rare, or is rerolled, gets a new name. One that stays Rare keeps its name.
11. **Flasks** are refilled when they're crafted.

## Skills and supports

- Skills and supports **can't be crafted**. They can only be **reset to level 1**, for **Gold** (CR9).
- **Skills reach level 20** at most through use (CR13, SH2 b).
- An **event** can modify a skill to **reach past level 20**, but **only once** per skill. To try again, the skill must first be **reset to 1**. The event gives **exactly +1 level**, and the attempt **can fail** (CR15 b). A **failure gives no level but uses up the attempt**, so trying again means resetting to 1. **Supports can be pushed the same way** (CR16 a).
