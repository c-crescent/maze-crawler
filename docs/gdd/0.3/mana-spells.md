# The Mana build's spells, and skill requirements (0.3)

Status: **approved** (2026-12-24). Answers: AD1 a (all three spells), AD2 a (Path of Exile's requirements). Three skills from the Adept's draft (skills.md), with the numbers they were missing. Any class can use them (UC2 a).

## Spells

Skill level 1 -> 20. Path of Exile values are from poedb (Fireball, Arc, Clarity).

| Skill | Unlocks | Effect | Numbers |
|---|---|---|---|
| **Fireball** | 1 | Spell. Primal (fire), can burn. Hits the target's whole pack, at any distance. | 100% of benchmark spell damage (12.5 -> 2,400). **Area 1**. 25% burn chance. 5% crit. Mana 5 -> 20. |
| **Chain Lightning** | 5 | Spell. Primal (lightning), can shock. Each hit chains to another enemy, in any lane and at any distance, until the damage runs out (MG4 c). | First hit 90% of benchmark. Each jump deals 25% less, and it stops below 10% of the first hit: up to 9 hits, 3.7 times the first hit in total. Never the same enemy twice in a row, so a lone enemy is hit once. 25% shock chance. 6% crit. Mana 7 -> 29. |
| **Clarity** | 5 | Aura. Restores mana every turn. | 3 -> 33 mana per turn. Reserves flat mana, 34 -> 279, like Vitality. |

- Fireball's "1 target and an adjacent target" was written before packs existed. Area 1 replaces it, and matches Path of Exile's radius (1 to 1.8 m).
- Increased mana regeneration also raises Clarity.
- Support: Archmage fits Fireball and Chain Lightning. On Chain Lightning, its damage falls with each jump too.

## Attribute requirements

- **Each skill level needs attributes**, by Path of Exile's table for gems:

| Skill level | 1 | 5 | 10 | 15 | 20 |
|---|---|---|---|---|---|
| Points needed | 0 | 31 | 75 | 117 | 155 |

- Vanguard skills need Strength, Skirmisher skills Dexterity, Adept skills Intelligence.
- Holy Flame Totem needs both: up to 98 Strength and 68 Intelligence.
- **Short of points, a skill works at the highest level you meet.** It still gains XP.
- Clarity needs a bit less, as in Path of Exile: up to 119 Intelligence.
- Supports need no attributes.
