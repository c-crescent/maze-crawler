# Item bases and drops (MVP 0.1)

> **Changed in 0.3:** bases for item levels 40 to 70 are in [0.3/items-31-70.md](0.3/items-31-70.md).

Status: **approved** (2026-12-23), IT1–IT6, all a. The general rules, defence tables, affix values and drop chances are in [gear.md](gear.md). The data is in `src/data/items.ts`.

## Weapon bases (IT1 a)

- 7 bases per type, at item levels 1 / 5 / 10 / 15 / 20 / 25 / 30. After the first, they alternate **quick** (+5 speed, 5% less damage) and **heavy** (-5 speed, 5% more damage).
- Daggers deal 10% less damage and sceptres 5% more.
- Each type has one innate effect, growing from item level 1 to 30.

| Type | Bases, in order | Innate effect |
|---|---|---|
| Dao | Rust Dao, Ox-Tail Dao, Goose-Quill Dao, Willow Dao, Nine-Ring Dao, Moon Dao, Tiger-Head Dao | attack speed 3–4% → 6–8% |
| Sceptre | Bent Rod, River Sceptre, Bronze Vajra, Antler Sceptre, Bell Sceptre, Lotus Vajra, Thunder Vajra | Primal damage 8–12% → 20–30% |
| Flail | Rice Thresher, Chain Thresher, Spiked Ball, Meteor Flail, Temple Censer, Wolf-Tooth Flail, Star Flail | crit damage 8–12% → 20–30% |
| Dagger | Shiv, Tanto, Kris, Jambiya, Bone Kris, Mirror Tanto, Serpent Kris | crit chance 15–20% → 30–40% increased |
| Sword | Notched Greatsword, Field Greatsword, Nodachi, Claymore, Khanda, Flamberge, River-Cutter | accuracy 15–25 → 80–120 |
| Axe | Woodcutter, Bearded Axe, Bardiche, Tabar, Headsman, Crescent Axe, Parashu | bleed chance 5–8% → 12–18% |
| Hammer | Mallet, Post Driver, Kanabo, Stone Maul, Bell Hammer, Iron Kanabo, Mountain Maul | stun chance 4–6% → 8–12% |
| Spear | Sharp Stick, Boar Spear, Yari, Trident, Tasselled Spear, Naginata, Dragon-Tongue Spear | crit damage 10–15% → 25–35% |
| Staff | Walking Stick, Quarterstaff, Ring Staff, Monk Staff, Ironwood Staff, Pilgrim Staff, Tree of Bells | block 8–10% → 12–15% |

- With no weapon you deal 2–4 and can't crit.

## Armour bases (IT2 a)

4 tiers per line, at item levels 1 / 10 / 20 / 30. A name is tier plus piece, such as Scrap Plate.

| Line | Tiers | Body, helmet, gloves, boots, shield |
|---|---|---|
| Armour | Scrap, Banded, Lamellar, Colossus | Plate, Helm, Gauntlets, Greaves, Tower Shield |
| Evasion | Rag, Hide, Lacquered, Shadow | Coat, Hood, Wraps, Shoes, Buckler |
| Ward | Threadbare, Prayer, Runed, Astral | Robe, Circlet, Gloves, Slippers, Charm Shield |
| Armour / evasion | Studded, Scaled, Riveted, Drake | Jerkin, Cap, Grips, Boots, Round Shield |
| Armour / ward | Pilgrim, Bell, Gilded, Saint | Mail, Crown, Mitts, Sabatons, Shrine Shield |
| Evasion / ward | Moth, Reed, Silk, Mirage | Mantle, Mask, Sleeves, Sandals, Fan Shield |

- **Innate effects, item level 1 → 30:** body, life 3–5 → 18–25; helmet, mana 3–5 → 12–18; gloves, accuracy 8–12 → 40–60; boots, life per turn 1 → 5–8; shield, stun recovery 5–8% → 12–16%.
- **Flat defence affix on two-defence pieces:** half goes to armour or evasion; the ward side gets 15%.

## Belts, rings and amulets

| Kind | Bases (item level): innate effect |
|---|---|
| Belts | Hide Belt (1): life 8–14. Rope Sash (1): flask charges gained 8–12%. Stone Girdle (8): Strength 10–15. War Belt (16): life 25–40. Chain Girdle (22): armour 60–90 |
| Rings | Iron Band (1): accuracy 15–25. Coral Ring (1): life 6–10. Pearl Ring (1): mana 10–15. Ember / Candle / Cog Ring (5): Primal / Devotion / Machina resistance 12–18%. Dusk Ring (12): Umbra resistance 10–15%. Jade Ring (18): life 20–30. Opal Ring (25): Primal, Devotion and Machina resistance 8–10% |
| Amulets | Bear Tooth / Heron Feather / Owl Stone (1): Strength / Dexterity / Intelligence 8–12. River Bi (10): life per turn 3–6. Tiger Claw (18): crit damage 12–18%. Knot Charm (25): all attributes 8–12 |

## Requirements (IT3 a)

- 10 / 26 / 42 / 56 of one attribute at item levels 1 / 10 / 20 / 30, or 60% of that in each of two. Belts, rings and amulets need none.

## Drops (IT4 a, IT5 a)

- **Only gear the Vanguard can use drops**: no bows, guns, wands, quivers or focuses.
- **By kind:** weapon 24%; body, helmet, gloves, boots and ring 11% each; belt 8%; shield 7%; amulet 6%.
- Newer bases drop more often than old ones.
- A Rare has 3 to 6 affixes, 4.25 on average.
- One-handed weapons can roll added cold damage: 1–2 to 3–4 → 16–21 to 31–37.
- **Dropped flasks:** 50% life, 35% mana, 15% Cleansing in 0.1; for 0.2, see [Utility flasks](#utility-flasks). A **Cleansing Flask** removes every status from you and costs the usual 8 charges.

## Names

Status: **approved** (2026-12-23), NC1 a. Planned for 0.2.

The designer asked for at least 50 random words per type, no affix name clashes, and name colours that tell rarities apart.

- **Common** shows the base name. **Magic** adds a prefix adjective in front and an "of …" suffix behind. **Rare** gets one random first word and one random second word.
- **One name per affix**, for all its tiers.
- **Renamed, because they clashed with bases:** Ember → **Scorching** (Ember Ring); of the Bear → **of the Buffalo** (Bear Tooth); of the Heron → **of the Swallow** (Heron Feather); of the Owl → **of the Tortoise** (Owl Stone).
- **New affixes:** spell damage **Chanting**, cast speed **of Swift Tongues**, increased Primal / Devotion / Machina / Umbra damage **Feral / Hallowed / Geared / Gloaming**.
- **On rings and amulets, damage of one type is a suffix,** so it needs "of …" names: Primal **of the Wild**, Devotion **of Hymns**, Machina **of Levers**, Umbra **of Midnight** (approved 2026-12-23).
- **Name colours, everywhere an item's name appears:** Common grey-cream `#D9CFC4`, Magic blue `#7FB0FF`, Rare gold `#FFD34D`, Unique orange `#FF8A4C` (from 0.3). Edges and the Rare leaf stay as they are.
- **First words (60):** Ash, Monsoon, Bone, Crane, Hollow, Iron, Jackal, Kiln, Lotus, Marrow, Night, Ox, Pine, Quarry, Raven, Salt, Thorn, Tiger, Vulture, Wolf, Amber, Bamboo, Barrow, Bitter, Brine, Cinder, Clay, Copper, Crow, Dusk, Dust, Eel, Famine, Fever, Flint, Frost, Gallows, Ginger, Grave, Heron, Hornet, Indigo, Ivory, Jade, Lacquer, Lead, Locust, Magpie, Mercury, Mildew, Moth, Mud, Nettle, Oyster, Plum, Rust, Saffron, Smoke, Soot, Tallow.
- **Second words (60):** Oath, Tongue, Verdict, Lament, Bargain, Debt, Knuckle, Lantern, Mercy, Omen, Promise, Rest, Sorrow, Toll, Vow, Whisper, Heirloom, Regret, Excuse, Errand, Alibi, Apology, Appetite, Argument, Audit, Bruise, Burden, Chorus, Confession, Consequence, Courtesy, Curfew, Custom, Dowry, Echo, Encore, Envy, Farewell, Favour, Fee, Feud, Grudge, Gossip, Habit, Hunger, Inheritance, Insult, Invoice, Lesson, Lullaby, Memory, Nuisance, Pardon, Pledge, Receipt, Remedy, Reply, Rumour, Secret, Warning.

## Flask affixes

Status: **approved** (2026-12-23), FA1–FA5, all a. Values and item levels are [poedb](https://poedb.tw/us/Modifiers)'s, up to item level 30.

- Flasks are Common, Magic or Unique. A Magic flask has at most 1 prefix and 1 suffix.
- **Suffix bonuses last your next 3 turns** (FA1 a), because flasks here work instantly.
- **Magic flasks drop at gear's odds**, with Rares counted as Magic (FA3 a): 31% from normal fights, 62% from elites, always from bosses.
- **Each of your 5 flasks has its own button** (FA4 a).
- **The Cleansing Flask gets affixes too** (FA5 a), except the ones for life or mana flasks and the ones that remove a status.
- The same bonus from two flasks doesn't stack: the stronger counts, and drinking again restarts the turns.

| Prefix | What it does (from item level) | On |
|---|---|---|
| Brimming | +16–19 max charges (2), +20–23 (22) | all |
| Refilling | 16–20% more charges gained (3), 21–25% (23) | all |
| Frugal | 14–16% fewer charges per use (14) | all |
| Surgical | 11–15% chance for a charge when you crit (8), 16–20% (26) | all |
| Bruising | 1 charge when an enemy hits you (29) | all |
| Heavy | Restores 21–26% more (10), 27–32% (28); costs 20–25% more charges | life, mana |
| Desperate | Restores 101–106% more while on low life (6), 107–112% (25) | life |
| Draining | Restores 35–39% more life (13), 40–44% (30); takes 10% of it from your mana | life |
| Bloodstained | Restores 41–46% more mana (13), 47–52% (30); takes 15% of it from your life | mana |
| Hasty | Its bonus is 25% stronger, but lasts 2 turns (20) | utility |
| Thin | 37–42% more charges gained (20), but its bonus is 25% weaker | utility |

| Suffix | What it does (from item level) | On |
|---|---|---|
| of Dousing / Blankets / Rubber Soles / Bandages / Antidotes | Removes burn (6) / chill (4) / shock (6) / bleed (8) / poison (16), and you're immune to it for 3 turns | all but Cleansing |
| of Leftovers | Restores a further 11–16% of the flask's life over 3 turns (25) | life |
| of the Crab / of the Eel | 41–45% increased armour / evasion (6) | utility |
| of Umbrellas | +12–14% Primal, Devotion and Machina resistance (1) | utility |
| of the Boulder | 51–56% stun recovery (1), 57–62% (19) | utility |
| of the Anvil | 31–35% chance to avoid being stunned (12), 36–40% (29) | utility |
| of the Thumbtack | 26–31% increased crit chance (18) | utility |
| of the Mosquito | 0.4% of attack damage as lifesteal (10), 0.5% (20) | utility |

- Low life means 50% of your max life or less, as on poedb.
- **Deterministic pool:** Brimming, Refilling, Heavy, of the Crab, of the Eel, of Umbrellas and of the Boulder.

## Utility flasks

Status: **approved** (2026-12-23), UF1 a, UF2 b, UF3 a, UF4 a. The designer asked for them, since there are 5 flask slots. poedb's 18 bases, cut to the 14 that work here; numbers, charges and item levels are poedb's. The bonus lasts **your next 3 turns**, together with the suffix. The Cleansing Flask counts as a utility flask.

| Flask | Bonus | Charges per use / max | From item level | Path of Exile |
|---|---|---|---|---|
| Raincoat Flask | +35% Primal, Devotion and Machina resistance | 15 / 40 | 8 | Bismuth |
| Monsoon / Incense / Grease Flask | +40% Primal / Devotion / Machina resistance, and +5% to its cap | 20 / 50 | 18 | Ruby, Sapphire, Topaz |
| Daylight Flask | +35% Umbra resistance | 35 / 65 | 18 | Amethyst |
| Razor Flask | 100% increased crit chance | 20 / 40 | 27 | Diamond |
| Pangolin Flask | +1,500 armour | 30 / 60 | 27 | Granite |
| Smoke Flask | +1,500 evasion | 30 / 60 | 27 | Jade |
| Turtle Flask | 20% more armour | 40 / 60 | 27 | Basalt |
| Fog Flask | 20% more evasion | 40 / 60 | 27 | Stibnite |
| Glass Flask | +200 ward, and refills your ward | 40 / 60 | 27 | Iron |
| Pepper Flask | 40% increased damage | 40 / 60 | 27 | Sulphur |
| Hornet Flask | 20% increased attack and cast speed | 40 / 60 | 27 | Silver |
| Mountain Flask | you're 30% harder to stun; once stunned, you can't be stunned again while it lasts | 20 / 50 | 27 | Corundum |

- **All 14 are in 0.2** (UF1 a), at **poedb's levels, numbers and charges** (UF2 b, UF3 a). A normal fight earns about 8–16 charges, so each works about once every 2–4 fights.
- **Dropped flasks** (UF4 a, replacing IT5's split): 35% life, 25% mana, 40% utility. Every utility flask whose level is reached is equally likely.
- **Before floor 8**, the Cleansing Flask is the only utility flask, so the old split stays: 50% life, 35% mana, 15% Cleansing.
- **The merchant** stocks a life, a mana and a utility flask (UF4 a).
- **Left out:** Quicksilver (movement speed), Quartz (spell suppression), Aquamarine (freezing) and Gold (item rarity).

## Gaps Claude filled while building flasks (approved)

Built 2026-12-23 in `src/data/flasks.ts`, `src/rules/flasks.ts` and `src/rules/fight.ts`.

- **A turn** is your action plus everything until your next one, so a bonus covers 3 of your actions and the enemies' answers to them. Drinking takes no time.
- **"The same bonus"** means the same kind of flask or the same suffix. Different ones add up: a Raincoat Flask and "of Umbrellas" both count.
- **Hasty and Thin** change the flask's own bonus and its suffix. An immunity gets no stronger, only shorter.
- **+1,500 armour or evasion and +200 ward** are raised by your increased armour, evasion and ward, like the same numbers on gear. "More" multiplies everything at the end.
- **Resistance above the cap isn't wasted:** a higher cap uses it.
- **Harder to stun** makes a hit count as that much smaller when it rolls to stun you.
- **Flasks with a bonus can be drunk at full life or mana**, but not twice in one turn when nothing is missing.
- **Draining and Bloodstained** take their share of what the flask restores, even if part of it is wasted. Bloodstained always leaves you 1 life. Between fights Draining costs nothing, because mana refills.
- **of Leftovers** counts what the flask restored, "more" included. Between fights it comes at once.
- **Surgical** rolls once for each enemy you crit, not for totems. **Bruising** counts hits you didn't evade or fully block. Increased charges gained counts for both.
- **of the Mosquito** counts all damage of your attacks, not only physical.
- **Each utility flask has its own icon.** Drinking uses the shared animations: Guard for the ones that protect you, Pulse for Razor, Pepper and Hornet.
- **A fight saved before this version starts over**, because flasks and keys work differently now. The rest of the save is kept.
- **Your changed keys are kept;** the others move to the new layout.
