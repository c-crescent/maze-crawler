# The four new regions (0.3)

Status: **regions and packs approved** (2026-12-24): RG1 a, RG2 in the designer's words, RG3 a, RG4 a. **Elites, bosses and guardians approved** (2026-12-24): EB7 a, no special rules. The texts are in [texts.md](texts.md).

Same shape as the first three regions: 4 melee packs, 2 ranged packs and 1 rare group, with 3 of the 6 normal packs physical (RE2 a). Life and damage multiply the averages in combat.md. Names are working names.

## Order of the regions (RG2, the designer's words)

- "All the regions should be across 1-70, from 71 onwards every floor is a random region, shuffled, and the player fight a distinct pool of bosses (usually remixed from older bosses) at the end of each."
- "1-70 is considered the early game, afterwards the climb should gradually slow down."
- So the regions are shuffled across floors 1-70, once per save. The new regions aren't only for 31-70 any more.
- Floors 71 and deeper, with their boss pool and slower climb, are built in 0.4.
- **7 regions of 10 floors** fill floors 1-70 (RG4 a). The last 3 regions planned for 0.4 are dropped.
- The heart and its guardian stay at floor 100. What floors 71-100 give instead of region memories is decided in 0.4.

## The Narrow Bridge (echo of Duzakh, Persian)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Smoke Jackals | Umbra | 0.85 | 1 | dread 40% |
| Toll Takers | Physical | 1.2 | 1 | none |
| Ash Wardens | Physical | 1 | 1.1 | bleed 25% |
| Cold Embers | Primal | 0.9 | 1 | burn 15% |
| Span Slingers (ranged) | Physical | 0.9 | 1.2 | none |
| Night Whisperers (ranged, spell) | Umbra | 0.75 | 0.95 | dread 40% |
| Rare: The Weighers | Devotion | 0.95 | 0.9 | heals its side |

## The Night Market (echo of Âm phủ, Vietnamese)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Stall Keepers | Physical | 1.1 | 1 | none |
| Porridge Ladlers | Devotion | 0.9 | 0.9 | heals its side |
| Cutpurses | Physical | 0.85 | 1.15 | bleed 25% |
| Joss Oxen | Devotion | 1.1 | 0.95 | heals its side |
| Coin Throwers (ranged) | Physical | 0.85 | 1.2 | none |
| Incense Sellers (ranged, spell) | Umbra | 0.75 | 0.95 | poison 25% |
| Rare: Market Wardens | Physical | 1.05 | 1 | none |

## The Seven Cellars (echo of Patala, Indian)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Hooded Coils | Physical | 0.9 | 1.1 | poison 25% |
| Jewel Guards | Machina | 1.25 | 0.85 | gives ward |
| Cellar Wrestlers | Physical | 1.2 | 0.95 | none |
| Shed Skins | Umbra | 0.85 | 1 | poison 25% |
| Fang Spitters (ranged) | Physical | 0.85 | 1.2 | poison 25% |
| Lamp Gems (ranged, spell) | Primal | 0.8 | 1 | shock 15% |
| Rare: Crowned Coils | Physical | 1 | 1 | poison 25% |

## The Cold Hall (echo of Niflheim, Norse)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Frost Sleepers | Primal | 1.1 | 0.9 | chill 25% |
| Nail Hoarders | Physical | 1 | 1.1 | bleed 25% |
| Door Hounds | Physical | 0.85 | 1.15 | none |
| Hall Wardens | Machina | 1.3 | 0.85 | gives ward |
| Icicle Throwers (ranged) | Physical | 0.9 | 1.2 | none |
| Mist Singers (ranged, spell) | Primal | 0.75 | 0.95 | chill 25% |
| Rare: Unburied Oarsmen | Umbra | 0.95 | 0.95 | dread 40% |

## New pack behaviour (RG3 a)

Machina packs already give ward every 3rd action (RE1 c). In the new regions:

- **Devotion packs heal their side** every 3rd action instead of attacking: each living enemy regains 5% of its own max life.
- **Umbra packs afflict** every 3rd action: an 80% hit that always applies its effect if it lands.
- Both use moves elites and bosses already have, and show as the pack's next action.
- The first three regions keep their packs as they are.

## Elites

| Elite | Region | Type | Life | Damage | Effect | Moves |
|---|---|---|---|---|---|---|
| The Short Measure | Bridge | Devotion | 1.05 | 0.9 | none | Attack, Mend, Big hit |
| Rail Shadow | Bridge | Umbra | 0.95 | 0.95 | dread 50% | Attack, Afflict, Big hit |
| The Haggler | Market | Physical | 1 | 1.05 | none | Attack, Drain mana, Big hit |
| Lantern Matron | Market | Devotion | 1.05 | 0.9 | none | Attack, Mend, Flurry |
| Venom Steward | Cellars | Umbra | 0.95 | 0.95 | poison 35% | Attack, Attack, Afflict |
| Jewelled Hood | Cellars | Machina | 1.1 | 0.9 | none | Attack, Ward, Flurry |
| The Latecomer | Hall | Primal | 1 | 0.9 | chill 30% | Attack, Afflict, Big hit |
| Keel Breaker | Hall | Physical | 1.05 | 1.05 | none | Attack, Flurry, Big hit |

## Floor bosses

**[?]** is hidden until used once.

| Boss | Region | Type | Signature resistance | Life | Damage | Effect | Moves |
|---|---|---|---|---|---|---|---|
| The Bridge Inspector | Bridge | Physical | Devotion | 1.05 | 1 | none | Attack, Flurry, Guard [?], Big hit |
| The Unaired Room | Bridge | Umbra | Umbra | 0.95 | 0.95 | dread 40% | Attack, Afflict [?], Attack, Flurry, Big hit |
| The Dogs at the Rail | Bridge | Physical | Primal | 1 | 1 | bleed 25% | Attack, Flurry, Call for help [?], Big hit |
| Grandmother Second Helping | Market | Devotion | Devotion | 1.05 | 0.95 | none | Attack, Drain mana [?], Flurry, Big hit |
| The Honest Scale | Market | Physical | Machina | 1 | 1 | none | Attack, Attack, Guard [?], Big hit |
| The Crowd | Market | Physical | Umbra | 0.95 | 1 | none | Call for help [?], Attack, Flurry, Big hit |
| The Unwound | Cellars | Physical | Umbra | 0.95 | 1 | poison 25% | Attack, Flurry, Afflict [?], Big hit |
| The Gem in the Dark | Cellars | Machina | Machina | 1.05 | 0.95 | none | Guard [?], Attack, Flurry, Big hit |
| The Lamp Eater | Cellars | Primal | Primal | 0.95 | 0.95 | shock 20% | Attack, Attack, Afflict [?], Flurry, Big hit |
| The Empty Chair | Hall | Devotion | Devotion | 1 | 0.95 | none | Attack, Mend [?], Attack, Big hit |
| The Ship of Nails | Hall | Physical | Machina | 1.1 | 0.95 | bleed 25% | Attack, Call for help [?], Attack, Flurry, Big hit |
| The Long Winter | Hall | Primal | Primal | 0.95 | 0.95 | chill 30% | Attack, Attack, Afflict [?], Big hit |

Each signature resistance comes up 3 times across the 12.

## Guardians

All have 1.1 life and 1 damage. Attack and Flurry are physical, and the other hits deal its own type (EB2 a).

| Guardian | Region | Type | Effect | Moves |
|---|---|---|---|---|
| The Last Handrail | Bridge | Umbra | dread 50% | Attack, Afflict [?], Flurry, Big hit, Attack, Guard [?], Attack, Big hit |
| The Landlord of the Last Stall | Market | Devotion | none | Attack, Call for help [?], Flurry, Big hit, Attack, Mend [?], Drain mana, Big hit |
| The Thousandth Hood | Cellars | Machina | none | Attack, Call for help [?], Ward, Big hit, Attack, Flurry, Drain mana [?], Big hit |
| The Half-Thawed Queen | Hall | Primal | chill 30% | Attack, Afflict [?], Flurry, Big hit, Attack, Guard, Mend [?], Big hit |
