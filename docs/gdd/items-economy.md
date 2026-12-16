# Items and Economy

## Gear slots (per character)

| Slot | Notes |
|---|---|
| Mainhand | Weapon |
| Offhand | Shield, second weapon, focus, etc. |
| Armor | |
| Trinket ×2 | Carry most build-defining effects |

### Weapons and base stats

Starting values (open question 13). Base stats grow **+50% of base per item tier**: × (1 + 0.5 × (tier − 1)). That is half the enemies' step (FA b), so newer gear helps but can't keep up with depth alone.

**Weapons** (tier 1). Two-handed weapons fill the offhand too.

| Weapon | Attribute | Hands | Damage | Interval | Also |
|---|---|---|---|---|---|
| Sword | Str | 1 | 10 | 2.0 s | |
| Mace | Str | 1 | 12 | 2.2 s | |
| Greataxe | Str | 2 | 18 | 2.6 s | |
| Dagger | Agi | 1 | 7 | 1.5 s | |
| Gun | Agi | 1, ranged | 8 | 2.0 s | |
| Bow | Agi | 2, ranged | 14 | 2.4 s | |
| Wand | Int | 1 | 4 | 2.0 s | +8 magic power |
| Staff | Int | 2 | 6 | 2.4 s | +15 magic power |

- The weapon sets the **basic attack interval**.
- **Dual-wielding:** any one-handed weapon can go in the offhand and **adds 50% of its damage** to the mainhand's. The mainhand sets the interval. **Guns are the exception:** only the Pistoleer can put a gun in the offhand, and fires it as a full second shot (see [Guns](#guns)).

**Offhand items:** **Shield** (Str) +15 armor · **Focus** (Int) +8 magic power · **Charm** (Agi) +3% crit chance · or a one-handed weapon.

**Armor:** **Plate** (Str) 20 armor · **Leather** (Agi) 8 armor and 10 evasion · **Robes** (Int) 3 armor and 15 ward.

**Trinkets** have no base stat, only affixes (and a unique's special effect).

### Guns

- Guns are a **one-handed Agi weapon** that goes in the mainhand. Any character who meets the requirements can use one.
- Only the **Pistoleer** (Machina × Agi) can **dual-wield** guns, with a second one in the offhand (see [characters.md](characters.md#2-machina--agi-pistoleer-guns)). A gun in the offhand behind a mainhand that isn't a gun counts as an ordinary dual-wielded weapon (+50% of its damage).

## Rarity and affixes

Reworked in 0.7 from [affix-plan.md](../drafts/affix-plan.md) (option A, decided 2026-12-15/16), after the Path of Exile modifier list: prefixes and suffixes, weights by slot, hybrids.

| Rarity | Affixes |
|---|---|
| Common | 0 |
| Uncommon | 1, a prefix or a suffix (50/50) |
| Rare | 1 prefix + 1 suffix |
| Epic | 2 prefixes + 2 suffixes |
| Unique | 2 prefixes + 2 suffixes, fixed: its **effect** is one of them (a special affix), the other 3 are generic |
| Trinket | As its rarity, but the **first affix is always special** (it makes up for trinkets having no base stats) |

The end-game goal is several Epics and a unique per character; rarity weights carry the jump from Rare to Epic.

- **Two pools.** The **generic pool**, 25 prefixes and 25 suffixes (pure stats and 19 hybrids), rolls on all random gear. The **special pool**, 13 prefixes and 13 suffixes, rolls only on trinkets; each unique's effect is its own special affix and is found nowhere else. **Prefixes** are power, damage and the defenses you can see (HP, armor, evasion, ward); **suffixes** are attributes, crit, haste, resistance, sustain and duration. Every affix, its size and weights are in [affix-plan.md](../drafts/affix-plan.md) sections 2–4, `src/content/affixes.ts` and `tuning.ts` → `items`.
- **Rolling:** for each side, pick by **slot weight × attribute fit**. Slot weights (main hand, offhand, armor, trinket) go 0–3; an affix that suits another attribute than the item's has half weight; untagged ones (Max HP, Haste…) always fit. An item never has the same affix twice, nor more than **one hybrid**. All Attributes rolls only on trinkets.
- **Sizes** (tier 1) roll 75–125%. With the item's tier, **flat** sizes grow +50% a tier (like base stats), **Vitality and Max HP** +25%, **percentages** +20%. Haste, % Max HP, Damage Reduction, Crit Resistance, Hardy, Effect Duration, Lingering and Magic Pierce don't grow (they have caps or would reach them). Hybrids give **60%** of each stat. **Special** affixes don't grow. **% affixes** (% Armor, % Max HP…) multiply all of that stat: attributes, base stats and flat affixes.
- **Party-wide specials** (Foresight, Prospector, Scholar, Salvager, Fleet, Field Medic, Lucky Find) add up across the party to a cap. **Foresight** keeps its fixed 25% a fork, up to 100% (see [maze.md](maze.md#fork-hints)).
- **Requirements** come from the item, with no class locks: **10** of the base's attribute, plus **2.5 per affix**, both **× (1 + 0.3 × (tier − 1))**, rounded up. An affix counts on the base's attribute if it suits it, suits any, or is special (a unique's effect counts as one); otherwise on the first attribute it suits, which starts a **second requirement** at 10. So a tier-1 Common needs 10, a Rare 15, an Epic or unique 20; at tier 6, 25 / 38 / 50. Attribute affixes count for stats but **not for requirements**. Tempering raises them, and the Forge warns when the wearer wouldn't meet them; a worn item stays on.
- **Item level** comes from the depth where the item dropped (or the tier it was tempered to) and scales base stats and affix sizes.
- Trinket bases are **Ring (Str), Talisman (Agi), Amulet (Int)**; a trinket never drops as Common. A unique salvages and sells like an Epic.

### Item names

Since 0.9 (designer, 2026-12-16). A random item is called by its affixes: the **prefix's name, the base, the suffix's name** ("Stout Plate of the Ox"). A Common is just its base, and a unique keeps its own name.

- **Generic affixes** have **five names each, one per roll tier** (T5 to T1), hybrids included; **special** ones have one. 276 names in all, listed in [affix-names.md](../drafts/affix-names.md) and `src/content/affixNames.ts`.
- **Epics** have two affixes a side and use the better one: a special always wins, then the best roll tier, then the first on the item.
- The name shows how good the **roll** is, not the item's tier, which is shown beside it. Rerolling can change the name; tempering doesn't.
- Affix names appear only in item names. Item cards, the Codex and the Forge use the plain stat names.

## Drops

| Source | Items |
|---|---|
| Fight | 1 |
| Elite | 1 |
| Boss | 2 |
| Warden | 3, at least one Rare or better |
| Treasure | 2–3 |

**Rarity weights** are the same everywhere: **Common 60 / Uncommon 25 / Rare 12 / Epic 3**. Depth raises only the item level.

### Uniques

- Each **region theme has its own pool** of uniques.
- A unique can drop **anywhere** in a region of its theme, at a very small chance (draft: 0.5% per item dropped).
- A theme's **boss** has **5 times** that chance (draft: 2.5%).
- **0.2:** the pool has 3 placeholder Lowmere uniques (Bogwalker's Plate, Leechfang, Drowned Bell) so the system can be tested (Q2 a); full pools come in 0.5. **0.3** adds 3 placeholders each for Cinderhall (Riveted Bulwark: front row +10% armor; Overclock Coil: +20% haste for the first 10 s; Slaghammer: every 4th basic attack unevadable, +50% damage) and Hollowmarch (Gravewarden's Shroud: 15% of max ward back per enemy kill, up to the maximum; Bonecaller's Ring: 5% of max HP per enemy kill; Lichbane: +50% damage against raised enemies, and its kills can't be raised). These are Claude's designs. A guaranteed unique takes the place of one of the Warden's 3 drops. Uniques are kept even in a full pack.
- **Full pools (0.5 sheet 5, settled 2026-12-15):** **6 uniques per theme**, 36 in all (Q18 a). The 18 placeholders above stay (Q20 a), and 3 are added per theme (Q19 a). Each pool has **2 Str, 2 Agi and 2 Int** items, and every base is used somewhere. Each unique has fixed affixes fitting its attribute and a special effect (0.7: 3 generic affixes plus the effect as its special affix, 2 prefixes + 2 suffixes in all; see [affix-plan.md](../drafts/affix-plan.md#uniques-effect-as-special-affix) and `src/content/uniques.ts`). Numbers are starting values; names are working names.
  - **Lowmere:** **Bogcleaver** (greataxe): basic attacks poison the target for 30% of the hit over 4 s. **Witchbloom Staff** (staff): damage over time you apply lasts 50% longer. **Leech Charm** (charm): crits heal the wearer for 3% of max HP.
  - **Cinderhall:** **Rivetgun** (gun): basic attacks ignore 25% of armor. **Arc Focus** (focus): magic skill hits jump to a second enemy for 30%. **Furnace Heart** (amulet): +1% damage per second of the fight, up to +25%.
  - **Hollowmarch:** **Deathknight's Plate** (plate): once per fight, a blow that would fell the wearer leaves them at 1 HP with a ward worth 20% of max HP. **Gravebow** (bow): +25% damage to the back row. **Ghoulhide Jerkin** (leather): each enemy kill gives +20% haste for 4 s.
  - **Greenmaw:** **Ironhide Shield** (shield): blocks one hit fully every 8 s. **Thornspeaker's Staff** (staff): healing past full HP becomes ward, up to 20% of max HP. **Mossweave Robes** (robes): below 50% HP, heals 1% of max HP per second.
  - **Vesperhold:** **Executioner's Axe** (greataxe): a kill resets the cooldown of the wearer's longest skill (longest base cooldown; a tie goes to the first slot). **Pilgrim's Charm** (charm): immune to the first control effect each fight. **Vesper** (gun): every 6 s, the next basic attack silences for 1.5 s (silence on bosses works like any control).
  - **Nightwell:** **Abyssal Plate** (plate): below 50% HP, +25% evasion rating. **Starless Bow** (bow): basic attacks can't be evaded. **Hungering Staff** (staff): each kill gives +5% magic power until the fight ends, up to 5 stacks.
  - **Details (B11 a and the build):** Thornspeaker's Staff counts **any healing the wearer gives**, and the ward goes to **whoever is healed**. Ironhide Shield and the Justiciar's Aegis block separately. Witchbloom Staff keeps the strength per second, so it deals more in total, and its +50% adds to Lingering Magic's +25%. Ghoulhide Jerkin counts any enemy that falls; Hungering Staff and Executioner's Axe only the wearer's own kills. The Axe doesn't reset built-in skills. The Pistol is first ready 6 s into a fight.
  - **Drop chance** stays **0.5%** per item, **2.5%** from bosses (Q21 a).
  - **Guns** follow the usual rule: anyone can use one in the mainhand, only the Pistoleer in the offhand.
- Every Warden has a **theme and a tier**. The **first time you beat each theme-and-tier combination**, the Warden drops a **guaranteed unique** from its theme's pool. It **prefers one you've never found** (in this save, whether kept or not), then falls back to random (Q22 a). New tiers keep providing new combinations, so these never run out.

## Auto-salvage

- The player sets a **rarity threshold**. Any find below it is salvaged into Scrap on the spot.
- Uniques are never auto-salvaged.
- **Salvage now** applies the rule to the items already in the pack (equipped gear is never touched).

## Forge

The Forge works on items you already have. It **doesn't craft new items**: gear comes from drops.

| Action | Effect | Common | Uncommon | Rare | Epic | Unique |
|---|---|---|---|---|---|---|
| **Reroll** | Reroll one affix | — (no affixes) | 10 | 20 | 40 | Not allowed |
| **Temper** | Raise the item's level to the current tier | 6 | 12 | 24 | 48 + 1 Shard | 48 + 1 Shard × tier |

- Costs are in Scrap **× the current tier** (doubled in 0.7, Q3 c; were 5/10/20 to reroll and 3/6/12/24/24 to temper). The **current tier** is the deepest tier reached (from the depth record); the Forge works only at camp.
- **Reroll** (0.2): the player picks the affix; it becomes a new random affix the item doesn't already have. **0.7:** it keeps its side (a prefix becomes a prefix), and a trinket's special affix becomes another special one.
- **Uniques** can only be tempered, so a favorite unique stays useful deeper. Their fixed effects can't be changed. Tempering a unique costs **48 Scrap × tier plus 1 Relic Shard × tier** (0.7; was 1 Shard flat). Tempering an **Epic** costs **1 Relic Shard** on top of its Scrap (0.7; was none). The Shards don't get cheaper with Forge levels.
- **Forge levels** do two things:
  - **Unlock rerolls by rarity:** level 1 rerolls Uncommon items, level 2 Rare, level 3 Epic. Tempering is available from level 1.
  - **Lower costs:** each level takes **10% off what's left** of Forge costs, so they never reach zero. Cost multiplier = 0.9^level, so level 5 is about −41% and level 10 about −65%.

## Currencies

| Currency | Source | Spent on |
|---|---|---|
| **Gold** | Fight **4 × tier** (K7 a, 0.7; was 5), Elite **15 × tier**, Boss **30 × tier**, Warden **100 × tier**, Treasure **20 × tier** (plus 2–3 items), selling. About 75–90 per region in tier 1 | Merchants, building upgrades, respecs |
| **Scrap** | Salvaged items: 1 / 2 / 4 / 8 by rarity (Common / Uncommon / Rare / Epic), **× the item's tier** | Forge: rerolling and tempering |
| **Relic Shards** | **1 per boss**, **5 per Warden**, a **2% chance of 1** per won **Fight or Elite** in tier 3 and deeper, recruit hints for finished shrines, and the one-time first-fall reward (3). A full tier gives about 14 | Shortcuts (Waygate), shrine levels (recruits, Shards only) |

Costs are listed in [camp.md](camp.md#costs).

## Merchant

Starting values (Tuning 6).

- Sells **4–6 items** of the current tier, **Rare or better only** (0.7; was any rarity, by the drop weights): **Rare 2/3, Epic 1/3** (weights 2 : 1, `merchant.rarityWeights`).
- Each ware has a **1% chance** to be a **unique** of the region's theme instead (0.7; merchants used to sell no uniques). It costs the Epic price, and buying it counts as finding it.
- **Buy prices × tier:** Common **18**, Uncommon **45**, Rare **108**, Epic and Unique **270** Gold (0.7: 10% off; were 20 / 50 / 120 / 300). Only Rare and better are on sale now.
- **Selling** gives **20%** of the full value (Common 20, Uncommon 50, Rare 120, Epic and Unique 300, × tier), so sale prices didn't change with the discount.
- **0.2:** a merchant is a decision stop: the party waits while you buy and sell (from the Pack), then walks on. The Quartermaster's Gold bonus counts on sales too.

## Pack

- The pack has **20 item slots** at the start. Currencies don't take slots.
- Each Quartermaster level adds **+5 slots**.
- **Full pack:** a decision stop asks whether to return to camp (the maze shifts) or keep going with new finds auto-salvaged.
- Pack contents are **kept when the party falls**.
