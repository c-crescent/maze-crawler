# Skills

> **Changed in 0.4:** skills and supports are scrolls, which drop and can be owned twice ([0.4/skill-items.md](0.4/skill-items.md)). "Main" and "secondary" only describe a skill.

> **Changed in 0.3:** any class can use any skill, but skills need attributes. New: Holy Flame Totem, Ancestral Warchief, Fireball, Chain Lightning, Clarity and 6 supports. See [0.3/flamewright.md](0.3/flamewright.md) and [0.3/mana-spells.md](0.3/mana-spells.md).

Status: **draft** (2026-12-21). Answers SK1–SK3, SK9–SK12; Vanguard (W1–W16) and Skirmisher (R1–R14) approved. Vanguard new skills (W17–W24) approved. MVP 0.1 supports approved (SP1–SP5). Skirmisher and Adept ignored until after MVP 0.1.

## Classes (SK1 a)

- **Vanguard**, **Skirmisher** and **Adept** (MV9 b; formerly Warrior, Rogue and Mage).

## Unlock tiers (SK3)

- Each class has **tiers of skill unlocks at levels 1, 5, 10, 20 and 35**. A swath of skills (main skills, supports and secondary skills) unlocks at each tier.
- **A lower tier isn't weaker** than a later one. Tiers only pace the choices so the player isn't overwhelmed.
- **For the MVP**, each tier unlocks **1 main skill and 1 secondary skill** per class, and **4 supports** from **one shared list of 20** for all classes, unlocked by character level (SK11 a).
- **What unlocking gives** (SK9): **all skills are bought, level 1's included** (SH4 c): a new character starts with **enough Gold to buy its level 1 skills**. **Skills and supports are bought** at the entrance shop once their tier unlocks (SH1 a), and **stay buyable from then on** (SH3 a). **They don't drop**, and there are **no duplicates**: they level up **only by use in fights** (SH2 b).
- **Supports fit any class's skills** (SK10): a support can be equipped on any active skill of any class; its effect may vary with the skill. **Secondary skills take supports too**: **each secondary skill has up to 5 support slots, like a main skill** (SP3). Most supports won't fit them; in MVP 0.1, **Support: Blood Magic** does.

## Weapon types (SK2)

Base types (G13); each has specific bases.

| Hands | Base types |
|---|---|
| **One-handed** | dao, hand crossbow, sceptre, dagger, wand, flail, pistol |
| **Two-handed** | sword, axe, hammer, spear, staff, longbow, rifle |
| **Offhand** | shield, quiver, focus, or a second one-handed weapon |

- **A longbow doesn't need a quiver, but a quiver needs a longbow.**
- **Hand crossbows are one-handed and meant to be dual wielded.**
- Two-handed weapons leave the offhand empty, except the longbow, which allows a quiver.
- Pistols and rifles need no ammunition or offhand.

## Vanguard (approved, W1–W24)

"Melee weapons": dao, sceptre, dagger, flail, sword, axe, hammer, spear and staff; not wand, hand crossbow, pistol, longbow or rifle.

| Tier | Main skill | Weapons | Effect |
|---|---|---|---|
| 1 | **Cleave** (W1) | Any melee weapon | Physical. Hits every enemy at distance 0 for a modest share of weapon damage. |
| 5 | **Crushing Blow** (W2 a) | Sceptre, flail, hammer | Physical. A heavy hit on one target, at **85% attack speed** (time about 118; replacing the cost of 150). |
| 10 | **Shield Bash** (W3) | A shield (no weapon needed) | Scales with the **shield's base defence**, not weapon damage. **50% of its physical damage is converted to Devotion.** **Can stun.** |
| 20 | **Infernal Blow** (W4) | Any melee weapon | **100% of physical damage converted to Primal**, with **no fire, cold or lightning sub-tag**: the explosion is its effect. If it **kills** an enemy, the enemy **explodes**, dealing **25% of its max HP** (for now) to all other enemies. |
| 35 | **Ice Crash** (W5) | Any melee weapon | **100% of physical damage converted to Primal** (cold). **High chill chance.** Hits **every enemy at distance 0**, like Cleave. Replaces Leap Slam. |

### More Vanguard main skills

| Tier | Main skill | Effect |
|---|---|---|
| 1 | **Smite** | **100% Devotion** damage. Each hit gives a stacking **zeal** buff: more Devotion damage, up to 5 stacks, lasting the fight (W19 a). |
| 5 | **Devouring Totem** | **Summons a totem** that **consumes the corpse of a nearby enemy** and **heals you**: one corpse per action (W20 a), for a set amount by skill level (TO5 a). **Max 1 totem of any type.** |
| 10 | **Exsanguinate** | **Takes a portion of your own life** to **hit** enemies with physical damage and leave **its own damage-over-time debuff** on them (EX). |
| 20 | **Rage Vortex** | **Spends a portion of your current rage** to deal **area damage to every enemy**. |
| 35 | **Shock Wave Totem** | **Summons a totem** that **periodically** deals **area damage** and **knocks enemies back**. Max 1 totem of any type. |

### Vanguard secondary skills

| Tier | Secondary skill | Effect |
|---|---|---|
| 1 | **Steelskin** (W12 b) | A buff that **absorbs some damage before it's depleted**. Its absorb **scales with the spell's level**, like other spells (W13). **It's not ward** and is used up before ward (SS1 a). |
| 5 | **Enduring Cry** | A buff that raises **armour** and **health regeneration**. It **lasts longer the more enemies are at distance 0**; **bosses count for more**. |
| 10 | **Meat Hook** | **Pulls a ranged pack to distance 0** (SD4 b), where it stays and fights in melee until it dies, with a **small physical hit**. Needs no weapon (W15 b). |
| 20 | **Anger** | **Adds Primal damage to your attacks and spells** (SN8, replacing "raises physical damage"). An **aura**: once turned on, it **stays on across fights until you turn it off**, keeping its mana reserved (SN0b a, replacing W14 a's "for the rest of the fight"). |
| 5 (W17 b) | **Berserk** (reworked) | **Activate to let you gain rage.** (Was: more damage dealt and taken, growing as you deal damage.) |

New secondary skills. Tiers (W17 b): **1** Steelskin, Determination · **5** Enduring Cry, Vitality, **Berserk** (moved from 35) · **10** Meat Hook, Crushing Fist · **20** Anger, Ancestral Cry · **35** Molten Shell.

| Secondary skill | Effect |
|---|---|
| **Vitality** | **Aura.** More **health regeneration**. |
| **Ancestral Cry** | **Battlecry.** More **elemental resistance**, and **strike attacks target an additional enemy**. Scales with the number of nearby enemies; bosses count for more. |
| **Crushing Fist** (renamed from Shield Crush, SN7) | A **retaliate** attack. **Doesn't require a shield.** After you **block a hit**, it becomes **castable for 2 turns**. **Can't miss.** |
| **Molten Shell** (renamed from Molten Strike, SN10) | More **armour** and an **absorb**. After absorbing enough, it **explodes**, damaging **every enemy at distance 0**. **Primal**, with the explosion as its effect and no sub-tag (W24 a). |
| **Determination** | **Aura.** More **armour**. |

## Vanguard skill numbers (VN)

Shares are of weapon damage at skill level 1 → 20. **Cleave is the attack benchmark** (gear.md). Time 100 and standard mana unless noted.

| Skill | Numbers |
|---|---|
| **Cleave** | **190% → 600%** (VN1: the benchmark). (IC1 b, IC2 a) **Area 1, growing to Area 2 at skill level 7**. **While dual wielding, it hits with both weapons at 60% each.** |
| **Smite** | **263% → 831%** (SD2, replacing VN2). **Zeal: 6% more Devotion damage per stack, 30% at 5**, reaching **1.8× Cleave at full zeal** (342% → 1,080%). |
| **Crushing Blow** | **298% → 813%** (SD1 a, replacing VN3's 224% → 550%), at **85% attack speed** (time about 118). A **chance to deal double damage: 20% → 39%** (VN3). **Mana ×1.1** (8 → 14). That's 1.6× Cleave per unit of time with double damage counted. |
| **Shield Bash** | Its own **base damage: 4–6 → 300–450** (VN5), **plus more base damage per 15 armour or evasion rating on the shield**. 50% converted to Devotion. **+3–5 → +8–12 base damage per 15 armour or evasion rating** by skill level (SB1 a, replacing +1); **stun chance 20% → 40%**, rolled for each pack member (SB2 a). |
| **Ice Crash** | **247% → 780%** (130% of Cleave, VN9), and **slower**. time 130 (77% attack speed), so it matches Cleave per unit of time; chill chance 50% → 80%. (IC1 b, IC3 a) **Area 3**, **mana ×1.3** (9 → 17), other numbers unchanged. **Its own effect: it loses damage with distance**, dealing 100% to the target's lane, 85% to a neighbouring lane and 70% two lanes away. |
| **Devouring Totem** | **Lasting spells such as totems cost about double standard spell mana** (VN4): 10 → 40. **Heals 30 → 299 life per corpse** (61 at level 5, 102 at 9, 115 at 10; HL2 a), one corpse per action. It counts as **lifesteal**: spread over 3 turns, within the lifesteal cap (TO5 a, replacing 15% → 30% of the corpse's max HP). |
| **Exsanguinate** | **Costs flat life, and its damage scales with the life paid** (VN6): 5 → 150 life by skill level, no mana. **Hits for 112% → 748% of the life paid**, and leaves a **debuff that deals 143% → 952% of it over the target's next 3 turns** (EX1 a, Path of Exile's 44/56 split of SD4 b's 255% → 1,700%). The debuff **stacks up to 3 times** (EX2 a). **6% base crit chance.** |
| **Rage Vortex** | **60% of the spell benchmark**, **+10% more per rage spent** (up to +100% at 10 rage). Standard spell mana (VN8 a). |
| **Shock Wave Totem** | Acts **every 200 time** (every other turn of yours), dealing **50% of the spell benchmark** (Area 2), with a **60% chance to knock back +1 distance**, rolled once per pack (TO4 a, replacing 100%). **Double spell mana**: 10 → 40 (VN10). |
| **Totems** | **A totem's life is fixed by the skill's level**, like spell damage (VN11 c). **Totems have their own resistances, with a base**, which supports, passives and gear can raise. **Life is 60% of the spell benchmark's average** (about 8 at level 1, 1,440 at level 20), and **totems take 80% less damage** (TO2 a, replacing 300% with no reduction: the same toughness). Base resistances are **40% to Primal, Devotion and Machina, and 20% to Umbra**; it acts at speed 100 and lasts **8 of your turns**, or until destroyed or the fight ends (TO6 a). |
| **Infernal Blow** | **319% → 1,008%** (SD3 a, replacing VN7): 1.4× Cleave per unit of time. **Time 120.** The explosion stays at 25% of max HP. It hits every other enemy in **all lanes**. |

### Area sizes (SD4 b, approved)

Sizes follow the Path of Exile radii: up to about 2.2 m is Area 1, 2.3–2.9 m Area 2, 3 m or more Area 3. These replace "every enemy" and "every enemy at distance 0" in the older skill texts.

| Skill or support | Area |
|---|---|
| **Cleave** | 1, growing to 2 at skill level 7 |
| **Ice Crash** | 3 |
| **Crushing Blow**, **Smite** | Single (strikes) |
| **Infernal Blow** | Single; its explosion covers all lanes (SD3 a) |
| **Rage Vortex** | 1, or 2 when it spends 10 rage |
| **Shock Wave Totem** | 2 |
| **Exsanguinate** | 2. Its total damage is 255% → 1,700% of the life paid (0.85×, the Area 2 spell rule), since 300% → 2,000% was set for one target. |
| **Molten Shell** | 1. The explosion hits the pack whose attack used up the pool. |
| **Crushing Fist** | 1, growing to 2 at skill level 9 |
| **Shield Bash** | 1, growing to 2 at skill level 9. It's no longer a strike: its tags become melee, area, physical, Devotion, stun. |
| **Meat Hook** | **Pulls whole packs**, not a single enemy. It pulls the target pack to distance 0, in the nearest lane without a melee pack, then hits it and one neighbouring lane (Area 2). |
| **Support: Melee Splash** | 1 (the rest of the target's pack) |
| **Support: Flamewood** | 1 |

### Exsanguinate's debuff (EX)

- **It isn't a bleed; it's its own debuff** (the designer's words). It deals physical damage over time.
- Every hit applies one stack, up to 3, and each stack has its own 3 turns.
- **Armour reduces the hit but not the debuff.**
- Bleed rules and bonuses don't apply: no triple damage while approaching, nothing from Support: Chance to Bleed, and the target doesn't count as bleeding for Support: Bloodlust.
- **Spell damage raises the debuff too**, as in Path of Exile. A crit raises only the hit.

### Crit chance without a weapon (WC2 a)

- Shield Bash, Meat Hook, Rage Vortex, Shock Wave Totem and Molten Shell have a **5% base crit chance**.

## Vanguard secondary skill numbers (SN)

Values at skill level 1 → 20.

| Skill | Numbers |
|---|---|
| **Steelskin** | Absorbs **54 → 2,209** damage (145 at level 5, 376 at 9, 464 at 10, 1,152 at 15; HL2 a, following Path of Exile's level table), but **only 70% of each hit** (the rest goes through). It lasts until depleted or the fight ends, and recasting refills it (SN1 a). |
| **Determination** | **40% → 49% more armour** (SN2). |
| **Vitality** | **10 → 193 life per turn** (23 at level 5, 47 at 9, 56 at 10, 121 at 15; HL3 a, replacing SN3's 5 → 90). It **reserves flat mana, 28 → 233**, instead of a share of max mana: **extremely limiting** by design. **Only Vitality does this for now**; other auras may later (SN3 a). |
| **Enduring Cry** | **20% → 40% more armour** and **2% → 4% of max life regenerated per turn**. Lasts **2 turns, +1 per normal pack at distance 0**, 2 for a rare group or an elite and 3 for a boss (PC5 a) (SN4 a). |
| **Berserk** | Lasts **4 → 8 of your turns**. While active, each attack that hits gives 1 rage (SN5 a, PC4 a). |
| **Meat Hook** | Its own **base damage: 2–3 → 150–225**, and it costs **half the time (50)** (SN6 a + b). Standard attack mana. |
| **Crushing Fist** | A **retaliate** attack: castable for **2 turns after you block a hit**; no shield needed (SN7). **1,000% → 2,000% of weapon damage** (revised from RT2 a), **time 140** (CF2 a), **cooldown 4 turns** (CF1), standard attack mana; needs a weapon like other attacks (RT2 a). |
| **Anger** | **Adds 7–10 → 109–155 Primal (fire) damage to attacks and spells** (AN1 a, replacing 16–25 → 110–155), growing by the same factor each level. With dual-wielded Cleave, it counts for each weapon at 60%. Totem skills get it too, scaled by added damage effectiveness. Reserves 50% of max mana. |
| **Ancestral Cry** | **+10% → +20% to all elemental resistances**, and **strikes hit 1 additional enemy**. Lasts **2 turns, +1 per normal pack at distance 0**, 2 for a rare group or an elite and 3 for a boss (PC5 a) (SN9 a). |
| **Molten Shell** | **+115 → +850 armour.** Grants a **buff whose pool is 10% of your armour**; **75% of the damage you take goes to the buff**. When the pool is used up, it **explodes for 100% → 3,000% of the damage the buff took**, to every enemy at distance 0 (SN10). |

## Skirmisher (approved, R1–R14; ignored until after MVP 0.1)

| Tier | Main skill | Weapons | Effect |
|---|---|---|---|
| 1 | **Split Shot** | Any ranged weapon | Physical. Hits **every enemy**. |
| 5 | **Venom Strike** | Dagger, dao | **50% Umbra** damage. **Always poisons.** |
| 10 | **Cyclone** | Dagger, dao | Physical. **Every melee enemy comes 1 step closer** (2→1, 1→0), then Cyclone hits **every enemy at distance 0** (R8 a). |
| 20 | **Flicker Strike** | Dagger, dao | Physical. **Teleports to a random enemy** and hits it. The target goes to distance 0; every other melee enemy at 0 goes to 1; a ranged target fights in melee from then on, like Meat Hook (R9 a). |
| 35 | **Storm Rain** | Any ranged weapon | **100% Primal** (lightning, shock chance, R11 a). Hits **every enemy**, and leaves a **storm** that hits every enemy again at each of your turns, **a little harder each time, for a few turns** (R10 a). |

### Skirmisher secondary skills

| Tier | Secondary skill | Effect |
|---|---|---|
| 1 | **Ambush** | The **next enemy to attack you at distance 0 is blinded**. **Blind** is an effect carried by skills, like stun: a blinded enemy's attacks have a **chance to miss** (for example 50%) for a few of its actions (R12 a). |
| 5 | **Blade Trap** | The **next melee enemy to approach is trapped instead** and **takes damage**. Its **approach step is cancelled**, so it stays at its distance, and its **next action is spent breaking free** (R13 a). |
| 10 | **Precision** | **Aura.** Raises **accuracy** and **crit chance**. **Accuracy** is a stat: your chance to hit compares your accuracy with the enemy's evasion (R14 a). |
| 20 | **Blood Rage** | A buff that **costs you HP over time**, **extends on a kill**, and **raises attack speed**. |
| 35 | **Poacher's Mark** | **Curses an enemy** to take **extra physical damage whenever it's hit**. |

## Adept (draft, MG7 open; ignored until after MVP 0.1)

| Tier | Main skill | Effect |
|---|---|---|
| 1 | **Fireball** | Spell. Primal (fire), burn chance. Hits **1 target and an adjacent target at the same distance**. |
| 5 | **Chain Lightning** | Spell. Primal (lightning). **Each hit chains to another target**, with **less damage** each time, and **keeps chaining until the damage runs out** (MG4 c). *Each jump deals 25% less; it stops below 10% of the first hit; never the same target twice in a row* (to approve). |
| 10 | **Raise Zombie** | **Summons a zombie** at distance 0 in a lane; it deals **physical** damage, and melee enemies there may attack it instead of you. **Max 3.** |
| 20 | **Summon Relic** | **Summons a relic** that **automatically casts** single-target **Machina** damage at its own speed on the timeline. **Max 2** (MG5). *Casting a third replaces the oldest* (to approve). Enemies can't target it. |
| 35 | **Soulrend** | **Umbra.** Sends a **strand through each lane**, **piercing melee enemies**; **each pierce lowers the damage**. |

*Tiers follow your numbering 1–5* (to approve).

### Adept secondary skills (draft)

| Tier | Secondary skill | Effect |
|---|---|---|
| 1 | **Frost Bomb** | **After a turn of delay, explodes**, dealing damage and **inflicting chill on every enemy**. *It explodes when your next action comes up* (to approve). |
| 5 | **Clarity** | **Aura.** Restores **mana** over time (MG6 a: energy is renamed mana everywhere). **Reserves flat mana, like Vitality.** |
| 10 | **Incinerate** | Your **next 3 Primal spells** deal **double damage**. |
| 20 | **Bone Chill** | For your **next 5 turns**, your **summons deal extra Primal damage**. *Cold, with a chill chance* (to approve). |
| 35 | **Bane** | **Curse.** If an enemy is **overkilled by Umbra damage**, **another random enemy is hit for the leftover**. Which enemies: MG7, being asked. |

## Supports for MVP 0.1 (approved)

- **Every support's name starts with "Support:"** (SP4 a), to tell supports apart at a glance.

| Support | Tags (categories) | Supports | Excludes | Effect |
|---|---|---|---|---|
| **Support: Chance to Bleed** | attack, physical, support | attack | — | Supported attacks have a **chance to bleed** on hit, and **more bleed damage**. |
| **Support: Ruthless** | attack, physical, support | melee | — | **Every 3rd attack** deals **more damage**. |
| **Support: Added Fire** | Primal, physical, support | attack | — | The skill gains **extra Primal damage based on its physical damage**. |
| **Support: Flamewood** | totem, support, spell, area, trigger | totem | — | When an **enemy hits a supported totem**, it deals **area Primal (fire) damage** to that enemy's pack, at most **once per your turn** (TO1 a). |
| **Support: Life Gain on Hit** | attack, support | attack | — | Supported attacks **recover a flat amount of life on every hit**. |
| **Support: Blood Magic** | support | attack, spell | — | The supported skill **uses life instead of mana**, auras included. |
| **Support: Melee Splash** | attack, support, melee, strike, area | strike | — | A supported **strike** also hits the **other melee enemies** for a **portion of its damage**. |
| **Support: Bloodlust** | attack, physical, support, melee | attack | — | Supported attacks deal **more damage against bleeding enemies**, but **can't inflict bleeding** themselves. |
| **Support: Cruelty** | support, duration | attack, spell | totem, summon | The supported skill deals **more damage with hits and more damage over time** (SP9). **Can't affect minions or totems.** |
| **Support: Primal Damage with Attacks** | support | attack | — | The supported skill deals **more Primal damage**. |

- **Tiers** (SP2 a): **1** Support: Chance to Bleed, Support: Added Fire · **5** Support: Life Gain on Hit, Support: Ruthless · **10** Support: Melee Splash, Support: Flamewood · **20** Support: Blood Magic, Support: Bloodlust · **35** Support: Cruelty, Support: Primal Damage with Attacks.
- With MVP 0.1 capped at level 35, a skill has at most **4 support slots** (slot 5 opens at level 40).
- New tag: **trigger**.

### Support numbers (SPN)

- **Mana multipliers** (SP0): each support multiplies the skill's cost. **×1.2 – ×1.5 for straight damage buffs**, **×1.1 – ×1.3 for utility**. Several supports multiply together.
  - Multipliers apply to aura reservation too, and a support's level raises its effect, not its multiplier.

Values at support level 1 → 20.

| Support | Numbers | Mana |
|---|---|---|
| **Support: Chance to Bleed** | **25% chance to bleed**, **10% → 29% more bleed damage** (SP1) | ×1.2 |
| **Support: Added Fire** | Gains **25% → 39% of physical damage as extra Primal (fire)** damage (SP2) | ×1.2 |
| **Support: Ruthless** | Every 3rd attack deals **70% → 89% more damage** (SP3) | ×1.2 |
| **Support: Life Gain on Hit** | **6 → 44 life per enemy hit** (SP4), for **at most 5 enemies per attack** (HL4 a) | ×1.3 |
| **Support: Melee Splash** | The other members of the target's pack take **40% → 60%** of the hit (SP5, SD4 b) | ×1.2 |
| **Support: Flamewood** | Deals **80% → 137% of the totem's max life** to the attacker's pack, at any distance (SP6, TO1 a). **No burn chance**; its **5% base crit chance** can make it burn (TO3 a). It's spell damage and counts bonuses to totem life | ×1.4 |
| **Support: Blood Magic** | Costs **200% → 120% of the mana cost as life** (SP7), and reserves life for auras | ×1.0 (it doesn't raise the cost) |
| **Support: Bloodlust** | **35% → 49% more damage against bleeding enemies** (SP8) | ×1.4 |
| **Support: Cruelty** | **15% → 25% more damage with hits** and **15% → 20% more damage over time** (SP9) | ×1.4 |
| **Support: Primal Damage with Attacks** | **20% → 34% more Primal damage** (SP10) | ×1.3 |

## Rage (W18 a)

- **Rage** is a meter from **0 to 20**. While **Berserk** is active, **each attack that hits gives 1 rage**, however many enemies it hits (PC4 a; a dual-wielded Cleave counts once). Each point gives **1% more attack damage** (VN12), so 20% at 20 rage.
- If you go **2 of your own turns without attacking**, all rage is lost.
- **Rage Vortex** spends **half your current rage**.

## Totems (W21)

- Totems are **summons** that act on the timeline; like every summon, you place one **in front of you or behind you** when summoning (combat.md → Summons).
- **One totem at a time, of any type**; a new one replaces the old.
- Totems last **8 of your turns** (TO6 a).

### How totems use your stats (TR, approved)

- **A totem uses your skill, with your stats**: your passives, gear, supports and buffs raise its damage and crits as if you had used it. **Auras such as Anger count.**
- **The totem's own body doesn't use your stats**: your life, armour, resistances and block don't protect it. Only bonuses that **name totems** (totem life, totem resistances) do.
- **Speed:** your cast speed speeds up a totem's spells; your action speed doesn't. Chill slows a totem on its own.
- **Duration:** general skill duration bonuses don't make totems last longer.
- **Kills by a totem give you XP, Gold and loot**, but no effects you gain on a kill or a hit (life, rage).
- **Totems leave no corpse**, and Devouring Totem can't eat them.
- **Ancestral Host** ("you can't deal any damage") doesn't stop your totems' damage.

## Corpses (W20 a)

- A dead enemy **leaves a corpse in its lane** until the fight ends.
- **Each pack member leaves its own corpse**, and effects on a kill trigger for each member.

## Tags

- **Skills carry tags that codify them.** Supports and passives refer to tags (W16 a).
- **Each support has three lists** (SP5): its **tags**, which only categorise it; a **supports** list (inclusive); and an **excludes** list (exclusive), added on top.
- **A support fits a skill that has at least one tag from its supports list and none from its excludes list** (replaces SK10's "fits any skill").

### Hierarchy of kinds

1. **Skill**
   1. **Attack**
      1. **Melee**
         1. **Strike**
         2. **Retaliate** (RT1 a): usable only for a short window after a trigger event, such as a block.
      2. **Ranged**
   2. **Spell**
      1. **Aura**
      2. **Guard**
      3. **Buff**
      4. **Battlecry**
      5. **Totem**
2. **Support**

- **A tag includes everything under it**: supporting **attack** supports melee, strikes and ranged attacks; supporting **spell** supports every aura, guard, buff, battlecry and totem.
- There's **no pull tag**: pulling is an added effect.

### Other tags (flat)

- **Damage:** physical, Primal (plus fire, cold or lightning), Umbra, Devotion, Machina.
- **Other:** area, duration, trigger, stun, curse, trap, chain, summon.

| Vanguard skill | Tags |
|---|---|
| Cleave | melee, area, physical |
| Crushing Blow | strike, physical |
| Shield Bash | melee, area, physical, Devotion, stun |
| Infernal Blow | strike, area, Primal |
| Ice Crash | melee, area, Primal, cold |
| Smite | strike, Devotion |
| Devouring Totem | totem, summon |
| Exsanguinate | spell, area, physical, duration |
| Rage Vortex | spell, area, physical |
| Shock Wave Totem | totem, summon, area, physical |
| Steelskin | guard, buff |
| Enduring Cry | battlecry, buff, duration |
| Meat Hook | ranged, area, physical |
| Anger | aura, Primal, fire |
| Berserk | buff |
| Vitality | aura |
| Ancestral Cry | battlecry, buff, duration |
| Crushing Fist | **retaliate** (SN7), area, physical |
| Molten Shell | guard, buff, area, Primal |
| Determination | aura |

Each skill lists its most specific kind; the parents come with it (a strike is also melee, an attack and a skill).

*The Skirmisher's and Adept's tags below aren't revised yet (ignored until after MVP 0.1).*

| Skirmisher skill | Tags |
|---|---|
| Split Shot | attack, ranged, area, physical |
| Venom Strike | attack, melee, physical, Umbra |
| Cyclone | attack, melee, area, physical, pull |
| Flicker Strike | attack, melee, physical |
| Storm Rain | attack, ranged, area, Primal, lightning, duration |
| Ambush | guard, duration |
| Blade Trap | trap, physical |
| Precision | aura, spell |
| Blood Rage | buff, duration |
| Poacher's Mark | curse, physical |
