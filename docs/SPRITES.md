# Sprite Plan — animated pixel units

> Status: plan, revised once (2026-12-11). Nothing built yet. First target:
> the Ironclad. Next step: step 0 of "Build order".

## Goal
Replace the round portrait tokens on the battle board with small animated
pixel sprites in the style of the GBA Fire Emblem games: limited palettes,
colored outlines, hue-shifted shading, chunky highlights, and short punchy
animations. The Ironclad is first. It proves the whole pipeline before any
other unit is drawn.

The GBA look is a **style reference only**. Every sprite is an original
design taken from `docs/characters.md`. Nothing is traced or copied from
Fire Emblem or from fan sprites.

## Pipeline at a glance

```
sprites/ironclad/*.txt ──npm run sprites──▶ public/art/sprites/ironclad.png
  (palette + layered                        public/art/sprites/ironclad.json  (Aseprite format)
   text-grid frames)                        src/render/sprites.generated.ts
                                            scratch previews (8× sheet, animated preview)
                                                   │
                     Phaser: load.aseprite → anims.createFromAseprite → UnitSprite
```

### 1. Source: palette-indexed text grids (`sprites/<unit>/`)
- **One palette per unit, at most 15 colors plus transparent**, as GBA
  hardware allowed. Ramps shift in hue (steel shadows lean blue-violet,
  highlights lean warm). Outlines use a dark color per material rather than
  black, outlining selectively, as the reference does.
- **Named parts drawn as grids, one character per pixel:** for the Ironclad
  these are the body, back arm, front arm with the hammer, and shield. Each
  frame lists its parts with offsets and a draw order.
- **A frame can add an override grid** for poses where moving parts isn't
  enough (the attack's smear frame, the hit recoil). It's drawn over the
  composite, and `.` cells leave the composite showing through.
- The files are plain text, so they diff cleanly in git, and the palette can
  be swapped later for variants without redrawing anything.

### 2. Build: `npm run sprites` (`scripts/build-sprites.mjs`, uses `sharp`)
- It parses and validates each unit and fails loudly on these errors:
  rows of different widths, unknown palette characters, more than 16
  colors, a part placed outside the cell, a missing animation tag.
- It packs every frame into one sheet per unit, with 1 px padding between
  frames to stop bleeding at fractional zoom.
- It writes the atlas in **Aseprite's JSON export format**: frames with
  their durations, and `meta.frameTags` for the animations. Phaser loads
  that format natively. If an artist later works in Aseprite, their exports
  replace these files and the game needs no code changes.
- It writes `src/render/sprites.generated.ts` (which units have sprites),
  the same way `npm run art` writes `art.generated.ts`.
- **Previews for review:** an 8× contact sheet, plus an animated preview of
  each tag as a GIF or WebP. They go to the scratch folder, not the repo.
- The generated PNG and JSON are committed, so `npm run build` doesn't need
  to run the sprite build.

### 3. Runtime: Phaser
- **Filtering:** each sprite texture calls `setSmoothPixelArt(true)`
  (Phaser 4, per texture). Pixels stay sharp-edged, but their edges blend,
  so a fractional camera zoom doesn't make some pixel columns wider than
  others. The UI and text are unaffected, and the game config doesn't
  change. Phaser falls back to a Canvas renderer when WebGL is unavailable.
  On Canvas, use plain `NEAREST`.
- **Token:** `UnitSprite` keeps its container, HP bar and status tags. The
  disc becomes a flat ellipse at the unit's feet in the side's color,
  marking whose unit it is the way the old ring did. The sprite stands on
  it, its feet at the hex center, overhanging the top of the hex a little,
  as Fire Emblem map units do. Units without a sprite keep the current
  round art or disc.
- **Facing:** frames are drawn facing right. Enemies start facing left
  (flipped). A unit turns toward its target when it attacks and toward the
  direction it moves.
- **Events to animations** (`BattleEvent`, `src/core/battle/commands.ts`):

  | Event | Animation |
  | --- | --- |
  | none (default) | `idle`, looping |
  | `Moved` | `walk`, looping for the length of the existing path tween |
  | `Attacked`, `AbilityUsed` | `attack`, impact frame timed to the target's hit |
  | `Damaged`, `Knockback` | `hit`, plus a white flash from the engine (a tint, not a frame) |
  | `Guarded`, Bulwark | `guard`, held until the unit's next turn |
  | the unit dies | `hit`, then the existing fade-out |

  The existing tweens in `BattleScene` stay in charge of timing. The
  animations play inside them, so `TECH.md`'s rule holds: render only reads
  the state and animates the events.

## Ironclad spec (first unit)
- **Design:** a Machina frontline tank (`docs/characters.md`). He wears
  heavy riveted plate with a boiler pack on his back (venting steam on
  `Vented` could come later) and carries a piston-driven hammer gauntlet
  (Piston, Heavy Blow) and a tower shield (Bulwark). He reads as broad and
  low, the heaviest figure on the board.
- **Cell:** 48×48, with the figure about 40 px tall. One sprite pixel is
  one world unit, so the 64-unit-wide hex holds him with room to spare.
  This is provisional until step 0 measures it.
- **Palette:** about 13 colors. Steel takes 4 (outline, shadow, base,
  shine), brass trim 3, the dark undersuit 2, skin 2 for the visible jaw,
  and the Machina accent 2. That leaves 2 spare for enemy or ally swaps.
- **Frames: 13 in total.**

  | Tag | Frames | Notes |
  | --- | --- | --- |
  | `idle` | 3 | breathing bob, 1 px; the boiler glow pulses |
  | `walk` | 4 | heavy stomp, body drops on contact |
  | `attack` | 4 | wind-up, smear, impact (held longer), recover |
  | `hit` | 1 | recoil |
  | `guard` | 1 | shield braced |

## Build order (each gate needs your OK before the next step)
0. **Measure.** Start my own dev server (port 5199, per `CLAUDE.md`) and
   screenshot a battle with Playwright on a portrait phone, a landscape
   phone, and desktop. Record the camera's zoom in device pixels per world
   unit. An estimate from the 9×9 hall puts it at about 2–3 on phones and
   about 1–2 on desktop, so 48×48 should scale up everywhere that matters.
   If the measurement disagrees, change the cell size now, before anything
   is drawn.
1. **Pipeline and one still frame.** Write the build script and its tests,
   the Ironclad palette, and the `idle` frame 0.
   **Gate 1:** you review the 8× preview and approve the design and
   palette.
2. **The rest of the frames.** Draw all 13 frames.
   **Gate 2:** you review the animated previews.
3. **In-game wiring.** Load the sprites, add the new token look, facing,
   and the event mapping in `UnitSprite` and `BattleScene`.
   **Gate 3:** you see Playwright screenshots and a short screen recording
   of a battle on phone and desktop, and play it yourself.
4. **Wrap up.** `npm run check` passes, the CHANGELOG has an entry, and
   this file's status is updated. Then pick the next unit: Feral (three
   forms, so a palette and part reuse test) or the enemies (palette swaps).

## Tests
- **Build script (vitest):** parsing, validation errors, palette limits,
  the shape of the packed atlas, and that the tags cover the frames.
- **Event mapping:** a pure function from event to animation tag, unit
  tested without Phaser.
- **Sprites in game:** checked by eye at the gates. No pixel snapshot
  tests; they would break on every art change.

## Risks
- **Art quality.** The reference is skilled hand pixelling. These sprites
  can follow its conventions closely, but expect decent indie pixel art
  after a few review rounds, not that level of polish. Still poses will be
  stronger than animation. Mitigation: the review gates, and the Aseprite
  compatibility, which lets an artist take over any unit without code
  changes.
- **Small screens at low DPR.** On a desktop with DPR 1 in a small window,
  the zoom can drop below 1 and sprite pixels get merged. Smooth pixel art
  keeps that soft rather than broken. If it matters, set a minimum zoom.
- **Readability.** The old tokens showed a letter label. FE-style sprites
  rely on silhouette and the side color. The label stays until gate 3
  shows whether the sprites read well enough without it.

## Revisions from the first draft (in chat)
- **Zoom shimmer.** The draft said to use `NEAREST` and fix shimmer later by
  snapping the camera to integer zooms. Phaser 4's per-texture
  `setSmoothPixelArt` fixes it with no change to the camera, so the board's
  fitted zoom and pinch zoom stay as they are.
- **Size.** The draft picked 48×48 by eye. It is now provisional, and step
  0 measures the real zoom before anything is drawn.
- **Frames.** The draft's frames were built only from layers. They now
  allow override grids too, because poses like smears and recoils don't
  come apart into parts cleanly.
- **Animations.** A `guard` pose was added (for `Guarded` and Bulwark), and
  every battle event now has an animation, including knockback and death.
- **Token.** The draft dropped the token. Now the side color stays, as an
  ellipse at the feet, along with the HP bar and the tags. Facing rules
  were added.
- **Process.** The draft had no tests, no validation, and no review gates.
  It now has all three, the generated files are committed, and previews
  stay out of the repo.
