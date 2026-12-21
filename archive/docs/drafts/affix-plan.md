# Affix plan

The full reference for affixes and uniques, built in 0.7: every affix with its size and weights, the uniques' affixes, and the lab checks behind the sizes. The rules in short are in [items-economy.md](../gdd/items-economy.md#rarity-and-affixes); the live values in `src/content/affixes.ts`, `src/content/uniques.ts` and `tuning.ts` → `items`. Modelled on the Path of Exile modifier and unique lists.

## 1. Rules

### Affix slots by rarity

| Rarity | Affixes | Prefix / suffix |
|---|---|---|
| Common | 0 | — |
| Uncommon | 1 | Either side, 50/50 |
| Rare | 2 | 1 prefix + 1 suffix |
| Epic | 4 | **2 prefixes + 2 suffixes** |
| Trinket (Uncommon+) | as above | The **first affix is always special** (it makes up for trinkets having no base stats; side picked 50/50); the rest are generic |
| Unique | 4, fixed | **2 prefixes + 2 suffixes**. One of the four is its **effect**, a special affix on its own side; the other three are generic, set by hand (see [section 4](#uniques-effect-as-special-affix)) |

So an Uncommon trinket is one special affix; a Rare trinket is one special plus one generic on the other side; an Epic trinket is one special plus three generic (2 + 2 in all).

**Rare (2) to Epic (4)** is a big step, on purpose: rarity weights carry it, and the end-game target is several Epics and a unique per character.

### Rolling

1. Pick the side (by the table above).
2. From that side's pool, drop affixes the item already has, a second hybrid (**at most one hybrid per item**), and anything with weight 0 for this slot.
3. Pick by **weight = slot weight × attribute fit**:
   - **Slot weight** (columns M, O, A, T below: main hand, offhand, armor, trinket): 0 = never, 1 = 100, 2 = 200, 3 = 300.
   - **Attribute fit:** each affix is tagged with the attributes it suits (S, A, I) or none (—). If the item's base attribute isn't in the tag, **× 0.5**. Untagged affixes are always × 1. It isn't 0, so odd builds can still find their stats.
4. Roll quality 0–1.

### Requirements

- **Growth:** both parts use **r = 1 + 0.3 × (tier − 1)**: tier 1 × 1, tier 6 × 2.5, tier 11 × 4, tier 16 × 5.5. Gear grows +50% a tier, so the requirement grows a bit over half as fast as what the item gives.
- **Base requirement:** **10 × r** in the base's attribute (Plate: Str, Robes: Int, Ring: Str, and so on).
- **Each affix adds 2.5 × r** to one attribute:
  - the **base's attribute** if the affix's tag includes it, or the affix has no tag (Max HP, Haste, Vitality…), or it's a special affix (a unique's effect included);
  - otherwise the **first attribute in its tag**. If the item doesn't already need that attribute, it starts a **second requirement** at 10 × r, plus the 2.5 × r.
- **Round up** each requirement. Attribute affixes **don't count** toward requirements (the character's own points do).
- **Tempering** recalculates the requirement at the new tier, so a tempered item can need more than its wearer has. The Forge says so before you pay.

**Examples:**

| Item | Tier 1 | Tier 6 | Tier 16 |
|---|---|---|---|
| Common | 10 | 25 | 55 |
| Rare, all affixes fit | 15 | 38 | 83 |
| Epic or unique, all fit | 20 | 50 | 110 |
| Rare Plate with Magic Power (Int) + Max HP | 13 Str, 13 Int | 32 Str, 32 Int | 69 Str, 69 Int |

**Against the characters** (balance lab points: level 20 ≈ tier 3, level 30 ≈ tier 6, level 45 ≈ tier 8–16): a character's main attribute is 10 + level from the fixed points alone, plus 2 free points a level.
- **Tier 3** Epic: needs 32. A level-20 character has 30 from fixed points, so 2 free points.
- **Tier 6** Epic: needs 50. Level 30 has 40, so 10 of its 60 free points.
- **Tier 8** Epic: needs 62. Level 45 has 55, so 7 of 90 free points.
- **Tier 16** Epic: needs 110. Level 45 has 55, so 55 of 90 free points: a real investment, and a reason to level before pushing that deep.
- **Off-attribute** affixes cost real points: a tier-6 Plate with one Int affix needs 32 Int, 22 points above the starting 10.

### Sizes

- Sizes below are **tier 1**. Each roll is 75–125% of the size.
- **Flat** sizes grow with the item's tier (× 1 + 0.5 × (tier − 1)), like base stats. **Except HP:** Vitality and Max HP grow at half that (× 1 + 0.25 × (tier − 1)), in hybrids too. HP gains value deeper anyway (bigger hits make every point of HP count for more); at the full rate they reached 6–7% at tier 10, double anything else.
- **Percentages grow with tier, more slowly than flat** (rate from the lab check): × (1 + 0.2 × (tier − 1)), 40% of the flat rate: tier 5 × 1.8, tier 10 × 2.8, tier 16 × 4. Flat and percentage parts multiply each other (flat × (1 + %)), so percentages need less growth to keep pace; at 0.2 they stay level with flat affixes from tier 3 to tier 10 (section 7). Exceptions:
  - **Haste doesn't grow.** Unscaled, it already matches flat affixes at tier 10, and it has the 75% cap.
  - **% Max HP doesn't grow.** Unscaled, it already stays level with other affixes (2.4–3.4% from tier 3 to 10); grown at 0.2 it reached 10% at tier 10.
  - **Capped and fixed percentages don't grow:** Damage Reduction, Crit Resistance, Hardy, Effect Duration, Lingering and Magic Pierce. Grown, they'd reach their limits (Hardy at −100% would mean immunity).
- **Special affixes** don't grow, except where they say so; a unique's effect stays as written.
- **Hybrids** give **60%** of each stat's pure size (PoE's hybrids sit around 60–70% of a pure mod). Two stats at 60% is 120% in total, paid for by being one affix.
- **Percentage mods** (the "% Armor" kind) multiply everything the character has of that stat, gear and base included (`Mod.pct` already does this in battle.ts).
- **Sizes** come from a lab check (see [section 5](#5-lab-checks)): each pure affix is worth about 2–6% of party strength.

### Forge

- **Reroll** keeps the affix's side: a prefix becomes a new prefix. On a trinket, the special affix rerolls into another special. Costs and level gates unchanged.
- Uniques still can't be rerolled.

## 2. Generic prefixes (25)

| # | Affix | Tier-1 size | M | O | A | T | Fits | Notes |
|---|---|---|---|---|---|---|---|---|
| P1 | Physical Power | +4 | 3 | 1 | 1 | 2 | S A | |
| P2 | Magic Power | +7 | 3 | 2 | 1 | 2 | I | |
| P3 | % Physical Power | +15% | 2 | 1 | 0 | 1 | S A | `physPower` pct |
| P4 | % Magic Power | +8% | 2 | 2 | 0 | 1 | I | `magicPower` pct |
| P5 | Damage | +6% | 2 | 1 | 1 | 2 | — | |
| P6 | Magic Pierce | ignores 30% of the target's magic resistance | 2 | 1 | 0 | 1 | I | `mrPierce`. A niche build affix for magic dealers (+0.5% in the lab) |
| P7 | Max HP | +12 | 0 | 2 | 3 | 2 | — | |
| P8 | % Max HP | +6% | 0 | 1 | 2 | 1 | S |  |
| P9 | Armor | +10 | 0 | 2 | 3 | 1 | S | |
| P10 | % Armor | +15% | 0 | 2 | 2 | 0 | S |  |
| P11 | Evasion | +12 | 0 | 2 | 3 | 1 | A | |
| P12 | % Evasion | +30% | 0 | 1 | 2 | 0 | A |  |
| P13 | Ward | +15 | 0 | 2 | 3 | 1 | I | |
| P14 | % Ward | +30% | 0 | 2 | 2 | 0 | I |  |
| P15 | Healing Done | +15% | 1 | 2 | 1 | 2 | I | |
| P16 | Damage Reduction | 3% less damage taken | 0 | 2 | 2 | 0 | S | `dmgReduce` (cap 75%) |
| P17 | Physical Power + Accuracy | +2.4 / +4.8 | 3 | 1 | 0 | 1 | S A | hybrid |
| P18 | Magic Power + Ward | +4.2 / +9 | 2 | 2 | 1 | 1 | I | hybrid |
| P19 | Max HP + Armor | +7.2 / +6 | 0 | 2 | 3 | 0 | S | hybrid |
| P20 | Armor + Evasion | +6 / +7.2 | 0 | 1 | 2 | 0 | S A | hybrid |
| P21 | Evasion + Max HP | +7.2 / +7.2 | 0 | 1 | 2 | 1 | A | hybrid |
| P22 | Ward + Max HP | +9 / +7.2 | 0 | 1 | 2 | 1 | I | hybrid |
| P23 | Magic Power + Healing Done | +4.2 / +9% | 2 | 2 | 0 | 1 | I | hybrid |
| P24 | Armor + Magic Resistance | +6 / +12 | 0 | 2 | 2 | 0 | S | hybrid |
| P25 | Physical Power + Max HP | +2.4 / +7.2 | 2 | 1 | 1 | 1 | S | hybrid |

## 3. Generic suffixes (25)

| # | Affix | Tier-1 size | M | O | A | T | Fits | Notes |
|---|---|---|---|---|---|---|---|---|
| S1 | Strength | +2 | 1 | 1 | 1 | 3 | S | |
| S2 | Agility | +2 | 1 | 1 | 1 | 3 | A | |
| S3 | Intellect | +2 | 1 | 1 | 1 | 3 | I | |
| S4 | Vitality | +1 | 0 | 1 | 2 | 3 | — | |
| S5 | Crit Chance | +5% | 2 | 1 | 0 | 2 | A | |
| S6 | Crit Damage | +25% | 2 | 1 | 0 | 2 | A | |
| S7 | Haste | +4% | 2 | 1 | 1 | 2 | — | |
| S8 | Accuracy | +8 | 2 | 1 | 0 | 1 | A | |
| S9 | Magic Resistance | +20 | 0 | 2 | 3 | 2 | — | |
| S10 | Regen | +1% | 0 | 1 | 2 | 2 | — | |
| S11 | Healing Received | +15% | 0 | 1 | 2 | 2 | — | `healRecv` |
| S12 | Effect Duration | timed effects the wearer applies last +10% | 1 | 2 | 0 | 2 | I | `buffDuration` |
| S13 | Lingering | damage over time the wearer applies lasts +25% | 2 | 1 | 0 | 1 | — | `dotDuration` |
| S14 | Crit Resistance | crits against the wearer do 30% less extra damage | 0 | 2 | 2 | 1 | S | `critResist` |
| S15 | Hardy | −20% damage over time taken | 0 | 1 | 2 | 1 | — | `dotTaken` |
| S16 | Strength + Agility | +1.2 / +1.2 | 1 | 1 | 1 | 2 | S A | hybrid |
| S17 | Strength + Intellect | +1.2 / +1.2 | 1 | 1 | 1 | 2 | S I | hybrid |
| S18 | Agility + Intellect | +1.2 / +1.2 | 1 | 1 | 1 | 2 | A I | hybrid |
| S19 | Strength + Vitality | +1.2 / +0.6 | 1 | 1 | 2 | 2 | S | hybrid |
| S20 | Agility + Vitality | +1.2 / +0.6 | 1 | 1 | 2 | 2 | A | hybrid |
| S21 | Intellect + Vitality | +1.2 / +0.6 | 1 | 1 | 2 | 2 | I | hybrid |
| S22 | All Attributes | +1 to Str, Agi, Int and Vit | 0 | 0 | 0 | 1 | — | hybrid, trinkets only |
| S23 | Crit Chance + Crit Damage | +3% / +15% | 2 | 1 | 0 | 1 | A | hybrid |
| S24 | Crit Chance + Accuracy | +3% / +4.8 | 2 | 1 | 0 | 1 | A | hybrid |
| S25 | Magic Resistance + Regen | +12 / +0.6% | 0 | 1 | 2 | 1 | — | hybrid |

## 4. Special pool

Small effects, not stats. Two kinds: the **trinket specials** below, which roll **only on trinkets** (as the first affix), and **unique effects**, each the fixed special affix of one unique and never found anywhere else. Sizes are fixed (no tier growth); the roll is ±25% like everything else, except where it says fixed.

Patterns borrowed from PoE uniques: **conditions** (low or full HP, the first seconds of a fight), **scaling off an attribute**, **on kill / on hit / on crit**, **auras** (here: the wearer's row), **every N seconds**, and **trade-offs** (a bonus with a cost). None repeats an existing unique's effect; a few are weaker cousins, noted.

**Party-wide** specials (marked ◆) add up across everyone in the party, up to a cap.

### Special prefixes (13): fighting

| # | Affix | Effect (tier 1) | Hook |
|---|---|---|---|
| X-P1 | Opening Strike | +30% damage for the first 5 s of each fight | onFightStart + timed buff |
| X-P2 | Bloodied | below 50% HP, +15% damage | onTick check |
| X-P3 | Unscathed | above 90% HP, +10% damage | onTick check |
| X-P4 | Leeching | heals 3% of all damage the wearer deals (Leechfang: 10% of basic attacks) | onAnyDamage |
| X-P5 | Mighty | +1% damage per 10 points of the item's attribute (gear included), up to +20% | stat at fight start |
| X-P6 | Lacerating | crits bleed the target for 25% of the hit over 4 s | onHit, `setDot` |
| X-P7 | Echo | every 10 s, the wearer's next skill deals +40% damage | onTick + onSkill |
| X-P8 | Momentum | each skill used gives +3% damage until the fight ends, up to 5 times | onSkill |
| X-P9 | Rallying | allies in the wearer's row get +5% damage | aura, like Riveted Bulwark |
| X-P10 | Sundering | hits reduce the target's armor by 3% for 5 s, up to 5 times | onHit debuff |
| X-P11 | Giantslayer | +10% damage against elites, bosses and Wardens | hit check |
| X-P12 | Glass Edge | +20% damage, −15% max HP (fixed, trade-off) | mods |
| X-P13 | First Blood | the wearer's first hit on each enemy always crits | onHit, per-target flag |

### Special suffixes (13): sustain, support, the maze

| # | Affix | Effect (tier 1) | Hook |
|---|---|---|---|
| X-S1 | Foresight ◆ | 25% chance per fork to reveal it (fixed, up to 100%) | game.ts forks |
| X-S2 | Prospector ◆ | +10% Gold found (up to +50%) | game.ts gold |
| X-S3 | Scholar ◆ | +10% XP (up to +50%) | game.ts XP |
| X-S4 | Salvager ◆ | +15% Scrap from salvage (up to +75%) | scrapValue |
| X-S5 | Fleet ◆ | −5% travel time between rooms (up to −25%) | maze travel |
| X-S6 | Field Medic ◆ | the party heals +3% of max HP more after each fight (up to +15%) | post-fight heal |
| X-S7 | Lucky Find ◆ | +5% chance per dropped item to be one rarity higher (up to +25%; Epic stays the top) | rollItem |
| X-S8 | Second Wind | once per fight, falling below 30% HP heals 15% of max HP (Deathknight's Plate saves at 1 HP) | onDamageTaken |
| X-S9 | Opening Ward | starts each fight with a shield worth 10% of max HP | onFightStart |
| X-S10 | Guarding | allies in the wearer's row get +5% armor and magic resistance | aura |
| X-S11 | Vengeful | when an ally falls, +20% haste for 6 s | onAnyDeath |
| X-S12 | Ward Siphon | hits restore 1% of max ward, at most once a second | onHit |
| X-S13 | Last Light | when the wearer falls, allies heal 10% of their max HP | onDeath |

### Uniques: effect as special affix

A unique has 2 prefixes + 2 suffixes, and **its effect is its special affix**. Trinket specials never go on uniques, and unique effects never roll on trinkets.

**Which side an effect takes**, following the generic split:
- **Prefix:** damage, and things done to enemies (poison, slows, silences, armor ignored, thorns, unevadable hits).
- **Suffix:** protection, recovery and speed (less damage taken, healing, ward, haste, cooldowns, control on the wearer).
- Hit-based healing (Leechfang) counts as a prefix: it comes from damage dealt.

Each unique has 3 fixed generic affixes (rolls 0.6–0.7), chosen to fit the base and the effect; **→** marks an affix that was swapped to keep 2 + 2.

| Unique | Effect (side) | Fixed affixes (side) | 3rd generic affix |
|---|---|---|---|
| **Lowmere** | | | |
| Bogwalker's Plate | less damage over time taken (S) | Vit (S), Armor (P) | Max HP (P) |
| Leechfang | basic attacks heal 10% (P) | Agi (S), Crit (S) | Physical Power (P) |
| Drowned Bell | slows every enemy at the start (P) | Int (S), Haste (S) | Magic Power (P) |
| Bogcleaver | basic attacks poison (P) | Str (S), Damage (P) | Lingering (S) |
| Witchbloom Staff | damage over time lasts 50% longer (S) | Int (S), Magic Power (P) | Damage (P) |
| Leech Charm | crits heal 3% of max HP (S) | Agi (S), Max HP (P) | Evasion (P) |
| **Cinderhall** | | | |
| Riveted Bulwark | front row +10% armor (S) | Armor (P), Vit (S) | Max HP (P) |
| Overclock Coil | +20% haste for the first 10 s (S) | Haste (S), **Crit → Damage** (P) | Physical Power (P) |
| Slaghammer | every 4th attack unevadable, +50% (P) | Str (S), Physical Power (P) | Haste (S) |
| Rivetgun | ignores 25% of armor (P) | Agi (S), Accuracy (S) | Physical Power (P) |
| Arc Focus | magic hits jump for 30% (P) | Int (S), Damage (P) | Haste (S) |
| Furnace Heart | +1% damage per second (P) | Int (S), Vit (S) | Magic Power (P) |
| **Hollowmarch** | | | |
| Gravewarden's Shroud | ward back on kills (S) | Int (S), Ward (P) | % Ward (P) |
| Bonecaller's Ring | heals 5% on kills (S) | Vit (S), **Regen → Max HP** (P) | Physical Power (P) |
| Lichbane | +50% against raised enemies (P) | Magic Power (P), Int (S) | Haste (S) |
| Deathknight's Plate | survives one blow per fight (S) | Str (S), Max HP (P) | Armor (P) |
| Gravebow | +25% damage to the back row (P) | Agi (S), Crit Damage (S) | Physical Power (P) |
| Ghoulhide Jerkin | haste on kills (S) | Agi (S), Max HP (P) | Evasion (P) |
| **Greenmaw** | | | |
| Packleader's Pelt | +4% damage per ally standing (P) | Agi (S), Evasion (P) | Crit Chance (S) |
| Thornroot Band | attackers take 10% back (P) | Vit (S), Regen (S) | Max HP (P) |
| Huntsman's Fang | +30% damage below 50% HP (P) | Agi (S), Crit Damage (S) | Physical Power (P) |
| Ironhide Shield | blocks a hit every 8 s (S) | Str (S), Armor (P) | Max HP (P) |
| Thornspeaker's Staff | overhealing becomes ward (S) | Int (S), Healing Done (P) | Magic Power (P) |
| Mossweave Robes | heals below 50% HP (S) | Int (S), **Vit → Max HP** (P) | Ward (P) |
| **Vesperhold** | | | |
| Censer of Calm | control on the wearer halved (S) | Int (S), Magic Power (P) | Healing Done (P) |
| Penitent's Chain | +25% damage after control (P) | Vit (S), Healing Done (P) | Magic Resistance (S) |
| Arbiter's Gavel | +30% against controlled enemies (P) | Str (S), Armor (P) | Haste (S) |
| Executioner's Axe | kills reset the longest skill (S) | Str (S), **Crit Damage → Physical Power** (P) | % Physical Power (P) |
| Pilgrim's Charm | immune to the first control (S) | **Agi → Evasion** (P), Magic Resistance (S) | Max HP (P) |
| Vesper | every 6 s a silencing shot (P) | Agi (S), Haste (S) | Physical Power (P) |
| **Nightwell** | | | |
| Voidglass Lens | crits give haste (S) | Crit (S), **Accuracy → Damage** (P) | Physical Power (P) |
| Shroud of the Unseen | crits on the wearer do half extra (S) | Int (S), Ward (P) | Max HP (P) |
| Lightless Edge | crits inflict Dread (P) | Str (S), Crit (S) | Physical Power (P) |
| Abyssal Plate | below 50% HP, +25% evasion (S) | Str (S), Evasion (P) | Armor (P) |
| Starless Bow | basic attacks can't be evaded (P) | Agi (S), Crit (S) | Physical Power (P) |
| Hungering Staff | kills give magic power (P) | Int (S), Crit Damage (S) | Magic Power (P) |

Physical Power is the 4th affix 10 times; swapping some for % Physical Power or hybrids would spread them out.

## 5. Lab checks

**How:** a throwaway script using the balance lab's Warden search. Each pure generic affix was given to **all four party members** at its **tier-5 size** (roll 1.0), at **level 35, tier 5**. The search finds the strongest Warden the party still beats, averaged over the 6 themes, 4 mixed parties and 6 seeds, with and without the affix. The table shows how much stronger a Warden the party beats; noise is about ±1 point.

| Affix | Size | Gain |
|---|---|---|
| Vitality | +1 | 4.5% |
| Max HP | +12 | 5.5% |
| Strength | +2 | 6.1% |
| Agility | +2 | 6.4% |
| Physical Power | +4 | 4.6% |
| Intellect | +2 | 4.6% |
| Haste | +4% | 4.4% |
| Ward | +15 | 4.3% |
| % Max HP | +6% | 4.2% |
| Magic Power | +7 | 3.7% |
| Effect Duration | +10% | 3.4% |
| Damage Reduction | 3% | 3.1% |
| Magic Resistance | +20 | 3.1% |
| % Physical Power | +15% | 3.1% |
| Armor | +10 | 2.9% |
| % Magic Power | +8% | 2.8% |
| Accuracy | +8 | 2.8% |
| % Armor | +15% | 2.7% |
| % Ward | +30% | 2.7% |
| % Evasion | +30% | 2.6% |
| Crit Resistance | 30% | 2.2% |
| Crit Damage | +25% | 2.2% |
| Healing Done | +15% | 2.1% |
| Evasion | +12 | 2.0% |
| Healing Received | +15% | 1.7% |
| Damage | +6% | 1.6% (noise) |
| Hardy (DoT taken) | −20% | 1.5% |
| Crit Chance | +5% | 1.1% |
| Lingering (DoT duration) | +25% | 0.2% |
| Regen | +1% | 0.2% |

- **Main attributes are the strongest affixes.** That's fine: they only help one class, and the off-attribute weight and requirements price that. HP was 2–3 times anything else at first and was cut hard.
- **Limits:** one Warden fight at full HP, so Regen and anything between fights isn't counted (hence Regen's 0.2%). Build affixes (Crit, Lingering, Healing Done, Damage %) look weak when everyone has them. Hybrids follow from the 60% rule; special affixes weren't tested.

**Percentages against flat affixes by tier.** Same method, with the enemy magic resistance of section 6, at level 10 / tier 1, 20 / 3, 35 / 5 and 45 / 10. Average gain per affix:

| | Tier 1 | Tier 3 | Tier 5 | Tier 10 |
|---|---|---|---|---|
| Flat affixes (12) | 1.7% | 3.1% | 3.2% | 2.9% |
| Percentages (13), no growth | 1.1% | 2.2% | 1.6% | 1.2% |
| Percentages, × (1 + 0.2 × (tier − 1)) | — | 2.9% | 3.1% | 3.4% |
| Percentages, × (1 + 0.3 × (tier − 1)) | — | 3.1% | 4.0% | 4.4% |
| Capped and fixed (6), no growth | 0.7% | 1.5% | 1.4% | 0.7% |

- **Without growth** percentages fall from about 70% of a flat affix's value to about 40% by tier 10.
- **0.2 keeps them level** with flat affixes; 0.3 overshoots. So 0.2 it is.
- **Outliers at tier 10 with 0.2:** Haste 10.4% (2.7% unscaled: it stays fixed) and % Max HP 10.2% (half growth). Flat HP grows in value too (Vitality 7.0%, Max HP 6.0% at tier 10): slowed, see below.
- **Capped affixes** fade deeper (0.7% at tier 10) but can't safely grow; fine for now; on the 1.0 list.

**Slower HP growth.** Same method and enemy magic resistance. Gain per affix, before → after:

| Affix | Rule | Tier 3 | Tier 5 | Tier 10 |
|---|---|---|---|---|
| Vitality | 0.5 → 0.25 per tier | 3.7% → 3.7% | 3.9% → 2.8% | 7.0% → 2.6% |
| Max HP | 0.5 → 0.25 per tier | 3.5% → 2.5% | 4.3% → 2.5% | 6.0% → 3.5% |
| % Max HP | 0.2 per tier → fixed | 3.9% → 2.4% | 6.3% → 3.4% | 10.2% → 2.9% |

All three now sit at 2.5–3.7%, in line with the ~3% average of other affixes. Vitality rounds to whole points, so it moves in steps (+2 at tier 3 either way).

## 6. Enemy magic resistance

Magic resistance scales like armor: both are the role's base × the depth factor, and mitigation divides by 100 × the depth factor, so the reduction is the same at every tier. Every role has some, so magic damage meets resistance the way physical meets armor, and Magic Pierce has something to pierce.

| Role | Armor | Magic resistance | Reduction (any tier) |
|---|---|---|---|
| Bruiser | 20 | 10 | 9% |
| Tank | 60 | 20 | 17% |
| Caster | 10 | 40 | 29% |
| Archer | 10 | 10 | 9% |
| Special | 15 | 15 | 13% |

Tanks resist steel more than spells, and Casters the reverse. Average magic resistance ≈ 19 against armor's ≈ 23. Bosses and Wardens take their role's values. In the lab (7 parties with one or two Int characters, 6 themes, 6 seeds, tiers 3, 5 and 10) the change moved results by −4% to +4%, within the noise.
