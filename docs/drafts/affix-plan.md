# Affix plan: option A (draft)

Status: **built (2026-12-16, for 0.7).** Decided 2026-12-15/16 (section 6) and lab-checked (section 7). The summary is in [items-economy.md](../gdd/items-economy.md#rarity-and-affixes); this page keeps the full tables and the reasoning. Code: `src/content/affixes.ts`, `src/sim/items.ts`, sizes in `tuning.ts` → `items`.
References: the Path of Exile modifier list (poedb.tw/us/Modifiers_list) and unique list (poedb.tw/us/Unique_item).

## Summary

- **Two pools.** A **generic pool** of 25 prefixes and 25 suffixes (stats, pure or hybrid) rolls on all random gear. A **special pool** holds effects: 13 prefixes and 13 suffixes that roll only on trinkets, plus each unique's own effect, which is that unique's fixed special affix.
- **Prefix and suffix.** Prefixes are power, damage and the defenses you can see (HP, armor, evasion, ward). Suffixes are attributes, crit, haste, resistance, sustain and duration. A Rare always gets one of each, so it's never all offense or all defense.
- **Goal (designer):** at end game, each character wears **several Epics and a unique**. Rarity weights carry the jump from Rare (2 affixes) to Epic (4).
- **Requirements come from the item:** a base requirement plus a bit per affix, both growing gently with tier. Affixes that suit another attribute add a requirement in that attribute, so off-attribute rolls cost points.
- **Weights by slot and base attribute.** This replaces the even pick: Magic Power mostly rolls on Int gear and weapons, armor on body armor and offhands, and so on. Fewer dead rolls, without class locks.
- **Kept from today:** sizes stored as a roll (0–1) and read at the item's tier; ±25% roll range; flat affixes grow with tier; the Forge's reroll; uniques fixed. **Changed:** percentages now step up with tier too (see Sizes).

## 1. Rules

### Affix slots by rarity

| Rarity | Affixes | Prefix / suffix |
|---|---|---|
| Common | 0 | — |
| Uncommon | 1 | Either side, 50/50 |
| Rare | 2 | 1 prefix + 1 suffix |
| Epic | 4 | **2 prefixes + 2 suffixes** (decided) |
| Trinket (Uncommon+) | as above | The **first affix is always special** (decided: it makes up for trinkets having no base stats; side picked 50/50); the rest are generic |
| Unique | 4, fixed | **2 prefixes + 2 suffixes** (decided). One of the four is its **effect**, a special affix on its own side; the other three are generic, set by hand (see [section 4](#uniques-effect-as-special-affix)) |

So an Uncommon trinket is one special affix; a Rare trinket is one special plus one generic on the other side; an Epic trinket is one special plus three generic (2 + 2 in all).

**Rare (2) to Epic (4)** is a big step, on purpose (decided): rarity weights carry it, and the end-game target is several Epics and a unique per character. Prices, Scrap and Forge costs stay as they are.

### Rolling

1. Pick the side (by the table above).
2. From that side's pool, drop affixes the item already has, a second hybrid (**at most one hybrid per item**, decided), and anything with weight 0 for this slot.
3. Pick by **weight = slot weight × attribute fit**:
   - **Slot weight** (columns M, O, A, T below: main hand, offhand, armor, trinket): 0 = never, 1 = 100, 2 = 200, 3 = 300.
   - **Attribute fit:** each affix is tagged with the attributes it suits (S, A, I) or none (—). If the item's base attribute isn't in the tag, **× 0.5** (decided). Untagged affixes are always × 1. It isn't 0, so odd builds can still find their stats.
4. Roll quality 0–1, as today.

### Requirements (decided: set by base and affixes, scaling gently)

Replaces today's flat 10 in the item's attribute (+5 Rare, +10 Epic and unique).

- **Growth:** both parts use **r = 1 + 0.3 × (tier − 1)** (decided): tier 1 × 1, tier 6 × 2.5, tier 11 × 4, tier 16 × 5.5. Gear grows +50% a tier, so the requirement grows a bit over half as fast as what the item gives.
- **Base requirement:** **10 × r** in the base's attribute (Plate: Str, Robes: Int, Ring: Str, and so on).
- **Each affix adds 2.5 × r** to one attribute:
  - the **base's attribute** if the affix's tag includes it, or the affix has no tag (Max HP, Haste, Vitality…), or it's a special affix (a unique's effect included);
  - otherwise the **first attribute in its tag**. If the item doesn't already need that attribute, it starts a **second requirement** at 10 × r, plus the 2.5 × r.
- **Round up** each requirement. Attribute affixes still **don't count** toward requirements (the character's own points do), as today.
- **Tempering** recalculates the requirement at the new tier, so a tempered item can need more than its wearer has. The Forge says so before you pay.

**Examples:**

| Item | Tier 1 | Tier 6 | Tier 16 |
|---|---|---|---|
| Common | 10 | 25 | 55 |
| Rare, all affixes fit | 15 (same as today) | 38 | 83 |
| Epic or unique, all fit | 20 (same as today) | 50 | 110 |
| Rare Plate with Magic Power (Int) + Max HP | 13 Str, 13 Int | 32 Str, 32 Int | 69 Str, 69 Int |

**Against the characters** (balance lab points: level 20 ≈ tier 3, level 30 ≈ tier 6, level 45 ≈ tier 8–16): a character's main attribute is 10 + level from the fixed points alone, plus 2 free points a level.
- **Tier 3** Epic: needs 32. A level-20 character has 30 from fixed points, so 2 free points.
- **Tier 6** Epic: needs 50. Level 30 has 40, so 10 of its 60 free points.
- **Tier 8** Epic: needs 62. Level 45 has 55, so 7 of 90 free points.
- **Tier 16** Epic: needs 110. Level 45 has 55, so 55 of 90 free points: a real investment, and a reason to level before pushing that deep.
- **Off-attribute** affixes cost real points: a tier-6 Plate with one Int affix needs 32 Int, 22 points above the starting 10.

### Sizes

- Sizes below are **tier 1**. Each roll is 75–125% of the size.
- **Flat** sizes grow with the item's tier (× 1 + 0.5 × (tier − 1)), like base stats. **Except HP (decided):** Vitality and Max HP grow at half that (× 1 + 0.25 × (tier − 1)), in hybrids too. HP gains value deeper anyway (bigger hits make every point of HP count for more); at the full rate they reached 6–7% at tier 10, double anything else.
- **Percentages grow with tier, more slowly than flat (decided; rate from the lab check):** × (1 + 0.2 × (tier − 1)), 40% of the flat rate: tier 5 × 1.8, tier 10 × 2.8, tier 16 × 4. Flat and percentage parts multiply each other (flat × (1 + %)), so percentages need less growth to keep pace; at 0.2 they stay level with flat affixes from tier 3 to tier 10 (section 7). Exceptions:
  - **Haste doesn't grow.** Unscaled, it already matches flat affixes at tier 10, and it has the 75% cap.
  - **% Max HP doesn't grow (decided).** Unscaled, it already stays level with other affixes (2.4–3.4% from tier 3 to 10); grown at 0.2 it reached 10% at tier 10.
  - **Capped and fixed percentages don't grow:** Damage Reduction, Crit Resistance, Hardy, Effect Duration, Lingering and Magic Pierce. Grown, they'd reach their limits (Hardy at −100% would mean immunity).
- **Special affixes** don't grow, except where they say so; a unique's effect stays as written.
- **Hybrids** give **60%** of each stat's pure size (PoE's hybrids sit around 60–70% of a pure mod). Two stats at 60% is 120% in total, paid for by being one affix.
- **Percentage mods** (the "% Armor" kind) multiply everything the character has of that stat, gear and base included (`Mod.pct` already does this in battle.ts).
- **Sizes after a quick lab check (decided: these are the build's starting values)** (see [section 7](#7-quick-lab-check-2026-12-15)). Now within about 2–6% of party strength each, where the first draft ran from 0% to 13%.

### Forge

- **Reroll** keeps the affix's side: a prefix becomes a new prefix. On a trinket, the special affix rerolls into another special. Costs and level gates unchanged.
- Uniques still can't be rerolled.

## 2. Generic prefixes (25)

| # | Affix | Tier-1 size | M | O | A | T | Fits | Notes |
|---|---|---|---|---|---|---|---|---|
| P1 | Physical Power | +4 | 3 | 1 | 1 | 2 | S A | today's affix |
| P2 | Magic Power | +7 | 3 | 2 | 1 | 2 | I | today's affix |
| P3 | % Physical Power | +15% | 2 | 1 | 0 | 1 | S A | new: `physPower` pct |
| P4 | % Magic Power | +8% | 2 | 2 | 0 | 1 | I | new: `magicPower` pct |
| P5 | Damage | +6% | 2 | 1 | 1 | 2 | — | today's affix |
| P6 | Magic Pierce | ignores 30% of the target's magic resistance | 2 | 1 | 0 | 1 | I | new: `mrPierce`. Kept (decided), with enemies given magic resistance (section 8). Still weak in the lab (+0.5%): a build affix for magic dealers |
| P7 | Max HP | +12 | 0 | 2 | 3 | 2 | — | today's affix |
| P8 | % Max HP | +6% | 0 | 1 | 2 | 1 | S | new |
| P9 | Armor | +10 | 0 | 2 | 3 | 1 | S | today's affix |
| P10 | % Armor | +15% | 0 | 2 | 2 | 0 | S | new |
| P11 | Evasion | +12 | 0 | 2 | 3 | 1 | A | today's affix |
| P12 | % Evasion | +30% | 0 | 1 | 2 | 0 | A | new |
| P13 | Ward | +15 | 0 | 2 | 3 | 1 | I | today's affix |
| P14 | % Ward | +30% | 0 | 2 | 2 | 0 | I | new |
| P15 | Healing Done | +15% | 1 | 2 | 1 | 2 | I | today's affix |
| P16 | Damage Reduction | 3% less damage taken | 0 | 2 | 2 | 0 | S | new: `dmgReduce` (cap 75%) |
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
| S1 | Strength | +2 | 1 | 1 | 1 | 3 | S | today's affix |
| S2 | Agility | +2 | 1 | 1 | 1 | 3 | A | today's affix |
| S3 | Intellect | +2 | 1 | 1 | 1 | 3 | I | today's affix |
| S4 | Vitality | +1 | 0 | 1 | 2 | 3 | — | today's affix |
| S5 | Crit Chance | +5% | 2 | 1 | 0 | 2 | A | today's affix |
| S6 | Crit Damage | +25% | 2 | 1 | 0 | 2 | A | today's affix |
| S7 | Haste | +4% | 2 | 1 | 1 | 2 | — | today's affix |
| S8 | Accuracy | +8 | 2 | 1 | 0 | 1 | A | today's affix |
| S9 | Magic Resistance | +20 | 0 | 2 | 3 | 2 | — | today's affix |
| S10 | Regen | +1% | 0 | 1 | 2 | 2 | — | today's affix |
| S11 | Healing Received | +15% | 0 | 1 | 2 | 2 | — | new: `healRecv` |
| S12 | Effect Duration | timed effects the wearer applies last +10% | 1 | 2 | 0 | 2 | I | new: `buffDuration` |
| S13 | Lingering | damage over time the wearer applies lasts +25% | 2 | 1 | 0 | 1 | — | new: `dotDuration` |
| S14 | Crit Resistance | crits against the wearer do 30% less extra damage | 0 | 2 | 2 | 1 | S | new: `critResist` |
| S15 | Hardy | −20% damage over time taken | 0 | 1 | 2 | 1 | — | new: `dotTaken` |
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

**About the counts:** all 18 of today's combat affixes stay (Foresight moves to the special pool). 32 are new: 13 pure (6 % versions of existing stats, 7 combat stats the engine has but no gear gives yet) and 19 hybrids.

## 4. Special pool

Small effects, not stats. Two kinds: the **trinket specials** below, which roll **only on trinkets** (as the first affix), and **unique effects**, each the fixed special affix of one unique and never found anywhere else. Sizes are fixed (no tier growth); the roll is ±25% like everything else, except where it says fixed.

Patterns borrowed from PoE uniques: **conditions** (low or full HP, the first seconds of a fight), **scaling off an attribute**, **on kill / on hit / on crit**, **auras** (here: the wearer's row), **every N seconds**, and **trade-offs** (a bonus with a cost). None repeats an existing unique's effect; a few are weaker cousins, noted.

**Party-wide** specials (marked ◆) add up across everyone in the party, up to a cap, like Foresight today.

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
| X-S1 | Foresight ◆ | 25% chance per fork to reveal it (fixed, up to 100%) | today's affix, moved |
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

**Decided:** a unique has 2 prefixes + 2 suffixes, and **its effect is its special affix**. Trinket specials never go on uniques, and unique effects never roll on trinkets.

**Which side an effect takes**, following the generic split:
- **Prefix:** damage, and things done to enemies (poison, slows, silences, armor ignored, thorns, unevadable hits).
- **Suffix:** protection, recovery and speed (less damage taken, healing, ward, haste, cooldowns, control on the wearer).
- Hit-based healing (Leechfang) counts as a prefix: it comes from damage dealt.

Each unique keeps its 2 fixed affixes and gets one more generic affix (roll 0.6–0.7) on the side that's short. **6 uniques** would have 3 affixes on one side, so one of their fixed affixes changes (marked **→**). Third affixes are Claude's picks, chosen to fit the base and the effect.

| Unique | Effect (side) | Fixed affixes (side) | 4th generic affix |
|---|---|---|---|
| **Mire** | | | |
| Bogwalker's Plate | less damage over time taken (S) | Vit (S), Armor (P) | Max HP (P) |
| Leechfang | basic attacks heal 10% (P) | Agi (S), Crit (S) | Physical Power (P) |
| Drowned Bell | slows every enemy at the start (P) | Int (S), Haste (S) | Magic Power (P) |
| Bogcleaver | basic attacks poison (P) | Str (S), Damage (P) | Lingering (S) |
| Witchbloom Staff | damage over time lasts 50% longer (S) | Int (S), Magic Power (P) | Damage (P) |
| Leech Charm | crits heal 3% of max HP (S) | Agi (S), Max HP (P) | Evasion (P) |
| **Foundry** | | | |
| Riveted Bulwark | front row +10% armor (S) | Armor (P), Vit (S) | Max HP (P) |
| Overclock Coil | +20% haste for the first 10 s (S) | Haste (S), **Crit → Damage** (P) | Physical Power (P) |
| Slaghammer | every 4th attack unevadable, +50% (P) | Str (S), Physical Power (P) | Haste (S) |
| Rivetgun | ignores 25% of armor (P) | Agi (S), Accuracy (S) | Physical Power (P) |
| Arc Focus | magic hits jump for 30% (P) | Int (S), Damage (P) | Haste (S) |
| Furnace Heart | +1% damage per second (P) | Int (S), Vit (S) | Magic Power (P) |
| **Crypt** | | | |
| Gravewarden's Shroud | ward back on kills (S) | Int (S), Ward (P) | % Ward (P) |
| Bonecaller's Ring | heals 5% on kills (S) | Vit (S), **Regen → Max HP** (P) | Physical Power (P) |
| Lichbane | +50% against raised enemies (P) | Magic Power (P), Int (S) | Haste (S) |
| Deathknight's Plate | survives one blow per fight (S) | Str (S), Max HP (P) | Armor (P) |
| Gravebow | +25% damage to the back row (P) | Agi (S), Crit Damage (S) | Physical Power (P) |
| Ghoulhide Jerkin | haste on kills (S) | Agi (S), Max HP (P) | Evasion (P) |
| **Wildwood** | | | |
| Packleader's Pelt | +4% damage per ally standing (P) | Agi (S), Evasion (P) | Crit Chance (S) |
| Thornroot Band | attackers take 10% back (P) | Vit (S), Regen (S) | Max HP (P) |
| Huntsman's Fang | +30% damage below 50% HP (P) | Agi (S), Crit Damage (S) | Physical Power (P) |
| Ironhide Shield | blocks a hit every 8 s (S) | Str (S), Armor (P) | Max HP (P) |
| Thornspeaker's Staff | overhealing becomes ward (S) | Int (S), Healing Done (P) | Magic Power (P) |
| Mossweave Robes | heals below 50% HP (S) | Int (S), **Vit → Max HP** (P) | Ward (P) |
| **Sanctum** | | | |
| Censer of Calm | control on the wearer halved (S) | Int (S), Magic Power (P) | Healing Done (P) |
| Penitent's Chain | +25% damage after control (P) | Vit (S), Healing Done (P) | Magic Resistance (S) |
| Arbiter's Gavel | +30% against controlled enemies (P) | Str (S), Armor (P) | Haste (S) |
| Executioner's Axe | kills reset the longest skill (S) | Str (S), **Crit Damage → Physical Power** (P) | % Physical Power (P) |
| Pilgrim's Charm | immune to the first control (S) | **Agi → Evasion** (P), Magic Resistance (S) | Max HP (P) |
| Inquisitor's Pistol | every 6 s a silencing shot (P) | Agi (S), Haste (S) | Physical Power (P) |
| **Abyss** | | | |
| Voidglass Lens | crits give haste (S) | Crit (S), **Accuracy → Damage** (P) | Physical Power (P) |
| Shroud of the Unseen | crits on the wearer do half extra (S) | Int (S), Ward (P) | Max HP (P) |
| Lightless Edge | crits inflict Dread (P) | Str (S), Crit (S) | Physical Power (P) |
| Abyssal Plate | below 50% HP, +25% evasion (S) | Str (S), Evasion (P) | Armor (P) |
| Starless Bow | basic attacks can't be evaded (P) | Agi (S), Crit (S) | Physical Power (P) |
| Hungering Staff | kills give magic power (P) | Int (S), Crit Damage (S) | Magic Power (P) |

Physical Power is the 4th affix 10 times, because most of these weapons have only suffixes today. Swapping some for % Physical Power or hybrids would spread them out.

## 5. Moving from today

- **Keys stay:** today's 18 combat affixes keep their keys. Each gets a side, weights and a tag. Foresight keeps its key and moves to the special pool.
- **Old saves are ignored (decided):** no migration and no compatibility work. A save version bump may reset gear or the save; whichever is simpler when built.
- **Uniques:** each of the 36 in `content/uniques.ts` gets its effect's side, its 4th affix and the 6 marked swaps.
- **Requirements:** `reqFor(rarity)` becomes a function of base, tier and affixes, and `Item.req`/`Item.attr` become a list of requirements (one or more attributes). `canEquip`, item rows ("Requires 13 Str, 13 Int") and the Equip menu read the list. `T.items.reqRarity` goes.
- **Code:** `AFFIXES` gains `side`, `weights` (M/O/A/T), `fits`, `hybrid`, and for hybrids a list of stats; specials get `hooks` or a game-side reader (like Foresight). `rollAffix` takes side and slot and picks by weight. The balance runner's `USELESS` list can go: weights do that job.
- **Enemies:** the magic resistance in section 8 goes into `T.enemies.roles` and the Base stats table in [combat.md](../gdd/combat.md#base-stats-tier-1). combat.md's "Magic resistance comes only from gear affixes" is about the party and stays true.
- **UI:** item rows could show prefixes, then suffixes, then the special in a color of its own. The Codex lists both pools.

## 6. Open questions

**Decided (2026-12-15/16):** Epic 2 + 2, with rarity carrying the jump (target: several Epics and a unique per character at end game); uniques 2 + 2 with their effect as the special affix; requirements from base plus affixes, r = 1 + 0.3 per tier; off-attribute affixes at × 0.5 weight; one hybrid per item; trinkets always get a special affix; party-wide caps as drafted; unique 4th affixes and swaps as drafted; old saves ignored; lab-checked sizes are the starting values; Magic Pierce stays and enemies get magic resistance; percentages grow at a lower rate than flat (0.2 per tier from the lab).

None open. Also decided 2026-12-16: the enemy magic resistance in section 8; Magic Pierce stays a niche affix at 30%; HP growth slowed now (section 1, Sizes), not left for 1.0.

## 7. Quick lab check (2026-12-15)

**How:** a throwaway script (not in the repo) using the balance lab's Warden search. Each pure generic affix was given to **all four party members** at its **tier-5 size** (roll 1.0), at **level 35, tier 5** (the lab's main point). The search finds the strongest Warden the party still beats, averaged over the 6 themes, 4 parties (the starting four; Ironclad, Stalker, Augur, Ravager; Obsidian, Penitent, Wildwalker, Marrow; Justiciar, Penitent, Rustmancer, Zealot) and 6 seeds. The same seeds were used with and without the affix. The table shows how much stronger a Warden the party beats. Run-to-run noise is about ±1 point.

| Affix | First draft size | Gain | New size | Gain |
|---|---|---|---|---|
| Vitality | +3 | **13.4%** | +1 | 4.5% |
| Max HP | +30 | **11.1%** | +12 | 5.5% |
| Strength | +3 | 8.5% | +2 | 6.1% |
| Agility | +3 | 7.9% | +2 | 6.4% |
| Physical Power | +6 | 6.2% | +4 | 4.6% |
| Intellect | +3 | 5.1% | +2 | 4.6% |
| Haste | +4% | 4.4% | = | 4.4% |
| Ward | +15 | 4.3% | = | 4.3% |
| % Max HP | +6% | 4.2% | = | 4.2% |
| Magic Power | +6 | 3.4% | +7 | 3.7% |
| Effect Duration | +10% | 3.4% | = | 3.4% |
| Damage Reduction | 3% | 3.1% | = | 3.1% |
| Magic Resistance | +10 | 1.2% | +20 | 3.1% |
| % Physical Power | +8% | 1.6% | +15% | 3.1% |
| Armor | +10 | 2.9% | = | 2.9% |
| % Magic Power | +8% | 2.8% | = | 2.8% |
| Accuracy | +8 | 2.8% | = | 2.8% |
| % Armor | +15% | 2.7% | = | 2.7% |
| % Ward | +15% | 1.5% | +30% | 2.7% |
| % Evasion | +15% | 1.0% | +30% | 2.6% |
| Crit Resistance | 15% | 0.8% | 30% | 2.2% |
| Crit Damage | +15% | 1.8% | +25% | 2.2% |
| Healing Done | +8% | 1.1% | +15% | 2.1% |
| Evasion | +8 | 1.9% | +12 | 2.0% |
| Healing Received | +8% | 1.6% | +15% | 1.7% |
| Damage | +5% | 2.6% | +6% | 1.6% (noise) |
| Hardy (DoT taken) | −10% | 0.4% | −20% | 1.5% |
| Crit Chance | +3% | 1.2% | +5% | 1.1% |
| Lingering (DoT duration) | +15% | 0.0% | +25% | 0.2% |
| Regen | +1% | 0.2% | = | 0.2% |
| Magic Pierce | 8% | 0.1% | — | replaced |

**What it says:**
- **HP was far too strong.** Vitality and Max HP gave 2–3 times what anything else did. Cut hard.
- **Main attributes are the strongest affixes even after the cut.** That's fine: they only help one class, and the off-attribute weight and requirements already price that.
- **Magic Pierce does nothing:** only casters and one spirit have magic resistance (20), everyone else 0.

**Limits:**
- **One Warden fight at full HP.** Regen and anything between fights (Vitality's recovery, post-fight healing) isn't counted, which is why Regen reads 0.2%.
- **Build affixes look weak when everyone has them:** Crit, Lingering, Healing Done and Damage % only help some characters. On the right build they're worth more than this shows.
- **One point (level 35, tier 5), pure affixes only.** Hybrids follow from the 60% rule; special affixes weren't tested.

**Second check (2026-12-16): percentages against flat affixes by tier.** Same method, with the section 8 enemy magic resistance, at level 10 / tier 1, 20 / 3, 35 / 5 and 45 / 10. Average gain per affix:

| | Tier 1 | Tier 3 | Tier 5 | Tier 10 |
|---|---|---|---|---|
| Flat affixes (12) | 1.7% | 3.1% | 3.2% | 2.9% |
| Percentages (13), no growth | 1.1% | 2.2% | 1.6% | 1.2% |
| Percentages, × (1 + 0.2 × (tier − 1)) | — | 2.9% | 3.1% | 3.4% |
| Percentages, × (1 + 0.3 × (tier − 1)) | — | 3.1% | 4.0% | 4.4% |
| Capped and fixed (6), no growth | 0.7% | 1.5% | 1.4% | 0.7% |

- **Without growth** percentages fall from about 70% of a flat affix's value to about 40% by tier 10.
- **0.2 keeps them level** with flat affixes; 0.3 overshoots. So 0.2 it is.
- **Outliers at tier 10 with 0.2:** Haste 10.4% (2.7% unscaled: it stays fixed) and % Max HP 10.2% (half growth). Flat HP grows in value too (Vitality 7.0%, Max HP 6.0% at tier 10): slowed, see the third check.
- **Capped affixes** fade deeper (0.7% at tier 10) but can't safely grow; fine for now, re-check before 1.0.

**Third check (2026-12-16): slower HP growth.** Same method and enemy magic resistance. Gain per affix, before → after:

| Affix | Rule | Tier 3 | Tier 5 | Tier 10 |
|---|---|---|---|---|
| Vitality | 0.5 → 0.25 per tier | 3.7% → 3.7% | 3.9% → 2.8% | 7.0% → 2.6% |
| Max HP | 0.5 → 0.25 per tier | 3.5% → 2.5% | 4.3% → 2.5% | 6.0% → 3.5% |
| % Max HP | 0.2 per tier → fixed | 3.9% → 2.4% | 6.3% → 3.4% | 10.2% → 2.9% |

All three now sit at 2.5–3.7%, in line with the ~3% average of other affixes. Vitality rounds to whole points, so it moves in steps (+2 at tier 3 either way).

## 8. Enemy magic resistance (decided 2026-12-16)

Today only Casters (20) and the Crypt's Wailing Spirit (20) have magic resistance; every other enemy, bosses and Wardens included, has 0. So magic damage is almost never reduced while physical damage always meets armor, and Magic Pierce has nothing to pierce.

**Magic resistance already scales like armor:** both are the role's base × the depth factor (`enemies.ts`), and mitigation divides by 100 × the depth factor, so the reduction stays the same at every tier. Only the base values change:

| Role | Armor | Magic resistance now | Proposed | Reduction (any tier) |
|---|---|---|---|---|
| Bruiser | 20 | 0 | **10** | 9% |
| Tank | 60 | 0 | **20** | 17% |
| Caster | 10 | 20 | **40** | 29% |
| Archer | 10 | 0 | **10** | 9% |
| Special | 15 | 0 | **15** | 13% |

Tanks resist steel more than spells, and Casters the reverse, so the mix of enemies matters to physical and magic parties alike. Average magic resistance ≈ 19 against armor's ≈ 23. Bosses and Wardens take their role's values, as they do for armor.

**Lab check:** strongest Warden beaten with and without the change, 7 parties (one or two Int characters each), 6 themes, 6 seeds, at tiers 3, 5 and 10. Changes were **−4% to +4%, within the noise**; parties with two Int characters lost about 2–3% at tiers 5 and 10. Magic is a small share of most parties' damage, so this costs Int parties little.
