# The climb from floor 71 to 100 (0.4)

Status: **approved** (2026-12-24): CL1 a, CL2 a, CL3 a, CL4 a, with the gaps.

## Already decided

- "From 71 onwards every floor is a random region, shuffled, and the player fight a distinct pool of bosses (usually remixed from older bosses) at the end of each." (RG2, the designer's words)
- "1-70 is considered the early game, afterwards the climb should gradually slow down." (RG2, the designer's words)
- A region is only its enemy list and its bosses (RG1 b).
- Skills stop at level 20 and aspect points at level 70. Levels go to 100, one passive point each.
- No better bases drop after item level 70; only affix tiers keep growing (gear.md).
- The deepest floors are meant to need a near-perfect build (EN5 c). Its "same curve past floor 70" is replaced by CL2 a.
- Every price, Gold and XP keep rising 8% per floor.

## Levels (CL1)

CL1 a: a level costs one floor's XP at level 70, rising evenly to three floors' XP at level 99.

| | Straight down: level at floor 80 / 90 / 100 | Replays of floor 100 to reach level 100 |
|---|---|---|
| Today's pace | 80 / 91 / 100 | 0 |
| 1 to 2 floors (b) | 79 / 88 / 96 | 7 |
| **1 to 3 floors (a)** | 79 / 86 / 93 | 15 |
| 1 to 5 floors (c) | 78 / 84 / 90 | 30 |

## Enemy life (CL2)

CL2 a: 3% per floor from floor 70, instead of 8%. Armour grows with it, so it keeps stopping the same share of a hit.

| Floor | Normal member | Rare member | Elite | Boss |
|---|---|---|---|---|
| 70 (today) | 17,400 | 50,000 | 115,000 | 621,000 |
| 85 | 27,100 | 77,900 | 179,000 | 967,000 |
| 100 | 42,200 | 121,000 | 279,000 | 1,510,000 |

**Why not 8%:** on poedb, the last affix tiers arrive at item level 86. After that only passive points are left.

Tested in a throwaway copy of the game: the simple bot, one run per build and rate, 40 trips into the maze from floor 70, levels at today's pace, the new enemy damage (5 / 9 / 18%), and poedb's tiers to item level 86 for the main damage, life, defence and resistance affixes. Median actions per boss on floors 91-100:

| Life per floor | Mana | Pure | Rage | Totems |
|---|---|---|---|---|
| At floor 70, for comparison | 24 | 48 | 49 | 23 |
| 2% | 31 | 35-44 | 48-51 | not run |
| **3%** | 38-41 | 42-59 | 56-57, stopped at floor 98 | 30-37 |
| 4% | 45-61 | 62-69 | 93, stopped at floor 91 | not run |
| 8% | 147, stopped at floor 91 | 387, stopped at floor 95 | stopped at floor 79 | not run |

With CL1 a and 3% together, one run each: Mana and Rage reached floor 100 at levels 95 and 99, and Pure stopped at floor 92. Totems weren't run.

## Regions (CL3)

CL3 a: the region is rolled every time you enter a floor, with its map. It's never the same region as the floor above.

## What a floor gives the first time (CL4)

CL4 a: the first win over each floor's boss gives one rare currency, with the usual shares (crafting.md). That's 30 in all, on top of normal drops.

## Gaps Claude filled (approved)

1. **Expected life** keeps rising 60 per floor, as from 50 to 70: 3,500 at floor 70, 5,300 at floor 100. Enemy damage is measured against it.
2. **Accuracy and evasion** of enemies reach 900 and 5,000 at floor 100 (314 and 2,540 at 70).
3. **Resistances:** enemies stay at 40% (EN4 c). Your penalty stays at -60%.
4. **Packs** stay at 3 packs of up to 5.
5. **Dying** still costs 10% of the current level's XP. Since levels get longer, a death costs up to three times as much time.
6. These are placeholders until the better bot, like the numbers for floors 31-70.
