# Enemies

> **Changed in 0.4:** the bosses of floors 71-100 are in [0.4/bosses.md](0.4/bosses.md) and [0.4/heart.md](0.4/heart.md).

> **Changed in 0.3:** 4 more regions with their packs, elites, bosses and guardians, and the Invasion creatures. See [0.3/regions.md](0.3/regions.md) and [0.3/invasion.md](0.3/invasion.md).

Status: **regions and packs approved** (2026-12-23), RE1 c, RE2 a, RE3 a, RE4 a, with their gaps. **Elites and bosses approved** (2026-12-23), EB1–EB6, all a, with their gaps.

Life and damage multiply the averages in [combat.md](combat.md). Effects are the chance per hit, and each member rolls on its own (RE3 a, kept for the playtest).

## Regions and packs (MVP 0.1)

Three regions, in an order rolled per save. Each has 4 melee packs, 2 ranged packs and 1 rare group. **9 of the 18 pack types are physical, three per region** (RE2 a). No enemy uses confusion or blind.

### The Kiln Below (echo of Naraka)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Cinder Hounds | Primal | 0.85 | 1 | burn 15% |
| Hook Bearers | Physical | 1 | 1.1 | bleed 25% |
| Clay Sentries | Physical | 1.25 | 0.9 | none |
| Slag Imps | Primal (RE2 a) | 0.9 | 1.1 | none |
| Soot Archers (ranged) | Physical | 0.9 | 1.2 | none |
| Spark Lamps (ranged, spell) | Primal | 0.8 | 1 | shock 15% |
| Rare: Pit Foremen | Physical | 1 | 1 | bleed 25% |

### The Ten Ledgers (echo of Diyu)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Ox Bailiffs | Physical | 1.2 | 1 | none |
| Paper Clerks | Devotion | 0.8 | 0.9 | none |
| Abacus Guards | Machina | 1.1 | 0.9 | gives ward |
| Debt Collectors | Physical | 1 | 1.1 | bleed 25% |
| Quill Throwers (ranged) | Physical | 0.85 | 1.2 | poison 25% |
| Seal Casters (ranged, spell) | Devotion | 0.8 | 1 | none |
| Rare: Horse-Faced Ushers | Physical | 1.05 | 1 | none |

### The Quiet Shore (echo of Yomi)

| Pack | Type | Life | Damage | Effect |
|---|---|---|---|---|
| Tide Husks | Physical | 1.1 | 1 | none |
| Salt Maidens | Primal | 0.9 | 0.9 | chill 25% |
| Reed Stalkers | Physical | 0.85 | 1.15 | bleed 25% |
| Grave Crabs | Machina (RE2 a) | 1.3 | 0.85 | gives ward |
| Drowned Archers (ranged) | Physical | 0.9 | 1.2 | none |
| Paper Lanterns (ranged, spell) | Umbra | 0.75 | 0.95 | dread 40% |
| Rare: Eight Thunders' Children | Primal | 0.95 | 0.9 | shock 25% |

## Machina packs give ward (RE1 c)

- **Every 3rd action**, a Machina pack gives its whole side **ward worth 10% of max life** instead of attacking.
- Each living enemy, the pack itself included, gets 10% of **its own** max life.
- The ward absorbs damage before life, after armour and resistance, and lasts until it's used up. It doesn't recharge.
- It doesn't stack. A new one refills it to 10%, even from a second Machina pack.
- Damage it absorbs still counts toward stuns, as on you.
- The pack shows it as its next action ("Ward").

## Elites and bosses (EB)

Moves repeat in the order shown. **[?]** is a hidden move, shown as "?" until the boss has used it once. The Big hit is never hidden.

### Elites

| Elite | Region | Type | Life | Damage | Effect | Moves |
|---|---|---|---|---|---|---|
| The Stoker | Kiln | Primal | 0.95 | 0.9 | burn 25% | Attack, Attack, Afflict |
| Kiln Overseer | Kiln | Physical | 1.05 | 1.05 | none | Attack, Guard, Big hit |
| Bronze Auditor | Ledgers | Machina | 1.1 | 0.9 | none | Attack, Ward (EB1 a), Attack, Big hit |
| Ink Magistrate | Ledgers | Umbra | 0.95 | 0.95 | poison 35% | Attack, Afflict, Flurry |
| The Ferryman's Understudy | Shore | Umbra | 1 | 0.95 | dread 50% | Attack, Attack, Big hit |
| Barnacle Knight | Shore | Physical | 1.1 | 1 | none | Attack, Guard, Flurry |

### Floor bosses

| Boss | Region | Type | Signature resistance | Life | Damage | Effect | Moves |
|---|---|---|---|---|---|---|---|
| Mother of Kettles | Kiln | Primal | Primal | 1 | 0.95 | burn 20% | Attack, Afflict [?], Attack, Big hit |
| The Glazier | Kiln | Physical | Machina | 0.95 | 1 | none | Attack, Guard [?], Flurry, Big hit |
| Ninety-Nine Bricks | Kiln | Physical | Devotion | 1.1 | 0.95 | none | Attack, Attack, Call for help [?], Big hit |
| The Under-Secretary | Ledgers | Devotion | Devotion | 0.95 | 0.95 | none | Attack, Drain mana [?], Attack, Big hit |
| Judge Halfmoon | Ledgers | Physical | Devotion | 1.05 | 1 | none | Attack, Flurry, Mend [?], Big hit |
| The Unpaid Army | Ledgers | Physical | Umbra | 1 | 1 | bleed 25% | Attack, Call for help [?], Attack, Big hit |
| Lady Low Tide | Shore | Primal | Primal | 0.95 | 0.95 | chill 30% | Attack, Afflict [?], Flurry, Big hit |
| The Bell Under Water | Shore | Machina | Machina | 1.05 | 1 | none | Attack, Guard [?], Attack, Big hit |
| Old Net and His Catch | Shore | Physical | Umbra | 1 | 1 | bleed 25% | Attack, Call for help [?], Flurry, Big hit |

- **Which boss a floor gets** (EB5 a): random from the region's three, but **never the same boss on two floors in a row**. "In a row" compares with the last floor boss you beat, so a retry can bring the same boss back.

### Guardians (10th floors)

All have 1.1 life and 1 damage. They have titles only, no names (EB6 a).

| Guardian | Region | Type | Effect | Moves |
|---|---|---|---|---|
| The Last Fire | Kiln | Primal | burn 25% | Attack, Flurry, Call for help [?], Big hit, Attack, Afflict [?], Attack, Big hit |
| The Keeper of the Tenth Ledger | Ledgers | Umbra | dread 50% | Attack, Drain mana [?], Guard [?], Big hit, Attack, Flurry, Afflict, Big hit |
| The One Who Ate Here Once | Shore | Umbra | dread 50% | Attack, Afflict, Call for help [?], Big hit, Attack, Mend [?], Flurry, Big hit |

- **Damage** (EB2 a): a guardian's **Attack and Flurry are physical**. Its **Big hit, Afflict and Drain mana** deal its own type, which is also its signature resistance.
- The Last Fire's physical hits can't burn, because burn is based on fire damage. Dread can still come from any hit.

### Moves (EB4 a)

| Move | What it does |
|---|---|
| Big hit | 35% of your expected life from a boss (combat.md); 1.8x an elite's ordinary hit |
| Flurry | 3 hits of 45% |
| Afflict | An 80% hit that always applies its effect if it lands |
| Guard | 50% less damage taken until its next action |
| Ward | 10% ward for its whole side (see Machina packs) |
| Mend | Heals 5% of max life, only below 70% life |
| Drain mana | A 60% hit that takes 20% of your current mana |
| Call for help | A pack of 3; one at a time, three per fight; no XP, Gold or loot |

- **Machina** (EB1 a): Bronze Auditor gives its side ward instead of guarding. The Bell Under Water fights alone, so it keeps Guard.

### Stuns from bosses (EB3 a)

- After a boss or guardian stuns you, you're **immune to stun for your next 3 actions**, matching their own immunity (BO3 a).
- The immunity covers stuns from every enemy in the fight.
