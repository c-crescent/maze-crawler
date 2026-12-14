# UI and Presentation

## Style

Text and icons, like *A Dark Room* or *Kittens Game*. The dark fantasy mood comes from the writing, the palette and the typography. There are no sprites or illustrations.

## Layout: panels + tabs

- **Always visible:** the party panel (4 unit cards: HP, cooldowns, status) and the event log.
- **Center area, with tabs:** Maze (node map and combat), Party (gear, skills, points, formation), Camp (buildings), Codex (bestiary, lore, discoveries).
- The maze keeps running while you look at the Camp or Codex tab. **Opening the Party tab pauses it** until you close it (see [combat.md](combat.md#changes-during-a-run)).

## Combat view

**Unit cards** for allies and enemies, with a name, icon, HP bar, cooldown bars per skill, status icons and floating numbers. The log gives the detail.

## Decision stops

A clear prompt in the Maze tab. A tab that is waiting signals it in three ways:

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
