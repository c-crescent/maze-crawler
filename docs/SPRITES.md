# Sprite Plan — animated pixel units

> Status (2026-12-11): step 0 (measure) is done, and the 48×48 cell holds.
> Step 1 passed gate 1: the Ironclad's design, palette and base pose are
> approved. Step 2 passed gate 2: all 16 frames. Step 3 passed gate 3: the
> Ironclad plays its animations on the battle board. Step 4 is done: it
> shipped in 0.2.1. The Ironclad's warhammer variant (see "Weapon variants")
> passed gate 1 and has all 16 frames, waiting at gate 2. The enemies are
> next, the Brute first (see "Brute spec"): the designer approved its base
> pose with a sword (gate 1) and all 16 frames (gate 2), and it already
> plays on the battle board. The Skirmisher (see "Skirmisher spec") passed
> gates 1 and 2 too. The Caster (see "Caster spec") passed gates 1 and 2
> and plays on the battle board too. The Feral (see "Feral spec"), the bow and
> the claws, has all 16 frames each and plays on the board; its beast forms
> are not started.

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
sprites/ironclad/  ─────npm run sprites──▶ public/art/sprites/ironclad.png
  (palette + layered                        public/art/sprites/ironclad.json  (Aseprite format)
   text-grid frames)                        src/render/sprites.generated.ts
                                            scratch previews (8× sheet, animated preview)
                                                   │
                     Phaser: load.aseprite → anims.createFromAseprite → UnitSprite
```

### 1. Source: palette-indexed text grids (`sprites/<unit>/`)
- `sprite.json` holds the cell, the anchor, the palette, the frames (each a
  list of `[part, x, y]` layers) and the tags. `parts/<name>.txt` holds one
  grid per part. The format is documented at the top of
  `scripts/sprites/lib.mjs`.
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
- `npm run sprites -- --check` validates without writing anything.
- The atlas also records a hash of the sheet's pixels (`meta.pixels`), so
  the tests catch a sheet that is stale against its source.
- **Previews for review** (`--preview <folder>`): an 8× contact sheet, plus an animated preview of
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
  it, its feet 6 units below the hex center (so it overhangs the top of
  the hex less), as Fire Emblem map units do. The HP bar sits just under
  the ellipse. Units without a sprite keep the current round art or disc.
  The active unit's ellipse and halo turn gold.
- **Layers:** bodies (ellipse and figure) are sorted by y, so the nearer
  unit stands in front. HP bars and status tags are in an overlay above
  every body, so a neighbor's figure never covers them (a figure's helm can
  pass behind the bar of the unit above it).
- **Outline halo (decided 2026-12-11, option D):** the game draws a faint
  pale ring, 1 sprite pixel wide and semi-transparent, just outside each
  sprite's dark outline, so units separate from the dark floor. It is drawn
  by the engine, not painted into the art. That way it costs no palette
  slot, works for any sheet (an artist's included), and can change color
  to mark the active or selected unit. Compared on the floor colors were:
  the current outline, a selective outline (no visible gain on this
  floor), a lighter outline (soft and blurry), the pale halo, and a halo
  in the side's color (busy, and it repeats the ellipse at the feet).
- **Facing:** frames are drawn facing right. Enemies start facing left
  (flipped). A unit turns toward its target when it attacks and toward the
  direction it moves, and keeps that facing afterward. A move straight up
  or down keeps the facing; an attack straight up or down faces the side's
  usual way (party right, enemies left).
- **Impact timing:** a tag can name its `impact` frame in `sprite.json`.
  The build exports how many milliseconds into the tag it falls
  (`impactMs`, 750 for the Ironclad's attack), and the board waits that
  long before the lunge, the "Miss" and the target's damage.
- **Events to animations** (`BattleEvent`, `src/core/battle/commands.ts`):

  | Event | Animation |
  | --- | --- |
  | none (default) | `idle`, looping |
  | `Moved` | `walk`, looping; the slide slows to one stride per hex (320 ms, half the walk cycle) at an even speed, turning to face each step. Units without a sprite keep the 250 ms slide |
  | `Attacked`, `AbilityUsed` at another hex | `attack`, impact frame timed to the target's hit |
  | `Damaged`, `Knockback` | `hit`, plus a white flash from the engine (a tint, not a frame) |
  | `Guarded`, Bulwark | `guard`, held while the unit is guarding anyone (its `guarded` status, or the allies it Bulwarked) |
  | the unit dies | `hit`, then the existing fade-out |

  The existing tweens in `BattleScene` stay in charge of timing. The
  animations play inside them, so `TECH.md`'s rule holds: render only reads
  the state and animates the events.

## Ironclad spec (first unit)
- **Design (revised 2026-12-11 to the designer's reference, which is
  also his token art now):** a hulking construct in silver plate. He has a
  small spiked helm sunk between huge layered shoulders, red glowing eye
  slits and a grille face, round discs on the shoulder joints, a V-ridged
  breastplate, and a scale-mail skirt. He stands planted wide, in the first
  draft's pose: turned toward his facing, with his near arm toward the
  viewer, in a boxer's guard: elbow tucked against his ribs, forearm angled
  up, and the fist held at his chin in front of his chest. The raised arm
  casts a shadow on the chest so the gauntlet stands out. The arm is
  normal-sized down to the elbow, then a giant gauntlet takes over (Piston,
  Heavy Blow), where the reference has a flail. Only the gauntlet is
  oversized, and it has its own outline so it reads apart from the
  shoulder. His far arm holds the heater shield (Bulwark) out in front:
  pauldron, upper arm, and forearm through the straps to his hand on the
  grip. The shield's inside faces the viewer, showing the leather straps
  and the red crack glowing through. The beast emblem and etched waves are on
  the outside, so they don't show from this side. There is no copper and
  no boiler: the first draft had both, and they're dropped.
- **Cell:** 48×48, with the figure about 40 px tall. One sprite pixel is
  one world unit, so the 64-unit-wide hex holds him with room to spare.
  Step 0 confirmed this size (see "Step 0 results").
- **Palette:** 12 colors. The outline takes 1, the neutral steel ramp 5
  (dark, base, light, pale, shine), red 4 (dark, emblem, glow, glow core),
  and leather 2 for the shield straps. That leaves 3 spare.
- **Frames: 16 in total.**

  | Tag | Frames | Notes |
  | --- | --- | --- |
  | `idle` | 3 | breathing bob, 1 px; the eyes and the shield crack glow on the out-breath |
  | `walk` | 4 | heavy stomp: stride, passing step with the back foot lifted, stride, passing; the body drops on each stride |
  | `attack` | 7 | wind-up (fist drawn back to the hip, leaning back), a held coil over three frames (sunk into a braced stance, fist pulled back further, shaking 1 px as the glow builds, about 0.5 s) so the release lands harder, smear (speed lines behind the arm), impact (arm straight out, a red-white burst at the knuckles, held), recover |
  | `hit` | 1 | rocked back 2 px, fist knocked low, feet braced |
  | `guard` | 1 | crouched 2 px, the shield pulled in front of the body and raised, the crack blazing |

- **How the frames are made:** `sprites/ironclad/draw.py` (Python 3, no
  packages) draws every part and writes `parts/*.txt` and `sprite.json`.
  The poses live in it as a few numbers each: the elbow and wrist of the
  gauntlet arm, foot shifts and lifts for the legs, and each frame's body
  shift. Everything above the legs moves as one, so a bob or a lean is one
  shift. Small overlay parts (`eyes_hot`, `crack_hot`, `smear`, `impact`)
  stand in for the override grids, which weren't needed.

## Weapon variants
Each character can carry two weapons, and the sprite shows the one in hand.
A variant is its own unit folder named `<kind>-<weapon>`, such as
`sprites/ironclad-warhammer/`. The game picks a unit's sprite by its form,
then its kind with its weapon, then its kind alone, so the Ironclad with
gauntlets uses `ironclad` and with a warhammer uses `ironclad-warhammer`.
A weapon swap re-syncs the token, so the sprite changes on the spot. A
variant can ship with only some animations while it's being drawn; the
token skips any it lacks.

- **Ironclad with a warhammer (designer, 2026-12-11):** the same body,
  legs, shield and far arm as the gauntlet Ironclad, drawn by the same
  `draw.py`. With the hammer he has a normal armored hand, since the giant
  gauntlet is the other weapon, and he keeps the shield, so the hammer is
  one-handed. Base pose (revised 2026-12-11 to the designer's reference):
  his near arm hangs lax and straight at his side, the hand at the belt,
  with only a slight give at the elbow. The hammer hangs from it, angled
  down and back behind him (222° clockwise from straight up), its
  double-faced head (flat striking faces, a red rune glowing in the middle)
  low near his ankles. The hammer reaches past the 48 px cell on the left,
  so this sprite's cell is 56×48 with the anchor at [32, 46]; his feet
  still sit on the hex center, and he mirrors around them when he faces
  left. Earlier tries: the head tilted over the shoulder (jagged at 48 px,
  read as an axe), held upright, and pointing forward at 100° with the arm
  bent. Frames (16, the same tags and timings as the gauntlet Ironclad):
  idle breathes with the hammer hanging; walk swings it a little back and
  forth with the stride; attack lifts it overhead (raise, then a three-frame
  braced hold with the eyes and crack glowing), whips it over in a 60 ms
  swing with a smear arc, and smashes the head down at his front foot with
  sparks and dust (impact frame `attack_5`, 750 ms in), then recovers with
  the hammer hanging in front; hit rocks him back; guard tucks the hammer
  in and raises the shield. Status: all frames drawn, waiting at gate 2.
- **In the game (designer, 2026-12-11):** the Ironclad starts M1 with a
  Warhammer as his spare and can swap to it for 1 AP, like the Feral's
  Claws (TECH.md). A run saved before that keeps him without one until a
  new run.

## Brute spec (first enemy)
- **Design (2026-12-11, from the Brute's token art):** a hulking man, bare
  to the waist, under a tall flat-topped bucket helm with an eye slit and
  breathing holes. Lank dark hair spills from under the helm. His chest and
  belly are corpse-pale, scarred, and bleeding from fresh gashes, and three
  broken arrow shafts stick out of his back and shoulders, two still
  fletched: they make his silhouette as the Ironclad's spikes make his. His
  far arm has the only armor above the belt, a layered iron pauldron and a
  rusted vambrace. A wide studded iron girdle sits over a brown skirt with
  a front flap; below it, bare legs in leather wraps and iron-shod boots.
  He swings a big sword, as in the token (designer, 2026-12-11; a first
  try gave him a maul to match his in-game warhammer): a broad, heavy
  blade, cleaver-cut at the point, with a honed edge that glints, rust on
  the flat and chips knocked out of both edges. In the base pose he is
  turned toward his facing, like the Ironclad, the sword hanging from his
  near hand and angled down and back behind him (224° clockwise from
  straight up), its point near the floor.
- **Cell:** 58×48 with the anchor at [34, 46], since the blade reaches past
  the 48 px cell on the left (furthest in the attack's wind-up). The figure is
  about 40 px tall (the arrows reach a little higher).
- **Palette:** 15 colors, the full GBA budget. The outline 1 (a warm
  near-black), pale skin 4 (dark, base, light, pale), dark iron 4 (it also
  colors the hair), rust 1, blood 2 (dark, fresh), leather and cloth 2 (the
  skirt, the wraps, the sword's grip and the arrow shafts), and a shine. The iron is
  darker and duller than the Ironclad's silver, so the two never read as
  each other. Palette swaps for other enemies can recolor the skin, cloth
  and iron without redrawing.
- **How the frames are made:** `sprites/brute/draw.py`, in the same way as
  the Ironclad's: parts for the legs, torso (with the helm, girdle and
  skirt), hair, arrows, far arm, and the near arm with the sword. The
  sword arm's pose is a few numbers (shoulder, elbow, fist, the blade's
  angle and length), ready for the other frames.
- **In the game (designer, 2026-12-11):** Brutes fight with a
  **Greatsword**, an enemy-only weapon type with the Warhammer's numbers
  (range 1, crit 10, hit 0), so balance is unchanged.
- **Frames: 16**, the same tags and timings as the Ironclad. Idle breathes
  1 px with the sword hanging. Walk is the Ironclad's heavy stomp, the
  sword swinging a little with the stride. Attack cocks the sword back over
  his shoulder, the blade pointing up behind him (one frame, then a
  three-frame braced hold, shaking 1 px), whips it over the top in a 60 ms
  frame with a speed arc, and cuts down through the target with a bright
  crescent where the blade passed (impact frame `attack_5`, 750 ms in),
  then drops the point to the floor. Hit rocks him back with the sword
  knocked behind him. Guard crouches with the blade raised flat across his
  front, since he has no shield. Status: all frames approved (gate 2).

## Skirmisher spec
- **Design (2026-12-11, from the Skirmisher's token art):** a gaunt elf
  with grey-green skin and long black hair tied up in a topknot, falling
  down his back. A black mask covers his eyes, with one glowing yellow eye
  showing, and a long pointed ear sweeps back past his head: the ear and
  the topknot are his silhouette. He wears a long olive leather coat, its
  hood down around his neck, belted at the waist, with long skirts split
  at the front and a tail swept behind him; dark trousers and knee-high
  boots. Both forearms have studded, spiked bracers. A quiver hangs on
  his back, three arrows showing over his far shoulder. He carries a
  recurve bow of dark wood with bone barbs along its back.
- **Base pose (revised 2026-12-11 to the designer's reference, an
  FE-style archer used for the pose only):** he nearly faces us,
  standing straight up, his legs straight and parallel, both arms held out
  from his sides. His front hand holds
  the bow upright at his side, its top tip rising past his head and the
  string toward him; the other hand holds an arrow pointing out and a
  little down, a barbed bone head on it. The first try (turned to the
  side, the bow held low across his front) read as a stick against the
  coat.
- **Cell:** 48×48, anchor [24, 46], figure about 42 px tall with the
  topknot, the bow about 40. He is slim, so he reads smaller than the Brute and the
  Ironclad, as a light unit should.
- **Palette:** 15 colors. The outline 1 (also the mask), skin 3, hair 2,
  olive coat 3, leather 3 (bracers, belt, boots, quiver, the bow's wood),
  the yellow eye, bone (barbs, studs, arrowheads, the bowstring), and a
  pale glow core (the eyes flaring, the loosed arrow's streak).
- **How the frames are made:** `sprites/skirmisher/draw.py`, using the
  shared helpers in `sprites/pixel.py` (the Ironclad's and the Brute's
  scripts carry their own copies). Thin pieces, the bow, the arrow and the ear,
  get their outline drawn outside them, so it doesn't eat them. Each arm's
  pose is a few numbers: for the bow arm the shoulder, elbow, grip, the
  bow's angle and length, and how far the string is drawn (ready for the
  attack); for the other arm the shoulder, elbow, hand, and the arrow's
  angle.
- **Frames: 16**, the same tags and timings as the Ironclad. Idle breathes
  1 px, the eyes flaring on the out-breath. Walk is a light step, each foot
  lifting in turn, the bow swaying. Attack raises the bow at arm's length
  toward the target with the arrow nocked, draws it to the full and holds
  (three frames, shaking 1 px, the eyes flaring; the drawing arm and arrow
  pass in front of the bow, and the string in front of the arm), looses with a snap (the string straight, the
  hand flung back, speed lines where the arrow flew), then lowers the bow.
  The board shows no arrow in flight, so the impact frame is `attack_5`,
  just after the loose (750 ms in). Hit rocks him back with the arrow
  knocked askew. Guard crouches with the spiked bracer raised across his
  face and the bow slanted in front. Status: all frames approved (gate 2).

## Caster spec
- **Design (2026-12-11, from the Caster's token art):** a skeletal
  sorcerer. A grinning skull sits deep in a dark peaked hood, violet
  pinpoints glowing in its sockets. Spiked pauldrons of dark plate stand
  over his shoulders with a high collar between them. He wears a long
  purple robe to the floor, gold trim down its front and around the hem, an
  ornate gold belt, and a glowing violet amulet on his chest; a rust-red
  cloak hangs behind him, ragged at the hem. His sleeves are dark with gold
  cuffs and his hands are bare bone. In the game he fights with a Focus, so
  his front hand holds a violet orb with a white core, and violet sparks
  crackle off his other hand, after the token's lightning.
- **Base pose:** the same as the Skirmisher's (the designer's reference):
  nearly facing us, standing straight up, his head over the gap between
  his feet, both arms out from his sides with the hands raised, palms up.
- **Cell:** 60×48, anchor [24, 46]: 12 extra columns on the right for the
  bolt he hurls toward the target (`pad_right` in `sprites/pixel.py`). The
  figure is about 43 px tall with the hood's peak.
- **Palette:** 14 colors. The outline 1 (also the eye sockets), bone 3,
  hood and dark plate 2, purple robe 2, gold 2, rust cloak 2, and the
  lightning's violet and white core.
- **How the frames are made:** `sprites/caster/draw.py`, with the shared
  helpers in `sprites/pixel.py`: parts for the cloak, the robe with his
  boots under its hem, the torso (chest, belt, amulet, pauldrons, head),
  and each arm, its pose a shoulder, elbow and hand.
- **Frames: 16**, the same tags and timings as the others. Idle breathes
  1 px, the sparks off his hand flicker, and the orb and his eyes flare on
  the out-breath. Walk glides, the robe's hem swaying from side to side
  over his boots. Attack flings both hands up, lightning leaping between
  them over his head (as in the token) and held for three frames,
  flickering and shaking 1 px with the eyes blazing, then drives both hands
  at the target and hurls a forked bolt from the orb out past the edge of
  his cell, flashing white where it strikes (impact frame `attack_5`,
  750 ms in). Hit rocks him back with his hands pulled in and the orb
  dimmed. Guard sinks low behind a curved shield of violet light with
  three runes in it, held up by both hands. Status: all frames approved
  (gate 2); it plays on the battle board (gate 3 screenshots, desktop and
  phone, 2026-12-11).

## Feral spec
- **Design (designer, 2026-12-11; the token art is temporary):** a dark-skinned
  young man who wields the powers of a druid and nature, shaped by its wrath
  and sworn as its protector. In the sprite: short dark coils under a circlet
  of thorn twigs, eyes that glow green, a mantle of overlapping leaves
  streaming behind him, a leather jerkin with a bark pauldron and a sash of
  leaves, bare arms in vine-wrapped bracers, wrapped trousers and boots.
- **Bow pose (designer, from a reference picture):** a wide lunge, the front
  knee bent and the back leg trailing, the bow held out at arm's length, the
  string drawn to the cheek. It is also his idle (designer, 2026-12-11): he
  has no standing stance, only two ready poses, one per weapon, and the bow
  is always drawn.
- **Claws pose (designer):** hunched forward on all fours, like a predator;
  the claw-ready stance is his idle with the Claws. It is its own sprite,
  `sprites/feral-claws/draw.py` (see "Weapon variants"): the same man and
  palette: the upper body low to the ground, the arms bent, the haunches high
  and coiled to pounce (designer, 2026-12-11). The claws are not drawn; they
  are implied at his fingertips.
- **Forms:** the bear, wolf and stag are their own sprites (`sprites/bear`,
  `sprites/wolf`, `sprites/stag`), picked by form before the weapon, each
  with the Feral's mark on it: eyes that glow green and leaf-green vines.
  They draw side-on, facing right, with helpers in
  `sprites/beast.py`. The bear (tank; designer's reference, 2026-12-11) is a huge shaggy
  dark bear stalking on all fours, side-on, the shoulders humped, the head low,
  one front paw lifted mid-stride with long claws curving down, in dark
  brown-black fur with a pale rim light on the left;
  the wolf (agile; designer's reference, 2026-12-11) a big, shaggy dark-brown wolf
  prowling, head low and level with the shoulders, the near foreleg lifted
  mid-step with the paw hanging, pale grey stockings on its lower legs and a
  bushy tail trailing, and the stag a
  tall tan stag with a crown of antlers budding with leaves (caster). Status:
  the bear is approved (gates 1 and 2, 2026-12-11), has all 16 frames, and plays
  on the board as the Feral's Bear form (gate 3: screenshot and a walk on
  desktop; attack, hit and guard not yet seen in a battle) (idle breathes and flares its eyes; walk is a lumbering gait; attack
  rears back with a paw cocked behind the shoulder, then sweeps it forward
  across at chest height (a bent-elbow side swipe) with three claw streaks swept through the air,
  impact `attack_5`; hit rocks it back; guard crouches behind both
  forearms raised across the face). The wolf has a first still (idle frame 0) at gate 1, waiting on the designer;
  the stag is a rough draft, parked, not yet reviewed.
- **Cell:** 58×48, anchor [24, 46] (10 extra columns on the right for the
  bow and arrow). **Palette:** 15 colors. **How the frames are made:**
  `sprites/feral/draw.py`. Status: both poses approved (gate 1, 2026-12-11);
  all 16 frames drawn for the bow and the claws, approved (gate 2); both play on the board (gate 3 screenshots, desktop, 2026-12-11; attack, hit and guard not yet seen in a battle).
- **Bow frames (16):** idle breathes 1 px with the string always drawn, the eyes
  flaring on the out-breath. Walk is a stalking stride: the feet swap ends
  under him (wide stance, both feet passing under him, wide stance the other
  way round, passing again), the bow kept drawn. Attack draws tighter, holds three frames
  (shaking 1 px, eyes blazing), looses with a snap (the hand flung back,
  speed lines where the arrow flew; impact frame `attack_5`, 750 ms in), then
  settles. Hit rocks him back with the string hand pulled in. Guard crouches
  behind a curved wall of leaves swept up in front of him.
- **Claws frames (16):** idle breathes in the pounce crouch. Walk is a prowl: hands
  and hind feet swap ends (one hand reaching as the other trails, the hind
  feet the other way round), passing under him between. Attack coils lower
  (shaking, eyes blazing), springs forward and rakes down with the near hand,
  a pale arc flashing where it lands (impact `attack_5`), then settles. Hit
  throws the head up and back. Guard curls tight with both forearms raised
  across the face.

## Build order (each gate needs your OK before the next step)
0. **Measure.** Done (2026-12-11); see "Step 0 results".
1. **Pipeline and one still frame.** Write the build script and its tests,
   the Ironclad palette, and the `idle` frame 0.
   **Gate 1:** you review the 8× preview and approve the design and
   palette.
2. **The rest of the frames.** Draw all the frames (16 for the Ironclad).
   **Gate 2:** you review the animated previews.
3. **In-game wiring.** Load the sprites, add the new token look, facing,
   and the event mapping in `UnitSprite` and `BattleScene`.
   **Gate 3:** you see Playwright screenshots and a short screen recording
   of a battle on phone and desktop, and play it yourself.
4. **Wrap up.** `npm run check` passes, the CHANGELOG has an entry, and
   this file's status is updated. Then pick the next unit: Feral (three
   forms, so a palette and part reuse test) or the enemies (palette swaps).

## Step 0 results (2026-12-11)
Measured with Playwright against a dev server on port 5199. A scratch
Vite config exposed the Phaser game, so no repo files changed. The battles
were set up through the debug menu's `jumpToBattle` with three enemies, at
the fitted zoom (no pinch). The zoom is the battle camera's, in device
pixels per world unit, which is also device pixels per sprite pixel.

| Screen | DPR | Chamber | Corridor | Bend | Hall | Figure on screen (CSS px) |
| --- | --- | --- | --- | --- | --- | --- |
| iPhone SE, portrait | 2 | 1.40 | **1.00** | 1.24 | 1.11 | 20–28 |
| iPhone 14, portrait | 3 | 2.52 | 1.80 | 2.22 | 1.99 | 24–34 |
| iPhone 14, landscape | 3 | 1.48 | 1.39 | 1.30 | 1.16 | **16–20** |
| Pixel 7, portrait | 2.625 | 2.87 | 2.05 | 2.53 | 2.26 | 31–44 |
| iPad Mini, portrait | 2 | 2.94 | 2.10 | 2.59 | 2.32 | 42–59 |
| Laptop 1440×900 | 2 | 3.83 | 2.74 | 3.38 | 3.02 | 55–77 |
| Desktop 1920×1080 | 1 | 2.32 | 1.66 | 2.05 | 1.83 | 66–93 |
| Desktop 1280×720 | 1 | 1.51 | 1.08 | 1.33 | 1.19 | 43–60 |

"Figure on screen" is a 40 px tall figure across the four room shapes.
For comparison, today's round token is 42 world units across.

**What it means**
- **Keep 48×48.** The zoom never drops below 1.00 device pixel per sprite
  pixel, so no sprite pixel is ever merged away. The smallest case is the
  corridor on an iPhone SE, at exactly 1.00. A bigger cell (64) would be
  shrunk there and in the other corridor and hall cases near 1. A smaller
  cell (32) would cost detail everywhere else for no gain.
- **The zoom is fractional almost everywhere** (1.08 to 3.83), so
  `setSmoothPixelArt` is needed, as planned. At 1.0–1.5 it softens edges a
  little; that's the trade for even pixels.
- **Landscape phones are the hard case.** The board sits in a narrow column
  beside the action panel, so a unit is only 16–20 CSS px tall. That is
  still 48–60 device pixels, so the sprite stays sharp, but the design has
  to read by silhouette and the side color. That favors a broad, simple
  Ironclad shape with bold contrast over fine detail. The small board in
  landscape is a layout question, separate from this plan.
- **Draw order:** a 40 px figure with its feet at the hex center reaches
  about 12 units into the hex above, so sprites need depth sorting by
  their y position. Units in front then overlap those behind, as in Fire
  Emblem. This goes into step 3.

## Tests
- **Build script (vitest, `tests/sprites.test.ts`):** parsing, validation
  errors, palette limits, the shape of the packed atlas, and that the tags
  cover the frames. The library is plain `.mjs` with JSDoc types, which
  `tsconfig.json` checks through `allowJs`.
- **The committed sprites** recompile in the tests and must match their
  atlas and pixel hash and `sprites.generated.ts`. The tests read them
  through `import.meta.glob`, so no Node types are needed.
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
- **Size.** The draft picked 48×48 by eye. Step 0 measured the real zoom
  before anything was drawn, and it confirmed 48×48.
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
