# Skills

The skill pools (structure, slots and design order) are in [combat.md](combat.md#skills). This file holds the skills themselves.

- Damage is written as a **% of the user's power**: physical power for physical skills and magic power for spells. The damage formula is on the Tuning list.
- Status effects assumed here (the final rules are still open in [combat.md](combat.md#open)): a **stun** stops all actions, a **silence** stops skills but not basic attacks, a **slow** stretches cooldowns, and a **bleed** is physical damage over time.

## Class skills

Each class has **6 actives and 6 passives**, shared by its 4 followers.

### Str class (Ravager, Obsidian, Justiciar, Ironclad)

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Cleave** | 6 s | Hits **every enemy in the front row** for **120%** |
| 2 | **Challenge** | 12 s | **Every enemy must target the user** for **4 s**, and the user gets **+30% armor** during that time |
| 3 | **Crushing Blow** | 10 s | Hits one enemy for **250%** and **stuns** it for **1 s** |
| 4 | **Leap** | 8 s | Jumps to an enemy **in either row** for **150%** and **slows** it by 30% for 3 s |
| 5 | **Shield Wall** | 15 s | The **whole party** gets **+20% armor** for **5 s** |
| 6 | **Rend** | 8 s | Hits for **100%**, and the target **bleeds** for **200%** over **6 s** |

**Passives**

| # | Skill | Effect |
|---|---|---|
| 1 | **Thick Hide** | **+15% max HP** |
| 2 | **Retaliate** | When hit, a **15% chance to strike back** for **60%** |
| 3 | **Bloodied Resolve** | Below **50% HP**, the user gets **+20% physical power** |
| 4 | **Iron Skin** | **+15% armor** |
| 5 | **Momentum** | Each hit gives **+2% haste** for 4 s, stacking up to **5** times |
| 6 | **Second Wind** | **Once per fight**, when the user drops below **30% HP**, they heal **25% of max HP** |

### Agi class (Pistoleer, Wildwalker, Stalker, Penitent)

The Agi class gets its damage from crit, weapons and skills, so "%" here means **% of the attack's damage** (weapon plus physical power).

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Flurry** | 8 s | **4 quick strikes** on one enemy for **40%** each, and each rolls crit on its own |
| 2 | **Fan of Blades** | 10 s | Hits **every enemy in both rows** for **60%** |
| 3 | **Smoke Bomb** | 14 s | The **whole party** gets **+30% evasion rating** for **4 s** |
| 4 | **Expose** | 12 s | One enemy takes **+25% crit damage** from the **whole party** for **6 s** |
| 5 | **Crippling Strike** | 9 s | Hits for **120%** and **slows** the target by **40%** for **4 s** |
| 6 | **Quick Shot** | 5 s | **3 shots at random enemies** in either row, for **50%** each. No gun needed |

**Passives**

| # | Skill | Effect |
|---|---|---|
| 1 | **Keen Edge** | **+15% crit damage** |
| 2 | **Fleet-Footed** | **+15% evasion rating** |
| 3 | **Opportunist** | **+25% damage** against **stunned, slowed or rooted** enemies |
| 4 | **Deadly Rhythm** | Each **crit** takes **0.3 s** off all the user's skill cooldowns |
| 5 | **Riposte** | After **evading** an attack, the next attack deals **+30% damage** |
| 6 | **Swift** | **+10% haste** |

The Penitent pays Blood offering on class skills too: it applies to every skill they use.

### Int class (Zealot, Rustmancer, Augur, Marrow)

Damage and healing are **% of magic power**. Spells **can't be evaded**.

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Hex Bolt** | 5 s | Hits one enemy for **200%** magic damage |
| 2 | **Arc** | 8 s | Lightning jumps between **up to 3 enemies** in either row, for **100% / 80% / 60%** |
| 3 | **Mend** | 8 s | Heals the **ally with the lowest HP %** for **150%** |
| 4 | **Barrier** | 16 s | Every ally gets a **ward shield** worth **60%** |
| 5 | **Hush** | 14 s | **Silences** one enemy for **3 s**: it can't use skills, but still makes basic attacks |
| 6 | **Enfeeble** | 15 s | **Every enemy** deals **−15% damage** for **5 s** |

**Passives**

| # | Skill | Effect |
|---|---|---|
| 1 | **Arcane Focus** | **+15% magic power** |
| 2 | **Deep Ward** | **+25% ward** |
| 3 | **Dominion** | **Rustmancer and Marrow:** constructs and summons get **+15% HP and damage**. **Zealot and Augur:** every enemy gets **−15% armor** |
| 4 | **Clarity** | Each skill cast restores **10% of the user's max ward** |
| 5 | **Lingering Magic** | The user's buffs and debuffs last **+25% longer** |
| 6 | **Spellpierce** | The user's spells ignore **20% of magic resistance** |

## God skills

Each character's own skills: **3 actives and 3 passives** in the first set, filled out to 6 + 6 later. Each skill is tagged with the god strand it draws on.

### 1. Ravager (Primal × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Devour** | Hunger (spends) | 10 s | **Spends all Hunger.** Hits one enemy for **100% + 30% per Hunger spent** (400% at 10) and **heals** for **20%** of the damage dealt |
| 2 | **Rampage** | Hunger (spends) | 14 s | **Spends all Hunger.** For **6 s**, the Ravager gets **+5% haste per Hunger spent** (+50% at 10) |
| 3 | **Primal Roar** | Beasts | 12 s | **Slows every enemy in the front row** by **25%** for **4 s**, and the Ravager **gains 3 Hunger** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Wild Blood** | Wild regen | Below **50% HP**, the Ravager regenerates **1% of max HP per second** |
| 2 | **Gorge** | Hunger | Each **kill** gives **+2 Hunger** |
| 3 | **Insatiable** | Hunger | Maximum Hunger **+5** (10 → 15) |

Spending Hunger also drops its physical-power bonus, so every spend is a trade-off. Fate is left for the fill-out to 6 + 6.

### 2. Pistoleer (Machina × Agi)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Vent** | Guns | 12 s | **Clears all Heat without jamming**, so **Steady Aim is kept** |
| 2 | **Hail of Lead** | Guns | 10 s | Fires **6 shots** at random enemies in either row, for **60%** each. Each shot adds Heat and can build Steady Aim |
| 3 | **Long Shot** | Guns | 12 s | One shot at the enemy with the **highest HP** in either row, for **300%**. This shot counts **Steady Aim double** (+8% crit per stack), and it adds **3 Heat** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Hair Trigger** | Guns | Jams last **2 s** instead of 3 |
| 2 | **Overpressure** | Guns | At **7 Heat or more**, shots deal **+20% damage** |
| 3 | **Steel Nerves** | Machines instead of flesh | A jam keeps **half** of Steady Aim instead of resetting it |

Hail of Lead at high Heat forces a jam; pairing it with Vent is the intended combo.

### 3. Zealot (Devotion × Int)

**Actives** (all three are Brand skills)

| # | Skill | Kind | Cooldown | Ongoing effect | When ignited |
|---|---|---|---|---|---|
| 1 | **Brand of Judgment** | Damage (enemy) | 4 s | **Holy fire:** **20% magic damage per second per stack** | Deals **100% magic damage per stack** spent |
| 2 | **Brand of Chains** | Control (enemy) | 5 s | The target is **slowed by 10% per stack** | **Stuns** for **0.5 s per stack** spent (1.5 s at 3) |
| 3 | **Brand of Valor** | Support (ally) | 6 s | The ally deals **+15% damage** | **Heals** the ally for **100%** of magic power |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Searing Faith** | Brands | Ignitions are **+30% stronger** |
| 2 | **Wide Brand** | Brands | Enemy brand skills (damage and control) also put **1 stack on a second enemy** |
| 3 | **Sheltering Oath** | Protection | Igniting a support brand also gives that ally a **ward shield** worth **50%** of magic power |

- **Targeting:** enemy brands go on the enemy that already has the most stacks of that type. Valor goes on the ally dealing the most damage.
- **Built-in ignite:** see the gimmick in [characters.md](characters.md#3-devotion--int-zealot-brands) (6 s cooldown, the top enemy target, or an ally below 50% HP).
- Sacrifice is left for the fill-out to 6 + 6.

### 4. Obsidian (Umbra × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Wither** | Rot (damage over time) | 10 s | Hits for **100%** and adds a separate **damage over time** to the target: **10% of physical power per second for each Rot stack** on it (counted when it lands), for **6 s**. Magic damage, like Rot |
| 2 | **Plague Strike** | Rot (applies and spreads) | 10 s | Hits for **120%**, puts **2 Rot** on the target, and puts **1 Rot** on **every other enemy** |
| 3 | **Obsidian Shell** | Rot | 16 s | The Obsidian **wards herself** for **100% of physical power**. When the ward **breaks** or **6 s** are up, the shell **explodes** and puts **2 Rot** on **every enemy**. No direct damage |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Festering** | Rot | Maximum Rot **+3** (5 → 8) |
| 2 | **Black Blood** | Rot | The Obsidian **heals** for **15%** of the Rot damage she deals |
| 3 | **Deep Curse** | Rot | The curse becomes **−5% enemy damage per stack** (instead of −3%) |

Festering with Deep Curse reaches −40% enemy damage at 8 stacks (on the Tuning list). Shadow and Summons are left for the fill-out to 6 + 6.

### 5. Wildwalker (Primal × Agi)

**Actives** (the forms)

| # | Skill | Cooldown | Basic attack in this form | Form bonuses |
|---|---|---|---|---|
| 1 | **Bear Form** | 12 s | **Maul:** **130%** physical, melee | **+30% armor** and **+20% max HP**. **Moves the Wildwalker to the front row** |
| 2 | **Wolf Form** | 10 s | **Bite:** **80%** physical, with a **30% shorter cooldown**. It **reaches the enemy back row** | **+15% evasion rating**, and **Pounce**. Stays in the current row |
| 3 | **Stag Form** | 12 s | **Antler Bolt:** **100% magic** (from Int), which **can't be evaded** | Every **3rd** Antler Bolt also **heals** the lowest-HP ally for **40%** of magic power. **Moves the Wildwalker to the back row** |

Human form (Return) also stays in the current row. The Wildwalker doesn't go back to their formation row on their own.

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Regrowth** | Wild regen | Each **shift** (Return included) heals **8% of max HP** |
| 2 | **Savage Pounce** | Beasts | **Pounce** deals **+50% crit damage** |
| 3 | **Lingering Instinct** | Beasts | After a shift, the **previous form's bonuses** stay for **3 s** |

Hunger and Fate are left for the fill-out to 6 + 6.

### 6. Rustmancer (Machina × Int)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Bolt Turret** | Constructs (turret) | 12 s | Builds a turret that fires once per second at a random enemy in either row, for **80%** magic damage |
| 2 | **Iron Sentinel** | Constructs (automaton) | 18 s | Builds an automaton with HP worth **150% of the Rustmancer's max HP**. It hits for **60%** magic damage, and **enemies target it more often** than the party's front row |
| 3 | **Overload** | Constructs | 14 s | **Detonates one construct** (the turret closest to running out first, then the automaton with the lowest HP). It deals **200%** magic damage to **every enemy in the front row**, and **Salvage** triggers. Can't be used with no construct out |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Reinforced Plating** | Constructs | Automatons get **+30% HP** |
| 2 | **Extended Coils** | Constructs | Turrets last **20 s** instead of 15 |
| 3 | **Corrosive Rounds** | Machines instead of flesh | Each construct hit lowers the target's **armor by 3%**, stacking up to **15%**, for **5 s** |

### 7. Justiciar (Devotion × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Intervene** | Protection | 16 s | For **5 s**, the Justiciar takes **all** the damage aimed at the **lowest-HP ally** instead. Everything taken this way feeds Mercy |
| 2 | **Verdict** | Protection (payback) | 10 s | Hits one enemy for **150%** plus **50% of the damage the Justiciar took in the last 5 s** |
| 3 | **Steadfast Prayer** | Protection | 14 s | The Justiciar **heals themselves** for **15% of max HP plus 100% of physical power** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Bulwark** | Protection | Guard shields are **+30% stronger** |
| 2 | **Shared Burden** | Sacrifice | Mercy turns **35%** of damage taken into healing (instead of 25%), but the Justiciar takes **+10% damage** |
| 3 | **Vigilance** | Protection | Guard comes every **4 s** instead of 6 |

Brands is left to the Zealot.

### 8. Stalker (Umbra × Agi)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Vanish** | Shadow | 12 s | **Enters Blur right away**, so the next attack is guaranteed to come out of Blur |
| 2 | **Backstab** | Shadow | 8 s | Hits for **200%**. **Out of Blur**, it deals **double damage** (400%) |
| 3 | **Venom Blade** | Rot | 10 s | Hits for **100%** and **poisons** the target for **150%** over **6 s** (physical damage over time, separate from the Obsidian's Rot) |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Cloak and Dagger** | Shadow | **Every skill use** puts the Stalker in **Blur** when it finishes, guaranteed. The skill itself doesn't come out of Blur, but the next attack always does |
| 2 | **Assassin's Mark** | Shadow | Attacks **out of Blur** deal **+30% crit damage** |
| 3 | **Deep Shadows** | Shadow | **+5% Blur chance** |

With Cloak and Dagger, Venom Blade → Backstab is a guaranteed out-of-Blur Backstab (on the Tuning list). Summons is left to the Marrow.

### 9. Augur (Primal × Int)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Wrath of the Wild** | Primal (offense) | 8 s | Hits one enemy for **220%** magic damage. **After a positive result: +50%.** **After a negative result:** the target is cursed with **Ill Omen** (+20% damage taken) for **5 s**. Nothing extra after a mixed result |
| 2 | **Read the Omens** | Fate (foresight) | 12 s | **Shows the next result in advance** on the Augur's unit card and in the log. If it's **negative**, it **rerolls** it right away (once per use) |
| 3 | **Rejuvenate** | Wild regen | 16 s | The **whole party** regenerates **2% of max HP per second** for **6 s** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Tempered Blessings** | Fate | **Mixed** results lose half their downside. *The Hunt Quickens* gives enemies only +15% haste, and *The Blood Price Is Paid* costs only 2.5% of max HP |
| 2 | **Quickened Wheel** | Fate | The wheel spins every **6 s** instead of 8 |
| 3 | **Echoing Omen** | Fate | Positive results are **+25% stronger**, and timed ones last **+2 s** |

### 10. Ironclad (Machina × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Magnet Field** | Machines instead of flesh | 14 s | For **4 s**, **every enemy must target the Ironclad** |
| 2 | **Piston Slam** | Machines instead of flesh | 8 s | Hits for **150% + 20% per Pressure** held (350% at 10). It **doesn't spend** Pressure |
| 3 | **Steam Burst** | Machines instead of flesh | 12 s | Hits **every enemy in the front row** for **100%** and **gains 3 Pressure** (the one exception to "Pressure comes from hits taken") |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Reinforced Frame** | Machines instead of flesh | Maximum Pressure **+5** (10 → 15) |
| 2 | **Redline** | Machines instead of flesh | Overclock lasts **9 s** instead of 6 |
| 3 | **Emergency Protocol** | Machines instead of flesh | Vent kicks in **below 60% HP** instead of 40% |

Magnet Field overlaps with the Str class's Challenge on purpose: Challenge adds armor, Magnet Field builds Pressure. Guns and Constructs are left to the Pistoleer and Rustmancer.

### 11. Penitent (Devotion × Agi)

Every skill interacts with **missing HP** (always a % of max HP). The gimmick's +1% skill damage per 1% missing applies on top.

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Lash of Penance** | Sacrifice | 6 s | Hits one enemy for **120%**. **Below 50% HP**, it strikes a **second time** |
| 2 | **Absolution** | Protection (self-heal) | 14 s | Heals him for **10% of max HP, plus 0.5% for every 1% of HP missing** (50% at 80% missing) |
| 3 | **Martyrdom** | Sacrifice (control) | 14 s | Costs **an extra 20% of current HP**, then **stuns every enemy in the front row** for **0.5 s, plus 0.025 s for every 1% of HP missing** (2.5 s at 80% missing). No damage. A boss or Warden stunned by it is **immune to Martyrdom's stun for 8 s** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Sanguine Grace** | Sacrifice | Skill hits **heal** him for a share of the damage dealt **equal to a quarter of his missing HP %** (20% lifesteal at 80% missing) |
| 2 | **Last Rites** | Protection | He takes **−0.4% damage for every 1% of HP missing** (−32% at 80% missing) |
| 3 | **Fervor** | Sacrifice | Skill cooldowns get **0.25% shorter for every 1% of HP missing** (−20% at 80% missing) |

There's no hard safety net (no "survive at 1 HP"). Brands is left to the Zealot.

### 12. Marrow (Umbra × Int)

**Actives** (the summons)

| # | Skill | Cooldown | HP | Attack |
|---|---|---|---|---|
| 1 | **Raise Zombie** | 10 s | **80%** of the Marrow's max HP | A slam for **40%** magic damage. **Enemies target zombies more often** than the party's front row |
| 2 | **Summon Wraith** | 12 s | **40%** | A spirit bolt for **70%** magic damage that **can't be evaded** and **slows** the target by **10%** for 3 s |
| 3 | **Raise Skeleton Archer** | 12 s | **30%** | A shot for **60%** magic damage that **reaches the enemy back row** and aims at the **lowest-HP enemy** |

- Summoning at the cap **replaces the oldest summon**. It crumbles without triggering Corpse Explosion.

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Grave Ward** | Summons | Each new summon starts with a **ward** worth **50% of the Marrow's ward** |
| 2 | **Corpse Explosion** | Summons | When a summon is **destroyed**, it bursts for **100%** magic damage on **every enemy in the front row**. These kills count as the Marrow's, not as summon kills, so they don't feed Harvest |
| 3 | **Reaper's Due** | Summons | The Harvest maximum goes up by **5** (10 → 15 kills, +75%) |

Shadow and Rot are left to the Stalker and Obsidian.

## Later

- Fill each character's god skills out to **6 actives and 6 passives**, using the strands left unused in the first set.
- Add a **cleanse** (removes poisons, bleeds and other damage over time) somewhere in the class skills. Requested during the Mire design.
