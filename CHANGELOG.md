# Changelog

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
