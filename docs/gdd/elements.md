# Elements

Status: **approved** (2026-12-21), EL1–EL18.

Elements replace statuses (C9 c): each carries its own effect, shared by you and enemies.

## The four elements

- **One element per blessing** (EL1 e, EL12): the blessings' names **are** the element names: **Primal, Machina, Devotion and Umbra**. The gods themselves have other names: see [character.md](character.md#aspects) (EL13 a).
- **No built-in link** between your god and your element (EL11 a): your build decides your element; the god decides your aspect mechanic.

| Element | Axis | Effects (EL4) |
|---|---|---|
| **Primal** | The elemental axis | **Burn** (fire): damage over time. **Chill** (cold): **30% less speed for the target's next 3 actions**, 15% on bosses (BO2 a). **Shock** (lightning): the target takes **5–50% increased damage** from all sources for its next 2 turns (Shock, dread and poison). **One damage type and one resistance**; each Primal skill or support can carry a **sub-tag** (fire, cold or lightning), which decides its effect (EL14 a, Primal sub-tags). A Primal skill can instead carry an effect of its own, with no sub-tag (Infernal Blow, W4). |
| **Umbra** | Poison and fear | **Poison**: stacking damage over time. **Dread**: the target takes **6% increased Umbra damage per stack**, up to 15 stacks (Shock, dread and poison). |
| **Devotion** | Control | **Its own damage type with its own resistance, but no status of its own** (EL7). Control effects: **stun** (the target skips its next action; in a pack, only the stunned members do, SB2 a) and **confusion** (the target's next action hits a random target, its allies included). They're **effects of their own**, carried by **Devotion skills and supports** (for example "stuns on hit"), not triggered by Devotion damage; their chance follows EL3 (EL17 a, which replaces EL16 a). |
| **Machina** | Defence | **Its own damage type, with no status of its own** (W16, which replaces EL15 a). It's also the family of defensive buffs (**ward**, others later) that skills, supports and gear give you. Machina enemies buff themselves and their allies. |

## Primal sub-tags (AN2, approved)

- **Primal damage can carry a sub-tag: fire, cold or lightning** (the designer's words; this makes EL14 a's flavours into tags).
- **All of it is Primal damage**: every Primal bonus and Primal resistance applies, whatever the sub-tag.
- **The sub-tag only decides the status**: fire burns, cold chills, lightning shocks.
- Damage with no sub-tag causes none of the three (Infernal Blow).
- **A hit can hold several sub-tags.** Each part can only cause its own status, based on its own damage: Ice Crash with Anger can chill from its cold part and burn from its fire part.
- **Fire:** Anger, Support: Added Fire, Support: Flamewood. **Cold:** Ice Crash. **None:** Infernal Blow. Support: Primal Damage with Attacks raises all Primal damage and adds no sub-tag.

## Other effects

- **Blind** (R12 a): carried by skills, like stun; a blinded enemy's attacks have a chance to miss (for example 50%) for a few of its actions. **Accuracy** (R14 a) is a stat that counters evasion.

## Physical

- **Physical causes bleeding** (EL2 b): damage over time. See Burn and bleed. Armour reduces physical hits.

## Burn and bleed (BU, approved)

They **mirror Path of Exile's numbers** as a baseline, to be tuned later (the designer's words). One second there is one turn here. This replaces SP-BL's 70% over 3 turns.

- **Burn:** **125% of the hit's base fire damage per turn, for the target's next 4 turns** (500% in total).
- **Bleed:** **70% of the hit's base physical damage per turn, for the target's next 5 turns** (350% in total).
  - A target that **spends its turn approaching** takes **three times** that tick (210%).
- **Base damage** is the damage before "increased" and "more" bonuses: for an attack, weapon and flat added damage times the skill's share.
- **Bonuses that apply:** all damage, damage over time, the damage type (Primal or physical), and burn or bleed damage. Attack, spell, melee and skill-only bonuses don't.
- **Defences:** Primal resistance reduces burn. **Armour doesn't reduce bleed.** Block and evasion only matter for the hit itself.
- **Chance:** the hit needs a listed chance. **Critical hits with fire always burn**; crits don't cause bleeding by themselves. A burn or bleed from a crit deals **50% more base damage**.
- **They don't stack:** only the strongest one deals damage, but weaker ones keep running underneath and take over if they last longer.
- **Timing:** they tick at the start of the target's turn, before it acts. A stunned target still takes its tick. Chill delays the ticks; the total stays the same.
- **Packs:** each member burns or bleeds on its own, on the pack's turn. **Bosses** take full damage.
- **From enemies:** their burns deal **72% less** (35% per turn) and their bleeds **86% less** (about 10% per turn).

## Shock, dread and poison (SH, approved)

**Path of Exile's numbers for all three**, and **dread is the equivalent of its Wither** (the designer's words). One second there is one turn here.

- **Shock:** the target takes **5–50% increased damage from all sources for its next 2 turns** (SK b, replacing "more Primal damage"). The size depends on the hit's lightning damage: 50% × (lightning damage ÷ target's max life)^0.4.

  | Lightning damage, as a share of the target's max life | Shock |
  |---|---|
  | 0.32% | 5% |
  | 1.79% | 10% |
  | 4.93% | 15% |
  | 10.12% | 20% |
  | 17.68% | 25% |
  | 27.89% | 30% |
  | 57.24% | 40% |
  | 100% | 50% |

  - A shock below 5% has no effect. **"Increased shock effect" applies before the 5% and 50% limits.**
  - A shock applied without damage is **15%** by default.
- **Dread:** the target takes **6% increased Umbra damage per stack, up to 15 stacks** (90%). Each stack lasts the target's **next 2 turns**. A hit adds one stack, and needs a listed chance.
- **Poison:** **30% of the hit's base physical and Umbra damage per turn, for the target's next 2 turns** (60% in total). **All stacks deal damage, with no limit** (PS a). A hit adds one stack, and needs a listed chance.
  - **Venom Strike's** poison lasts **4 turns** (120% in total), like Viper Strike's.
  - **Umbra resistance reduces poison**; armour doesn't. A poison from a crit has **50% more base damage**.
  - **Enemies' poison deals 50% less** (15% per turn).
- **Shock and dread also raise damage over time**: shock raises all of it, dread raises poison.
- **Crits with lightning always shock and crits with cold always chill**, as crits with fire always burn.
- **Bosses** take all three in full.

## Applying effects

- **Each hit has a chance to apply its effect** (EL3 b).
- **Each effect is on a target only once** (EL5 a); a new one refreshes it, keeping the stronger version. **Poison stacks without a limit** (PS a, replacing 10), and **dread stacks**, up to **15**. Bleed works like burn: it refreshes, it doesn't stack.
- **No combinations** (EL6 a): each effect stands alone.
- **Bosses take the full effects**, except control and slows (EL10, EL18 e):
  - **Control effects have half the chance** on a boss. After a stun, a boss is **immune to stun for its next 3 actions** (BO3 a, replacing "can't be stunned twice in a row").
  - **Chill slows a boss by 15%** instead of 30% (BO2 a). Slows can never take a boss **below 50% speed**.
  - **Bosses are immune to knockback** (BO4 a); the damage still lands.
  - **Elites** follow the normal rules.

## Resistances (EL7 a)

- **One resistance each for Primal, Umbra and Devotion**, and Machina, raised by gear and passives, **capped at 75%**. Armour handles physical. Enemy resistances are shown on their card.

## Skills (EL8 a)

- Each main skill has a **base type**: physical, Primal (with its sub-tag, if any), Umbra, Devotion or Machina. **Supports** can convert it or add part of another type. **Machina** also comes from skills, supports and gear, as buffs.

## Regions (RG1 b, replacing EL9 a)

- **Regions have no element focus.** A region is only its enemy list and boss pool (maze.md). Which elements you meet comes from the enemy types in it.
