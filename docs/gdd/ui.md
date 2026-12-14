# UI and Presentation

## Style

Text and icons, like *A Dark Room* or *Kittens Game*. The dark fantasy mood comes from the writing, the palette and the typography. There are no sprites or illustrations.

## Layout: panes, no tabs

- **Header:** where the party is ("At camp", or the region and depth), level and XP, resources as icons with their amounts (Gold a coin, Scrap a cog, Shards a crystal; names on hover), speed, and three buttons: **Codex** (a book icon), **Save** and **New game** (asks to confirm). The depth record is in the Camp view. Each mode has its own accent color: warm at camp, cold in the maze.
- **Left column, always visible**, in two scrollable panes:
  - **Party** (top): a short list: each character's name (opens the slider) and row. Clicking the row switches front and back, outside fights only. No HP or statuses here; those are in the battle view. At camp, the bench is listed under the party, dimmed.
  - **Pack** (bottom): the shared pack. Each item has a Salvage button (a hammer icon, the Scrap it gives on hover) beside it, on the same line.
- **Middle:** the **Camp** view or the **Maze** view (node map and combat). It switches by itself: Maze while a run is on, Camp otherwise. Camp keeps choosing who goes and their order.
- **Right:** the event log.
- **Character slider:** clicking a name in the Party pane (party or bench) slides that character's sheet over the middle: stats, attributes and preset, row, gimmick, skills, and gear, equipped from the pack. Another name switches it; the same name, ✕ or Esc closes it. **An open slider pauses the maze** (see [combat.md](combat.md#changes-during-a-run)); during a fight it is read-only.
- **Codex:** opens as a panel over the middle with Close. The maze keeps running.
- **Save:** Export, Import and New game, in both modes. Later also the settings.
- **On phones:** the middle fills the screen. **Party** and **Pack** become buttons on the left edge that slide their pane in from the left; **Log** is a button on the right edge that slides in from the right. Tapping a name in the Party pane shows that character's sheet in the same slide-out, with a ← Party button back; only one slide-out is open at a time.

## Combat view

Both sides in formation, in the Maze view. It stays on screen for the whole run: between fights it shows the party alone, with HP and ward, while it walks on.

- **Desktop:** allies on the left, enemies on the right, a separator between: Back · Front ‖ Front · Back, so the front rows face each other.
- **Phones:** enemies on top, allies at the bottom: enemy back, enemy front, the separator, ally front, ally back.
- Each row is labeled **Front** or **Back**. When a side's whole front row has fallen, its back row moves into the Front column, since it is hit as the front.
- **Unit cards** show everything in the fight: name, HP and ward bars, cooldown bars per skill, statuses, gimmick counters and floating numbers. Fallen allies stay in place, dimmed. The log gives the detail.

## Decision stops

A clear prompt in the Maze view. A browser tab that is waiting signals it in three ways:

1. A marker in the page title, for example `(!) Maze Crawler`.
2. A different tab icon (favicon).
3. **Optional browser notifications.** They are off until the player turns them on in settings and the browser grants permission. They can be turned off again at any time.

## Catch-up summary

After the game has caught up on missed time (see [README](README.md#time-model)), a short **"while you were away"** panel shows fights won, loot, XP and the stop the party is waiting at. The full log keeps all the details.

## Speed

1× by default. **2×** unlocks after the **first fall**: the scripted first run plays at 1×, and every run after can go faster.

## Audio

None at launch.

## Saving

- Autosave to browser local storage.
- **Export and import** the save as a text string.
