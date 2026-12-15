# Affix plan: option A (draft)

Status: **draft for review, nothing built.** Once approved, it replaces "Rarity and affixes" in [items-economy.md](../gdd/items-economy.md#rarity-and-affixes).
References: the Path of Exile modifier list (poedb.tw/us/Modifiers_list) and unique list (poedb.tw/us/Unique_item).

## Summary

- **Two pools.** A **generic pool** of 25 prefixes and 25 suffixes (stats, pure or hybrid) rolls on all random gear. A **special pool** of 13 prefixes and 13 suffixes (small effects) rolls only on trinkets, or is set by hand on uniques.
- **Prefix and suffix.** Prefixes are power, damage and the defenses you can see (HP, armor, evasion, ward). Suffixes are attributes, crit, haste, resistance, sustain and duration. A Rare always gets one of each, so it's never all offense or all defense.
- **Weights by slot and base attribute.** This replaces the even pick: Magic Power mostly rolls on Int gear and weapons, armor on body armor and offhands, and so on. Fewer dead rolls, without class locks.
- **Kept from today:** sizes stored as a roll (0–1) and read at the item's tier; ±25% roll range; flat affixes grow with tier and percentages don't; the Forge's reroll; uniques fixed.

## 1. Rules

### Affix slots by rarity

| Rarity | Affixes | Prefix / suffix |
|---|---|---|
| Common | 0 | — |
| Uncommon | 1 | Either side, 50/50 |
| Rare | 2 | 1 prefix + 1 suffix |
| Epic | 3 | 2 + 1 or 1 + 2, 50/50. At most **2 per side** |
| Trinket (Uncommon+) | as above | The **first affix is always special** (side picked 50/50); the rest are generic |
| Unique | fixed | Its effect + **2 generic + 1 special**, set by hand; at most 2 per side |

So an Uncommon trinket is one special affix; a Rare trinket is one special plus one generic on the other side; an Epic trinket is one special plus two generic.

### Rolling

1. Pick the side (by the table above).
2. From that side's pool, drop affixes the item already has, a second hybrid (**at most one hybrid per item**), and anything with weight 0 for this slot.
3. Pick by **weight = slot weight × attribute fit**:
   - **Slot weight** (columns M, O, A, T below: main hand, offhand, armor, trinket): 0 = never, 1 = 100, 2 = 200, 3 = 300.
   - **Attribute fit:** each affix is tagged with the attributes it suits (S, A, I) or none (—). If the item's base attribute isn't in the tag, × 0.25. Untagged affixes are always × 1. It isn't 0, so odd builds can still find their stats.
4. Roll quality 0–1, as today.

### Sizes

- Sizes below are **tier 1**. Each roll is 75–125% of the size.
- **Flat** sizes grow with the item's tier (× 1 + 0.5 × (tier − 1)), like base stats. **Percentages** and special affixes don't.
- **Hybrids** give **60%** of each stat's pure size (PoE's hybrids sit around 60–70% of a pure mod). Two stats at 60% is 120% in total, paid for by being one affix.
- **Percentage mods** (the "% Armor" kind) multiply everything the character has of that stat, gear and base included (`Mod.pct` already does this in battle.ts).

### Forge

- **Reroll** keeps the affix's side: a prefix becomes a new prefix. On a trinket, the special affix rerolls into another special. Costs and level gates unchanged.
- Uniques still can't be rerolled.

## 2. Generic prefixes (25)

| # | Affix | Tier-1 size | M | O | A | T | Fits | Notes |
|---|---|---|---|---|---|---|---|---|
| P1 | Physical Power | +6 | 3 | 1 | 1 | 2 | S A | today's affix |
| P2 | Magic Power | +6 | 3 | 2 | 1 | 2 | I | today's affix |
| P3 | % Physical Power | +8% | 2 | 1 | 0 | 1 | S A | new: `physPower` pct |
| P4 | % Magic Power | +8% | 2 | 2 | 0 | 1 | I | new: `magicPower` pct |
| P5 | Damage | +5% | 2 | 1 | 1 | 2 | — | today's affix |
| P6 | Magic Pierce | ignores 8% of magic resistance | 2 | 1 | 0 | 1 | I | new: `mrPierce` |
| P7 | Max HP | +30 | 0 | 2 | 3 | 2 | — | today's affix |
| P8 | % Max HP | +6% | 0 | 1 | 2 | 1 | S | new |
| P9 | Armor | +10 | 0 | 2 | 3 | 1 | S | today's affix |
| P10 | % Armor | +15% | 0 | 2 | 2 | 0 | S | new |
| P11 | Evasion | +8 | 0 | 2 | 3 | 1 | A | today's affix |
| P12 | % Evasion | +15% | 0 | 1 | 2 | 0 | A | new |
| P13 | Ward | +15 | 0 | 2 | 3 | 1 | I | today's affix |
| P14 | % Ward | +15% | 0 | 2 | 2 | 0 | I | new |
| P15 | Healing Done | +8% | 1 | 2 | 1 | 2 | I | today's affix |
| P16 | Damage Reduction | 3% less damage taken | 0 | 2 | 2 | 0 | S | new: `dmgReduce` (cap 75%) |
| P17 | Physical Power + Accuracy | +3.6 / +4.8 | 3 | 1 | 0 | 1 | S A | hybrid |
| P18 | Magic Power + Ward | +3.6 / +9 | 2 | 2 | 1 | 1 | I | hybrid |
| P19 | Max HP + Armor | +18 / +6 | 0 | 2 | 3 | 0 | S | hybrid |
| P20 | Armor + Evasion | +6 / +4.8 | 0 | 1 | 2 | 0 | S A | hybrid |
| P21 | Evasion + Max HP | +4.8 / +18 | 0 | 1 | 2 | 1 | A | hybrid |
| P22 | Ward + Max HP | +9 / +18 | 0 | 1 | 2 | 1 | I | hybrid |
| P23 | Magic Power + Healing Done | +3.6 / +4.8% | 2 | 2 | 0 | 1 | I | hybrid |
| P24 | Armor + Magic Resistance | +6 / +6 | 0 | 2 | 2 | 0 | S | hybrid |
| P25 | Physical Power + Max HP | +3.6 / +18 | 2 | 1 | 1 | 1 | S | hybrid |

## 3. Generic suffixes (25)

| # | Affix | Tier-1 size | M | O | A | T | Fits | Notes |
|---|---|---|---|---|---|---|---|---|
| S1 | Strength | +3 | 1 | 1 | 1 | 3 | S | today's affix |
| S2 | Agility | +3 | 1 | 1 | 1 | 3 | A | today's affix |
| S3 | Intellect | +3 | 1 | 1 | 1 | 3 | I | today's affix |
| S4 | Vitality | +3 | 0 | 1 | 2 | 3 | — | today's affix |
| S5 | Crit Chance | +3% | 2 | 1 | 0 | 2 | A | today's affix |
| S6 | Crit Damage | +15% | 2 | 1 | 0 | 2 | A | today's affix |
| S7 | Haste | +4% | 2 | 1 | 1 | 2 | — | today's affix |
| S8 | Accuracy | +8 | 2 | 1 | 0 | 1 | A | today's affix |
| S9 | Magic Resistance | +10 | 0 | 2 | 3 | 2 | — | today's affix |
| S10 | Regen | +1% | 0 | 1 | 2 | 2 | — | today's affix |
| S11 | Healing Received | +8% | 0 | 1 | 2 | 2 | — | new: `healRecv` |
| S12 | Effect Duration | timed effects the wearer applies last +10% | 1 | 2 | 0 | 2 | I | new: `buffDuration` |
| S13 | Lingering | damage over time the wearer applies lasts +15% | 2 | 1 | 0 | 1 | — | new: `dotDuration` |
| S14 | Crit Resistance | crits against the wearer do 15% less extra damage | 0 | 2 | 2 | 1 | S | new: `critResist` |
| S15 | Hardy | −10% damage over time taken | 0 | 1 | 2 | 1 | — | new: `dotTaken` |
| S16 | Strength + Agility | +1.8 / +1.8 | 1 | 1 | 1 | 2 | S A | hybrid |
| S17 | Strength + Intellect | +1.8 / +1.8 | 1 | 1 | 1 | 2 | S I | hybrid |
| S18 | Agility + Intellect | +1.8 / +1.8 | 1 | 1 | 1 | 2 | A I | hybrid |
| S19 | Strength + Vitality | +1.8 / +1.8 | 1 | 1 | 2 | 2 | S | hybrid |
| S20 | Agility + Vitality | +1.8 / +1.8 | 1 | 1 | 2 | 2 | A | hybrid |
| S21 | Intellect + Vitality | +1.8 / +1.8 | 1 | 1 | 2 | 2 | I | hybrid |
| S22 | All Attributes | +1 to Str, Agi, Int and Vit | 0 | 0 | 0 | 1 | — | hybrid, trinkets only |
| S23 | Crit Chance + Crit Damage | +1.8% / +9% | 2 | 1 | 0 | 1 | A | hybrid |
| S24 | Crit Chance + Accuracy | +1.8% / +4.8 | 2 | 1 | 0 | 1 | A | hybrid |
| S25 | Magic Resistance + Regen | +6 / +0.6% | 0 | 1 | 2 | 1 | — | hybrid |

**About the counts:** all 18 of today's combat affixes stay (Foresight moves to the special pool). 32 are new: 13 pure (6 % versions of existing stats, 7 combat stats the engine has but no gear gives yet) and 19 hybrids.

## 4. Special pool

Small effects, not stats. They roll **only on trinkets** (as the first affix), or are **set by hand on uniques**. Sizes are fixed (no tier growth); the roll is ±25% like everything else, except where it says fixed.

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

### Specials on uniques

- Each unique gets **1 special affix** on top of its 2 fixed generic affixes and its effect. All 36 are assigned by hand when this is built.
- **No two uniques share the same pair of generic affixes plus special**, so each stays unique even though the pool is shared with trinkets.
- The special should **support the unique's effect, not repeat it**. For example: Leechfang (heals on basic attacks) + Bloodied; Starless Bow (can't be evaded) + First Blood; Furnace Heart (damage grows over the fight) + Fleet or Field Medic.

## 5. Moving from today

- **Keys stay:** today's 18 combat affixes keep their keys, so saves keep working. Each gets a side and weights. Foresight keeps its key and moves to the special pool.
- **Old items** keep their affixes even when they break the new rules (e.g. an Epic with 3 suffixes); the rules apply to new rolls and rerolls. Old trinkets have no special affix until rerolled. That needs no save version bump.
- **Uniques:** add the special to each of the 36 in `content/uniques.ts`; old copies pick it up when read, because it comes from the unique's definition.
- **Code:** `AFFIXES` gains `side`, `weights` (M/O/A/T), `fits`, `hybrid`, and for hybrids a list of stats; specials get `hooks` or a game-side reader (like Foresight). `rollAffix` takes side and slot and picks by weight. The balance runner's `USELESS` list can go: weights do that job.
- **UI:** item rows could show prefixes, then suffixes, then the special in a color of its own. The Codex lists both pools.

## 6. Open questions

1. **Epic split:** random 2+1 / 1+2, or always 2 prefixes + 1 suffix?
2. **Hybrid limit:** at most one hybrid per item, or no limit?
3. **Attribute fit off-tag:** × 0.25, or 0 (a hard filter: Magic Power never on Str gear)?
4. **Percentages and tier:** keep them flat forever, or give them PoE-style steps (e.g. +10% of size every 5 tiers) so tempering helps percentage items too?
5. **Trinkets:** special first affix always, or a chance (e.g. Rare+ only)? And should specials ever roll on non-trinkets at Epic?
6. **Party-wide specials (◆):** are the caps right? Gold, XP and Lucky Find feed the economy and need the balance runner.
7. **Uniques:** one special each as drafted, or swap one of the 2 generic affixes for it (keeping 2 affixes in all)?
8. **Sizes:** new sizes are placeholders, like today's. Test them with the balance runner before playtesting?
