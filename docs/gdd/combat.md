# Combat

## Model

- **Real-time with cooldowns.** Each unit has a basic attack and equipped skills, each on its own timer. Cooldowns get shorter only through **haste**. Every cooldown cut (haste affixes, skills, gimmicks such as Salvage or Fervor) counts as haste (see [Stacking limits](#stacking-limits)).
- Fights are fully automatic. You shape them beforehand with formation, skills, gear and attribute points.

## Formation

- **Two rows, split freely.** You can put any number of the 4 in front or in back.
- The **front row** takes most enemy attacks and is where melee does full damage.
- The **back row** is attacked less but does reduced melee damage. Ranged attacks and spells work from either row.
- **Changing rows during a fight:** party members normally keep their formation row. Some skills move them (for example, the Wildwalker's Bear and Stag forms), and they stay in the new row until something moves them again.
- **Enemy rows:** enemies also stand in front and back rows. Their casters and archers stand in back. Attacks mostly hit the front row, unless a skill reaches past it (for example, the Wildwalker's Wolf form).
- Targeting weights and the melee penalty: see [Targeting](#targeting).

## Skills

- Every unit has an automatic **basic attack**.

### Skill pools

- Each character's pool has **two halves**:
  - **Class skills**, shared by the class's 4 followers: **6 active and 6 passive**.
  - **Domain skills**, belonging to that character only: **6 active and 6 passive**.
- **Built-in skills** granted by a gimmick (the Inquisitor's ignite, the Wildwalker's Return) come on top and don't use slots (see [characters.md](characters.md#gimmicks)).
- **Every skill in the pool is available from the start.** Only the slots limit what's equipped.
- Skills are **fixed**: they have no ranks. They grow only through attributes and gear.

### Slots

- **Active slots** open at levels **1, 5, 15 and 30** (4 at most).
- **Passive slots** are **separate** and open at levels **10, 20 and 40** (3 at most).
- Each new slot of either kind gives a free respec (see [characters.md](characters.md#levels)).

### Skill use

Starting values (ES a, from the 0.1 build), to adjust in play. Fights are automatic, so each skill follows these rules.

- **Fight start:** equipped skills start at **30%** of their cooldown, built-in skills at **50%**.
- **One skill at a time:** a unit uses at most **one skill per step** (100 ms), checking its slots **in order**. Put the skill you want first in the first slot.
- A skill with no valid target or nothing to do waits, and doesn't spend its cooldown.
- **Skills that wait for a condition:**
  - **Devour, Thrash and Rampage** wait for **80%** of maximum Hunger.
  - **Ignite** (Inquisitor) waits for an enemy with **2 or more** brand stacks, or an ally below 50% HP with a support brand.
  - **Mend** waits for an ally below **80%** HP.
  - **Brand of Purity** waits for an ally with damage over time or control on them, or below **70%** HP.
  - **Cooldown Cycle** waits for **6 Heat**.
- **Targets the skill text doesn't name:** **Expose** and **Long Shot** pick the enemy with the **most HP**. **Omen of the Kill** picks the **lowest HP %**. **Hush** prefers an enemy that has skills.

### Design order

- **Class skills** are designed at the full **6 + 6** from the start (36 in total).
- **Domain skills** were designed as a first set of **3 + 3** per character, then filled out to **6 + 6** (180 skills in total), with part of the fill-out answering enemy mechanics (see [skills.md](skills.md#later)).
- The skills themselves are in [skills.md](skills.md).
- Equipped skills can be changed at camp, and during a run outside fights (see [Changes during a run](#changes-during-a-run)).

## Changes during a run

| Can change | At camp | In the maze, outside fights | During a fight |
|---|---|---|---|
| Party members | ✓ | — | — |
| Gear | ✓ | ✓ | ✓ (takes effect after the fight) |
| Equipped skills | ✓ | ✓ | — |
| Formation | ✓ | ✓ | — |
| Attribute points | ✓ (respec, for a cost) | At level-up stops only | — |

- **Gear changed during a fight** moves at once (in the Pack and on the character sheet), but the fight goes on with the gear each character started it with; the new gear counts from the next fight.
- **Opening a character's slider during a run pauses the maze** until you close it. The Codex and Save panels don't pause it.
- Changes take effect as soon as you close the slider.
- **During a fight**, opening a slider pauses the fight too, but the slider is **read-only**. You can look, but you can't change anything until the fight is over.

## HP and attrition

- **HP carries over between fights** and **partly regenerates** after each one. The regen amount scales with Vit and the Quartermaster.
- Vit's regen also gives a **small trickle during fights**.
- **Ward** (from Int) is each character's own shield. It is refilled at the start of each fight and absorbs damage before HP.
- **Armor** reduces physical damage only. The party's **magic resistance** comes only from gear affixes; enemies have it by role (see Base stats).
- **Recovery** (Tuning 6, starting values):
  - **After each fight:** heal **10% of max HP + the Vit regen %** (+0.5% per Vit point), plus the Quartermaster bonus.
  - Members who fell in a fight the party **won** get back up with this heal. They sit out only the rest of that fight.
  - **Rest node:** heal **40%** of max HP.
  - **In-fight trickle:** **a tenth** of the Vit regen % per second.
- **Falls come at Wardens** (K6 a, 0.7). The party recovers enough between fights that Fights, Elites and bosses are rarely lost, so each Warden is the test of the run. (Was: "a fall is usually the end of a slow decline".)

## Damage formula

Starting values (Tuning 1), to adjust in play. Each hit goes through these steps in order:

1. **Base:** physical = **weapon damage + physical power**. Magic = **magic power + wand or staff damage** (V2 a; a focus in the offhand adds magic power). Healing, ward, damage over time and effects that don't come from the weapon (the Augur's wheel, Ignite, Antler Bolt, constructs, summons) use **magic power alone**.
2. **Skill %:** base × the skill's %. A basic attack is **100%**.
3. **Bonuses:** two pools that multiply together.
   - **The user's** "+X% damage" bonuses (Hunger, Overclock, Alpha…) **add together**.
   - **The target's** "takes +X%" effects (Ill Omen, Mark of Contrition…) **add together**.
4. **Crit:** **×1.5**, and "+crit damage" adds to the 1.5. Crits come in **tiers** (K3, 0.7): each full 100% of crit chance is a sure tier, and the rest is the chance of the next. Each tier **adds the extra damage again**: crit ×1.5, **overcrit** ×2 (past 100%), **red crit** ×2.5 (past 200%), and +0.5 for every tier above, without a cap. (Before 0.7 an overcrit multiplied twice, ×2.25; with Agi scaling that ran away late.) **"Half the extra damage of crits"** (Veil Hulk, Thick Fur, Shroud of the Unseen) takes its share off the extra damage of every tier, crit damage bonuses included.
5. **Mitigation:** armor against physical, **magic resistance against magic**. Both use the same ratio: value / (value + K × depth factor), with the same K.
6. **Variance:** **±10%**.

Example at level 1: 15 Str gives 30 physical power. With a 10-damage weapon, Cleave does (10 + 30) × 120% = **48** to each front-row enemy before armor.

## Armor and evasion

Starting values (Tuning 2), to adjust in play.

- **Depth factor = 1 + 1 × (tier − 1)**, which is the tier number: the same steps as enemy stats (FA b; was 1 + 0.5 × (tier − 1)).
- **Armor and magic resistance:** reduction = value / (value + **100** × depth factor). Example: 40 armor gives −29% in tier 1, and 150 armor gives −23% in tier 5.
- **Evasion:** evade chance = evasion rating / (evasion rating + the attacker's accuracy). **No hard cap**; the ratio keeps it below 100%.
  - **Enemy accuracy = 100 × depth factor.**
  - **Party accuracy = 100 × depth factor + Agi (+1 per point) + gear** (an accuracy affix).
  - "+X% evasion rating" effects (Smoke Bomb, Shadow Veil, Hunter's Eye) **multiply the rating**.
  - **Accuracy past a sure hit (Q1 a, 0.7):** extra accuracy counts as a share of 100 × depth factor. It first cancels the target's evade chance, and every **1%** left over gives **+3% crit damage**. Example: 60 extra accuracy in tier 2 is 30%; against 9% evade, 21% is left, so +63% crit damage. Because it's measured against the depth, it fades unless Agi and gear keep up.
  - Example in tier 1: 15 evasion gives 13% evade, 60 gives 38%, and 60 with Smoke Bomb gives 44%.
- Attacks that **can't be evaded** (spells, area attacks, boss slams) skip the evasion roll. **Exception (Q2 a, 0.7):** the party evades enemies' **magic and area hits at half** its evade chance. Attacks whose text says they can't be evaded (Piston Slam, Rending Pounce, the Mauler's slam, Arcane) always land, and so does damage over time.
- **Wand and staff basic attacks** deal magic damage (against magic resistance) but **can be evaded**: only skills count as spells. Enemy Casters' attacks count as magic hits, so the party evades them at half chance (0.7).

## Targeting

Starting values (Tuning 3), to adjust in play. These apply to **both sides**, for any attack that doesn't name its own target.

- **Weights:** each unit has a weight of **3 in the front row** and **1 in the back row**, and targets are picked at random by weight. Example: with 2 in front and 2 in back, each front-row member takes 37.5% of attacks and each back-row member 12.5%.
- **"Targeted more often"** (Zombie, Iron Sentinel) **doubles** the unit's weight.
- **Ranged attacks and spells** use the same weights. They just don't take the melee penalty.
- **Empty front row:** that side's back row counts as the front row (weight 3, and no melee penalty against it).
- **Taunts** override the weights, and the newest taunt wins (see [skills.md](skills.md)).
- **Back-row melee penalty:** melee **from** the back row deals **−50%** damage. Skills that "reach the back row" refer to the target's row and don't lift this penalty.

## Stacking limits

Starting values (Tuning 4), to adjust in play.

- **Haste** cuts cooldowns directly. **Every cooldown cut counts as haste**, including skill-specific ones (Fervor, Deadly Rhythm, the Wildwalker's Agi tie-in), so all of them share the cap: cooldown × (1 − net haste), where **net haste = haste − slow**. Net haste is capped at **+75%** (cooldowns at a quarter). Below zero it lengthens cooldowns, at most **doubling** them (net −100%). Net haste also applies to the **basic attack interval** in the same way, so haste and slow make every attack faster or slower.
- **Enemy "deals less damage" debuffs** (Rot's curse, Dread, Enfeeble…) **add together**, capped at **−50%**.
- **Party "takes less damage" effects** (Last Rites, Hallowed Line, Necrotic Bond…) **add together**, capped at **−75%**.
- **Control on bosses:** after **any stun**, a boss or Warden is **immune to stuns for 8 s**.
- Every gimmick number in [characters.md](characters.md#gimmicks) stays as drafted for the first playable build. The flagged combos (Festering with Deep Curse, Cloak and Dagger with Backstab, Coup de Grâce with Killing Rhythm, Overdrive Core with Reinforced Frame) are kept as they are, except that **Overclock is capped at +50% haste and +50% physical power**, whatever the Pressure and Str.

## Status effects

Settled 2026-12-14 (open question 11).

| Status | Effect |
|---|---|
| **Stun** | Stops all actions |
| **Silence** | Stops skills; basic attacks go on |
| **Slow** | Subtracts from haste (see [Stacking limits](#stacking-limits)) |
| **Bleed** | Physical damage over time |
| **Poison, burn, holy fire** | Magic damage over time (the names are flavor) |
| **Dread** | The target deals less damage for 4 s (the amount is set by the source) |
| **Taunt** | Forces the target; the newest taunt wins |

- **Cooldowns keep ticking** while a unit is stunned or silenced. A skill whose cooldown is up waits until the unit can act again.
- **Boss and enemy abilities on a timer are skills** (for example, the Leech Mother's Leech Call), so stun, silence, slow and Toll of Silence work on them. Abilities set off by HP thresholds or the fight clock are triggers and can't be stopped.
- **Reapplying** a status refreshes its duration, and the **stronger version wins**. Statuses don't stack unless the skill says so (Brands, Rot, the Chainbow's slow).
- **Damage over time** ticks **once per second**. Its strength is **fixed when applied** (from the attacker's power then), and it **doesn't crit**.
- **Mitigation:** armor reduces bleeds; magic resistance reduces magic damage over time.
- **Cleanses** (Brand of Purity, Coolant Purge) remove damage over time, stun, silence, slow and Dread.
- **Bosses and Wardens** are immune to stuns for 8 s after any stun (see [Stacking limits](#stacking-limits)).

## Falling

- When all 4 are down, the **party falls**. The run ends, the party returns to camp at full HP, and the maze shifts.
- A fall costs only position and the explored map. Pack contents are kept.

## Enemies

- Each **region theme has its own family** of 5–6 enemy types in fixed roles (see [maze.md](maze.md#region-themes)), plus elites and a boss.
- **Elites** get their theme's modifier plus random **modifiers** (see [Elite modifiers](#elite-modifiers)).
- Enemy stats scale by depth (see [maze.md](maze.md#scaling)).

### Elite modifiers

Settled 2026-12-15 (0.5 sheet 1). Numbers are starting values, to adjust in play.

- Every elite has its **theme's modifier** (see [regions.md](regions.md)), plus **random modifiers by tier** (Q1 a):
  - **1** at tiers 1–2
  - **2** at tiers 3–4
  - **3** from tier 5 on
- **No repeats** on one elite. Cinderhall elites never roll **Hasted** (Overclocked already gives haste). **Vampiric** and **Regenerating** never come together.
- **Nothing useless (B9 a):** a modifier that would do nothing on an enemy never rolls there: Armored needs armor, Marksman an enemy without its own way of aiming, Arcane one whose attacks aren't magic already, Dreadful one that deals hits.
- **Name:** the theme modifier stays in the name ("Toxic Drowner"). The random ones show as chips on the card.
- **Loot (Q3 b):** **+1 item drop** for each random modifier past the first (+1 at tiers 3–4, +2 from tier 5).
- **Enemy damage cuts (Q4 b):** no cap while Commander is the only source.

The 12 random modifiers (Q2 a):

1. **Hasted:** +25% haste.
2. **Armored:** ×1.5 armor.
3. **Vampiric:** heals for 20% of the damage it deals, damage over time included.
4. **Warded:** starts the fight with a ward worth 25% of its max HP.
5. **Thorned:** sends 15% of the physical damage it takes from hits back at the attacker (not from damage over time).
6. **Frenzied:** below 50% HP, +30% damage and +20% haste.
7. **Regenerating:** heals 1% of max HP per second. It counts as healing, so Grievous Wounds and Hollowmarch's cut apply.
8. **Commander:** while it stands, every other enemy takes 15% less damage.
9. **Volatile:** when it dies, it deals 3× its attack as magic damage to the whole front row.
10. **Marksman:** its basic attacks always hit the hero with the lowest HP %, unless it is taunted.
11. **Arcane:** its basic attacks are magic and can't be evaded.
12. **Dreadful:** each of its hits inflicts Dread (−10% damage dealt, 4 s).

### Base stats (tier 1)

Starting values (open question 12), to adjust in play. Enemies hit softly but have plenty of HP, so damage builds up over many fights. A 4-enemy fight should last about 15–20 s at level 1.

| Role | HP | Attack | Armor | Evasion | Magic resistance |
|---|---|---|---|---|---|
| Bruiser | 320 (0.7; was 300) | 8 every 2 s | 20 | 10 | 10 (0.7; was 0) |
| Tank | 500 | 5 every 2 s | 60 | 5 | 20 (0.7; was 0) |
| Caster | 180 | 10 magic every 3 s (can't be evaded) | 10 | 0 | 40 (0.7; was 20) |
| Archer | 200 | 7 every 2 s | 10 | 20 | 10 (0.7; was 0) |
| Special | about 250 | Fitted to its twist | 15 | 10 | 15 (0.7; was 0) |

- **Magic resistance** (0.7, [affix-plan.md](../drafts/affix-plan.md#8-enemy-magic-resistance-decided-2026-12-16) section 8) scales with depth like armor, so its reduction is the same at every tier: about 9% for Bruisers and Archers, 13% Specials, 17% Tanks, 29% Casters. Bosses and Wardens take their role's values.

- **Multipliers:** Elite ×2.5 HP and ×1.5 damage (plus modifiers). Boss ×6 HP and ×1.5 damage. Warden ×15 HP and ×2.5 damage, adjusted per Warden so the six are about equally hard (0.7; see [regions.md](regions.md)).
- **Group sizes:** a Fight has **3–5 enemies**, always at least one in the front row. An Elite fight is **1 elite + 2 normal**. A boss comes with **2 normal** enemies.
- **Basic attack interval:** **2 s** for everyone (casters 3 s), and weapons change it for the party (see [items-economy.md](items-economy.md)).
- **Enemy crits:** every enemy has a flat **5%** crit chance (×1.5 damage). Enemies have no attributes, so this replaces Agi.

## Time limit

A fight still going at **300 s** counts as a **loss**: the party falls. This stops fights where both sides out-heal each other from running forever. Normal fights aim for 15–20 s, so only stalemates and badly outmatched boss fights reach it.

## Notes

- Hidden tabs are handled by the fixed-step time model (see [README](README.md#time-model)). Cooldowns count in game steps, not browser timers.
