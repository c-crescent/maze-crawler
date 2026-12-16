# Regions

The region structure (rules, fixed-role families, counters) is in [maze.md](maze.md#region-themes). This file holds each theme in detail. Titles and enemy names are working names; real names and flavor come in the narrative pass.

- Each theme's **elite modifier** is always on its elites, on top of their random modifiers.

## 1. Mire

**Region rule:** **damage over time +25%**, for both sides.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Bog Brute** | Front | Each hit **bleeds** the target for **20%** over 4 s |
| Tank | **Mudback** | Front | When hit, a **20% chance** to cake itself in mud: **+30% armor** for 3 s |
| Caster | **Fen Witch** | Back | **Poison cloud:** a magic damage over time on **the party's whole front row** |
| Archer | **Thorn Archer** | Back | Poisoned arrows: physical damage plus a **poison** |
| Special | **Leech Swarm** | Front | Weak and comes in pairs. It **heals itself** for the damage-over-time damage it deals |
| Special | **Bloater** | Front | **Bursts when killed**, poisoning **the party's whole front row** |

**Elite modifier: Toxic.** Every hit adds a poison.

**Boss: Mire Mother** (front row)
- **Leech Call** (a skill, 12 s): calls in **2 Leech Swarms**, unless **6 enemies** are already up.
- Below **30% HP**, she floods the field. **Every party member** takes a damage over time that **stacks every 5 s** until the fight ends: **1 magic damage per second per stack**, × the depth factor.
- The fight is a race: kill her fast, or outheal the flood.

**Warden: The Drowned Titan** (working name; front row, with 2 Bog Brutes; multipliers ×12 HP, ×2.5 damage; ×15 and ×2.5 before 0.7)
- **Toxin:** each of its hits adds **1 Toxin** to the target, up to **10**. Toxin is a poison (magic damage over time) that grows with the stacks and lasts until **cleansed** or the fight ends.
- **Engulf** (a skill, 12 s): drags the **front-row member with the most HP** under: **stunned 2 s** and **+3 Toxin**.
- **Bloat** (at **66% and 33% HP**): spits out **2 Bloaters**.
- **Rising Water** (a soft time limit): every **30 s**, damage over time the party takes gets **+10%**, stacking until the fight ends.
- **Leans:** cleanses, area damage against the Bloaters, and fast single-target damage to beat the Rising Water.
- **Skills vs triggers:** Leech Call and Engulf are **skills**: stun and silence hold them, slow stretches them, and Toll of Silence delays them. Flood, Bloat and Rising Water are **triggers** (HP thresholds and the fight clock) and can't be stopped.

**Numbers (0.1; kept in the 0.7 balance pass):**
- **Leech Swarm:** 120 HP, 4 damage every 1.5 s, 0 armor, 15 evasion. Each hit adds a bleed (its attack over 4 s). Spawns in pairs.
- **Bloater:** 250 HP, 6 damage every 2 s, 5 armor. Its burst poisons the front row for 3 × its attack over 6 s.
- **Fen Witch:** the poison cloud replaces her basic attack: her attack as magic damage over 4 s on the whole front row, every 3 s.
- **Thorn Archer** and **Toxic** poison: 30% of the attack over 4 s per hit.
- **Elite modifiers:** hasted +25% haste, armored ×1.5 armor, vampiric heals 20% of damage dealt.
- **Toxin:** 0.4 magic damage per second per stack, × the depth factor (1.5 before 0.7). The **scripted first-run Titan** keeps 1.5 and the old multipliers, so the party falls there.
- **Family weights:** Bog Brute 3, Mudback 2, Fen Witch 2, Thorn Archer 2, Leech Swarm 1, Bloater 1.

**Leans:** damage-over-time builds (Rot, bleeds, Venom Blade) get the +25% too. Parties without healing feel the pressure.

## 2. Foundry

**Region rule:** **armor +20%**, for both sides.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Hammer Drone** | Front | Every **4th hit** is a heavy slam that **can't be evaded** |
| Tank | **Bulwark Engine** | Front | While it stands, the **enemy back row** gets **+20% armor** |
| Caster | **Arc Coil** | Back | Lightning that jumps between **3 party members** (magic) |
| Archer | **Rivet Gunner** | Back | Rapid shots. Each hit **lowers armor by 5%**, stacking 3 times, for 5 s |
| Special | **Repair Bot** | Back | Every **4 s**, it repairs the most damaged machine for **10% of max HP** |
| Special | **Scrap Golem** | Front | The first time it's killed, it **pulls itself back together** at **30% HP** |

**Elite modifier: Overclocked.** **+20% haste.**

**Boss: The Great Furnace** (front row)
- Builds heat. Every **10 s**, a **heat wave** hits **the whole party** (magic).
- After each wave, it **vents** for **3 s** and takes **+50% damage** during that time: the window to burst.
- Below **50% HP**, it calls in **2 Repair Bots**.

**Leans:** magic gets around the extra armor (Int class, Stag). Armor shred cuts both ways. Pure physical parties fight a bit slower.

**Warden: The Iron Colossus** (working name; Claude's draft (Q1 b), **approved (R1 a)**; front row, with 2 Hammer Drones; multipliers ×9 HP, ×5 damage; ×15 and ×2.5 before 0.7)
- **Plating:** **+60% armor**, losing **5%** of it for each **crit** it takes (down to none). Crit builds peel it open.
- **Piston Slam** (a skill, 10 s): **60%** of its attack (150% before 0.7, with a weaker attack) to **the party's whole front row**, and it **can't be evaded**.
- **Assembly Line** (at **66% and 33% HP**): builds **2 Scrap Golems** (which reassemble once, as usual).
- **Overheat** (a soft time limit): every **30 s**, it gets **+15% haste**, stacking until the fight ends. On the scripted first run it starts at once.
- **Leans:** magic and crits (the Plating), area damage for the Golems, and steady healing or ward for the front row against Piston Slam.
- **Skills vs triggers:** Piston Slam is a **skill** (stun, silence and slow work on it). Assembly Line and Overheat are **triggers**.

**Numbers (0.3 placeholders, Q4 a; kept in the 0.7 balance pass):**
- **Hammer Drone:** the Mire's Bruiser stats; the slam is ×1.5 damage.
- **Bulwark Engine:** the Mire's Tank stats; +20% armor to its back row while it stands.
- **Arc Coil:** the Caster's stats; each jump deals 80% of the one before.
- **Rivet Gunner:** 180 HP, 4 damage every 1.2 s, 10 armor, 20 evasion.
- **Repair Bot:** 160 HP, 4 damage every 2.5 s, 15 armor, 5 evasion. It keeps a basic attack too.
- **Scrap Golem:** 300 HP, 7 damage, 30 armor, 0 evasion. It reassembles at 30% HP.
- **The Great Furnace:** heat wave = 1.2 × its attack as magic damage. A Furnace killed outright during a vent takes the +50% as normal.
- **Family weights:** Hammer Drone 3, Bulwark Engine 2, Arc Coil 2, Rivet Gunner 2, Repair Bot 1, Scrap Golem 1.
- **Every Foundry enemy is a machine** (the Repair Bot only repairs machines).

## 3. Crypt

**Region rule:** **healing −30%**, for both sides.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Ghoul** | Front | **Gnaw:** each hit gives the target **−20% healing received** for 4 s, on top of the region rule |
| Tank | **Bone Knight** | Front | **Bone shield:** blocks the **first hit every 5 s** completely |
| Caster | **Lich Acolyte** | Back | **Drain:** magic damage, and it heals itself for **50%** of it (the region rule applies to it too) |
| Archer | **Grave Archer** | Back | Aims at the party member with the **lowest HP %** |
| Special | **Wailing Spirit** | Back | **Fades** every **6 s** and can't be targeted for **2 s**. Its wail **slows the party by 15%** |
| Special | **Gravedigger** | Back | Every **8 s**, it **raises a fallen enemy** as a weak zombie (**50% HP**) |

**Elite modifier: Withering.** Each hit lowers the target's **max HP by 2%** until the fight ends, stacking up to **10 times**.

**Boss: The Hollow King** (front row)
- Every **15 s**, he puts **Mark of the Grave** on the party member with the **highest HP**: they lose **5% of max HP per second** for **5 s**. **Ward absorbs it.**
- Below **50% HP**, he **raises every fallen enemy** at once.

**Leans:** ward does well (shields aren't healing). Heal-heavy parties, the Ironclad and the Penitent's ward conversion feel the rule more. The Marrow's summons can't be healed anyway. Back-row reach (Stalker, Wolf) helps against the Gravedigger.

**Warden: The Pale Sovereign** (working name; Claude's draft (Q1 b), **approved (R1 a)**; front row, with 2 Ghouls; multipliers ×15 HP, ×3 damage; ×15 and ×2.5 before 0.7)
- **Death Grip** (a skill, 12 s): seizes the party member with the **lowest HP**: **silenced 3 s**, **1.0 ×** its attack as magic damage, and it **heals for 50%** of it (the region rule applies).
- **Grave Tide** (at **66% and 33% HP**): **2 Ghouls** claw their way up.
- **Encroaching Dark** (a soft time limit): every **30 s**, the party's **healing received −10%** more, stacking until the fight ends.
- **Leans:** ward and damage reduction over healing; cleanses don't help (Encroaching Dark isn't a debuff). Area damage for the Ghouls.
- **Skills vs triggers:** Death Grip is a **skill**. Grave Tide and Encroaching Dark are **triggers**.

**Numbers (0.3 placeholders, Q4 a; kept in the 0.7 balance pass):**
- **Ghoul, Bone Knight, Lich Acolyte, Grave Archer:** the Mire's Bruiser, Tank, Caster and Archer stats. A block counts as a miss.
- **Wailing Spirit:** 150 HP, 6 magic damage every 3 s (ranged), 5 armor, 20 resistance, 15 evasion. The wail is its basic attack.
- **Gravedigger:** 200 HP, 5 damage every 2.5 s, 10 armor, 5 evasion. With no corpse to raise, it waits.
- **Risen zombies** (new generic unit): "Risen" + the fallen enemy's name, front row, **50%** of its max HP, its attack, melee. A zombie can't be raised again; bosses are never raised.
- **Mark of the Grave:** straight HP loss (no armor or resistance), but ward takes it first.
- **The Final Rot** passive stops raising: an enemy that dies with Rot on it stays down.
- **Family weights:** Ghoul 3, Bone Knight 2, Lich Acolyte 2, Grave Archer 2, Wailing Spirit 1, Gravedigger 1.
- **Region rule:** the −30% applies to all healing, regeneration included.

## 4. Wildwood

**Region rule:** **haste +15%**, for both sides.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Dire Wolf** | Front | **Pack:** +10% damage for each **other** Dire Wolf still standing |
| Tank | **Ironhide Boar** | Front | Every **8 s**, it **charges**, and the party member in front of it is **stunned** for **1 s** |
| Caster | **Thornspeaker** | Back | **Brambles:** a damage over time on **2 party members**, and it heals the beasts a little |
| Archer | **Hunt-Marker** | Back | **Marks** the party member dealing the most damage: every beast deals **+20% damage** to them for 5 s |
| Special | **Shadow Panther** | Front | Its attacks **reach the party's back row**, and it has **high evasion** |
| Special | **Moss Shambler** | Front | Regenerates **3% of max HP per second** (counts as healing) |

**Elite modifier: Alpha.** While it stands, **every other enemy** deals **+10% damage**.

**Boss: The Hunt-Lord** (front row)
- Every **12 s**, he calls **the Hunt**: **every enemy** focuses one party member for **4 s**.
- Below **50% HP**, he goes into a frenzy: **+30% haste**.

**Leans:** skill-heavy builds get more turns. Fragile back-row characters have to deal with the Panther. Taunts (Challenge, Magnet Field) answer the Hunt.

**Warden: The Thorn Matriarch** (working name; Claude's draft (Q1 a, 0.4), **approved (R1 a)**; front row, with 2 Dire Wolves; multipliers ×12 HP, ×3.25 damage; ×15 and ×2.5 before 0.7)
- **Rending Pounce** (a skill, 10 s): leaps at a party member in the **back row** (the front row if the back is empty): **100%** of its attack (180% before 0.7) that **can't be evaded**, and a **bleed** of **50%** (was 100%) over 4 s.
- **The Pack Answers** (at **66% and 33% HP**): **2 Dire Wolves** join the fight (and their Pack bonus with them).
- **Overgrowth** (a soft time limit): every **30 s**, she regenerates **+0.5% of max HP per second** more, stacking until the fight ends. It counts as healing, so Grievous Wounds and the Crypt-style cuts work on it.
- **Leans:** a sturdy back row or ward for it against the Pounce, area damage for the wolves, and healing cuts (Grievous Wounds) against the Overgrowth.
- **Skills vs triggers:** Rending Pounce is a **skill**. The Pack Answers and Overgrowth are **triggers**.

**Numbers (0.4 placeholders, Q3 a; kept in the 0.7 balance pass):**
- **Dire Wolf, Ironhide Boar, Thornspeaker, Hunt-Marker:** the Mire's Bruiser, Tank, Caster and Archer stats. The Boar's charge is 1.2 × its attack; the Brambles are 100% of the Thornspeaker's attack over 4 s, and the beasts heal for 50% of the damage.
- **Shadow Panther:** the generic Special's stats (250 HP, 7 damage every 2 s, 15 armor) with 40 evasion.
- **Moss Shambler:** the generic Special's stats with 350 HP and 10 armor. Regenerates 3% of max HP per second (it counts as healing).
- **The Hunt-Lord:** the Hunt is a taunt onto the party member with the **lowest HP %** (a gap the GDD left open: "one party member").
- **Normal fights:** Dire Wolves come in pairs half the time, so Pack shows up.
- **Family weights:** Dire Wolf 3, Ironhide Boar 2, Thornspeaker 2, Hunt-Marker 2, Shadow Panther 1, Moss Shambler 1.
- **Every Wildwood enemy is a beast** (for the Thornspeaker's heal and the Hunt-Marker's mark).

## 5. Sanctum

**Region rule: Judgment.** Every **10 s**, the unit **on each side** that dealt the **most damage** in those 10 s is **stunned for 1 s**.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Temple Guard** | Front | **Wrath:** when it's **stunned, slowed or silenced**, it gets **+30% damage** for 4 s afterwards |
| Tank | **Iron Saint** | Front | **Immune to control.** Every **10 s**, **Rebuke** forces **the party's front row** to target it for **3 s** |
| Caster | **Silencer** | Back | Every **9 s**, it **silences** the party member whose skills have the **shortest cooldowns** for **2 s** |
| Archer | **Chainbow** | Back | Bolts **slow** by **20%** for 3 s, stacking 2 times |
| Special | **Bell-Ringer** | Back | Every **12 s**, the **toll** adds **+2 s** to every party skill that's on cooldown |
| Special | **Martyr** | Front | When killed, **every enemy** heals **15%** and becomes **immune to control** for **3 s** |

**Elite modifier: Unyielding.** Control effects on it last **half as long**.

**Boss: The Arbiter** (front row)
- Every **12 s**, he announces a **Verdict 3 s in advance** (in the log and on his card):
  - **Silence:** the party **can't use skills** for **3 s**, or
  - **Stillness:** the party's **basic attacks stop** for **3 s**.
- Below **50% HP**, **Judgment** fires every **5 s** instead of 10.

**Leans:** spread-out damage does well; one huge hitter gets stunned more often. Control-heavy builds are a little weaker. Back-row reach helps against the Bell-Ringer and Silencer.

**Warden: The High Inquisitor** (working name; Claude's draft (Q1 a, 0.4), **approved (R1 a)**; front row, with 2 Temple Guards; multipliers ×15 HP, ×4 damage; ×15 and ×2.5 before 0.7)
- **Sentence** (a skill, 12 s): the party member who has **dealt the most damage** this fight is **stunned for 2 s**, then **takes +25% damage** for 5 s.
- **The Choir** (at **66% and 33% HP**): **2 Martyrs** step forward. Killing them heals the Inquisitor's side and makes it immune to control, so it pays to leave them for last or burst through.
- **The Inquisition** (a soft time limit): every **30 s**, **Judgment stuns 0.5 s longer**, stacking until the fight ends.
- **Leans:** spread-out damage (both Sentence and Judgment punish one big hitter), single-target focus to keep the Martyrs from dying at the wrong time, and cleanses for the stun.
- **Skills vs triggers:** Sentence is a **skill**. The Choir and the Inquisition are **triggers**.

**Numbers (0.4 placeholders, Q3 a; kept in the 0.7 balance pass):**
- **Temple Guard, Iron Saint, Silencer, Chainbow:** the Mire's Bruiser, Tank, Caster and Archer stats. Wrath (+30%) lasts 4 s after the control ends. The Iron Saint's Rebuke is a taunt on each front-row party member for 3 s.
- **Bell-Ringer, Martyr:** the generic Special's stats (250 HP, 7 damage every 2 s, 15 armor, 10 evasion). The toll adds 2 s to party skills that are on cooldown. The Martyr's immunity covers stun, silence, slow and disarm.
- **Stillness** stops basic attacks with a new status, **disarm**. Control immunity and "control lasts half as long" apply to it.
- **The Verdict hits every party unit**, constructs and summons included. Which Verdict is random, half and half.
- **Judgment** counts all damage (skills, basic attacks, damage over time) dealt in the last 10 s. Summons count on their own, not for their owner.
- **Family weights:** Temple Guard 3, Iron Saint 2, Silencer 2, Chainbow 2, Bell-Ringer 1, Martyr 1.

## 6. Abyss

**Region rule:** **crit chance +15%**, for both sides.

**Enemy family**

| Role | Enemy | Row | Twist |
|---|---|---|---|
| Bruiser | **Gloomfang** | Front | Its crits inflict **Dread** (−10% damage dealt for 4 s; a shared status, see [skills.md](skills.md)) |
| Tank | **Veil Hulk** | Front | **Crits against it** do only **half their extra damage** |
| Caster | **Void Seer** | Back | **Gaze:** every **8 s**, the party member with the **highest evasion** loses **30% of their evasion rating** for **5 s** |
| Archer | **Shade Archer** | Back | **High evasion.** Its **first shot each fight** is a guaranteed crit |
| Special | **Flicker** | Back | After each attack, it **can't be targeted** for **2 s** |
| Special | **Mirror Shade** | Front | The first time it takes a **crit**, it **splits off a copy** with **30% HP** |

**Elite modifier: Umbral.** **+25% evasion rating.**

**Boss: The Lightless One** (front row)
- Every **15 s**, **Darkness** falls for **5 s**: the party's **single-target attacks miss 30% of the time** (area attacks and spells aren't affected), and the boss gets **+30% crit chance**. This miss chance is separate from evasion and only this boss uses it.
- Below **50% HP**, it calls in **2 Flickers**.

**Leans:** the Agi class gets +15% crit, but so do the enemies. Evasion builds run into the Void Seer. Area attacks and spells do well against the evasive family and the Darkness.

**Warden: The Void Maw** (working name; Claude's draft (Q1 a, 0.4), **approved (R1 a)**; front row, with 2 Gloomfangs; Warden multipliers ×15 HP, ×2.5 damage)
- **Umbral Lash** (a skill, 10 s): lashes the **2 party members with the lowest HP %** for **110%** magic damage (150% before 0.7). Its crits inflict **Dread**.
- **Shatter** (at **66% and 33% HP**): **2 Mirror Shades** step out of it (and split again when crit).
- **Eclipse** (a soft time limit): every **30 s**, **every enemy** gets **+10% crit chance**, stacking until the fight ends.
- **Leans:** healing and ward on whoever is lowest (the Lash chases low HP), crit damage reduction, and area damage for the Shades. Crit builds split the Shades faster: a trade-off.
- **Skills vs triggers:** Umbral Lash is a **skill**. Shatter and Eclipse are **triggers**.

**Numbers (0.4 placeholders, Q3 a; kept in the 0.7 balance pass):**
- **Gloomfang, Veil Hulk, Void Seer:** the Mire's Bruiser, Tank and Caster stats. The Veil Hulk takes half the extra damage of a crit (×1.25 instead of ×1.5).
- **Shade Archer:** the Archer's stats with 40 evasion.
- **Flicker:** 150 HP, 9 damage every **3.5 s**, 5 armor, 20 evasion. It hides for 2 s after each attack, so it can be hit for 1.5 s between attacks. (At first it attacked every 1.5 s and so was never in reach: fights hit the time limit. Claude slowed it.) Since 0.5, haste shortens the hide as much as the attack, so a Hasted or Frenzied elite can still be hit.
- **Mirror Shade:** the generic Special's stats; the copy has 30% of its max HP and doesn't split again.
- **Darkness** is a party-wide miss chance: it applies to the party's **physical, single-target** hits only. Summons and constructs are part of the party for it.
- **Family weights:** Gloomfang 3, Veil Hulk 2, Void Seer 2, Shade Archer 2, Flicker 1, Mirror Shade 1.
