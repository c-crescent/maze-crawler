# UI and Presentation

## Style

Text and icons, like *A Dark Room* or *Kittens Game*. The dark fantasy mood comes from the writing, the palette and the typography. There are no sprites or illustrations.

## Layout: panes, no tabs

- **Header:** on the left, the game name and the speed controls (Pause, 1×, 2×). On the right, level and XP, resources as icons with their amounts (Gold a coin, Scrap a cog, Shards a crystal; names on hover), and three buttons: **Codex** (a book icon), **Menu** (called Save before 0.6, H7) and **New game** (asks to confirm). The depth record is in the Camp view. Where the party is isn't repeated here: the Maze view's region banner shows the region and depth, and each mode has its own accent color: warm at camp, cold in the maze.
- **Left column, always visible**, in two scrollable panes:
  - **Party** (top): a short list: each character's name (opens the slider) and row. Clicking the row switches front and back, outside fights only. No HP or statuses here; those are in the battle view. At camp, the bench is listed under the party, dimmed.
  - **Pack** (bottom): the shared pack. Each item has a Salvage button (a hammer icon, the Scrap it gives on hover) beside it, on the same line.
- **Middle:** the **Camp** view or the **Maze** view (node map and combat). It switches by itself: Maze while a run is on, Camp otherwise. Camp keeps choosing who goes and their order.
- **Right:** the event log.
- **Character slider:** clicking a name in the Party pane (party or bench) slides that character's sheet out over part of the middle (see [Character sheet](#character-sheet)). Another name switches it; the same name, ✕ or Esc closes it. **An open slider pauses the maze** (see [combat.md](combat.md#changes-during-a-run)); during a fight it is read-only.
- **Codex:** opens as a panel over the middle with Close. The maze keeps running. See [Codex](#codex).
- **Menu:** the decision-stop switches, browser notifications, and the save (Copy save, Show save, Import, New game), in both modes. Below them, a short **test-build note** and **feedback**: a **Copy report** button (version, party, depth, falls) and a **Send feedback** link to GitHub Issues (Q5 d, R4 c).
- **On phones:** the middle fills the screen. **Party** and **Pack** become buttons on the left edge that slide their pane in from the left; **Log** is a button on the right edge that slides in from the right. Tapping a name in the Party pane shows that character's sheet in the same slide-out, with a ← Party button back; only one slide-out is open at a time.
- **Phone header (0.6, C6 a):** two short rows, about a tenth of the screen: name, speed, Codex and Menu; then level and resources. New game is in the Menu, and the version number isn't shown.

## Camp view

- **Banner** like the Maze view's region banner (a small label, the camp's name, a campfire rule, an italic line), then the record: Deepest, Runs, Falls.
- **A tab per facility:** Tent (who goes and their order), Shrines, Forge, Quartermaster, Waygate. Each tab shows the facility's symbol, its name and a short note (Tent "3/4 going", Shrines "3 followers" or "Can be raised", buildings "Not built", "Can be built" or "Level n"). Anything ready to raise, build or upgrade gets a gold dot (0.2; it was violet while only the Umbra shrine could be raised).
- **Not built:** the tab is dimmed with a dashed symbol. Its panel shows what the facility does and the offer to build level 1 (cost, any requirement such as the Waygate's depth record, and the Build button). When it can be built the offer box lights up (solid gold border) and Build is the primary button; when it can't, the panel says why ("Needs 100 Gold", "Needs a depth record of 11").
- **Built facility (0.2):** a heading with the facility's symbol, name and a large level number on the right; a **Now** box listing what it gives at this level; an **Upgrade** offer (the next level's effect, cost, Upgrade button, or why not).
  - **Forge:** below the offer, the **bench**: every item, worn first (labelled with who wears it, rarity and tier), then the pack. Each row is an item row with a **Temper** button and its cost (or a "Tier n" stamp when already current). Items with affixes show a **Reroll** row of small pill buttons, one per affix ("↻ +5 Strength"), and the Scrap cost, or why rerolling isn't open.
  - **Waygate:** below the offer, **Next run starts at**: a row of tier choices (Tier n, Depth, cost or Free); the chosen one is lit. Under Descend, a line says where the run starts and its cost, with a Change link to this tab.
- **Shrines tab:** one card per domain with its 3 gods' names (0.8) and its followers in unlock order (STR/AGI/INT tags; later ones "Unknown"), level, Shard cost and Raise. Recruit hints held show as pips in the domain's color (lit ones count toward the next level) with the discount ("4 hints · −60%"). A level whose follower isn't in the game yet shows a stamp with the follower's name and version ("Wildwalker · 0.3", Q1 a); a finished shrine shows "Complete".
- **Tent tab:** one ordered list of everyone unlocked, no checkboxes. The top 4 are the party, in card order, numbered 1–4; anyone below is on the bench (under a "Bench" label). ▲/▼ move a character up or down the whole list, so moving someone into the top 4 brings them along. Only at camp.
- **Height:** the tab panel reaches the bottom of the middle column, the same for every tab; longer contents scroll inside it. Phones (where the page scrolls) use a fixed height the Forge's build panel fits.
- **Phones (GV a):** the tab row keeps full tabs and swipes sideways.
- **Comes back to the Tent (GW a):** the camp always opens on the Tent tab after a run.
- **Descend** sits between the record and the tabs, always visible whichever tab is open: a big Descend button on its own, centered (full width only on phones).

## Character sheet

Opens from a name in the Party pane. A panel about 480 px wide, sliding out beside the Party pane over the middle, so part of the Maze view stays visible (full width on phones). Laid out like an action-RPG character panel, in the game's own text-and-icons style (no portrait art or ornaments).

- **Title bar:** name, ✕ (← Party on phones).
- **Buttons in capitals, sans-serif:** text inside every button is set in capitals, in the system sans-serif font (SAVE, NEW GAME, RETURN TO CAMP), including the name buttons in the Party pane, the sheet tabs and the attribute rows. Only buttons are sans-serif, so what can be clicked reads at a glance (BF a).
- **Labels in capitals:** the identity block, attribute names, tab names, section headings and detail labels are set in capitals (LEVEL 1, MAXIMUM HP).
- **Identity block:** left: level, the class's main attribute in full with the class (VANGUARD · STRENGTH), and domain and god (rows are switched in the Party pane only); middle: a **class emblem** (a code-drawn icon per class); right: Strength, Agility, Intellect and Vitality. The spend preset is the highlighted attribute; clicking another one makes it the preset.
- **Title and identity (2026-12-14):** the title is the personal name followed by a pronoun symbol: ♂ he/him, ♀ she/her, ⚲ they/them (GM a), ◇ it (GN a); hovering it shows the words. E.g. "TARNISHED ♂". The left side of the identity block has 4 lines on the same rows as the 4 attributes: "Level 13 Inquisitor", "Adept · Intellect", the domain with its symbol ("Devotion ☀"), and the character's own god ("Amaterasu"; 0.8). Symbols, one per domain: Primal a bear paw, Machina a gear, Devotion a sun, Umbra a black sun in eclipse (`GodIcon` in Icons.tsx). Personal names show **only on the sheet** (GH c): the Party pane, battle cards and log keep the subclass.
- **Tabs: Stats · Skills · Gear.** The title, identity block and tabs stay in place; only the open tab's content scrolls.
- **Item names (0.9):** a random item is named after its affixes (items-economy.md → Item names). From tier 2, the tier is a small grey tag after the name ("Tier 2"); Forge rows already say it, so they have no tag. Long names wrap.
- **Rarity (0.2):** an item's name is colored by rarity: Common in the text color, Uncommon blue, Rare gold, Epic violet, Unique orange. Gear and Forge rows also get a 3 px left edge and icon in that color.
- **Item rows:** wherever an item's stats are shown (an open item in the Pack, Gear tab, merchant, Forge), each base stat is its own row in green, then affixes in pale blue, each led by a small roll-tier tag (T1 best to T5 worst: the 75–125% roll range in five equal steps; its tooltip gives the step's range; affixes with a fixed size, such as Foresight, have none), then a unique's effect in orange italics ("6 Magic Damage every 2.4 s", "+15 Magic Power"), then traits in grey italics ("Two-handed", "Ranged"), then the requirement in tan ("Requires 10 Intellect"). On a character's Gear tab an unmet requirement shows in red.
- **Equip from the Pack:** clicking an item in the Pack opens it (see Compact Pack). Its "Equip on…" button opens a menu with what the item changes for each character (see Gear comparison). During a fight a note says the party's gear changes take effect after it, and each party member's row adds "after this fight".
- **Gear tab:** one row per slot, which grows to fit its item (0.9; was a fixed height) (Main hand, Offhand, Armor). Each row shows the item's icon (one drawn icon per item base: sword, mace, greataxe, dagger, gun, bow, wand, staff, shield, focus, charm, plate, leather, robes, ring, talisman, amulet), the slot name, the item name, and its item rows (see Item rows). Swap/Equip (opens the list of items that fit, see Gear comparison) and Unequip sit on the right. An empty slot is dashed with a dim outline icon; an offhand blocked by a two-handed weapon says so. The two **Trinket** rows (shown locked in 0.1, FT a) are live from 0.2.
- **Attributes from gear (0.2):** the identity block shows each attribute with gear affixes included, and the gear's share as a small blue "+n". Item requirements use the character's own attributes.
- **Respec (0.2):** at the bottom of the Stats tab: what it does, free respecs left, and a Respec button with its cost (Free, or Gold). Only at camp.
- **Souls and Parts (0.7):** a gold chip on the summoner's card with the number held. A summon skill that is ready but can't be paid for is dimmed. From 4 summons in a row, their cards stand two across on desktop.
- **Pack (0.2, reworked in 0.7):** under the heading, two filters, type and rarity (0.9; see Compact Pack). An **Auto-salvage** button beside the heading (lit while a rule is on) opens a popup with the rule (Off · Up to Common · Up to Uncommon · Up to Rare: finds of that rarity or lower become Scrap) and a **Salvage now** button that applies it to the pack, showing how many items go and the Scrap they give. At a merchant, a gold note appears and each item's button becomes Sell, with its price (see Compact Pack). Salvaging a unique asks first.
- **Merchant and notable finds (0.2):** decision cards with item rows inside. The merchant card lists the wares with who each one improves (see Gear comparison) and a Buy button (price), then Walk on and Sell from the pack. A unique stops the game on an orange-framed **Notable find** card (Take it, Open the pack).
- **Ahead bar:** a recruit-hint node shows its domain's symbol and name in the domain's color.
  - **Stats:** main tiles (icon, label, big number): HP, Ward, Physical power, Magic power. Then smaller tiles that show **effects, not raw values**, at the current tier (at camp: the tier the next run starts in): Armor (% less physical damage taken), Magic resist (% less magic damage taken), Evasion (% of enemy attacks dodged), Accuracy (% chance to hit an enemy of average evasion), Crit (% chance). Then detail sections, label left and value right: Life, Ward, Offense, Defense. Lines that are zero and can't change yet are hidden.
  - **Skills:** the gimmick, active and passive slots.
  - **Gear:** the three slots, equipping from the pack.

## Gear comparison (GC, 0.9)

Samples: `docs/mockups/gear-comparison.html`.

- **Comparison (GC1 a):** what changes for one character if they wear the item. One line of net changes, gains in green and losses in red ("+22 Magic Power, +21 Ward, +4.2% Haste"), then **Gains** and **Loses** lines for effects, in words. Stats that stay the same aren't listed; if none change it says "No stat change".
- **Numbers** are the character's real totals, so +7 Intellect shows as Magic Power and Ward. Passives and effects that only work in a fight are left out. Weapon DPS counts both hands (an offhand weapon adds 50% of its damage; the Pistoleer's gun pair counts as two shots of 60%).
- **Equip on (Pack):** each party member who can wear the item, with the comparison and what it replaces. Those who can't share one line with the reason. The bench is folded under one line.
- **Upgrade mark (GC2 a):** "▲ Inquisitor" under an item's name in the Pack, when no stat goes down for that party member and at least one goes up. Lost effects don't block the mark; the comparison names them.
- **Merchant (GC3 a):** under each ware, the party members it improves, each with the comparison, or "No upgrade for the party".
- **Gear tab (GC4 a):** Swap/Equip opens a list under the slot instead of a dropdown: the pack items that fit, best first, each with its comparison and an Equip button.
- **Which slot:** an item that fits two slots (trinkets, one-handed weapons) goes to an empty one first, then to the one where fewer stats go down, then to Trinket 1 or the main hand. The Gear tab can always fill a chosen slot.
- **Best first:** upgrades, then fewest stats going down, then higher tier, then rarity.
- **Two-handed weapons** are compared with both hands, and the text names the offhand that comes off.
- **Stats or effects:** an affix or unique that only changes stats (Glass Edge, Lingering, Bogwalker) shows as stat changes, so losing one counts as a stat going down. Gaining or losing ranged attacks, or the Pistoleer's gun pair, shows as an effect.
- **Full pack:** swapping one item for one is always allowed, even when the pack is over its size. Only a two-handed weapon that takes off two items needs a free place.
- **Phones** use the same layout in the slide-outs.

## Compact Pack (PK, 0.9)

Samples: `docs/mockups/compact-pack.html` (the working sample at the top shows these picks).

- **Closed item (PK1 a):** two short lines: the item's icon and name in its rarity color, then "Tier 5 · ▲ Inquisitor". Long names are cut with "…". Stats show only when the item is open.
- **Open item (PK2 c):** a click opens the item in place, with its full name and stats and an **Equip on…** button. The button opens the "Equip on" menu with the gear comparison under it. A second click on the name closes the item. One item is open at a time.
- **Order (PK3 d):** newest first, no sorting. An item that comes off a character counts as new, so it goes on top.
- **Filters (PK4 d):** two menus in one row, in place of the rarity buttons: type (All types, Weapons, Offhand, Armor, Trinkets) and rarity (All rarities, then the five rarities). They work together ("Armor" and "Rare"). Each choice shows how many items it would give with the other menu as it is. If nothing fits, the list says "No items match". Both keep their setting until the game is closed.
- **Salvage and Sell (PK5 a):** one button per row: Salvage, or at a merchant Sell with the price. At a merchant, Salvage is in the open item, next to Equip on…. Salvaging a unique still asks first. Auto-salvage doesn't change.
- **Phones:** rows at least 48 px high, buttons 42 px.
- **Character sheet on phones (PK6 a):** the identity block keeps its 4 lines and the emblem, and the attributes move to a row of 4 below, with short names (STR, AGI, INT, VIT). Tapping one still makes it the preset. Desktop doesn't change.

## Phone fights (PF, 0.9: built)

Samples: `docs/mockups/phone-fights.html`. Goal: the whole fight fits on a phone screen, or nearly (815 px with 5 enemies at depth 50 on a 375 × 812 phone; a similar fight took 1219 before). Phones only (up to 900 px wide, like the slide-outs); desktop doesn't change.

- **Region header (PF1 a):** during a fight it shrinks to two short lines: region name, depth and the effects as symbols, then the region rule. Tapping a symbol opens what the effect does. "Ahead" is hidden. Between fights everything is full size again.
- **Enemies (PF2 a):** compact cards, two across, filling the width: role badge, name, HP number, HP bar, a thin skill bar without a name, then statuses. Long names are cut with "…".
- **Bosses and Wardens** keep their frames and badges and take the full width. Their skill names sit on the bars, as for heroes. Elites keep their orange edge, with their modifiers first among the statuses.
- **Heroes (PF3 a):** compact cards, two across: name and HP number, HP bar, a thinner ward bar, then each skill's name on its own cooldown bar, then statuses. A ready skill has a gold edge, a cast lights up its whole bar, and a skill that can't be paid for is dimmed. Every card has room for 4 skills; a built-in fifth (Ignite) makes its row a little taller.
- **Between fights** the party keeps these compact cards.
- **When an enemy falls (PF4 a):** its card goes, the others close the gap and an empty row disappears, but the enemy area keeps its height until the fight ends, so the party doesn't move. If more enemies join than fit, the area grows. Fallen heroes keep their card, gray with the grave marker.
- **Summons (PF5 a):** small chips with name and HP bar under the row they stand in, as many per line as fit, at most half the width each. Their statuses and time left show in the details.
- **Damage numbers** take the place of the HP number for a moment, with a minus sign so they can't be read as HP, and they don't cover the name. Crits keep their colors, a little smaller.
- **Statuses:** 6 places per card (12 on a boss); when there are more, the last place says how many, like "+2". Ward as a number, and everything in words, is in the details a tap opens (C5 a), for every card and chip.
- **Fight timer:** a thin line between the sides with the seconds; still red in the last minute.

## Combat view

Both sides in formation, in the Maze view. It stays on screen for the whole run: between fights it shows the party alone, with HP and ward, while it walks on.

- **Desktop:** allies on the left, enemies on the right, a separator between: Back · Front ‖ Front · Back, so the front rows face each other.
- **Phones:** enemies on top, allies at the bottom: enemy back, enemy front, the separator, ally front, ally back.
- Each row is labeled **Front** or **Back**. When a side's whole front row has fallen, its back row moves into the Front column, since it is hit as the front.
- **Unit cards** show everything in the fight: name, HP and ward bars, cooldown bars per skill, statuses, gimmick counters and floating numbers. Fallen allies stay in place, dimmed. The log gives the detail.

- **Fixed-size cards (2026-12-14):** every battle card has a fixed height, so nothing moves as statuses and ward come and go: party cards one size, enemy cards a shorter one. The ward bar keeps its space when empty, skills are one line each (name, then bar), and statuses get two lines (the full list on hover). Between fights the party keeps the same card, with ward full and every skill ready, so the cards don't shrink after a fight.
- **Hit and attack effects:** a unit that takes damage gets a short red wash from its edges and a 2 px shake (a hit for 15%+ of max HP is a little stronger). A pale trail on the HP and ward bars shows what was just lost, then catches up. A unit that deals damage flashes a thin accent line on the edge facing the enemy. When a skill is cast, its row on the card lights up in the accent color and fades over about a second. The shake and trails are off under reduced motion.
- **Bosses:** a taller card with a red frame and a slow red pulse, a horned-skull badge, "BOSS" and the HP %, a larger name and a thicker HP bar.
- **Wardens** (a step above bosses): taller still, a double gold frame with a slow gold glow and a gold light sweeping across, a crowned-skull badge, "WARDEN" (hover: the end of a tier), and an HP bar marked in tenths.

- **Status symbols (GO b):** statuses show as small symbols with counts instead of a text line: red for harm (bleed, poison and toxin, leeches, rot, holy fire, rising water), violet for control (stun, silence, slow, dread, jammed), green for help, gold for resources (Hunger, Heat, Steady Aim). Other buffs and debuffs show as up and down arrows. Hovering a symbol gives its name and time left.
- **Enemy roles (GO d):** a round badge before each enemy's name: bruiser (hammer), tank (shield), caster (star staff), archer (bow), special (swirl). Hover names the role. Bosses and Wardens show their own badge instead.
- **Fallen (GO e):** a fallen unit's card goes grey with cracks across it and a grave marker; its skills and statuses are hidden. Party members keep this look between fights until they rise.
- **Numbers (GO f):** damage numbers pop in and fade; crits are bigger and gold over a red starburst, overcrits larger and orange with "!!", red crits largest and red with "!!!" (0.7); heals are green and drift upward; misses are grey italic.
- **Fight timer (GO g):** the divider shows a ring filling toward the 300 s limit, with the seconds beside it. In the last minute the ring, text and divider turn red.

- **Region header (HD b):** a centered banner: "DEPTH 2" in small spaced capitals, the region name large ("Lowmere"), a thin rule with a diamond, and the region rule as an italic subtitle.
- **Ahead (AH c):** a slim bar labeled AHEAD, each room as a small colored icon and word (Fight, Elite, Treasure, Rest… a fork), joined by arrows. A revealed fork also shows the first room of each path (0.5).
- **Decision stops (AH c):** every stop is a centered card with a gold double frame: a small spaced kicker (CROSSROADS, BOSS, WARDEN, PACK FULL, DEFEAT, LEVEL UP), a title, an italic flavor line and centered buttons. The fork's buttons carry turn arrows. Boss, Warden and defeat cards are red instead of gold. While a stop is showing, the party formation is hidden.
- **Event and shrine cards (0.5, B2 a):** the same card, with one wide button per choice: its name, and under it what it does. Locked choices the party can take carry 🔒 and the domain or class that opened them. A choice the party can't pay for is grey, with the reason.
- **Region effects (0.5):** blessings, boons and curses show as chips under the banner, each with its effect: green edges help, red ones harm. On phones only the names show; a tap opens the effect (0.6, C6 a).
- **Elite modifiers (0.5):** orange symbols at the start of the elite's status row. Elite cards are a little taller to fit them.
- **Card details (0.6, C5 a):** clicking or tapping a battle card opens a panel with everything on it in words: kind, role and row, HP and ward, what the enemy does (with an elite's own modifier), every modifier, status and counter on it now, and its skills. Party members also get a button to their character sheet. The game waits while it's open. It works between fights too. On phones it slides up from the bottom.

## Decision stops

A clear prompt in the Maze view. A browser tab that is waiting signals it in three ways:

1. A marker in the page title, for example `(!) Maze Crawler`.
2. A different tab icon (favicon).
3. **Optional browser notifications.** They are off until the player turns them on in the Menu and the browser grants permission. They can be turned off again at any time. One per stop, and only if the party reached it while the tab is hidden (H6). The switch is kept per browser, not in the save (H5). Where the browser can't show them (Android, most other phones) it is greyed out and says so.

Each stop can be turned off in the Menu: see [maze.md](maze.md#turning-stops-off). A switch that is off says what the party does instead.

## Codex

Five tabs (0.6, C1 a): **Characters** (each follower's gimmick, skills and passives), **Regions** (rule, line, elites, enemies, boss and Warden; elite modifiers), **Items** (uniques by region, kinds of gear, rarity and affixes), **Maze** (rooms, blessings, boons, curses, events) and **Combat** (terms and statuses).

- **Hidden until met (C2 a):** what the party hasn't met is one line, "Unknown ×3", with a count in the heading ("4 of 6"). Rules are always open: rooms, combat terms, kinds of gear, rarity.
- **What counts as met:** a region when a run enters it; an enemy or elite modifier when it's in a fight, also if it joined later; an event or effect when it comes up; a unique when found; a follower when unlocked.
- **Enemies show no numbers (C3 a):** role, row and what they do. Uniques and gear show their tier-1 stats.
- **Old saves (H8)** start with their followers, uniques found, Wardens beaten, Lowmere if a run was played, and the run in progress.
- Enemy texts are in `src/content/bestiary.ts`, terms in `glossary.ts`. Placeholders until 0.9.

## Defeat summary (DS, 0.9: built)

Samples: `docs/mockups/defeat-summary.html`. Goal: after a defeat you know how close it was and what to change.

- **Where (DS1 a):** on the defeat card, which still stops the game and can't be turned off. The button stays "Back to camp".
- **Title (DS2 a):** how close it was: "The First Dead had 3% HP left." It names the Warden, boss or elite still standing, else the enemy with the most HP left. Under it: region, depth and how long the fight lasted, then one line for the others still standing, at most 4 by name ("Also standing: Graven Saint 30%, Chainbow 46%."). HP is rounded up, so a living enemy never shows 0%.
- **Out of time:** after the 5-minute limit the title starts with "Time ran out."; party members still standing aren't listed as fallen.
- **If no enemy is left** (both sides fell together), the title is "Both sides fell."
- **Who fell (DS3 a):** a list in order: name, time, and the enemy and attack that finished them. "Started at 30% HP" in gold if they entered the fight below half HP. Someone already fallen before the fight shows first, as "Fallen before this fight". Someone who falls, is revived and falls again shows once, with the last time.
- **What hurt you (DS4 a):** the 3 biggest sources of damage taken by the party in this fight, as a share of all of it, with bars. A source is a kind of enemy plus what it used (attacks, a named skill, poison and so on); enemies of the same kind are added up ("Ghoul ×4"), and so are the stacks of an effect. Damage absorbed by wards counts; damage to summons and damage beyond what was left of someone's HP don't.
- **This run (DS5 a):** one line: fights won, level before and after, Gold gained, items found, and "You keep all of it." Gold spent during the run isn't subtracted; salvaged items count as found. Sales and purchases don't count. A run begun before this version has no line.
- **First fall:** its reward (3 Relic Shards and 2× speed) gets its own line.
- **Later (DS6 a):** a "Last defeat: The First Dead, depth 90" line at camp, under the camp's numbers, opens the same card with a Close button until the next defeat replaces it. It is kept in the save. Older saves show no line until their next defeat; one that was stopped at a defeat shows the old card.
- **While you were away:** a defeat during catch-up has the same summary.
- **Phones:** the region header and "Ahead" hide while the card shows; the two lists stand under each other. On wider screens they stand side by side.
- **No advice:** the card gives facts and doesn't say which skill or item to change.

## Catch-up summary

After the game has caught up on missed time (see [README](README.md#time-model)), a short **"while you were away"** panel shows fights won, loot, XP, the names of uniques found (0.6) and which stop the party is waiting at ("before a boss: The Arbiter"). The full log keeps all the details.

## Speed

1× by default. **2×** unlocks after the **first fall**: the scripted first run plays at 1×, and every run after can go faster.

The header's speed control is **Pause · 1× · 2×**. Pause stops the game until you press it again or pick a speed. Whenever the game is paused (by this button or by an open character sheet), Pause is lit instead of the speed. The sheet itself shows no pause banner.

## Audio

None at launch.

## Saving

- Autosave to browser local storage.
- **Export and import** the save as a text string. **Copy save** copies it; importing asks first and shows both games' level and depth record (0.6, C7 a).
- **Warnings (0.6, C7 a):** while the game is open in another tab of the same browser, and while autosave fails (storage full or blocked). A save that can't be loaded or backed up isn't overwritten while its message shows.
