# Changelog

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
