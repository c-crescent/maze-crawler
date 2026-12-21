# Skills

Status: **draft** (2026-12-21). Answers SK1–SK3, SK9–SK12; Vanguard (W1–W16) and Skirmisher (R1–R14) approved. Vanguard new skills (W17–W24) approved. MVP 0.1 supports approved (SP1–SP5). Skirmisher and Adept ignored until after MVP 0.1.

## Classes (SK1 a)

- **Vanguard**, **Skirmisher** and **Adept** (MV9 b; formerly Warrior, Rogue and Mage).

## Unlock tiers (SK3)

- Each class has **tiers of skill unlocks at levels 1, 5, 10, 20 and 35**. A swath of skills (main skills, supports and secondary skills) unlocks at each tier.
- **For the MVP**, each tier unlocks **1 main skill and 1 secondary skill** per class, and **4 supports** from **one shared list of 20** for all classes, unlocked by character level (SK11 a).
- **What unlocking gives** (SK9): **all skills are bought, level 1's included** (SH4 c): a new character starts with **enough Gold to buy its level 1 skills**. **Skills and supports are bought** at the entrance shop once their tier unlocks (SH1 a), and **stay buyable from then on** (SH3 a). **They don't drop**, and there are **no duplicates**: they level up **only by use in fights** (SH2 b).
- **Supports fit any class's skills** (SK10): a support can be equipped on any active skill of any class; its effect may vary with the skill. **Secondary skills take supports too**: **each secondary skill has up to 5 support slots, like a main skill** (SP3). Most supports won't fit them; in MVP 0.1, **Support: Blood Magic** does.

## Weapon types (SK2)

Base types (G13); each has specific bases.

| Hands | Base types |
|---|---|
| **One-handed** | dao, hand crossbow, mace, dagger, wand, flail, pistol |
| **Two-handed** | sword, axe, hammer, spear, staff, longbow, rifle |
| **Offhand** | shield, quiver, focus, or a second one-handed weapon |

- **A longbow doesn't need a quiver, but a quiver needs a longbow.**
- **Hand crossbows are one-handed and meant to be dual wielded.**
- Two-handed weapons leave the offhand empty, except the longbow, which allows a quiver.
- Pistols and rifles need no ammunition or offhand.

## Vanguard (approved, W1–W24)

"Melee weapons": dao, mace, dagger, flail, sword, axe, hammer, spear and staff; not wand, hand crossbow, pistol, longbow or rifle.

| Tier | Main skill | Weapons | Effect |
|---|---|---|---|
| 1 | **Cleave** (W1) | Any melee weapon | Physical. Hits every enemy at distance 0 for a modest share of weapon damage. |
| 5 | **Crushing Blow** (W2 a) | Mace, flail, hammer | Physical. A slow heavy hit (cost 150) on one target. |
| 10 | **Shield Bash** (W3) | A shield (no weapon needed) | Scales with the **shield's base defence**, not weapon damage. **50% of its physical damage is converted to Devotion.** **Can stun.** |
| 20 | **Infernal Blow** (W4) | Any melee weapon | **100% of physical damage converted to Primal**, with **no fire, frost or lightning flavour**: the explosion is its effect. If it **kills** an enemy, the enemy **explodes**, dealing **25% of its max HP** (for now) to all other enemies. |
| 35 | **Ice Crash** (W5) | Any melee weapon | **100% of physical damage converted to Primal** (frost flavour). **High chill chance.** Hits **every enemy at distance 0**, like Cleave. Replaces Leap Slam. |

### More Vanguard main skills

| Tier | Main skill | Effect |
|---|---|---|
| 1 | **Smite** | **100% Devotion** damage. Each hit gives a stacking **zeal** buff: more Devotion damage, up to 5 stacks, lasting the fight (W19 a). |
| 5 | **Devouring Totem** | **Summons a totem** that **consumes the corpse of a nearby enemy** and **heals you**: one corpse per action, healing a share of that enemy's max HP (W20 a). **Max 1 totem of any type.** |
| 10 | **Exsanguinate** | **Takes a portion of your own life** and inflicts it as **bleed** on one enemy. |
| 20 | **Rage Vortex** | **Spends a portion of your current rage** to deal **area damage to every enemy**. |
| 35 | **Shock Wave Totem** | **Summons a totem** that **periodically** deals **area damage** and **knocks enemies back**. Max 1 totem of any type. |

### Vanguard secondary skills

| Tier | Secondary skill | Effect |
|---|---|---|
| 1 | **Steelskin** (W12 b) | A buff that **absorbs some damage before it's depleted**. Its absorb **scales with the spell's level**, like other spells (W13). **It's not ward** and is used up before ward (SS1 a). |
| 5 | **Enduring Cry** | A buff that raises **armour** and **health regeneration**. It **lasts longer the more enemies are at distance 0**; **bosses count for more**. |
| 10 | **Meat Hook** | **Pulls a ranged enemy to distance 0**, where it stays and fights in melee until it dies, with a **small physical hit**. Needs no weapon (W15 b). |
| 20 | **Anger** | **Raises the physical damage you deal**. An **aura**: once used, it stays on for the rest of the fight (W14 a). |
| 5 (W17 b) | **Berserk** (reworked) | **Activate to let you gain rage.** (Was: more damage dealt and taken, growing as you deal damage.) |

New secondary skills. Tiers (W17 b): **1** Steelskin, Determination · **5** Enduring Cry, Vitality, **Berserk** (moved from 35) · **10** Meat Hook, Shield Crush · **20** Anger, Ancestral Cry · **35** Molten Strike.

| Secondary skill | Effect |
|---|---|
| **Vitality** | **Aura.** More **health regeneration**. |
| **Ancestral Cry** | **Battlecry.** More **elemental resistance**, and **strike attacks target an additional enemy**. Scales with the number of nearby enemies; bosses count for more. |
| **Shield Crush** | When you **block with a shield equipped**, it **triggers large retaliation damage**. **Can't miss.** |
| **Molten Strike** | More **armour** and an **absorb**. After absorbing enough, it **explodes**, damaging **every enemy at distance 0**. **Primal**, with the explosion as its effect and no flavour (W24 a). |
| **Determination** | **Aura.** More **armour**. |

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
| 5 | **Clarity** | **Aura.** Restores **mana** over time (MG6 a: energy is renamed mana everywhere). |
| 10 | **Incinerate** | Your **next 3 Primal spells** deal **double damage**. |
| 20 | **Bone Chill** | For your **next 5 turns**, your **summons deal extra Primal damage**. *Frost flavour, with a chill chance* (to approve). |
| 35 | **Bane** | **Curse.** If an enemy is **overkilled by Umbra damage**, **another random enemy is hit for the leftover**. Which enemies: MG7, being asked. |

## Supports for MVP 0.1 (approved)

- **Every support's name starts with "Support:"** (SP4 a), to tell supports apart at a glance.

| Support | Tags (categories) | Supports | Excludes | Effect |
|---|---|---|---|---|
| **Support: Chance to Bleed** | attack, physical, support | attack | — | Supported attacks have a **chance to bleed** on hit, and **more bleed damage**. |
| **Support: Ruthless** | attack, physical, support | melee | — | **Every 3rd attack** deals **more damage**. |
| **Support: Added Fire** | Primal, physical, support | attack | — | The skill gains **extra Primal damage based on its physical damage**. |
| **Support: Flamewood** | totem, support, spell, area, trigger | totem | — | When a supported **totem dies or expires**, it deals **area Primal damage** to melee enemies, with a **burn chance**. |
| **Support: Life Gain on Hit** | attack, support | attack | — | Supported attacks **recover a flat amount of life on every hit**. |
| **Support: Blood Magic** | support | attack, spell | — | The supported skill **uses life instead of mana**, auras included. |
| **Support: Melee Splash** | attack, support, melee, strike, area | strike | — | A supported **strike** also hits the **other melee enemies** for a **portion of its damage**. |
| **Support: Bloodlust** | attack, physical, support, melee | attack | — | Supported attacks deal **more damage against bleeding enemies**, but **can't inflict bleeding** themselves. |
| **Support: Cruelty** | support, duration | attack, spell | totem, summon | The supported skill deals **more damage over time**. **Can't affect minions or totems.** |
| **Support: Primal Damage with Attacks** | support | attack | — | The supported skill deals **more Primal damage**. |

- **Tiers** (SP2 a): **1** Support: Chance to Bleed, Support: Added Fire · **5** Support: Life Gain on Hit, Support: Ruthless · **10** Support: Melee Splash, Support: Flamewood · **20** Support: Blood Magic, Support: Bloodlust · **35** Support: Cruelty, Support: Primal Damage with Attacks.
- With MVP 0.1 capped at level 35, a skill has at most **4 support slots** (slot 5 opens at level 40).
- New tag: **trigger**.

## Rage (W18 a)

- **Rage** is a meter from **0 to 20**. While **Berserk** is active, **each attack hit gives 1 rage**. Each point gives a little more **attack damage**.
- If you go **2 of your own turns without attacking**, all rage is lost.
- **Rage Vortex** spends **half your current rage**.

## Totems (W21)

- Totems are **summons** that act on the timeline; like every summon, you place one **in front of you or behind you** when summoning (combat.md → Summons).
- **One totem at a time, of any type**; a new one replaces the old.

## Corpses (W20 a)

- A dead enemy **leaves a corpse in its lane** until the fight ends.

## Tags

- **Skills carry tags that codify them.** Supports and passives refer to tags (W16 a).
- **Each support has three lists** (SP5): its **tags**, which only categorise it; a **supports** list (inclusive); and an **excludes** list (exclusive), added on top.
- **A support fits a skill that has at least one tag from its supports list and none from its excludes list** (replaces SK10's "fits any skill").

### Hierarchy of kinds

1. **Skill**
   1. **Attack**
      1. **Melee**
         1. **Strike**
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

- **Damage:** physical, Primal (plus fire, frost or lightning), Umbra, Devotion, Machina.
- **Other:** area, duration, trigger, stun, curse, trap, chain, summon.

| Vanguard skill | Tags |
|---|---|
| Cleave | melee, area, physical |
| Crushing Blow | strike, physical |
| Shield Bash | strike, physical, Devotion, stun |
| Infernal Blow | strike, area, Primal |
| Ice Crash | melee, area, Primal, frost |
| Smite | strike, Devotion |
| Devouring Totem | totem, summon |
| Exsanguinate | spell, physical, duration |
| Rage Vortex | spell, area, physical |
| Shock Wave Totem | totem, summon, area, physical |
| Steelskin | guard, buff |
| Enduring Cry | battlecry, buff, duration |
| Meat Hook | ranged, physical |
| Anger | aura, physical |
| Berserk | buff |
| Vitality | aura |
| Ancestral Cry | battlecry, buff, duration |
| Shield Crush | guard, physical, trigger |
| Molten Strike | guard, buff, area, Primal |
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
