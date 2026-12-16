# Skills

The skill pools (structure, slots and design order) are in [combat.md](combat.md#skills). This file holds the skills themselves.

- Damage is written as a **% of the user's power**: physical power for physical skills and magic power for spells. The damage formula is in [combat.md](combat.md#damage-formula).
- Status effects (full rules in [combat.md](combat.md#status-effects)): a **stun** stops all actions, a **silence** stops skills but not basic attacks, a **slow** stretches cooldowns, and **Dread** makes the target deal less damage for **4 s** (the amount is set by the source).
- **Damage over time:** a **bleed** is physical. **Poison, burn and holy fire** are all magic damage over time; the names are flavor only. Rot is its own mechanic (the Obsidian's gimmick).
- **Allies** means the **party members** only. Summons and constructs are affected only by skills that name them, and they don't trigger "when an ally falls" effects.
- **Taunts:** the **newest taunt wins**. "Targeted more often" (Zombie, Iron Sentinel) applies only when no taunt is active.

## Class skills

Each class has **6 actives and 6 passives**, shared by its 4 followers.

### Vanguard (Ravager, Obsidian, Justiciar, Ironclad)

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Cleave** | 6 s | Hits **every enemy in the front row** for **120%** |
| 2 | **Challenge** | 12 s | **Every enemy must target the user** for **4 s**. Meanwhile the user takes **−25% damage** (R2, 0.7) and gets **+30% armor** |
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

### Skirmisher (Pistoleer, Wildwalker, Stalker, Penitent)

Skirmishers get their damage from crit, weapons and skills, so "%" here means **% of the attack's damage** (weapon plus physical power).

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Flurry** | 8 s | **4 quick strikes** on one enemy for **40%** each, and each rolls crit on its own |
| 2 | **Fan of Blades** | 10 s | Hits **every enemy in both rows** for **60%** |
| 3 | **Smoke Bomb** | 14 s | The **whole party** gets **+30% evasion rating** for **4 s** |
| 4 | **Expose** | 12 s | One enemy takes **+25% crit damage** from the **whole party** for **6 s** |
| 5 | **Crippling Strike** | 9 s | Hits for **120%** and **slows** the target by **20%** for **4 s** (40% before 0.7, step 4b) |
| 6 | **Quick Shot** | 5 s | **3 shots at random enemies** in either row, for **45%** each (50% before 0.7, step 4b). No gun needed |

**Passives**

| # | Skill | Effect |
|---|---|---|
| 1 | **Keen Edge** | **+15% crit damage** |
| 2 | **Fleet-Footed** | **+15% evasion rating** |
| 3 | **Opportunist** | **+25% damage** against **stunned or slowed** enemies |
| 4 | **Deadly Rhythm** | Each **crit** gives **+1.5% haste for 4 s**, stacking up to **10** times (+15%; 3% and +30% before 0.7, step 4b). Counts toward the haste cap |
| 5 | **Riposte** | After **evading** an attack, the next attack deals **+30% damage** |
| 6 | **Swift** | **+6% haste** (10% before 0.7, step 4b) |

The Penitent pays Blood offering on class skills too: it applies to every skill he uses.

### Adept (Inquisitor, Rustmancer, Augur, Marrow)

Damage is **% of magic power plus wand or staff damage**; healing and ward are **% of magic power** (see [combat.md](combat.md#damage-formula)). Spells **can't be evaded**.

**Actives**

| # | Skill | Cooldown | Effect |
|---|---|---|---|
| 1 | **Hex Bolt** | 5 s | Hits one enemy for **200%** magic damage |
| 2 | **Arc** | 8 s | Lightning jumps between **up to 3 enemies** in either row, for **100% / 80% / 60%** |
| 3 | **Mend** | 8 s | Heals the **ally with the lowest HP %** for **85%** (150% before 0.7, 100% after U2; the Inquisitor's and, since step 6, the Rustmancer's heal for **25.5%**, the Marrow's for **42.5%**; all × their `power`) |
| 4 | **Barrier** | 16 s | Every ally gets a **ward shield** worth **20%** (60% before 0.7, 40% after U2) |
| 5 | **Hush** | 14 s | **Silences** one enemy for **3 s**: it can't use skills, but still makes basic attacks |
| 6 | **Enfeeble** | 15 s | **Every enemy** deals **−15% damage** for **5 s** |

**Passives**

| # | Skill | Effect |
|---|---|---|
| 1 | **Arcane Focus** | **+12% magic power** (15% before 0.7, step 4b) |
| 2 | **Deep Ward** | **+25% ward** |
| 3 | **Dominion** | **Rustmancer and Marrow:** constructs and summons get **+15% HP and damage**. **Inquisitor and Augur:** every enemy gets **−15% armor** |
| 4 | **Clarity** | Each skill cast restores **10% of the user's max ward**, up to the maximum (V3 a) |
| 5 | **Lingering Magic** | The user's buffs and debuffs last **+25% longer**, the Augur's timed wheel results, Rejuvenate and Fateweave (V4 a), the Inquisitor's brands and the Rustmancer's Corrosive Rounds (V7 b), the Wraith's slow and the stun from igniting Brand of Chains (V8 a), and timed buffs from uniques included. Damage over time isn't extended, except a brand's own fire |
| 6 | **Spellpierce** | The user's spells ignore **20% of magic resistance** |

## Domain skills

Each character's own skills: **6 actives and 6 passives** (designed as a first set of 3 + 3, then filled out). Each skill is tagged with the domain strand it draws on.

### 1. Ravager (Primal × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Devour** | Hunger (spends) | 10 s | **Spends all Hunger.** Hits one enemy for **100% + 30% per Hunger spent** (400% at 10) and **heals** for **20%** of the damage dealt |
| 2 | **Rampage** | Hunger (spends) | 14 s | **Spends all Hunger.** For **6 s**, the Ravager gets **+5% haste per Hunger spent** (+50% at 10) |
| 3 | **Primal Roar** | Beasts | 12 s | **Slows every enemy in the front row** by **25%** for **4 s**, and the Ravager **gains 3 Hunger** |
| 4 | **Gnash** | Hunger (builds) | 6 s | **3 quick bites** on one enemy for **50%** each. Each bite that lands gives **1 Hunger** through the gimmick, so up to **+3** |
| 5 | **Thrash** | Hunger (spends) | 12 s | **Spends all Hunger.** Hits **every enemy in the front row** for **40% per Hunger spent** (400% at 10) |
| 6 | **Omen of the Kill** | Fate | 15 s | **Marks** the lowest-HP enemy. If it **dies within 6 s**, the Ravager **fills Hunger to the maximum** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Wild Blood** | Wild regen | Below **50% HP**, the Ravager regenerates **1% of max HP per second** |
| 2 | **Gorge** | Hunger | Each **kill** gives **+2 Hunger** |
| 3 | **Insatiable** | Hunger | Maximum Hunger **+5** (10 → 15) |
| 4 | **Alpha** (enemy map) | Beasts | **Allies** get **+5% damage** while the Ravager is **above 50% HP** |
| 5 | **Regenerative Hide** | Wild regen | Each Hunger **spent** heals **1% of max HP** |
| 6 | **Fated Hunt** | Fate | Spenders that spend **10 or more Hunger** are **guaranteed crits** |

Spending Hunger also drops its physical-power bonus, so every spend is a trade-off. Alpha pulls against the class passive Bloodied Resolve on purpose. **Filled out to 6 + 6.**

### 2. Pistoleer (Machina × Agi)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Cooldown Cycle** | Guns | 12 s | **Clears all Heat without jamming**, so **Steady Aim is kept** |
| 2 | **Hail of Lead** | Guns | 10 s | Fires **6 shots** at random enemies in either row, for **60%** each. Each shot adds Heat and can build Steady Aim |
| 3 | **Long Shot** | Guns | 12 s | One shot at the enemy with the **highest HP** in either row, for **600%** (300% before 0.7, step 4b). This shot counts **Steady Aim double** (+8% crit per stack), and it adds **3 Heat** |
| 4 | **Hunter's Eye** (enemy map) | Guns | 10 s | The target loses **30% evasion rating** for **5 s**, for the whole party |
| 5 | **Ricochet** | Guns | 9 s | One shot that **bounces between up to 4 enemies** in either row, for **70%** each. Adds only **1 Heat** |
| 6 | **Scrap Grenade** | Machines instead of flesh | 12 s | Hits **every enemy in the back row** for **90%**. Adds **no Heat** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Hair Trigger** | Guns | Jams last **2 s** instead of 3 |
| 2 | **Overpressure** | Guns | At **7 Heat or more**, shots deal **+20% damage** |
| 3 | **Steel Nerves** | Machines instead of flesh | A jam keeps **75%** of Steady Aim instead of resetting it (half before 0.7, step 4b) |
| 4 | **Tracer Rounds** (enemy map) | Guns | Shots can hit **untargetable** enemies (not the Lightless One's Darkness miss chance) |
| 5 | **Lockdown** | Machines instead of flesh | During a **jam**, the Pistoleer gets **+40% armor** |
| 6 | **Quickdraw** | Guns | The **first volley** of each fight is a **guaranteed crit** on both shots |

Hail of Lead at high Heat forces a jam; pairing it with Cooldown Cycle is the intended combo. **Filled out to 6 + 6.**

### 3. Inquisitor (Devotion × Int)

**Actives** (all three are Brand skills)

| # | Skill | Kind | Cooldown | Ongoing effect | When ignited |
|---|---|---|---|---|---|
| 1 | **Brand of Wrath** | Damage (enemy) | 4 s | **Holy fire:** **20% magic damage per second per stack** | Deals **100% magic damage per stack** spent |
| 2 | **Brand of Chains** | Control (enemy) | 5 s | The target is **slowed by 10% per stack** | **Stuns** for **0.5 s per stack** spent (1.5 s at 3) |
| 3 | **Brand of Valor** | Support (ally) | 6 s | The ally deals **+10% damage** (+15% before 0.7) | **Heals** the ally for **30%** of magic power (100% before 0.7, U2) |
| 4 | **Brand of Purity** (enemy map: the cleanse) | Support (ally) | 12 s | **On cast:** removes all **damage over time and control** from the ally. **Ongoing:** immune to **new damage over time** (not control) | **Heals** the ally for **24%** of magic power (80% before 0.7, U2) |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Searing Faith** | Brands | Ignitions are **+20% stronger** (+30% before 0.7) |
| 2 | **Wide Brand** | Brands | Enemy brand skills (damage and control) also put **1 stack on a second enemy** |
| 3 | **Sheltering Oath** | Protection | Igniting a support brand also gives that ally a **ward shield** worth **50%** of magic power |
| 4 | **Everburning** | Brands | Brands last **14 s** instead of 10 |
| 5 | **Kindling** | Brands | An ignition leaves **1 stack** of that brand behind on the enemy |
| 6 | **Martyr's Zeal** | Sacrifice | Below **50% HP**, the ignite's cooldown is **2 s shorter** (6 → 4 s) |

**More actives** (not brands)

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 5 | **Toll of Silence** (enemy map) | Devotion | 14 s | A bell toll adds **+2 s** to every **enemy skill on cooldown** |
| 6 | **Zealous Offering** | Sacrifice | 14 s | The Inquisitor **spends 15% of current HP**. Every enemy brand on the field **gains 1 stack**, and every Brand **resets its timer** |

- **Targeting:** enemy brands go on the enemy that already has the most stacks of that type. Valor goes on the ally dealing the most damage.
- **Built-in ignite:** see the gimmick in [characters.md](characters.md#3-devotion--int-zealot-brands) (6 s cooldown, the top enemy target, or an ally below 50% HP).
- The ignite's emergency rule (an ally below 50% HP) also covers Brand of Purity. **Filled out to 6 + 6.**

### 4. Obsidian (Umbra × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Wither** | Rot (damage over time) | 10 s | Hits for **100%** and adds a separate **damage over time** to the target: **10% of physical power per second for each Rot stack** on it (counted when it lands), for **6 s**. Magic damage, like Rot |
| 2 | **Plague Strike** | Rot (applies and spreads) | 10 s | Hits for **120%**, puts **2 Rot** on the target, and puts **1 Rot** on **every other enemy** |
| 3 | **Obsidian Shell** | Rot | 16 s | The Obsidian **wards herself** for **100% of physical power**. When the ward **breaks** or **6 s** are up, the shell **explodes** and puts **2 Rot** on **every enemy**. No direct damage |
| 4 | **Reap** | Rot | 12 s | Deals **everything the Rot on one enemy has left to deal, at once, ×1.5**. It needs **3 stacks**, and **the Rot and its curse stay** (designer, 0.7; before, Reap consumed them) |
| 5 | **Night's Embrace** | Shadow | 15 s | For **4 s**, she gets **+30% evasion rating**, and each attack she **evades** puts **1 Rot** on the attacker |
| 6 | **Nightmare Steed** | Rot | 20 s | Her **horse** (she rides it, as flavor) leaves her and becomes **its own unit** in the **back row** for **10 s**. It has **40% of her max HP** and **can be targeted**; if destroyed, the skill ends early. Every **2 s** it casts a curse on a random enemy, in rotation: **Rot Curse** (2 Rot) → **Dread** (−15%) → **Mire Hex** (slowed by 20% for 4 s) → repeat |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Festering** | Rot | Maximum Rot **+3** (5 → 8) |
| 2 | **Black Blood** | Rot | The Obsidian **heals** for **15%** of the Rot damage she deals |
| 3 | **Deep Curse** | Rot | The curse becomes **−2% enemy damage per stack** (instead of −1.5%; −4% and −3% before the 0.7 balance pass) |
| 4 | **Final Rot** (enemy map) | Rot | Enemies that **die with Rot** on them **can't be raised or reassemble** |
| 5 | **Blight** (enemy map) | Rot | Rot also lowers the enemy's **max HP by 1% per stack** while it lasts |
| 6 | **Carrion Aegis** | Rot | Each **Rot spread** (every 5th hit) also gives her a **ward** worth **20% of physical power** |

Festering with Deep Curse reaches −32% enemy damage at 8 stacks (−40% before 0.7; enemy damage debuffs cap at −50%). **Filled out to 6 + 6.**

### 5. Wildwalker (Primal × Agi)

**Actives** (the forms)

| # | Skill | Cooldown | Basic attack in this form | Form bonuses |
|---|---|---|---|---|
| 1 | **Bear Form** | 12 s | **Maul:** **210%** physical (150% before 0.7, R1 a), melee | **+30% armor** and **+20% max HP**. **Moves the Wildwalker to the front row** |
| 2 | **Wolf Form** | 10 s | **Bite:** **140%** physical (100% before 0.7, R1 a), with a **30% shorter cooldown**. It **reaches the enemy back row** | **+15% evasion rating**, and **Pounce**. Stays in the current row |
| 3 | **Stag Form** | 12 s | **Antler Bolt:** **140% magic** (from Int; 100% before 0.7, R1 a), which **can't be evaded** | Every **3rd** Antler Bolt also **heals** the lowest-HP ally for **40%** of magic power. **Moves the Wildwalker to the back row** |

Human form (Return) also stays in the current row. The Wildwalker doesn't go back to its formation row on its own.

**More actives** (each changes with the current form)

| # | Skill | Strand | Cooldown | Human | Bear | Wolf | Stag |
|---|---|---|---|---|---|---|---|
| 4 | **Primal Strike** | Beasts | 6 s (9 s before 0.7, step 4b) | Hits for **210%** | Hits for **280%** and **taunts** the target for 2 s | Hits an enemy **in either row** for **170%**, plus a **bleed** of 100% over 4 s | **Heals** the lowest-HP ally for **100%** magic |
| 5 | **Wild Surge** | Hunger | 16 s | For 6 s: **+3% damage** per hit (up to 10) | For 6 s: **+3% armor** per hit **taken** (up to 10) | For 6 s: **+3% haste** per hit (up to 10) | For 6 s: **+3% magic power** per spell (up to 10) |
| 6 | **Thorn Bloom** | Wild regen | 16 s | Party regenerates **1.5% of max HP per second** for 5 s | The **front row reflects 15%** of damage taken for 5 s | The party gets **+15% evasion rating** for 5 s | Party regenerates **2.5% of max HP per second** for 5 s |

Each skill uses the version for the form the Wildwalker is in when it triggers.

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Regrowth** | Wild regen | Each **shift** (Return included) heals **8% of max HP** |
| 2 | **Savage Pounce** | Beasts | **Pounce** deals **+50% crit damage** |
| 3 | **Lingering Instinct** | Beasts | After a shift, the **previous form's bonuses** stay for **3 s** |

**More passives** (each changes with the current form; the version can change mid-fight)

| # | Skill | Strand | Human | Bear | Wolf | Stag |
|---|---|---|---|---|---|---|
| 4 | **Pack Tactics** (enemy map) | Beasts | **+5% damage** per ally | **+5% armor** per ally | **+20% crit chance** per ally (5% before 0.7, step 4b; all forms counted only the same row) | **+5% healing done** per ally |
| 5 | **Thick Fur** (enemy map) | Beasts | Crits against it do **−25%** of their extra damage | Crits against it do **half** their extra damage | After being crit: **+20% evasion rating** for 3 s | After being crit: heals **5% of max HP** |
| 6 | **Instinctive Shift** | Fate | **Once per fight**, below **30% HP**: it **shifts into Bear**, and Bear Form's cooldown resets | Once per fight, below 30%: heal **20% of max HP** | Once per fight, below 30%: they **can't be targeted** for **2 s** | Once per fight, below 30%: the **whole party** heals **15%** |

The first-set passives (1–3) don't change with forms. **Filled out to 6 + 6.**

### 6. Rustmancer (Machina × Int)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Bolt Turret** | Constructs (turret) | 6 s, **1 Part** | Builds a turret that fires once per second at a random enemy in either row, for **80%** magic damage (40% before 0.7, step 4b) |
| 2 | **Iron Sentinel** | Constructs (automaton) | 9 s, **2 Parts** | Builds an automaton with HP worth **26.2% of the Rustmancer's max HP**. It hits for **30%** magic damage, and **enemies target it more often** than the party's front row |
| 3 | **Overload** | Constructs | 14 s | **Detonates one construct** (the turret closest to running out first, then the automaton with the lowest HP). It deals **150%** magic damage (200% before R3 b) to **every enemy in the front row**, and **Salvage** triggers. Can't be used with no construct out |
| 4 | **Flame Turret** | Constructs (turret) | 7 s, **1 Part** | Builds a turret that sprays **every enemy in the front row** for **20%** magic damage every 2 s, and sets them **burning** (damage over time) |
| 5 | **Mender Drone** | Constructs (turret) | 9 s, **1 Part** | Builds a turret that **heals** the lowest-HP ally **or construct** for **20%** of magic power every 3 s |
| 6 | **Surge Field** | Machines instead of flesh | 16 s | For **5 s**, every construct gets **+40% haste and damage** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Reinforced Plating** | Constructs | Automatons get **+30% HP** |
| 2 | **Extended Coils** | Constructs | Turrets last **20 s** instead of 15 |
| 3 | **Corrosive Rounds** | Machines instead of flesh | Each construct hit lowers the target's **armor by 3%**, stacking up to **15%**, for **5 s** |
| 4 | **Bulwark Protocol** (enemy map) | Constructs | While an **automaton** stands, the **front row** gets **+10% armor** |
| 5 | **Self-Assembly** (enemy map) | Constructs | Each automaton **reassembles once** at **30% HP** after it's destroyed. Salvage triggers only when it's destroyed for good |
| 6 | **Spare Parts** | Machines instead of flesh | Each time **Salvage** triggers, the Rustmancer heals **8% of max HP** |

Constructs can be healed (unlike the Marrow's undead). **Filled out to 6 + 6.**

### 7. Justiciar (Devotion × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Intervene** | Protection | 16 s | For **5 s**, the Justiciar takes **all** the damage aimed at the **lowest-HP ally** instead. Everything taken this way feeds Mercy |
| 2 | **Verdict** | Protection (payback) | 10 s | Hits one enemy for **150%** plus **50% of the damage the Justiciar took in the last 5 s** |
| 3 | **Steadfast Prayer** | Protection | 14 s | The Justiciar **heals herself** for **15% of max HP plus 100% of physical power** |
| 4 | **Shield Bash** | Protection | 10 s | Hits for **120%**, **stuns** for **1 s**, and **refreshes Guard** right away |
| 5 | **Oath of Blood** | Sacrifice | 16 s | The Justiciar **spends 20% of current HP**, and **every ally** gets a **ward** worth **100% of the HP spent** (150% before the 0.7 balance pass; the Penitent's share becomes healing) |
| 6 | **Hallowed Line** | Protection | 15 s | For **5 s**, **every ally in the front row** takes **−20% damage** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Stalwart** | Protection | Guard shields are **+30% stronger** |
| 2 | **Shared Burden** | Sacrifice | Mercy turns **25%** of damage taken into healing (instead of 15%), but the Justiciar takes **+10% damage** |
| 3 | **Vigilance** | Protection | Guard comes every **4 s** instead of 6 |
| 4 | **Aegis** (enemy map) | Protection | Blocks **one hit every 6 s** completely |
| 5 | **Blessed Vigor** (enemy map) | Protection | **+20% healing received** |
| 6 | **Retribution** | Protection | When a **Guard shield breaks**, the attacker takes **50% of physical power** as damage |

Brands is left to the Inquisitor. **Filled out to 6 + 6.**

### 8. Stalker (Umbra × Agi)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Vanish** | Shadow | 12 s | **Enters Blur right away**, so the next attack is guaranteed to come out of Blur |
| 2 | **Backstab** | Shadow | 8 s | Hits for **200%**. **Out of Blur**, it deals **double damage** (400%) |
| 3 | **Venom Blade** | Rot | 10 s | Hits for **100%**, and the target **bleeds** for **150%** over **6 s** (physical damage over time, separate from the Obsidian's Rot) |
| 4 | **Coup de Grâce** | Shadow | 14 s | Strikes the **lowest-HP enemy in either row**, but targets **a boss or Warden in execute range first**. Below **20% HP** the target **dies outright** (**30%** out of Blur). **Bosses and Wardens** die outright **below 8%** (**12%** out of Blur); above that it deals **300%**. A kill puts the Stalker in **Blur** |
| 5 | **Garrote** | Shadow | 12 s | Hits for **100%** and **silences** the target for **2 s** (**3 s** out of Blur) |
| 6 | **Shade Twin** | Summons | 18 s | A **shadow body double** appears in the **front row** for **6 s**. It **deals no damage**. **Every enemy must target it** while it stands. It has **40% of the Stalker's max HP**; if destroyed, the skill ends early |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Cloak and Dagger** | Shadow | **Every skill use** puts the Stalker in **Blur** when it finishes, guaranteed. The skill itself doesn't come out of Blur, but the next attack always does |
| 2 | **Assassin's Mark** | Shadow | Attacks **out of Blur** deal **+30% crit damage** |
| 3 | **Deep Shadows** | Shadow | **+5% Blur chance** |
| 4 | **Grievous Wounds** (enemy map) | Rot | Hits give the target **−30% healing received** for 4 s |
| 5 | **Dread Strikes** (enemy map) | Shadow | Crits inflict **Dread** (−10%) |
| 6 | **Killing Rhythm** | Shadow | Each **kill** **resets Vanish's cooldown** |

With Cloak and Dagger, Venom Blade → Backstab is a guaranteed out-of-Blur Backstab, and Killing Rhythm with Coup de Grâce can chain kills (both kept in Tuning 4). **Filled out to 6 + 6.**

### 9. Augur (Primal × Int)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Wrath of the Wild** | Primal (offense) | 8 s | Hits one enemy for **220%** magic damage. **After a positive result: +50%.** **After a negative result:** the target is cursed with **Ill Omen** (+20% damage taken) for **5 s**. Nothing extra after a mixed result |
| 2 | **Read the Omens** | Fate (foresight) | 12 s | **Shows the next result in advance** on the Augur's unit card and in the log. If it's **negative**, it **rerolls** it right away (once per use) |
| 3 | **Rejuvenate** | Wild regen | 16 s | The **whole party** regenerates **2% of max HP per second** for **6 s** |
| 4 | **Spin Again** | Fate | 18 s | **An extra spin right now.** It doesn't change when the regular spin comes |
| 5 | **Fateweave** | Fate | 14 s | **Links two enemies** (highest and lowest HP) for **6 s**: **30%** of the damage either one takes is **also dealt to the other** |
| 6 | **Wild Growth** | Wild regen | 10 s | **Heals** the lowest-HP ally for **120%** of magic power. If the **last result was positive**, they also get a **ward** worth **50%** |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Tempered Blessings** | Fate | **Mixed** results lose half their downside. *The Hunt Quickens* gives enemies only +15% haste, and *The Blood Price Is Paid* costs only 2.5% of max HP |
| 2 | **Quickened Wheel** | Fate | The wheel spins every **6 s** instead of 8 |
| 3 | **Echoing Omen** | Fate | Positive results are **+25% stronger**, and timed ones last **+2 s** |
| 4 | **Last Oath** (enemy map) | Fate | When an **ally falls**, the rest of the party heals **15%** |
| 5 | **Lucky Streak** | Fate | Every **3rd positive result** also triggers **a second random positive result** |
| 6 | **Hungry Stars** | Hunger | Each **spin** gives the Augur **+3% magic power**, stacking up to **10 times**, until the fight ends |

**Filled out to 6 + 6.**

### 10. Ironclad (Machina × Str)

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Magnet Field** | Machines instead of flesh | 14 s | For **4 s**, **every enemy must target the Ironclad**, and it takes **−50% damage** (R2, 0.7) |
| 2 | **Piston Slam** | Machines instead of flesh | 8 s | Hits for **150% + 20% per Pressure** held (350% at 10). It **doesn't spend** Pressure |
| 3 | **Steam Burst** | Machines instead of flesh | 12 s | Hits **every enemy in the front row** for **100%** and **gains 3 Pressure** (one of the exceptions to "Pressure comes from hits taken") |
| 4 | **Coolant Purge** | Machines instead of flesh | 14 s | **Removes all damage over time and control** from the Ironclad and **gains 3 Pressure**. If it's off cooldown, it **fires on its own** the moment the Ironclad is **stunned or silenced** |
| 5 | **Arm Cannon** | Guns | 10 s | Fires **3 shots** at **enemies in the back row** for **60%** each (no Heat) |
| 6 | **Overdrive Core** | Machines instead of flesh | 18 s | **Doubles current Pressure** (up to the maximum). If that fills it, the automatic spend fires right away |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Reinforced Frame** | Machines instead of flesh | Maximum Pressure **+5** (10 → 15) |
| 2 | **Redline** | Machines instead of flesh | Overclock lasts **9 s** instead of 6 |
| 3 | **Emergency Protocol** | Machines instead of flesh | Vent kicks in **below 60% HP** instead of 40% |
| 4 | **Piston Rhythm** (enemy map) | Machines instead of flesh | Every **4th basic attack** **can't be evaded** and deals **+50%** |
| 5 | **Unshakable** (enemy map) | Machines instead of flesh | **Control** on the Ironclad lasts **half as long** |
| 6 | **Heat Sink** | Machines instead of flesh | **Overclock** also gives **+20% armor** while it lasts |

Magnet Field overlaps with the Vanguards' Challenge on purpose: Challenge adds armor and some damage reduction, Magnet Field more damage reduction, and the hits build Pressure. Constructs is left to the Rustmancer. **Filled out to 6 + 6.**

### 11. Penitent (Devotion × Agi)

Every skill interacts with **missing HP** (always a % of max HP). The gimmick's +2% damage per 1% missing applies on top. Since 0.7 (step 5 a) every effect counts missing HP **double** and reaches its maximum at **40%** missing; before, at 80%.

**Actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 1 | **Lash of Penance** | Sacrifice | 6 s | Hits one enemy for **150%** (120% before 0.7, R1 a). **Below 50% HP**, it strikes a **second time** |
| 2 | **Absolution** | Protection (self-heal) | 14 s | Heals him for **10% of max HP, plus 1% for every 1% of HP missing** (50% at 40% missing) |
| 3 | **Martyrdom** | Sacrifice (control) | 14 s | Costs **an extra 20% of current HP**, then **stuns every enemy in the front row** for **0.5 s, plus 0.05 s for every 1% of HP missing** (2.5 s at 40% missing). No damage. A boss or Warden stunned by it is **immune to Martyrdom's stun for 8 s** |
| 4 | **Bloodletting** | Sacrifice | 8 s | Hits for **125%** (100% before 0.7, R1 a). The target **bleeds** for **50%, plus 4% for every 1% of his HP missing**, over **5 s** (210% at 40% missing) |
| 5 | **Shared Suffering** | Sacrifice | 14 s | **Links him to one enemy** for **6 s**: a share of the damage **he** takes (not his Blood offering costs) is also dealt to that enemy, equal to **his missing HP %**, up to 40% |
| 6 | **Mark of Contrition** | Brands | 12 s | **Marks one enemy** for **6 s**: it takes **+0.5% damage from every source for every 1% of his HP missing** (+20% at 40%). Not an Inquisitor Brand: no stacks, no ignition |

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Sanguine Grace** | Sacrifice | Skill hits **heal** him for a share of the damage dealt **equal to half his missing HP %** (20% lifesteal at 40% missing) |
| 2 | **Last Rites** | Protection | He takes **−0.8% damage for every 1% of HP missing** (−32% at 40% missing) |
| 3 | **Fervor** | Sacrifice | Skill cooldowns get **0.5% shorter for every 1% of HP missing** (−20% at 40% missing) |
| 4 | **Defiance** (enemy map) | Sacrifice | After being **controlled**, he gets **+10% damage, plus 0.5% for every 1% of HP missing**, for **4 s** (+30% at 40%) |
| 5 | **Undying Faith** | Protection | **+1% healing received for every 1% of HP missing** (+40% at 40%) |
| 6 | **Resurrection** | Sacrifice | When he **falls**, a chance to **rise again** at **20% HP**, **once per fight**. The chance is **5%, plus 1% for every 10% of max HP paid in Blood offering** this fight (Martyrdom's extra cost counts), up to **25%** |

There's no hard safety net (no "survive at 1 HP"); Resurrection is a chance, not a guarantee. **Filled out to 6 + 6.**

### 12. Marrow (Umbra × Int)

**Actives** (the summons)

| # | Skill | Cooldown | HP | Attack |
|---|---|---|---|---|
| 1 | **Raise Zombie** | 5 s, **1 Soul** | **8.4%** of the Marrow's max HP | A slam for **17%** magic damage. **Enemies target zombies more often** than the party's front row |
| 2 | **Summon Wraith** | 6 s, **1 Soul** | **4.2%** | A spirit bolt for **29.8%** magic damage that **can't be evaded** and **slows** the target by **10%** for 3 s |
| 3 | **Raise Skeleton Archer** | 6 s, **1 Soul** | **3.1%** | A shot for **25.5%** magic damage that **reaches the enemy back row** and aims at the **lowest-HP enemy** |

**More actives**

| # | Skill | Strand | Cooldown | Effect |
|---|---|---|---|---|
| 4 | **Raise Abomination** | Summons | 15 s, **2 Souls** | A huge summon in the **front row** that **takes up 2 summon spots**. It has **21% of her max HP**, and its slam hits **every enemy in the front row** for **25.5%** magic damage. It's an area attack, so it **can't be evaded** (V5 a) |
| 5 | **Dark Pact** | Summons | 16 s | **Sacrifices the weakest summon**: **every ally** heals for **30% of its remaining HP**. Counts as **destroyed** (Corpse Explosion triggers) |
| 6 | **Ossuary Shield** | Summons | 15 s | For **6 s**, **all her summons** take **−25% damage** and each gets a **ward** worth **90% of her magic power** (60% before 0.7, step 4b) |

- At the cap she **waits** for a summon to fall, so Souls aren't spent on replacing healthy ones (0.7; before, the oldest was replaced). A crumbling summon doesn't trigger Corpse Explosion.
- At the cap, the Abomination replaces the 2 oldest summons.

**Passives**

| # | Skill | Strand | Effect |
|---|---|---|---|
| 1 | **Grave Ward** | Summons | Each new summon starts with a **ward** worth **26.3% of the Marrow's ward** (8.8% before 0.7, step 4b) |
| 2 | **Corpse Explosion** | Summons | When a summon is **destroyed**, it bursts for **100%** magic damage on **every enemy in the front row**. These kills count as the Marrow's, not as summon kills, so they don't feed Harvest |
| 3 | **Reaper's Due** | Summons | The Harvest maximum goes up by **5** (10 → 15 kills, +75%) |
| 4 | **Bone Splinter** (enemy map) | Summons | When a **Zombie** takes a **crit**, it **splits off a small copy** (**30% of its HP**, once per Zombie). The copy ignores the cap |
| 5 | **Shadow Veil** | Shadow | Summons get **+20% evasion rating** |
| 6 | **Necrotic Bond** | Summons | The Marrow takes **−5% damage for each summon** standing, up to **−15%** (Bone Splinter copies count, but not past the cap) |

**Filled out to 6 + 6.**

## Later

- ~~Fill each character's domain skills out to 6 actives and 6 passives.~~ Done 2026-12-14 (180 skills in total).
- **Enemy map:** the fill-out gives each enemy mechanic from [regions.md](regions.md) a **player version** or a **soft counter**. These 20 skills are placed first (1–2 per character); the remaining slots are filled the normal way.

| Character | Map skills | Kind | Answers |
|---|---|---|---|
| Ravager | **Alpha:** allies get **+5% damage** while the Ravager is above 50% HP | Passive | Alpha elites |
| Pistoleer | **Tracer Rounds:** shots can hit **untargetable** enemies | Passive | Wailing Spirit, Flicker |
| Pistoleer | **Hunter's Eye:** the target loses **30% evasion rating** for 5 s | Active | Gazer, Umbral, Nightbow |
| Inquisitor | **Brand of Purity:** removes damage over time and control from one ally, and heals them (the cleanse) | Active | Lowmere, Mark of the Grave, silences and stuns |
| Inquisitor | **Toll of Silence:** adds **+2 s** to enemy skills on cooldown | Active | Bell-Ringer |
| Obsidian | **Final Rot:** enemies that die with Rot **can't be raised or reassemble** | Passive | Slag Golem, Gravedigger, Hollow King |
| Obsidian | **Blight:** Rot also lowers max HP by **1% per stack** | Passive | Withering |
| Wildwalker | **Pack Tactics:** **+5% damage** for each ally | Passive | Packwolf |
| Wildwalker | **Thick Fur** (Bear): crits against the Wildwalker do **half their extra damage** | Passive | Veil Hulk |
| Rustmancer | **Bulwark Protocol:** while an automaton stands, the front row gets **+10% armor** | Passive | Wallwright |
| Rustmancer | **Self-Assembly:** an automaton **reassembles once** at **30% HP** | Passive | Slag Golem |
| Justiciar | **Aegis:** blocks **one hit every 6 s** | Passive | Bone Knight |
| Justiciar | **Blessed Vigor:** **+20% healing received** | Passive | Hollowmarch, Ghoul |
| Stalker | **Grievous Wounds:** hits give the target **−30% healing** | Passive | Ghoul, Moss Shambler, Lich Drain |
| Stalker | **Dread Strikes:** crits inflict **Dread** (−10%) | Passive | Gloomfang |
| Augur | **Last Oath:** when an ally falls, the rest heal **15%** | Passive | Martyr |
| Ironclad | **Piston Rhythm:** every 4th basic attack **can't be evaded** and deals **+50%** | Passive | Mauler |
| Ironclad | **Unshakable:** control on the Ironclad lasts **half as long** | Passive | Boar, Judgment, Unyielding |
| Penitent | **Defiance:** after being controlled, **+10% damage, plus 0.25% for every 1% of HP missing**, for 4 s | Passive | Wrathguard |
| Marrow | **Bone Splinter:** when a Zombie takes a **crit**, it splits off a small copy | Passive | Mirror Shade |
