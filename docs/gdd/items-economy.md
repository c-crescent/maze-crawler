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

| Rarity | Random affixes |
|---|---|
| Common | 0 |
| Uncommon | 1 |
| Rare | 2 |
| Epic | 3 |
| Unique | Hand-made, with a fixed special effect |

- **Item level** comes from the depth where the item dropped and scales base stats and affix size.
- **Requirements:** items need minimum attributes to equip. There are no class locks. An item needs **10** in its own attribute (Str, Agi or Int), whatever its tier; **Rare +5, Epic +10**.
- **Affixes** (19): Str, Agi, Int, Vit · physical power, magic power · +% damage · crit chance, crit damage · haste · max HP, ward, regen · armor, magic resistance, evasion, accuracy · healing done · **Foresight** (trinkets only, 0.5: a fixed 25% chance per fork to reveal it, whatever the tier; the party's chances add up, to at most 100%; see [maze.md](maze.md#fork-hints)). Their tier-1 sizes are set in play.
- **0.2 placeholders (Q3 a, to be set in play):** tier-1 sizes Str/Agi/Int/Vit 3 · physical and magic power 6 · damage +5% · crit chance +3% · crit damage +15% · haste +4% · max HP 30 · ward 15 · regen +1% · armor and magic resistance 10 · evasion and accuracy 8 · healing done +8%. Each affix rolls 75–125% of its size. Flat affixes grow with the item's tier like base stats; percentages don't (like the Charm's crit). An item never has the same affix twice. All in `tuning.ts` → `items`.
- **Filled in for 0.2 (not decided before):** attribute affixes count for stats but **not for item requirements**; uniques need what an Epic needs (+10); trinket bases are **Ring (Str), Talisman (Agi), Amulet (Int)**, and a trinket never drops as Common (it would carry nothing); a unique salvages and sells like an Epic.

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
- **0.2:** the pool has 3 placeholder Mire uniques (Bogwalker's Plate, Leechfang, Drowned Bell) so the system can be tested (Q2 a); full pools come in 0.5. **0.3** adds 3 placeholders each for the Foundry (Riveted Bulwark: front row +10% armor; Overclock Coil: +20% haste for the first 10 s; Slaghammer: every 4th basic attack unevadable, +50% damage) and the Crypt (Gravewarden's Shroud: 15% of max ward back per enemy kill, up to the maximum; Bonecaller's Ring: 5% of max HP per enemy kill; Lichbane: +50% damage against raised enemies, and its kills can't be raised). These are Claude's designs. A guaranteed unique takes the place of one of the Warden's 3 drops. Uniques are kept even in a full pack.
- **Full pools (0.5 sheet 5, settled 2026-12-15):** **6 uniques per theme**, 36 in all (Q18 a). The 18 placeholders above stay (Q20 a), and 3 are added per theme (Q19 a). Each pool has **2 Str, 2 Agi and 2 Int** items, and every base is used somewhere. Each unique has **2 fixed affixes** fitting its attribute (picked during the build, listed in `src/content/uniques.ts`) and a special effect. Numbers are starting values; names are working names.
  - **Mire:** **Bogcleaver** (greataxe): basic attacks poison the target for 30% of the hit over 4 s. **Witchbloom Staff** (staff): damage over time you apply lasts 50% longer. **Leech Charm** (charm): crits heal the wearer for 3% of max HP.
  - **Foundry:** **Rivetgun** (gun): basic attacks ignore 25% of armor. **Arc Focus** (focus): magic skill hits jump to a second enemy for 30%. **Furnace Heart** (amulet): +1% damage per second of the fight, up to +25%.
  - **Crypt:** **Deathknight's Plate** (plate): once per fight, a blow that would fell the wearer leaves them at 1 HP with a ward worth 20% of max HP. **Gravebow** (bow): +25% damage to the back row. **Ghoulhide Jerkin** (leather): each enemy kill gives +20% haste for 4 s.
  - **Wildwood:** **Ironhide Shield** (shield): blocks one hit fully every 8 s. **Thornspeaker's Staff** (staff): healing past full HP becomes ward, up to 20% of max HP. **Mossweave Robes** (robes): below 50% HP, heals 1% of max HP per second.
  - **Sanctum:** **Executioner's Axe** (greataxe): a kill resets the cooldown of the wearer's longest skill (longest base cooldown; a tie goes to the first slot). **Pilgrim's Charm** (charm): immune to the first control effect each fight. **Inquisitor's Pistol** (gun): every 6 s, the next basic attack silences for 1.5 s (silence on bosses works like any control).
  - **Abyss:** **Abyssal Plate** (plate): below 50% HP, +25% evasion rating. **Starless Bow** (bow): basic attacks can't be evaded. **Hungering Staff** (staff): each kill gives +5% magic power until the fight ends, up to 5 stacks.
  - **Details (B11 a and the build):** Thornspeaker's Staff counts **any healing the wearer gives**, and the ward goes to **whoever is healed**. Ironhide Shield and the Justiciar's Aegis block separately. Witchbloom Staff keeps the strength per second, so it deals more in total, and its +50% adds to Lingering Magic's +25%. Ghoulhide Jerkin counts any enemy that falls; Hungering Staff and Executioner's Axe only the wearer's own kills. The Axe doesn't reset built-in skills. The Pistol is first ready 6 s into a fight.
  - **Drop chance** stays **0.5%** per item, **2.5%** from bosses (Q21 a).
  - **Guns** follow the usual rule: anyone can use one in the mainhand, only the Pistoleer in the offhand.
- Every Warden has a **theme and a tier**. The **first time you beat each theme-and-tier combination**, the Warden drops a **guaranteed unique** from its theme's pool. It **prefers one you've never found** (in this save, whether kept or not), then falls back to random (Q22 a). New tiers keep providing new combinations, so these never run out.

## Auto-salvage

- The player sets a **rarity threshold**. Any find below it is salvaged into Scrap on the spot.
- Uniques are never auto-salvaged.

## Forge

The Forge works on items you already have. It **doesn't craft new items**: gear comes from drops.

| Action | Effect | Common | Uncommon | Rare | Epic | Unique |
|---|---|---|---|---|---|---|
| **Reroll** | Reroll one affix | — (no affixes) | 10 | 20 | 40 | Not allowed |
| **Temper** | Raise the item's level to the current tier | 6 | 12 | 24 | 48 + 1 Shard | 48 + 1 Shard × tier |

- Costs are in Scrap **× the current tier** (doubled in 0.7, Q3 c; were 5/10/20 to reroll and 3/6/12/24/24 to temper). The **current tier** is the deepest tier reached (from the depth record); the Forge works only at camp.
- **Reroll** (0.2): the player picks the affix; it becomes a new random affix the item doesn't already have.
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

- Sells **4–6 items** of the current tier, with random rarity.
- **Buy prices × tier:** Common **20**, Uncommon **50**, Rare **120**, Epic **300** Gold.
- **Selling** gives **20%** of the buy price.
- **0.2:** a merchant is a decision stop: the party waits while you buy and sell (from the Pack), then walks on. The Quartermaster's Gold bonus counts on sales too. Merchants don't sell uniques.

## Pack

- The pack has **20 item slots** at the start. Currencies don't take slots.
- Each Quartermaster level adds **+5 slots**.
- **Full pack:** a decision stop asks whether to return to camp (the maze shifts) or keep going with new finds auto-salvaged.
- Pack contents are **kept when the party falls**.
