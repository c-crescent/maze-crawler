# The Flamewright (0.3)

Status: **approved** (2026-12-24). Max mana on gear is approved (MM1 a). Archmage is 1% -> 35% (AM1 a, replacing FS3 a's 2% -> 70%). The Mana build uses a few of the Adept's spells (FS1, UC4 a), listed in [mana-spells.md](mana-spells.md). See also [passive-tree.md](passive-tree.md).

The Vanguard's Machina aspect, from Tvashtar. The designer's focus: a mix of Path of Exile's Chieftain and Hierophant, with an unconventional source of damage, specialising in Primal. Two builds: **Totems** and **Mana**.

## Tree

7 nodes for 4 points (levels 55, 60, 65 and 70).

| Node | Needs | Effect |
|---|---|---|
| **Second Idol** | - | +1 maximum totem. Totems last 16 turns instead of 8, and placing one takes 50 time instead of 100. |
| **White Heat** | - | When you or your totems hit with a spell, you gain Arcane Surge: 20% increased cast speed and 30% increased mana regeneration for 4 turns. It also gives 20% more spell damage. |
| **Ring of Idols** (keystone) | Second Idol or White Heat | For each active totem: 3% more damage, 0.5% of max mana per turn, and 1% of max life per turn for you and your totems. |
| **Deep Well** | - | 30% increased max mana. 10% of the damage you take comes from mana before life. |
| **Funeral Pyre** | - | Enemies killed by you or your totems have a 10% chance to explode for 250% of their max life, as Primal (fire) damage to their own pack. |
| **Fireproof** | - | Bonuses to Primal resistance also count for Devotion and Machina at half value. You're unaffected by burn. |
| **Melting Point** (keystone) | Fireproof | Increases to other damage types also apply to Primal. Enemies at distance 0 lose Primal resistance equal to half of yours above the cap. |

- Arcane Surge also helps your totems, because totems use your buffs.
- An explosion's kills can explode too.
- Melting Point can take an enemy's Primal resistance below 0. An increase keeps its conditions, so "melee physical" helps only melee Primal.
- Fireproof counts only bonuses to Primal alone, not "all resistances".

## New skills

Skill level 1 -> 20.

| Skill | Unlocks | Effect | Numbers |
|---|---|---|---|
| **Holy Flame Totem** | 5 | A spell totem that burns one lane and pierces, so it hits every enemy there, at any distance. Physical, with **50% converted to Primal (fire)** (FS2 c). | 35% of benchmark spell damage, once per turn. 6% crit. Mana 10 -> 40. |
| **Ancestral Warchief** | 35 | An attack totem that slams the pack at distance 0 in its lane with your melee weapon. While it stands, you deal more melee damage; several Warchiefs don't stack. | 57% -> 180% of weapon damage, 90% attack speed, 8% -> 18% more melee damage. Mana 14 -> 26. |

- **Support: Added Fire now also fits Holy Flame Totem** (FS2 c). It counts the whole hit's physical damage from before the conversion, as it does on Infernal Blow. At level 20, about 64% of the totem's damage is then Primal.
- The damage of both totems is a starting point, not simulated yet.

## New supports

Support level 1 -> 20.

| Support | Unlocks | Effect | Mana |
|---|---|---|---|
| **Support: Spell Totem** | 10 | A totem casts the spell for you. 55% -> 50% less damage, 40% less cast speed. Not for totems, auras, guards, buffs or battlecries. You pay the cost once, when you place it. | x2 |
| **Support: Arcane Surge** | 10 | You gain Arcane Surge after spending 15 -> 60 mana on the spell. During it, the spell deals 14% -> 35% more damage. Not for totems. | x1.3 |
| **Support: Increased Critical Strikes** | 10 | +2% base crit chance, 60% -> 117% increased crit chance. | x1.2 |
| **Support: Increased Critical Damage** | 20 | +100% -> 138% crit damage. | x1.3 |
| **Support: Archmage** | 35 | Adds Primal (lightning) damage equal to **1% -> 35% of your unreserved max mana** (AM1 a). The spell costs 5% of that mana on top. Not for totems. | x1.0 |
| **Support: Multiple Totems** | 35 | +2 maximum totems for the skill, and it places 2 at once, the second in a neighbouring lane. 40% -> 21% less damage. | x1.4 |

## Max mana on gear (MM1 a: approved 2026-12-24)

Checked on poedb's own page for every armour type, weapon and trinket (2026-12-24).

- **As a random affix:** belts, rings, amulets, ward pieces (pure or mixed with armour or evasion, shields included), sceptres, daggers and staves. Not on pure armour, pure evasion or armour / evasion pieces, nor on axes, swords or hammers.
- **At the Crafting Bench:** on every slot and weapon.
- Today this game has it only on belts, rings and amulets, for drops and bench alike.

Random affix, best tier by item level:

| Item level | Belts, rings, amulets, ward pieces | Sceptres, daggers | Staves |
|---|---|---|---|
| 29 | 35-39 | 70-79 | 80-89 |
| 35 | 40-44 | 80-89 | 90-99 |
| 42 | 45-49 | 90-99 | 100-119 |
| 51 | 50-54 | 100-109 | 120-139 |
| 60 | 55-59 | 110-119 | 140-159 |
| 69 | 60-64 | 120-129 | 160-179 |

- Sceptres, daggers and staves also have a prefix with spell damage and mana together; on a staff at item level 58 it's 64-76% and 54-59.
- Ward pieces also have a prefix with ward and mana together: 16-25 ward and 20-22 mana on helmets and shields at item level 62.

Max mana at level 70 with Deep Well and no auras on, and what Archmage at 1% -> 35% then adds to a benchmark spell:

| Gear | Max mana | Adds |
|---|---|---|
| Ward pieces and a staff, best tiers, and 20 points in Mana | about 3,070 | 45% |
| Ward pieces and a staff, best tiers | about 1,640 | 24% |
| Plate and a two-handed axe, mana chosen at the bench on each | about 1,360 | 20% |
| Belt, rings and amulet only (today) | about 920 | 13% |
