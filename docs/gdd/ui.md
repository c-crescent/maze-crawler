# UI and presentation

Status: **approved** (2026-12-21), U1–U11. Visual style and item management **approved** (2026-12-23), UI1 d; they change U1 and U5.

## Layout

- **Phone portrait first** (U1 a). **Desktop uses the full width** (UI1 d, replacing the centered column).

## Visual style: Lacquer and shell (UI1 d)

- Dark red lacquer background, black lacquer cards, and mother-of-pearl for whatever is selected or is the main button on a screen.
- Titles in Philosopher, everything else in Mulish.
- **Fights:** the three lanes are the three panels of a folding screen. Your main skill is a large round button, with the other actions fanned around it.
- **Desktop:** the folding screen also holds the entrance stations and the path choices. Your numbers are a strip along the bottom of the entrance.
- **Rarity:** blue edge for Magic, pearl edge and a small leaf in the corner for Rare, plain edge for Common.
- **Skills** are picked from round icons. **Passives** show one branch at a time, picked from tabs, with the larger ones under "Bigger choices".

## Art (U3 b)

- Characters and enemies are **icons on cards**: a card with a single line-art icon, the name and an HP bar. The card's border takes the accent colour (yours, or the enemy's element). Examples: [../mockups/u3-art-styles.html](../mockups/u3-art-styles.html), option b.

## Combat screen (U2 a)

- **Top:** the timeline bar (C2).
- **Middle:** enemies in **3 lanes** (MG2 a), with their intentions above them (C3). Your summons stand in front of you in their lanes, or behind you, as placed.
- **Bottom:** your character, with each melee enemy's approach distance (2, 1, 0) shown on its card, then your 3–5 actions as large buttons.
- **Numbers** (U6 a): damage floats briefly over the target; a short log of the last few actions can be opened.

## The floor

- **No map** (U4 b): you see your current node and the next choices.
- **Stepping back** (U11 a): a **back** choice sits among the next choices and takes you one node back along your path (M1 b).

## Items

- **Item management** (changes U5 a): changes against what you're wearing show in **green and red**.
- **Desktop:** the stash is on the left, worn gear, flasks and bag are on the right, and the preview is in the middle. **Hovering** over an item previews it, with the worn item below. **Clicking** keeps it there so you can reach the buttons. **Double-clicking** equips it, or takes off a worn item. Items can also be dragged.
- **Phone:** the same order from top to bottom: worn gear, preview, then the bag or the stash. **Tapping** an item previews it in place, so nothing covers the grid.
- Every item takes one square, because the bag counts 20 items. Bag and stash items show only an icon; the name is in the preview.
- **Search** is desktop only: it dims items that don't match by name or effect. Buttons filter the stash by item type on both.
- An item you replace goes to the bag if the new one came from there and there's room, otherwise to the stash. Rings have a button for each slot; double-clicking uses ring 1.

## Input, sound, saving

- **Input** (U7 c): tap or click everything; on desktop, number keys pick actions and nodes, and the keyboard is **fully rebindable**.
- **Sound** (U8 a): a few soft effects for hits, loot and level-ups; no music at first; **off by default on phone**.
- **Accessibility** (U9 e): designed later.
- **Saving** (U10 a): **autosave** after every fight, node and entrance action. Export and import are a **copyable text code** in the settings.
