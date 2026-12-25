# UI and presentation

> **Changed in 0.4:** new screens in [0.4/texts-and-screens.md](0.4/texts-and-screens.md).

> **Changed in 0.3:** new screens and the B key for the shrines are in [0.3/numbers-and-screens.md](0.3/numbers-and-screens.md).

Status: **approved** (2026-12-21), U1–U11. Visual style and item management **approved** (2026-12-23), UI1 d; they change U1 and U5. Skill and healing animations **approved** (2026-12-23), AN1 c, AN2 a, AN3 a.

## Layout

- **Phone portrait first** (U1 a). **Desktop uses the full width** (UI1 d, replacing the centered column).

## Visual style: Lacquer and shell (UI1 d)

- Dark red lacquer background, black lacquer cards, and mother-of-pearl for whatever is selected or is the main button on a screen.
- Titles in Philosopher, everything else in Mulish.
- **Fights:** the three lanes are the three panels of a folding screen. Your main skill is a large round button, with the other actions fanned around it.
- **Desktop:** the folding screen also holds the entrance stations and the path choices. Your numbers are a strip along the bottom of the entrance.
- **Rarity:** blue edge for Magic, pearl edge and a small leaf in the corner for Rare, plain edge for Common.
- **Skills** are scrolls in the inventory, picked from squares like gear ([0.4/skill-inventory.md](0.4/skill-inventory.md)). **Passives** show one branch at a time, picked from tabs, with the larger ones under "Bigger choices".
- The title, death, memories and settings screens, and skills, shop and loot on desktop, follow the same style.
- The fonts are packed inside the built file, so it works offline.

## Art (U3 b)

- Characters and enemies are **icons on cards**: a card with a single line-art icon, the name and an HP bar. The **icon takes the colour of the enemy's damage type** (the card's border shows what's selected): Primal orange, Devotion gold, Umbra violet, Machina teal, physical pale green. Elites and bosses have no colour of their own. Examples: [../mockups/u3-art-styles.html](../mockups/u3-art-styles.html), option b.

## Combat screen (U2 a)

- **Top:** the timeline bar (C2).
- **Middle:** enemies in **3 lanes** (MG2 a), with their intentions above them (C3). Your summons stand in front of you in their lanes, or behind you, as placed.
- **Bottom:** your character, with each melee enemy's approach distance (2, 1, 0) shown on its card, then your 3–5 actions as large buttons.
- **Numbers** (U6 a): damage floats briefly over the target; a short log of the last few actions can be opened.

## Skill and healing animations (AN1 c, AN2 a, AN3 a)

Chosen by the designer on 2026-12-23. **Everything added later follows these rules:** new skills, healing sources, enemy moves and classes.

- **Look: lacquer brush** (AN1 c). Broad strokes of flat colour that run dry towards the end, with drops where a hit lands.
- **Pace: in order, quick** (AN2 a). Your skill plays, then each enemy in turn: about 1.1 seconds with three packs. **Acting again skips the rest**, so an animation never makes you wait.
- **Healing: shell leaves** (AN3 a). Leaves fly from where the life comes from (flask, enemy, totem) into the life bar, and the refilled part shines. Bigger heals send more leaves. Enemies that mend use it too.
- **Reuse, don't draw new ones.** A skill is one of ten shared moves plus a colour, an icon and a weight. Add another move only if none fits, and only with the designer's approval.
- Animations only show what the rules decided; they never change a fight's result.

| Move | What it looks like | Skills |
|---|---|---|
| Swing | one stroke across the enemies hit | Attack, Cleave |
| Front strike | a blunt stroke straight ahead from your side, knocking the card back | Shield Bash |
| Drop | a stroke from above | Smite, Crushing Blow, Infernal Blow, Crushing Fist, Fireball, Chain Lightning, Ancestral Warchief's slam |
| Wave | strokes rising along the lanes | Ice Crash, Holy Flame Totem's fire |
| Spin | a spiral on each pack | Rage Vortex |
| Reach | strokes from your life bar to the enemies | Exsanguinate |
| Pull | a hook on a chain | Meat Hook |
| Rise | something comes up in a lane | Devouring Totem, Shock Wave Totem, Holy Flame Totem, Ancestral Warchief |
| Guard | plates close around your life bar | Steelskin, Molten Shell |
| Pulse | arcs spreading from you | cries, auras, Berserk, Clarity |

**Details** (approved 2026-12-23):

- Which move each skill gets (the table), its colour and its weight. Colours follow the damage type, except cold, which is pale blue, and Exsanguinate, which is blood red. Rage is coral, and healing and life skills are pale green.
- Damage numbers stay on top of the strokes.
- **Front strike:** the stroke comes from below the card, a wide arc pushes on past it, and the card is knocked back instead of shaken.
- Critical hits shake the card harder.
- An enemy you kill stays until the hit lands, so its damage number shows.
- Regeneration, lifesteal and life on kill show the healing effect too.
- If the device asks for reduced motion, only numbers, bars and simple fades remain.
- **Enemies** lunge when they attack, further for a big hit. Guard and ward use Guard on their cards, and calling for help uses Rise.
- **Totems:** a shock wave is a smaller Wave. A devoured corpse sends leaves from the totem to your life bar.
- **Flasks:** mana sends blue leaves into the mana bar, and cleansing uses Guard. Advancing, waiting and turning an aura off show no strokes.
- With more than four enemy and totem actions in a turn, they come closer together, so the turn stays short.
- The end of a fight waits until the last turn has played.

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
- **An item taken off** goes to the stash at the entrance and to the bag in the maze. At the entrance, dragging can put it in either.
- **In the maze** the stash can't be reached, so on desktop your numbers take its place on the left.
- **Loot** uses the same preview and shows your bag, so you can make room. An item you replace stays with the loot until you take it.
- **An item whose needs you no longer meet** has a dashed red edge.
- **Sell** and **Salvage** (from 0.2, replacing Discard) show the amount and ask once more.

## Input, sound, saving

- **Input** (U7 c): tap or click everything; on desktop, number keys pick actions and nodes, and the keyboard is **fully rebindable**.
- **From 0.2, the fight keys and some others change:** see [screens-0.2.md](screens-0.2.md).
- **Hotkeys** (approved 2026-12-23). Most buttons have a key, shown on the button on desktop only. All of them can be changed in the settings.

  | Where | Keys |
  |---|---|
  | Everywhere | Enter: the main button (begin, enter floor, go on, go down). Esc, or the key that opened it: close a menu |
  | Entrance and maze | G gear, S skills, P passives; at the entrance also H merchant, C crafting bench, M memories, O settings |
  | Maze | 1-4 paths, W walk past an event, B step back, Q life flask, X return to the entrance |
  | Fights | 1-5 flasks in belt order, Q main skill, E and R secondary skills, T attack, A advance, W wait, ← → pick an enemy, Z totem in front or behind, L log, F flee |
  | Gear and loot | E buy, equip or take off, R equip in the second slot, T take or move between bag and stash, A take or store everything, V sell, X salvage. They act on the item in the preview, so hovering is enough |
  | Passives, first weapon | 1-8 pick a branch or a weapon |

  - Buttons that ask "are you sure?" still ask: the same key or Enter says yes, Esc or doing anything else says no.
  - Tapping one key quickly doesn't carry over to the next screen, so a skill you're mashing as a fight ends can't press something in the loot.
  - Without a key: shop purchases, picking skills and supports, passive + and −, "Take back every point", stash filters, swapping flasks and the test tools.
- **Sound** (U8 a): a few soft effects for hits, loot and level-ups; no music at first; **off by default on phone**.
- **Accessibility** (U9 e): designed later.
- **Saving** (U10 a): **autosave** after every fight, node and entrance action. Export and import are a **copyable text code** in the settings.
