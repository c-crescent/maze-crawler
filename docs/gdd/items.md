# Item bases and drops (MVP 0.1)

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
- **Dropped flasks:** 50% life, 35% mana, 15% **Cleansing Flask**, which removes every status from you and costs the usual 8 charges.
