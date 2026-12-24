# Universal passive tree and skills (0.3)

Status: **approved** (2026-12-24), except the skills' attribute requirements, which are in [mana-spells.md](mana-spells.md). Answers: MM1 a, SB1 a, SB2 a, SB3 a, UC2 a, UC4 a, UC5 d, UC6 a.

It replaces "each class has its own skill pool and passive tree" (character.md B1, B9; skills.md SK1).

## Rules

- **One tree for every class.** You get 1 point per level from level 2, as before.
- **A branch opens** once you've spent a set number of points anywhere in the tree. The number depends on your class.
- **At level 50, every branch opens** (UC6 a). Sub-branches, notables and keystones keep their own requirements.
- **A sub-branch opens** after 5 or 10 points in its main branch (SB1 a).
- **Notables need 10 free points, keystones 15.** Points in the main branch and its sub-branches count together (SB2 a). Free means not used by another notable or keystone, as before.
- **All crit nodes move to Critical Hits** and its sub-branches (SB3 a).
- Below level 50, you can't take back a point if that would lock a branch you have points in. The same goes for sub-branches, at any level.

## Skills

- **Any class can use any skill, but each skill needs attributes** (UC2 a), as in Path of Exile. Weapon rules and unlock levels stay.
- **0.3 adds only the few Adept spells the Mana build needs** (UC4 a). The other skills arrive in 0.5 and 0.6.

## Existing characters

- **They start over** (UC5 d). That means a new save, stash and currencies included. The game says so before it happens.

## Branches: points needed to open (approved)

| Group | Branch | Vanguard | Skirmisher | Adept |
|---|---|---|---|---|
| Body | Attributes | 0 | 0 | 0 |
| | Life | 0 | 0 | 0 |
| | Resistances | 0 | 0 | 0 |
| | Mana | 10 | 10 | 0 |
| | Armour | 0 | 10 | 25 |
| | Evasion | 10 | 0 | 10 |
| | Ward | 10 | 10 | 0 |
| | Block | 0 | 10 | 25 |
| Attacks | Melee | 0 | 10 | 25 |
| | Ranged | 25 | 0 | 25 |
| | One-handed | 0 | 0 | 10 |
| | Two-handed | 0 | 10 | 10 |
| | Dual Wielding | 10 | 0 | 25 |
| | Critical Hits | 10 | 0 | 10 |
| Skill kinds | Spells | 10 | 25 | 0 |
| | Totems | 0 | 25 | 10 |
| | Summons | 25 | 25 | 0 |
| | Auras | 10 | 10 | 0 |
| | Battlecries | 0 | 25 | 25 |
| | Curses | 25 | 10 | 0 |
| | Traps | 25 | 0 | 10 |
| Damage types | Physical | 0 | 0 | 25 |
| | Primal | 10 | 10 | 0 |
| | Devotion | 0 | 25 | 10 |
| | Machina | 10 | 25 | 0 |
| | Umbra | 25 | 0 | 10 |
| Effects | Bleed | 0 | 10 | 25 |
| | Burn | 10 | 25 | 0 |
| | Poison | 25 | 0 | 10 |
| | Chill | 25 | 10 | 0 |
| | Shock | 25 | 10 | 0 |
| | Stun | 0 | 25 | 10 |

Ranged, Summons, Curses, Traps and Poison show as empty until their skills arrive.

## Nodes (approved)

Per rank. **Bold** was already in passives.md. The rest is new. They follow poedb's Path of Exile 3.30 passive tree, small nodes only. An asterisk marks a number that Path of Exile has no match for, or that I raised so a sub-branch beats its main branch.

| Branch | Main nodes | Sub-branches (points needed) |
|---|---|---|
| Attributes | **+4 to all** | 5: **Strength +10**, **Dexterity +10**, **Intelligence +10** |
| Life | **+14 max life**; **5% increased** | 5: Regeneration 0.4% of max life per turn; Lifesteal 0.5% of attack damage |
| Resistances | **+4% to all** | 5: **Primal**, **Devotion**, **Machina +13%**; **Umbra +6%** |
| Mana | +20 max mana; 8% increased | 5: Regeneration 15% / 10: Skill Cost, 6% more casts for the same mana |
| Armour | **10% increased** | 5: Stun Recovery 15% |
| Evasion | 12% increased | none yet |
| Ward | 6% increased | 10: Recharge 15% faster |
| Block | **+3% attack block** | 5: Shields +4% / 10: Spell Block +4% |
| Melee | **11% increased melee physical damage**; **4% attack speed** | 5: Strikes 16% damage; Area Attacks 14%* damage / 10: Retaliate 16% damage, 15% faster cooldown |
| One-handed | **15% increased damage**; **4% attack speed** | 5: each weapon type 18%* damage, 4% attack speed, 12% accuracy |
| Two-handed | **13% increased damage**; **4% attack speed** | 5: each weapon type 18%* damage, 4% attack speed, 12% accuracy |
| Dual Wielding | 12% increased damage; 4% attack speed | 5: Parrying +3% attack block |
| Critical Hits | **20% increased crit chance**; **+12% crit damage** | 5: Attack Crits and Spell Crits, each 25% crit chance, +15%* crit damage |
| Spells | 10% increased damage; 4% cast speed | 5: Area Spells 14%* damage / 10: Guards 20% faster cooldown |
| Totems | 12% increased damage; 15% increased life | 5: Attack Totems 6% attack speed; Spell Totems 5% cast speed / 10: Placement and duration, 10% each |
| Auras | 6% increased effect | 10: Reservation 8% more efficient |
| Battlecries | **10% increased effect** (max 5) | 5: **Cooldown 12%** (max 5) |
| Physical | 10% increased damage | none yet |
| Primal | **12% increased damage**; **4% attack speed with Primal skills** | 5: Fire, Cold, Lightning, 16% damage each |
| Devotion | 12%* increased damage | 5: Zeal 10%* stronger |
| Machina | 12%* increased damage | none yet |
| Umbra | 12% increased damage | 5: Dread 10%* stronger |
| Bleed | 15% chance; 15% increased damage | 5: Duration +1 turn (max 3) |
| Burn | 15% chance; 15% increased damage | 5: Duration +1 turn (max 3) |
| Chill | 12%* chance; 10%* stronger (max 5) | none yet |
| Shock | 12% chance; 10%* stronger | none yet |
| Stun | 10% increased stun chance | none yet |

- Maximum ranks: 20 in Attributes, 5 in Battlecries, 10 elsewhere, except where the table says otherwise.
- Life regeneration uses Path of Exile's lower value (0.4%, not 0.6%), because 10 ranks already give 4% per turn.
- Stun lost its "effect" node: an enemy's stun always skips one action, so there's nothing to raise.

## Notables and keystones (approved)

| Name | Now in | Needs |
|---|---|---|
| Nimble, Mighty, Learned | Attributes: Dexterity, Strength, Intelligence | 10 |
| Hardy | Life | 10 |
| Bloodthirst | Melee | 10 |
| Shieldbearer | Block: Shields | 10 |
| War Chant | Battlecries | 10 |
| Twin Guard | Dual Wielding: Parrying | 10 |
| Hewer | Two-handed: Axes | 10 |
| Thunder Maul | Primal | 10 |
| Ancestral Host (keystone) | Totems | 10 Totems, 5 Battlecries |
| Blood Pact (keystone) | Life | 10 Life, 5 Melee |
| Iron Wall (keystone) | Block | 15 Block |
| Brute Force (keystone) | Attributes | 10 Attributes, 5 Primal |
| True Aim (keystone) | Melee | 10 Melee, 5 Two-handed |
