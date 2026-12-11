# Changelog

## Unreleased

### Added
- The Feral stands on the board as an animated pixel sprite, one for each weapon: with the Bow he is always in a wide lunge with the string drawn (a stalking stride, a tighter draw and a snap release, a leaf wall to guard), and with the Claws he prowls on all fours, coiled to pounce, and rakes with a flash of claw marks. Swapping weapons swaps the sprite. 16 frames each (`sprites/feral/draw.py`, `sprites/feral-claws/draw.py`).
- The Feral's bear form stands on the board as an animated pixel sprite: a huge, shaggy dark bear stalking on all fours with a green-eyed glare and a vine over its shoulders. 16 frames: breathing idle, a lumbering walk, a side-swipe attack with a cocked wind-up and three claw streaks, a hit recoil, and a guard behind raised forearms (`sprites/bear/draw.py`, helpers in `sprites/beast.py`).
- Enemy Casters stand on the board as animated pixel sprites: a skeletal sorcerer in a peaked hood, purple robe and rust cloak, with a violet orb. He has 16 frames: idle, walk, a two-handed lightning wind-up that hurls a forked bolt, hit, and a rune-shield guard (`sprites/caster/draw.py`).

## 0.2.1 - 2026-12-11

Animated sprites on the battle board, starting with the Ironclad (docs/SPRITES.md).

### Added
- The Ironclad stands on the board as an animated pixel sprite in GBA Fire Emblem style, with 16 frames. He breathes while idle, walks one stride per hex, and holds a wind-up before he punches; the target's damage or miss lands on the punch. He flinches with a white flash when hit, and braces behind his shield while he guards anyone (Guard, or Bulwark on his allies). He faces the way he moves and the unit he attacks.
- Sprite units stand on a flat ellipse in their side's color, with a pale halo so they show on the dark floor. When it's their turn, the ellipse and halo turn gold.
- `npm run sprites` builds sprites from text grids in `sprites/<unit>/` into a sheet and an Aseprite-format atlas in `public/art/sprites/`. It validates the palette (15 colors at most), the parts and the tags. `--preview <folder>` writes an 8× contact sheet and a GIF per animation, and `--check` validates without writing. A tag can name its impact frame, so attacks time their hits to it. Needs `sharp` (developers only).
- `sprites/ironclad/draw.py` draws the Ironclad's parts and poses (Python 3, no packages).

### Changed
- The Ironclad's token art is the new silver-plate design, cropped to head and shoulders.
- Units are drawn nearer-in-front, and HP bars and status tags sit above every unit, so a neighbor never covers them.
- Units without a sprite keep their round art or disc and their quick moves.

## 0.2.0 - 2026-12-11

Landscape and PC controls: an action list and full keyboard play, with the round wheel kept for portrait. Saves from older builds are cleared (save version 5).

### Added
- A settings card (gear on the title screen and in the top strip) with the action layout: Auto (list in landscape, wheel in portrait), List, or Wheel. The choice is saved on its own, apart from the run.
- The action list on the right in the list layout: a numbered row for each skill of the hex under the cursor, with art, AP cost or the reason it is blocked, and a description of the highlighted row. Blocked rows stay in place so numbers keep their meaning. Undo and End turn buttons sit under it.
- Keyboard play: arrows move a pulsing hex cursor (Browse); Z or C commands the active unit (Control); Z on a unit opens its list (List); X or Esc goes back. 1 to 9 and 0 use a row at once, Up and Down scroll the list, R undoes, Enter ends the turn (not while a list or aim is open), H shows the key list. Only single keys, no combinations.
- Skills with several choices on one target are settled step by step (Pounce's landing hex, Purify's debuff). Pounce can also start from an empty landing hex, where it shows greyed out if the hex doesn't suit it.
- Mouse in the list layout: a click moves the cursor, a click on the active unit starts control, a click on an empty hex moves at once, a second click on a unit opens its list.
- Undo goes back through a party unit's whole turn, one action at a time, to its start (it was the last move only). The random stream is restored too, so redoing an action gives the same result.

### Changed
- No Confirm button and no End turn double tap in the list layout; End turn shows what it does (Pressure, Vent) beside the button.
- The wheel keeps its Confirm flow in portrait and is otherwise unchanged.
- Save version 5: a saved run from an older build is cleared with a notice.

## 0.1.6 - 2026-12-11

Temporary art: the first 11 unit images, circle crops, and a resizing importer.

### Added
- The first temporary art: the Ironclad, Feral, Marrow, the three enemies, both minions, and the bear, wolf, and stag forms.
- `npm run art` trims each image to a square from its middle and shrinks it to 256 px (`--resize` does the same to files already in `public/art/`). A file it replaces is set aside in `public/art/_replaced/` instead of deleted. A Windows path pasted from Explorer works in WSL. Needs `sharp` (developers only).

### Changed
- Board tokens show their art cropped to a circle inside the side ring, like the buttons, card, timeline, and forecast.
- The art is bigger on the forecast popup (60 px) and the unit card (72 px).
- The unit card takes only the height it needs; the history log starts right under it and fills the rest of the panel.

## 0.1.5 - 2026-12-11

Temporary art for abilities, and art on the unit card, timeline, and forecast.

### Added
- Ability and action buttons show art when they have it (name, AP cost, and the reason a button is blocked move to the hover text and the badge over the art). Raise buttons use the minion's art and Shift buttons the form's.
- The unit card, the timeline chips, and the forecast popup show the same unit art; the forecast also shows the ability's art.
- `docs/ART_CHECKLIST.md` lists every M1 unit and ability to draw (28 files) and ticks itself as files arrive. `npm run art -- <folder>` now handles both unit and ability files, searching the folder recursively.

## 0.1.4 - 2026-12-11

Temporary unit art for playtests.

### Added
- A unit with art shows it on the board in place of its colored disc and letter; the side ring, HP bar, and status tags stay. A shifted form shows its own art (bear, wolf, stag). Units without art are still discs.
- `npm run art -- <folder>` imports art: it matches files to units by name (`Ironclad_v2.png` becomes `ironclad.png`), copies them to `public/art/units/`, and reports which units still have none (developers only).

## 0.1.3 - 2026-12-10

Balance pass: cheaper actions, enemies that use all their AP, easier in-band battles.

### Changed
- Basic attacks cost 1 AP. Most abilities cost 1 AP too (Haul, Bulwark, Pinning Shot, Roar, Pounce, Bloom, Drain, Hex of Rot, Grave Grasp). Only Piston Strike and raising a minion cost 2. Nothing costs 3.
- The Ironclad's Heavy Blows cost 1 AP and hit for +2 (was 3 AP, +4). He gains 1 Pressure per attack he makes and per hit he takes; unspent AP no longer gives any.
- Drain can be used once per round.
- Enemies spend all 3 AP: they move as many times as it takes, then attack with every AP left. Their intent shows how many attacks it promises (×1 to ×3), and they only pick targets they can attack that turn.
- Battles in band 2 have 3 enemies (was 4). Brutes have less Arcana, so magic kills them in 2 hits. Enemy Casters hit a little harder.

### Added
- `npm run sim` plays whole battles with a naive and a smart bot and reports wins, HP lost, and deaths (developers only).

## 0.1.2 - 2026-12-10

Action buttons rework.

### Changed
- The action buttons fan out in arcs from End turn, in the bottom right corner of the board (middle right in landscape). Attack, Spells, and Undo share the first arc; longer lists spill onto an outer arc. All buttons are the same small size.
- In the Attack and Spells lists, and when confirming, Cancel takes End turn's place. Guard is an ordinary button on the arc.
- End turn is tapped twice on its button instead of using Confirm. Tapping anywhere else cancels.
- In portrait, the buttons float over the bottom of the board instead of having a row of their own. The board fills the width, and the details panel is taller, so more of the unit card shows.
- The acting unit's AP shows as gem pips on its card instead of a number. They empty as AP is spent and refill on Undo.
- The battle log has its own box under the unit card and scrolls back through the last 200 lines.
- A button that can't be used shows an icon for why instead of text: a crossed bolt (not enough AP), a crossed crosshair (no target), an hourglass with the rounds left (cooldown), a crossed drop (not enough Blood), a check (already used this turn), a lock (other requirement). Hover or a screen reader gives the full reason.

### Added
- In portrait, an eye button in the bottom left corner of the board hides the action buttons so you can tap the board beneath them.

### Fixed
- In landscape, the battle panel fills the full height again.

## 0.1.1 - 2026-12-10

UX and battle feel.

### Added
- Unit card: tap or click any unit on the board, or its chip on the timeline, to see its stats, defenses, attack, statuses, and an enemy's intent.
- Inspecting a unit highlights where it can move and attack.
- Floating action bar: Undo, Attack, Spells, and End turn. Attack and Spells open a list with Cancel.
- Forecast popup at the top left of the board for attacks and spells that touch units.

### Changed
- The panel below the board (on the right in landscape) now shows unit details instead of the actions, and is shorter on phones.
- Move has no button: tap a lit hex, then tap it again.
- Guard and Swap weapon are in the Attack list.
- Undo takes effect at once.

## 0.1.0 - 2026-12-10

M1, the first playable build.

### Added
- A maze of rooms with fog, rest rooms, and an exit.
- Hex-grid, turn-based battles with a party of three: Ironclad, Feral, and Marrow.
- Shared party XP, level-ups, and subclasses at level 5.
- The rusted gate skill check.
- Title screen, party order, win and lose summaries, and saved runs.
