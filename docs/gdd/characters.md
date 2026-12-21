# Characters

## Cast

- **12 characters** = 3 classes × 4 domains. Each pairing of a class and a domain exists exactly once.
- Each character's domain is **fixed**: their blessing is part of who they are.
- **4 go into the maze per run.** The party is locked at camp when the run starts. Gear can change at any time.
- Nobody dies permanently. A fall sends the party back to camp, and characters keep levels, skills and gear.

|            | Primal | Machina | Devotion | Umbra |
|------------|-------|-------|-------|-------|
| **Vanguard** | Ravager | Ironclad | Justiciar | Obsidian |
| **Skirmisher** | Wildwalker | Pistoleer | Penitent | Stalker |
| **Adept** | Augur | Rustmancer | Inquisitor | Marrow |

| # | Character | Class × domain | Name | Pronoun | God | Default row |
|---|---|---|---|---|---|---|
| 1 | Ravager | Vanguard × Primal | Batu | he | Artio | front |
| 2 | Pistoleer | Skirmisher × Machina | Kiriko | she | Ptah | back |
| 3 | Inquisitor | Adept × Devotion | Tarnished | he | Amaterasu | back |
| 4 | Obsidian | Vanguard × Umbra | Morrigan | she | Chernobog | front |
| 5 | Wildwalker | Skirmisher × Primal | Hamr | it | Veles | front |
| 6 | Rustmancer | Adept × Machina | Hephaion | he | Kothar-wa-Khasis | back |
| 7 | Justiciar | Vanguard × Devotion | Mei-Lan | she | Nanshe | front |
| 8 | Stalker | Skirmisher × Umbra | Nyx | they | Chhaya | front |
| 9 | Augur | Adept × Primal | Bhagya | they | Vayu | back |
| 10 | Ironclad | Vanguard × Machina | 6-0L3M-9 | it | Tvashtar | front |
| 11 | Penitent | Skirmisher × Devotion | Ashur | he | Pangu | front |
| 12 | Marrow | Adept × Umbra | Arang | she | Mictecacihuatl | back |

The name shows in the Party pane; the god on the character sheet under the domain. Starting gear is in the content files. Who the gods are, and each character's backstory and story beats, are in [narrative.md](narrative.md).

## Classes

| Class | Main attribute | Role sketch |
|---|---|---|
| Vanguard | Str | Heavy melee, natural front-liner |
| Skirmisher | Agi | Fast hits, ranged or light melee, works from either row |
| Adept | Int | Casters and support, natural back-liner |

**Vit** is shared by all classes and is the survival stat.

## Domains

- The 4 domains are **Devotion, Umbra, Machina and Primal**. A domain is a kind of power that **3 gods share** (see [narrative.md](narrative.md#the-domains-and-their-gods)).
- A domain gives a **playstyle twist** in two ways:
  - **A passive gimmick** that combines the domain with the class's attribute, unique to each of the 12 characters.
  - **Domain skills:** each character has their own **6 active and 6 passive** domain skills, on top of the class skills (see [skills.md](skills.md#domain-skills)).
- A twist is **fixed**: it doesn't grow over the game. Growth comes from levels, skill slots and gear.
- There's **no bonus for party makeup**: no reward for stacking one domain or for mixing all four.
- **Domains matter in the maze too.** Shrines and events check which domains' followers are in the party (see [maze.md](maze.md)).

### Strands

Each domain has several **strands**: sub-themes its passives and skills draw on. Each follower's gimmick is built on one strand; a domain's skills can draw on all of them.

| Domain | Strands |
|---|---|
| **Devotion** | **Protection:** ward for allies, guarding, heals · **Sacrifice:** spends its own HP or ward for power · **Brands:** stacking damage and control brands on enemies, and support brands on allies, ignited for a burst |
| **Umbra** | **Shadow:** evasion feeds crits · **Rot:** curses and damage over time that spread · **Summons:** ghosts and ghouls |
| **Machina** | **Constructs:** turrets and automatons · **Dual-wielded guns** · **Machines instead of flesh** |
| **Primal** | **Hunger:** stacks that build up during a fight · **Beasts:** companions and shapeshifting · **Wild regen:** heavy regeneration, stronger at low HP (skills only) · **Fate:** manipulating fate |

|            | Primal | Machina | Devotion | Umbra |
|---|---|---|---|---|
| **Str** | Hunger | Machines instead of flesh | Protection | Rot |
| **Agi** | Beasts | Guns | Sacrifice | Shadow |
| **Int** | Fate | Constructs | Brands | Summons |

## Gimmicks

Per-character balance multipliers (`dmg`, `hp`, `power`) are listed once, under [Balance](#balance). Each character's domain skills draw on all of their domain's strands (see [skills.md](skills.md#domain-skills)).

### 1. Ravager: Hunger

- Gains **1 Hunger** each time he **deals a hit**, up to **10 stacks**. Each stack gives **+3% physical power**.
- The passive only builds Hunger. **Certain Primal skills spend it** for bigger effects.
- Stacks **reset at the start of every fight**.
- **Str tie-in:** every **20 Str** adds **+0.5%** to the bonus per stack (at 60 Str a full 10 stacks give +45%).

**Role:** an attacker who starts slow in every fight, builds up by hitting, and picks when to spend Hunger on a Primal skill.

### 2. Pistoleer: Twin Barrels

- Fights with a **gun in each hand**. Other Agi characters can use one gun in the mainhand; only the Pistoleer can **dual-wield** them (see [items-economy.md](items-economy.md#guns)).
- The **basic attack fires both guns**: 2 shots, each doing **60% damage** and rolling crit on its own. Guns are ranged: full damage from either row.
- **Without a gun in each hand**, the basic attack is a normal one (no shots, no Heat). Skill shots still add Heat and Steady Aim, and a jam still stops the basic attack.
- **Heat:** each shot adds **1 Heat**, which never cools on its own. At **10 Heat** (5 attacks) the guns **jam** for **3 s**: the basic attack stops, skills keep working, and Heat resets to 0.
- **Steady Aim:** each shot that **hits** adds **+4% crit chance** until the next jam (up to +40% a cycle).
- **Agi tie-in, Covering Fire:** enemies she hits deal **−3% damage** for **3 s**, for every **20 Agi**.
- Heat and Steady Aim **reset at the start of every fight**. **Cooldown Cycle** clears Heat without a jam.

**Role:** ranged damage from either row in short, sharp waves: it peaks just before a jam, then drops back to zero.

### 3. Inquisitor: Sacred Brand

- **Brands are skills.** Only Brand skills put Brands on targets; the basic attack doesn't. Each Brand skill has its own type:
  - **Damage brands** and **control brands** go on **enemies** and **stack up to 3 times** per type.
  - **Support brands** go on **allies** and **don't stack**: each ally carries at most one of each type.
- Brands have an **ongoing effect** while they stay on the target, and one target can carry several types. They last **10 s**; each new cast resets the timer.
- **Ignition:** Brands never ignite on their own. A **built-in ignite skill** (cooldown **6 s**, no slot) spends the Brands on **the enemy with the most stacks** for a burst based on type and stacks. **If an ally with a support brand is below 50% HP**, it ignites that ally's brand instead.
- **Bosses and Wardens** take control for the **full duration**, then are **immune to that brand type for 8 s** after it ignites on them (the general stun rule is in [combat.md](combat.md#stacking-limits)).
- **Int tie-in:** every **20 Int** makes brand effects **+10% stronger** (or longer, for timed effects).

**Role:** a back-row caster who lays Brands on both sides and picks the moment to ignite them. The equipped Brand skills decide the mix of damage, control and support.

### 4. Obsidian: Black Rot

- Each of her hits (basic attack and skills) puts **1 Rot** on the target, up to **5 stacks**. Stacks last **8 s**; each new hit resets the timer.
- **Damage over time:** Rot is a **curse that deals magic damage** (magic resistance reduces it): **6% of her physical power per second** per stack.
- **Curse:** a rotting enemy deals **−1.5% damage per stack**.
- **Spread:** every **5th hit** she lands on the same enemy spreads **1 Rot to every other enemy**. The count per enemy lasts the whole fight.
- **Str tie-in:** for every **20 Str**, **+2% armor per rotting enemy** (60 Str and 5 rotting enemies: +30%).

**Role:** a front-liner who wears down whole groups and gets tougher the more enemies are rotting. "Cursed knight" is flavor only.

### 5. Wildwalker: Wild Shape

- **Beast forms are skills**, each with its own cooldown:
  - **Bear:** a tankier bruiser. Moves it to the front row.
  - **Wolf:** a swift jumper whose attacks **reach the enemy back row** (its bite prefers the back row). Keeps its row.
  - **Stag:** a spellcaster whose spells scale from **Int**. Moves it to the back row.
- A form skill **shifts** it into that form until the next shift. Each form changes the **basic attack** and gives its own bonuses (see [skills.md](skills.md#5-wildwalker-primal--agi)).
- **Return:** a **built-in skill** (no slot, **8 s** cooldown) back to human form. The AI uses it only with Regrowth equipped and below **50% HP**.
- Every fight **starts in human form**, where basic attacks hit for **140%**.
- **Pounce:** the **first hit after shifting into Wolf** is a **guaranteed crit**.
- **Agi tie-in:** every **20 Agi** gives **−3% cooldown on form skills**, plus by form: **Bear** takes **−3% damage**, **Wolf** heals for **3% of the damage it deals**, **Stag** gets **+6 magic power**.

**Role:** set by the forms equipped: the Bear holds the front, the Wolf dives for casters, the Stag casts from the back. Its preset is Agi, so the Stag stays weak until points go into Int.

### 6. Rustmancer: Scrapcraft

- **Constructs are skills**, of two kinds. **Enemies can target both**:
  - **Turrets** are **back-row units** that last **15 s** unless destroyed.
  - **Automatons** are **front-row units** that last until destroyed.
- At most **5 constructs** at once. They fall apart at the end of a fight and don't count as party members.
- **Parts:** construct skills cost Parts (turrets **1**, the Iron Sentinel **2**). He starts each fight with **3**, gains **1 every 24 s**, and holds up to **6**.
- **Saving up:** skills fire in slot order. If an earlier construct skill is ready but too expensive, the later ones wait. The same goes for the Marrow's Souls.
- **Salvage:** whenever one of his **4 build skills'** constructs (Bolt Turret, Iron Sentinel, Flame Turret, Mender Drone) **falls apart** (destroyed, detonated or timed out), it gives back **a quarter of its cost**.
- **Stats:** a turret has **50%** of his max HP and an automaton **150%**, plus **2 ×** his magic power. Armor and resistance are **10** (turrets) or **40** (automatons) × the depth factor. Each new construct starts with a ward of **8.8% of his ward**. Construct HP and ward are then × **0.175** and their attacks × **0.5** (`tuning.summons`; [skills.md](skills.md) has the results). The Flame Turret's burn is **40% of magic power over 4 s**.
- Constructs show as **smaller cards** in the formation, with a ring for a turret's time left.

**Role:** a back-row engineer who fills the field: automatons hold the front, turrets add damage from behind, and both soak attacks meant for the party.

### 7. Justiciar: Oath of Guard

- **Guard:** every **6 s** (first at **1 s**), the **ally with the lowest HP %** gets a **ward shield** worth **40% of her physical power**. A new shield replaces the old one and lasts until it breaks or the fight ends. It shows as a chip on the ally's card.
- **Mercy:** **15%** of the damage she takes (ward included) heals the **ally with the lowest HP %**. HP she spends on **Oath of Blood** doesn't count.
- **Str tie-in:** the shields scale from physical power.

**Role:** a front-line protector who takes the hits and turns them into healing and shields for whoever is worst off.

### 8. Stalker: Blur

- **Each attack** (basic or skill) has a **15% chance**, rolled once after it lands, to put them in **Blur**.
- **In Blur**, enemies **can't target** them: area attacks that **pick targets** and enemy marks and debuffs that pick a party member skip them; attacks that **sweep a whole row** still hit.
- **Out of Blur:** the next attack leaves Blur with **+50% crit chance** and **reaches the enemy back row** at full melee damage; every hit of it counts. Blur lasts until that attack, or at most **3 s**, and shows as a chip with its time left.
- **Agi tie-in:** every **20 Agi** adds **+2% Blur chance**. **Smoke:** entering Blur gives the **whole party +10% evasion rating** for **3 s**, per 20 Agi.

**Role:** a **melee assassin** in the front row who slips out of reach, then strikes from Blur, often at casters and archers. Past 100% crit chance, the bonus turns into overcrits.

### 9. Augur: Wheel of Fate

Every **8 s** (first at 8 s), the Augur **spins the wheel**. The next result is rolled in advance (that's what Read the Omens shows). The log and the Augur's card show the result (a wheel chip; a foreseen next result is an eye chip).

| # | Result | Kind | Effect |
|---|---|---|---|
| 1 | **Fortune Smiles** | Positive | The party gets **+20% crit chance** for 5 s |
| 2 | **The Wild Blooms** | Positive | The party **heals** for **60% of the Augur's magic power** |
| 3 | **The Stars Shelter** | Positive | Each ally gets a **ward shield** worth **80% of the Augur's magic power** |
| 4 | **Doom Is Spoken** | Positive | The **lowest-HP enemy** takes magic damage of **200% of the Augur's magic power** |
| 5 | **The Hunt Quickens** | Mixed | **Everyone** (party and enemies) gets **+30% haste** for 5 s |
| 6 | **The Blood Price Is Paid** | Mixed | The party gets **+30% damage** for 5 s but **loses 5% of max HP** (stops at 1 HP) |
| 7 | **The Crow Calls** | Negative | The party gets **−15% crit chance** for 5 s |
| 8 | **The Omen Devours Itself** | Negative | The **next spin is lost** (16 s of silence) |

- **Int tie-in:** results 2–4 scale from magic power. The flat ones (1, 5, 6, 7) don't; they're about timing.
- **Manipulating fate:** certain Primal skills **see the next result** and **reroll** it (see [skills.md](skills.md#9-augur-primal--int)).

**Role:** a back-row gambler. On average the wheel helps, and their skills push the odds further.

### 10. Ironclad: Iron Body

- **Not flesh:** healing on it is only **50% effective**, and it gets **no regen trickle** in fights.
- **Iron plating:** **+20% armor**.
- **Pressure:** each enemy hit that **lands** on it builds **1 Pressure**, up to **10**, shown as a chip. At full Pressure it's spent **automatically**:
  - **Vent**, if **below 40% HP**: repairs **4.5% of max HP per Pressure**. Repair isn't healing, so neither the 50% rule nor Hollowmarch's −30% applies.
  - **Overclock**, otherwise: for **6 s**, **+4% haste and +4% physical power per Pressure**, capped at **+50%** each.
- Pressure **resets at the start of every fight**.
- **Str tie-in:** every **20 Str** adds **+0.5%** per Pressure to both Vent and Overclock.

**Role:** a front-line brute who welcomes hits: every blow becomes repair or a burst of power, depending on how hurt it is.

### 11. Penitent: Mortification

- **No ward, ever.** Ward from allies (Guard, *The Stars Shelter*, Sheltering Oath) becomes **healing** 1 to 1; his own ward from Int becomes **max HP** (+3 per Int).
- **Blood offering:** each **skill** costs **10% of his current HP**, paid when used. It can never kill him, and it isn't damage (no Mercy, Shared Suffering or Judgment).
- **Strength through suffering:** his basic attack and skills deal **+2% damage per 1% of HP missing**, up to **+80% at 40% missing**. Every effect that counts his missing HP is full at 40% missing; missing HP shows as a chip.
- **The passive itself doesn't heal.** His self-heals come from his skills (Absolution, Sanguine Grace); other healing works normally.
- **Agi tie-in:** per **20 Agi**, **+2% evasion rating** and **−0.75% damage taken** for every whole **5% of HP missing**, up to 40%.

**Role:** a fast, risky damage dealer who bleeds to power his skills, strongest and hardest to hit at 40% missing, and pulls himself back up with his own skills.

### 12. Marrow: Bone Harvest

- **Summons are skills**: **Zombies** (front, tanks), **Wraiths** (back, casters) and **Skeleton archers** (back, snipers that **reach the enemy back row**), plus the **Abomination**.
- At most **5 summons**. At the cap she **waits** for one to fall, except the Abomination, which makes the oldest crumble (no Corpse Explosion). All crumble at the end of a fight. Enemies can target them; they don't count as party members.
- **Undead:** summons **can't be healed**. Ward shields still work.
- **Souls:** summon skills cost **1** Soul (the Abomination **2**). She starts each fight with **3**, gains **1 per enemy that dies** (whoever kills it), and holds up to **6**.
- **Harvest:** each enemy **killed by a summon** gives the **whole summon group** **+5% damage and +5% max HP**, up to **10 kills**. It also covers summons raised later that fight and resets when it ends; shown as a chip on the Marrow.
- **Stats:** HP is a share of her max HP **plus 2 × her magic power**, and their hits are magic. Zombie **80%** HP, slam 40%, drawn twice as often by enemies; Wraith **40%**, bolt 70% and a 10% slow; Skeleton Archer **30%**, 60% on the lowest-HP enemy in either row; Abomination **200%**, 60% on the enemy front row, takes **2 spots**. Then HP and ward × **0.175**, attacks × **0.5** (`tuning.summons`), and hers again HP × **0.6**, damage × **0.85**.
- **Int tie-in:** summon HP and damage scale from **magic power**.

**Role:** a back-row necromancer whose squad snowballs once it lands kills, but losses can't be patched up, only replaced.

## Attributes

| Attribute | Gives | Per point |
|---|---|---|
| Str | Physical power, armor | +2 physical power, +1 armor |
| Agi | Crit chance and damage, evasion, accuracy | +2% crit chance, +1% crit damage, +4 evasion rating, +1 accuracy |
| Int | Magic power, ward | +2 magic power, +3 ward |
| Vit | Max HP, regen | +10 max HP, +0.5% regen |

- **Starting values:** about 100 HP, 10 in each attribute, and about 15 in the class's main attribute.
- **Ward** is a shield: each character starts every fight with their own, sized by their Int, which absorbs damage before HP.
- **Regen** is a small trickle during fights plus recovery between fights.
- **Haste** (faster cooldowns) and **magic resistance** come only from gear and skills. Armor doesn't reduce magic damage.
- **No main-attribute damage bonus.** Str powers physical damage and Int magic damage; Agi characters get theirs from crit, weapons and skills.

## Number scale

- **Numbers start small and grow slowly**, mostly through **percentages**. Tens of thousands late in the game is fine; no K/M suffixes.
- **Armor** is a ratio scaled by depth, so old armor loses value deeper (see [combat.md](combat.md#armor-and-evasion)).
- **Crit chance has no cap.** Past 100% the extra rolls an **overcrit**, past 200% a **red crit** (see [combat.md](combat.md#damage-formula)).
- **Evasion has no cap**, but enemy accuracy grows with depth (a ratio, so never 100%), and some attacks **can't be evaded**: boss slams, area attacks and spells.

## Balance

- **Philosophy (designer):** assume every party has **at least one character of each attribute**. Balance is about **how much a character contributes to a fight**; a character can be weak in one area and make up for it with utility or damage. Even single-attribute parties and equal damage shares are **not** goals.
- **Measure:** how much stronger a Warden the party beats with the character than without, over parties with every attribute (`npm run balance -- --contribution`, split into damage and everything else).
- **Goal:** at level 35, with each character's best build found, the strongest contributes at most **1.2 times** the weakest; every character adds about **+33% to +39%**. The 0.7 pass reached +34% to +38% (**1.09–1.10 times**), with domain skills in **44 of 72** best-build slots (goal 60–70%).
- **Per-character multipliers** (`tuning.hero.characters`): `dmg` × all damage dealt, `hp` × max HP, `power` × physical and magic power (so also heals, wards, shields and summons that scale from it), `heal` × their own Mend. To be revisited before 1.0 (see [ROADMAP.md](../ROADMAP.md#10-release)).

| Character | dmg | hp | power | Other |
|---|---|---|---|---|
| Ravager | ×1.15 | | | |
| Pistoleer | ×1.1 | | | |
| Inquisitor | | | ×0.6 | Mend and ignited support brands ×0.3 |
| Wildwalker | ×1.3 | | | |
| Rustmancer | | | ×0.75 | Mend ×0.3 |
| Justiciar | | | ×0.8 | |
| Stalker | ×0.75 | | | |
| Augur | | | ×0.65 | |
| Ironclad | | ×1.3 | | |
| Penitent | ×0.7 | | | takes 5% less |
| Marrow | | | ×0.55 | Mend ×0.5; summons as above |

## Levels

- **The roster shares one level.** Bench characters get the party's full XP. Levels are **uncapped**.
- **Each level gives 4 points:** **+1** in the class's main attribute and **+1 Vit** (both fixed), plus **2 free points**.
- **XP curve:** XP to next level = 50 × level^1.2, and past level 10 also × (level ÷ 10)³ (level 20 costs 8 times the gentle curve, level 30 27 times). XP comes **per won fight**: **Fight 150, Elite 300, Boss 600, Warden 1,500**, each × the depth factor, so going deeper is the fast way to level.
- **Pacing target:** about **level 9** by the first fall (about 5 minutes). Every level-up stops the game, even early: the first session is meant to be hands-on.
- **Spending points:** each character has a **spend preset**. The active 4 can spend manually at the level-up stop (see [maze.md](maze.md#decision-stops)); bench characters use their presets.
- **Respec** at camp: the **first is free**, then **10 × roster level** Gold, except one free respec each time a skill slot opens.
- **Active skill slots** open at levels **1, 5, 15 and 30**; **passive slots** at **10, 20 and 40** (see [combat.md](combat.md#slots)).

## Starting roster

- You start with **3 characters**: Ravager (Str/Primal), Pistoleer (Agi/Machina), Inquisitor (Int/Devotion).
- The **4th** is the Obsidian (Umbra's Str follower): the Umbra shrine's first level is cheap enough to buy after run 1, so the first full party has all 4 domains.
- The other 8 unlock in a fixed order per shrine (see [camp.md](camp.md#unlock-order)).
