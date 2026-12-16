# Changelog

## 0.8.1 — Item names (2026-12-16, test build)

### Item names

- **Items are named after their affixes:** "Stout Plate of the Ox" instead of "Plate". Every affix has its own name, 276 in all, and most have five that follow the roll from weakest to strongest (Hale, Stout, Burly, Hulking, Towering). Epics use their best prefix and suffix; uniques keep their own names.
- **The tier is a small tag** beside the name instead of part of it.
- The Gear tab's rows grow to fit, so long items are no longer cut off.
- No balance numbers change. Saves carry over, and the items in them get their new names.

## 0.8.0 — Names (2026-12-16, test build)

The narrative design is finished: the world, the gods and all 12 characters' stories are in `docs/gdd/narrative.md`. This version puts the final names into the game. The story text itself comes in 0.9, and no balance numbers change. Saves carry over, including what the Codex has seen.

### Names

- **Regions:** Lowmere (was the Mire), Cinderhall (the Foundry), Hollowmarch (the Crypt), Greenmaw (the Wildwood), Vesperhold (the Sanctum) and Nightwell (the Abyss).
- **Wardens:** the Drowned Suitor, the Iron Brow, the First Dead, the Tiger King, the Scribe and the Destroyer. The first boss is now the Leech Mother.
- **Enemies:** 14 new names: Drowner, Quillspitter, Mauler, Wallwright, Patcher, Slag Golem, Cantor, Culler, Packwolf, Leaper, Wrathguard, Graven Saint, Gazer and Nightbow.
- **Classes:** Vanguard (Strength), Skirmisher (Agility) and Adept (Intellect).
- **Characters:** the Zealot is now the **Inquisitor**. The Marrow's personal name is now **Arang** (was Izanami).
- **Also renamed:** the unique gun Inquisitor's Pistol is now **Vesper**, and the Scribe's The Inquisition is now **The Full Account**.

### Gods and domains

- Primal, Machina, Devotion and Umbra are now called **domains**, and each is shared by 3 gods. Every character has their own god, shown on the character sheet; each shrine lists its 3 gods.
- The character sheet shows the class with the main attribute ("Adept · Intellect"), and the Codex lists each follower as, for example, "Adept of Devotion".

## 0.7.0 — Balance (2026-12-16, test build)

The balance pass is finished. The designer playtested the 0.6.1 build and approved it, so its balance numbers are now final for this version (the full list is in the 0.6.1 section below). This version adds a merchant rework. Saves carry over.

### Merchants

- **Merchants sell Rare or better only:** two Rares for every Epic (they used to sell any rarity, at the drop odds).
- **10% off:** buying costs 90% of an item's value (Rare 108, Epic 270 Gold, × tier; were 120 and 300). Selling still gives 20% of the full value.
- **A rare unique:** each ware has a 1% chance to be a unique of the region's theme instead, at the Epic price. Buying one counts as finding it.

### Approved

- Approved with the playtest: each Agility character's own bonus, each Warden's own HP and damage, the second run's pass range in the balance runner (75–105 minutes), tempering being the only Forge action that costs Shards, and the other small gaps filled during the pass.
- The tester note in the Save panel no longer says the numbers are placeholders.

## 0.6.1 — The balance pass so far, and pack and gear UI (2026-12-16, test build)

A test build of the balance pass (0.7, still in progress), with a few pack and gear changes. Every character is retuned so each one adds about the same to a party, Agility characters hit and dodge harder, summoners field fewer and weaker summons, and the maze gets harder region by region. Saves carry over and get the new numbers at once.

### Pack and gear

- **Pack filter and auto-salvage popup.** The Pack can show all items or one rarity. Auto-salvage moved to a popup, opened by a button beside the Pack heading, which can also salvage the pack by the rule at once.
- **Gear can be changed during a fight.** The fight keeps the gear each character started it with; the change counts from the next fight.
- **Weapons show their DPS** (damage per second) instead of damage and attack interval: a Dagger reads 4.7 DPS, not 7 damage every 1.5 s.
- The unique-find card drops its **Open the pack** button: the pack is always in view (on phones, behind the Pack tab).

### Characters

- **Each character adds about the same to a fight.** With one character of each attribute in the party, every character now makes it about a third stronger, within 1.1 times of each other. Each character got its own damage, HP or power adjustment; the numbers are in the GDD (characters.md → Balance), and power changes show on the character sheet.
- **Shared skills toned down**, so god skills are picked more often: Mend heals for 85% (was 150%), Barrier shields for 20% (was 60%), Crippling Strike slows by 20% (was 40%), Quick Shot hits for 45% (was 50%), Deadly Rhythm gives +1.5% haste per crit (was 3%), Arcane Focus +12% magic power (was 15%).
- **Taunts protect the taunter:** Magnet Field also gives −50% damage taken, Challenge −25% (on top of its armor).
- **Reap** no longer removes the Rot it cashes in.
- Many character skills changed with their numbers; skill texts show the new values.

### Agility

- Each point of Agility gives **+2% crit chance** (was +0.4%) and +1% crit damage. Crit tiers add up instead of multiplying, and past 200% crit chance come **red crits** (×2.5).
- **Evasion:** 4 evasion rating per Agility (was 1). The party evades magic and area hits at half its evade chance; attacks that say they can't be evaded still always land.
- Accuracy past a sure hit turns into crit damage.
- Each Agility character has its own bonus per 20 Agility: the Pistoleer's Covering Fire weakens enemies she hits, the Wildwalker's forms each gain something, the Stalker's Smoke helps the party evade, the Penitent takes less damage as he loses HP.

### Summoners

- **Souls** (Marrow) and **Parts** (Rustmancer): summons now cost a resource. Both start at 3 and hold up to 6. Souls come from enemy deaths, Parts over time and from fallen constructs. Summon cooldowns are halved.
- Summons are much weaker (HP and ward ×0.175, attacks ×0.5), and each summoner can have at most 5.

### The maze

- **Enemies grow within a tier:** +13% HP and damage per region, so the last region before a Warden is about twice as hard as the first. It starts over in the next tier.
- **Wardens are about equally hard.** Each has its own HP and damage (was ×15 and ×2.5 for all), and the Drowned Titan's Toxin, the Iron Colossus's Piston Slam, Rending Pounce and Umbral Lash hit less hard. The Drowned Titan on the first run is unchanged.
- A party's second run now takes about 90 minutes.
- **Travel bar:** between rooms, the seconds countdown is replaced by a lantern moving down a corridor toward the next room's door, which shows that room's icon (or a fork).

### Gear: the affix rework

- **Prefixes and suffixes.** Gear now rolls from 25 prefixes (power, damage, HP, armor, evasion, ward) and 25 suffixes (attributes, crit, haste, resistance, sustain), including new ones like % Armor, Damage Reduction, Magic Pierce, Crit Resistance and Hardy, and **hybrids** that give 60% of two stats. An item has at most one hybrid.
- **Epics have 4 affixes** (2 prefixes + 2 suffixes, was 3). Rares have 1 of each; Uncommons 1 of either.
- **Affixes suit the item:** each rolls more often on some slots (no Max HP on weapons, armor mostly on body armor and offhands) and half as often on items of another attribute.
- **Sizes changed** (lab-checked so each is worth about the same): for example Max HP 12 (was 30), Strength 2 (was 3), Magic Power 7 (was 6), Crit Chance 5% (was 3%). Percentages now grow 20% a tier; Vitality and Max HP grow half as fast as other flat stats; capped ones don't grow.
- **Trinkets** always get a **special affix** first: 26 effects such as Opening Strike, Leeching, Momentum, Second Wind, Guarding or Last Light, and party-wide ones that add up: Foresight, Prospector (Gold), Scholar (XP), Salvager (Scrap), Fleet (travel), Field Medic (healing after fights) and Lucky Find (better drops).
- **Uniques** have 4 affixes too: their effect counts as one, plus 3 fixed ones (six uniques swapped one for a better fit).
- **Requirements grow with tier and affixes:** 10 of the item's attribute plus 2.5 per affix, all +30% a tier. An affix that suits another attribute asks for that one too, so a Plate with Magic Power needs some Intellect. Tempering warns if the wearer would fall short.
- **The Forge rerolls within a side:** a prefix becomes another prefix, a trinket's special affix another special.
- **Affixes show their roll tier:** a small tag before each affix, from **T1** (the top fifth of its 75–125% roll range) to **T5** (the bottom fifth). Hover it for the range. Affixes with a fixed size have none.
- Saves carry over: uniques get their new affixes, and requirements are worked out from each item.

### Enemies

- **Enemies resist magic:** Bruisers and Archers 10, Specials 15, Tanks 20, Casters 40 (was 20; the rest 0). Like armor, it grows with depth, so the reduction is the same at every tier.

### Economy

- **Gold per Fight:** 4 × tier (was 5).
- **The Forge costs twice as much Scrap:** tempering 6 / 12 / 24 / 48 / 48 by rarity, rerolling 10 / 20 / 40, all × tier.
- **Tempering costs Relic Shards** for the best items: an Epic 1 Shard, a Unique 1 Shard × the current tier (was 1 Shard for Uniques only).

### Under the hood

- **Fights take less work to simulate**, with exactly the same results.
- For development: the tests run in about 2 s instead of 7, the balance runner is faster, and duplicated test and lab code is gone.

## 0.6.0 — UI and quality of life (2026-12-15, test build)

A Codex to look things up in, settings for what stops the game, and a better fit on phones. Nothing about fights, loot or the maze changes unless you turn a stop off. Saves from 0.5 carry over.

### Codex

- **Characters, regions and enemies, items, the maze, and combat terms**, behind the book icon.
- It fills in as you play: what you haven't met shows as Unknown, with a count. The rules are always open.
- Older saves start with what they can prove: your followers, uniques found, Wardens beaten and the region you're in.

### Decision stops

- The Save button is now **Menu**. In it, each kind of stop can be **turned off**: forks, bosses and Wardens, level-ups, events and offerings, merchants, notable finds, and a full pack. Each switch says what the party does instead. A defeat always stops.
- Optional **browser notifications** when the party starts waiting while the tab is hidden. Most phones can't show them.

### Battle cards

- **Click or tap a card** to read everything on it: what the enemy does, its modifiers, statuses and skills. The game waits while it's open.

### Phones

- The header takes about half the space it did. New game is in the Menu.
- Blessings and curses show only their names; tap one to read it.

### Saving

- **Copy save** button. Importing now asks first, and shows both games' level and depth.
- The game warns you when it's open in a second tab, and when it can't save.
- "While you were away" names the stop the party is waiting at and any uniques it found.

## 0.5.0 — Maze content (2026-12-15, test build)

The rooms that did nothing now do something: shrines, 20 events, curses and blessings. Elites get random modifiers, and every region has its full set of uniques. Saves from 0.4 carry over.

### Shrines, blessings and curses

- **Shrines** belong to one of the four gods. With a follower of that god in the party you get a **blessing** until the region ends. Without one, you can leave an **offering** of Gold for half of it. Either way, a visit lifts your oldest curse and shows you the next fork.
- **Curses** are small setbacks from events that last until the region ends or a shrine lifts them.
- Everything on the party shows under the region's name.

### Events

- **20 events**: 8 that can turn up anywhere and 2 for each region. Each shows what its choices do.
- Some choices (🔒) open only with a certain god's follower or class in the party. They're usually the best ones.
- The texts are placeholders for now.

### Forks

- Shrines, some events and the new trinket affix **Foresight** show the first room down each path before you choose.
- The last fork before a boss no longer always has Rest on the left.

### Elites

- Elites have **1 to 3 random modifiers** by tier, 12 in all, from Hasted to Volatile. Hover the orange symbols on their card to read them.
- From tier 3, elites with more modifiers **drop more items**.

### Uniques

- **18 new uniques**: 6 per region now, 36 in all.
- A Warden's first-win unique is one **you've never found**, while there are any left.

### Other

- The Abyss's **Flicker** can always be hit between attacks, however fast it gets.

## 0.4.1 — Fixes (2026-12-15, test build)

Places where the game didn't do what its own text says, and a few rules made clearer. Saves from 0.4.0 carry over.

- **Damage over time** no longer loses its last tick (3 s and 4 s effects were the worst hit), and stacking **Rot**, **Brand of Wrath** or the Drowned Titan's **Toxin** quickly no longer delays the next tick. This helps both sides.
- **Cooldown cuts** (Fervor, Salvage, beast forms) count as haste and share its +75% cap.
- **Slows** from different sources don't add up any more: the strongest one counts.
- **Repair Bots, Gravediggers and Wailing Spirits** use real skills now, so silence, stun, slow and Toll of Silence work on them, and their cards show the cooldown.
- **Justiciar:** Mercy can't save her from a killing blow, and heals someone who still stands.
- **Marrow:** Harvest's bonus HP reaches summons that already stand, and new ones arrive at full HP.
- **Zealot:** Brand of Purity also answers silence, slow, Dread, disarm and Mark of the Grave. Zealous Offering spends HP, not ward, and really renews support brands.
- **Stalker:** a basic attack right after a skill no longer shares that skill's Blur bonus.
- An offhand weapon adds its 50% behind a wand too.
- Healing after a fight counts **Regen** from gear.
- Followers who join late get the same number of free respecs as everyone else.
- Forge costs are no longer sometimes 1 Scrap too high.
- **Closing the page stops the game.** Loading a save picks up where it left off; only an open page (a background tab, a sleeping laptop) catches up.
- **Clarity** and **Gravewarden's Shroud** restore ward up to its maximum, not past it.
- **Lingering Magic** also extends the Augur's timed wheel results, Rejuvenate and Fateweave, the Zealot's brands (and the stun from igniting Chains), the Rustmancer's Corrosive Rounds, the Marrow's Wraith slow and timed buffs from uniques.
- The **Abomination's** slam can't be evaded.
- If you beat the first run's Warden, the run goes on as a normal one, with every region theme and normal Wardens.
- Saves: an item found after a reload could share its number with a follower's starting gear, so the Forge could change the wrong one. Old saves are repaired on load.

## 0.4.0 — Roster II and Regions II (2026-12-14, test build)

The last five followers answer the Shrines, and the maze opens its last three regions. All 12 characters and all 6 regions are in. Saves from 0.3 carry over.

### New followers

Raise a god's Shrine to level 2 (Umbra: levels 2 and 3) to call them.

- **Stalker** (Umbra): an assassin who slips into **Blur**, where enemies can't target them. The next attack out of Blur is likely to crit and can reach the enemy back row.
- **Augur** (Primal): spins the **Wheel of Fate** every 8 seconds. Most results help the party, a few hurt, and their skills can read the next result and turn bad ones aside.
- **Ironclad** (Machina): a machine that welcomes hits. Every hit builds **Pressure**; at full Pressure it either repairs itself (when low) or overclocks. Healing only half works on it.
- **Penitent** (Devotion): pays HP for every skill, and his skills hit harder the more HP he's missing. He can't hold ward: ward from allies heals him instead.
- **Marrow** (Umbra): raises **Zombies, Wraiths and Skeleton Archers**. Every kill her summons make strengthens the whole group.

### New regions

The maze now draws from six themes, each once before any repeats.

- **The Wildwood:** **haste +15%** for both sides. Wolf packs, charging boars and a panther that reaches your back row. The boss is the **Hunt-Lord**; the Warden is the **Thorn Matriarch**.
- **The Sanctum:** **Judgment**: every 10 seconds, whoever dealt the most damage on each side is stunned. Silencers, chained bolts and Martyrs. The boss is the **Arbiter**, who announces his Verdicts; the Warden is the **High Inquisitor**.
- **The Abyss:** **crit chance +15%** for both sides. Evasive shades, Flickers that hide between attacks, and Darkness that makes your attacks miss. The boss is the **Lightless One**; the Warden is the **Void Maw**.
- Each region has its own color, banner line and three placeholder **uniques**.

### Other

- **Feedback:** the **Save** panel has a short note about this test build, a **Copy report** button (version, party, depth, falls) and a **Send feedback** link that opens a GitHub issue.
- Status symbols for Blur, Pressure, the wheel, missing HP, Harvest, disarm, control immunity, the Verdict countdown and Darkness.
- Known gap: **Agility doesn't raise damage yet**, so Agility characters hit softer than they will. It's fixed in the balance pass (0.7).

## 0.3.0 — Roster I and Regions I (2026-12-14, test build)

Three new followers answer the Shrines, and the maze opens two new regions. Saves from 0.2 carry over.

### New followers

Raise a god's Shrine to level 1 to call them.

- **Wildwalker** (Primal): a shapeshifter. **Bear** holds the front, **Wolf** dives for the enemy back row (its first hit after shifting is a sure crit), and **Stag** casts from the back. The form shows as a symbol on its battle card.
- **Rustmancer** (Machina): builds **turrets** in the back row and **automatons** in the front, up to two at a time. Constructs show as small cards beside the party; a ring shows how long a turret has left. When one falls apart, his next build comes faster.
- **Justiciar** (Devotion): a front-line protector. Every few seconds she **Guards** the ally in the worst shape with a shield, and part of the damage she takes heals them.

### New regions

The maze now draws its regions from three themes, each once before any repeats. Your first run still starts in the Mire.

- **The Foundry:** **armor +20%** for both sides. Machines that hit hard, shred armor and repair each other. The boss is the **Great Furnace**; the Warden is the **Iron Colossus**.
- **The Crypt:** **healing −30%** for both sides. The dead get back up: Gravediggers raise the fallen, and Wailing Spirits fade out of reach. The boss is the **Hollow King**; the Warden is the **Pale Sovereign**.
- Each region has its own color, banner line and three placeholder **uniques**.

### Other

- **Tracer Rounds** (Pistoleer) and **The Final Rot** (Obsidian) now have targets: Tracer Rounds hits faded Wailing Spirits, and The Final Rot keeps rotting enemies from rising again.
- Status symbols for Guard, cover, rivets, corrosion, Withering and the Mark of the Grave.

## 0.2.0 — Camp and economy (2026-12-14, test build)

The camp comes alive: Gold, Relic Shards and Scrap now have things to buy, and gear gets rarity, affixes and its first uniques. Saves from 0.1 carry over.

### Gear

- **Rarity:** items drop as Common, Uncommon, Rare or Epic, with 0–3 random **affixes** (+Strength, +Crit Chance, +Haste and 15 more). Names are colored by rarity.
- **Trinkets:** two new gear slots with Rings, Talismans and Amulets: only affixes, no base stats.
- **Uniques:** rare finds with a special effect. Three are in the Mire for now: Bogwalker's Plate, Leechfang and the Drowned Bell. A unique stops the game so you don't miss it, and beating a Warden for the first time always gives one.
- **Auto-salvage:** in the Pack, choose to turn Common (or Uncommon, or Rare) finds straight into Scrap.

### Camp

- **Shrines:** raise them with Relic Shards. Recruit hints in the maze now name their god, and each hint makes that god's next follower cheaper. Followers who arrive in a later update show when.
- **Forge:** spend Scrap to **temper** an item up to the deepest tier you've reached, or **reroll** one of its affixes.
- **Quartermaster:** a bigger pack, more healing after fights and more Gold.
- **Waygate:** shortcuts to start a run at a deeper tier, for Relic Shards.
- **Respec:** reset a character's attribute points on the sheet. The first one is free, and every new skill slot gives everyone another.

### Maze

- **Merchants:** buy their wares, or sell from the Pack, before walking on.

## 0.1.1 — UI pass (2026-12-14)

No new content and no balance changes: this update is about how the game looks and how it's laid out. Every screen got a pass, based on feedback on 0.1.

### Layout

- **No more tabs at the top.** The middle of the screen shows the Camp or the Maze and switches on its own when you descend or come back.
- **Party and Pack panes are always open** on the left; the Log is on the right. Clicking a name opens that character's sheet beside the Party pane. An open sheet pauses the maze.
- **The camp and the maze each have their own color**: warm at camp, cold blue in the maze.
- **Phones:** the middle fills the screen. Party and Pack slide in from the left edge, the Log from the right.
- **Desktop:** the page fits the window and each column scrolls on its own.

### Header

- Bigger text. Gold, Scrap and Relic Shards are icons with amounts (names on hover).
- **Pause** joins 1× and 2×. It lights up for any pause, including an open character sheet.
- The Codex is a book button. **New game** is in the header (it asks first) as well as in the Save menu.
- Numbers line up properly: digits now use lining figures.

### Camp

- A **camp banner** like the maze's region banner, and your record (deepest depth, runs, falls).
- A big **Descend into the maze** button, always visible.
- **A tab for each facility:** Tent, Shrines, Forge, Quartermaster and Waygate.
  - **Tent:** one ordered list of your characters. The top 4 go into the maze, in that order; ▲ and ▼ move someone up or down the list. No more checkboxes.
  - **Shrines:** a card per god, with its followers in unlock order. Raise the Umbra shrine here.
  - **Forge, Quartermaster, Waygate:** not built yet. Each tab shows what the building will do and what it will cost; building them arrives in 0.2.
- The tester notes are gone.

### Maze

- A **region banner** with the region's name, depth and rule.
- An **Ahead** bar shows the next rooms with icons.
- Forks, bosses, level-ups and falls appear as **decision cards**. Bosses, Wardens and falls get red cards.

### Battles

- **Both sides in formation:** your party on the left, enemies on the right (on phones, enemies on top), each in Front and Back columns. If the front row falls, the back row moves up.
- The battle view stays up for the whole run and shows your party's health between fights.
- **Cards keep a fixed size.** Hits flash and shake the card, health bars leave a fading trail, and an edge flashes when a unit attacks.
- **Bosses and Wardens stand out** with their own frames (a horned skull for bosses, a crowned skull for Wardens).
- **Status effects are symbols** with counts. Enemies show a role badge. Fallen units crack and show a grave.
- Crits burst and heals rise from the card. A ring shows the fight's time limit.
- Skills light up on the card when cast.

### Characters

- **The character sheet is new:** a class emblem, attributes, effect tiles (what your armor, evasion and so on actually do) and three tabs: Stats, Skills and Gear.
- Every character has a **personal name and pronouns** (shown on the sheet), and every god a name and symbol.
- **Gear tab:** a row per slot with an icon for each item type, its stats and requirement. Two trinket slots are shown locked until 0.2.

### Items

- Item stats show one per line, with the requirement ("Requires 10 Strength") in color; red when it isn't met.
- **Click an item in the Pack** to choose who equips it; anyone who can't use it is greyed out.
- Salvage is a hammer button beside each item.
