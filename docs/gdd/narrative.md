# Narrative

The story of Maze Crawler, written in 0.8 (narrative design) one sheet at a time; the plan is in [ROADMAP.md](../ROADMAP.md) → 0.8. Text written for players comes in 0.9. Until then, all in-game text is placeholder.

**Tone (P4 a):** grim but humane. Dark fantasy in short, dry lines, in the *A Dark Room* style; the horror is in the maze, the warmth in the camp and between the characters.

**What players meet (P7 a):** light and in the world: Codex entries, region intros, event text and short camp lines. No cutscenes.

## World and premise (sheet 1)

### The maze

- **What it is is never confirmed (W1, designer).** Each character believes it is something different, for their own reasons. The game never says who is right. The beliefs are chosen with each character in sheet 6.
- **Why it shifts is never explained (W3 e).** It reshapes after every run, and nobody knows why.

### Why they go down

- **Personal reasons only (W2 e).** There's no shared cause: each character has their own reason, and their god's wishes may or may not be part of it. The reasons come in sheet 6.

### Death

- **They do die (W4 d).** A party that "falls" has died. Each character's own god remakes them at the camp, every time.
- **They know, and it haunts them (W7 d).** Every character knows they have died and been remade, and it's a big part of who they are. How each one carries it comes in sheet 6.

### The world beyond the camp

- **Almost none of it is shown (W5 a).** The camp at the maze's entrance is the whole stage. The outside world is only glimpsed through what the characters have lost.

### The player

- **The player is the maze itself (W6 d).** The player chooses who goes down, where they stand and which way they turn.
- **Only hinted, never stated (W8 a).** The game never says it. Lines that read as harmless at first look sinister in hindsight.
- **How the text speaks to the player (W9 a):** rarely, in the second person, in lines that work both ways, for example "They always come back to you."

## Goal and ending (sheet 2)

### No single ending

- **Each character's story closes on its own (E1 a).** There's no single ending, because there's no single truth to reveal. Play goes on forever.
- **Beats at tier walls (E2 a).** Each character has **3–4 beats**, told in a few short lines at camp. A beat unlocks when a Warden falls with that character in the party, at set tiers; the last one comes at a deep tier (about tier 5–6). The tiers for each character are set on sheet 6.
- **Bittersweet and open (E3 a).** At their last beat, each one finds what *they* needed: never the truth, and never a confirmation of anyone else's belief. They choose to keep going down, which is exactly what the maze wants, unknown to them.

### What the maze wants

- **It's bored (E4, designer).** Like everything about the player's role, this is only hinted, never stated (W8 a).

### The last moment

- **One quiet line for the player (E5 a)**, once every character's story has closed: second person, in a way that works both ways (W9 a), for example *"They could leave now. None of them do."* It goes in the Codex, and play goes on.

### Build items for 0.9 (P3)

- **Wardens beaten per character:** the save tracks which Wardens each character was in the party for (today it only tracks them for the whole save). No old saves need carrying over (designer, 2026-12-16). This is a save format change.
- **Beat lines at camp** when a beat unlocks, and the beats so far in the character's Codex entry.
- **The last line (E5)** in the Codex once all 12 stories have closed.

## The domains and their gods (sheet 3)

### Domains

- **A domain is a kind of power that several gods share (G5 a):** Primal is hunger and the wild, Machina the made and the machine, Devotion faith and its price, Umbra shadow and decay. A god grants it; it doesn't belong to any one of them.
- **The 3 gods of a domain share a domain, not a family (G3 a).** They come from different worlds, are often strangers and sometimes rivals, sharing one shrine at camp the way their followers share one fire.

### The gods

- **12 gods, one per character (designer, 2026-12-16).**
- **From real mythologies of many cultures (G1 a)**, each matched to its follower's strand, and where possible from mythologies no longer widely worshipped. Few Greek and Norse gods, and more from Asia: Indian, Persian, Vietnamese, Chinese, Japanese (designer, 2026-12-16). The first four (P8 a): Ravager → Artio, Pistoleer → Ptah, Zealot → Amaterasu, Obsidian → Chernobog.
- **Never seen or heard directly (G2 a).** They show only through their followers (what each one says their god wants) and through the remaking.
- **They're entertained too (G4 c).** Like the bored maze, the gods watch, and remaking their followers keeps the show going. The followers don't see it that way.

| Domain | Str | Agi | Int |
|---|---|---|---|
| **Primal** | Ravager (Hunger): **Artio** | Wildwalker (Beasts): **Veles** | Augur (Fate): **Vayu** |
| **Machina** | Ironclad (Machines instead of flesh): **Tvashtar** | Pistoleer (Guns): **Ptah** | Rustmancer (Constructs): **Kothar-wa-Khasis** |
| **Devotion** | Justiciar (Protection): **Nanshe** | Penitent (Sacrifice): **Pangu** | Zealot (Brands): **Amaterasu** |
| **Umbra** | Obsidian (Rot): **Chernobog** | Stalker (Shadow): **Chhaya** | Marrow (Summons): **Mictecacihuatl** |

- **Artio (P8 a):** Gaulish bear goddess of the wild and its plenty. The Ravager's god.
- **Ptah (P8 a):** Egyptian creator god and patron of craftsmen, who made the world by thought and word. The Pistoleer's god.
- **Amaterasu (P8 a):** Japanese sun goddess. The Zealot's god.
- **Chernobog (P8 a):** Slavic "black god" of darkness and misfortune. The Obsidian's god.
- **Veles (N1 a):** Slavic god of beasts, wild herds and the underworld, a shapeshifter who takes the forms of bear, wolf and serpent. The Wildwalker's god. He shares a mythology with Chernobog.
- **Kothar-wa-Khasis (N2 b):** Ugaritic craftsman god of the ancient Levant, who built the gods' palaces and weapons. The Rustmancer's god.
- **Nanshe (N3 a):** Sumerian goddess of social justice, protector of orphans, widows and the poor, who judged each year how people had treated the weak. The Justiciar's god.
- **Chhaya (N4 a):** Indian goddess whose name means "Shadow", the sun god's shadow-wife, made from his first wife's shadow, who took her place unnoticed for years. The Stalker's god.
- **Vayu (N5, designer's pick from Persian options; replaces Siming):** Persian wind god with two sides, one good and one evil: the breath of life, and the wind that carries souls off at death. The Augur's god.
- **Tvashtar (N6 b):** Indian (Vedic) divine shaper who fashions the bodies of all creatures and forged Indra's thunderbolt. The Ironclad's god.
- **Pangu (N7 a):** Chinese first being, who held heaven and earth apart, then died, and his body became the world. The Penitent's god.
- **Mictecacihuatl (N8 e):** Aztec Lady of the Dead, keeper of the bones of the underworld. The Marrow's god.

## Class names (sheet 4)

- **Plain one-word roles (C1 a):** words a camp would use without thinking, read next to the subclass names ("Ravager, a Vanguard of Primal").

| Class | Name | Followers |
|---|---|---|
| Str class | **Vanguard** (C2 a) | Ravager, Obsidian, Justiciar, Ironclad |
| Agi class | **Skirmisher** (C3 a) | Pistoleer, Wildwalker, Stalker, Penitent |
| Int class | **Adept** (C4 b) | Zealot, Rustmancer, Augur, Marrow |

- They replace "Str class", "Agi class" and "Int class" in the GDD and the game in the 0.8.0 naming pass (step 8). Internal ids (`str`, `agi`, `int`) stay.

## Regions and enemies (sheet 5)

### Framework

- **What the regions are is never explained (R1 a).** Each looks like a real place but slightly wrong, as if built from memory by something that has never been there. That hints the bored maze builds them to amuse itself, without saying so (W8 a).
- **Region names are invented proper names (R2 c)**, for example "Harrowmere".
- **Enemy renames only where needed (R3 a):** names that are generic, clash with other terms or don't fit the tone. Good ones stay. Every boss and Warden gets a look.
- **Bosses keep titles; Wardens get a title and a story hook (R4 a)** for their Codex entry, and may draw on the same mythologies as the gods.
- **One region at a time (R5 a),** in the order Mire, Foundry, Crypt, Wildwood, Sanctum, Abyss. Elite modifiers (Toxic, Overclocked and so on) are rules terms and stay as they are.

### Lowmere (was the Mire)

- **Region: Lowmere (M1 e).** The low water.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Bog Brute | **Drowner** (M2 a) |
| Tank | Mudback | **Mudback** (kept) |
| Caster | Fen Witch | **Fen Witch** (kept) |
| Archer | Thorn Archer | **Quillspitter** (M3 b): it spits poisoned quills |
| Special | Leech Swarm | **Leech Swarm** (kept) |
| Special | Bloater | **Bloater** (kept) |
| Boss | Mire Mother | **the Leech Mother** (M4 a) |
| Warden | The Drowned Titan | **the Drowned Suitor** (M5 a) |

- **The Drowned Suitor** echoes **Thủy Tinh** (Vietnamese), the water spirit who lost his bride to the mountain god and has flooded the land every year since. Rising Water is his flood. As the first run's scripted Warden, he is the cast's first death. Hook: *"He comes back every year. He never wins. He keeps coming."*

### Cinderhall (was the Foundry)

- **Region: Cinderhall (F1 a).** A place that was built, not grown.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Hammer Drone | **Mauler** (F2 d) |
| Tank | Bulwark Engine | **Wallwright** (F3 d) |
| Caster | Arc Coil | **Arc Coil** (kept) |
| Archer | Rivet Gunner | **Rivet Gunner** (kept) |
| Special | Repair Bot | **Patcher** (F4 b) |
| Special | Scrap Golem | **Slag Golem** (F5 a) |
| Boss | The Great Furnace | **the Great Furnace** (kept) |
| Warden | The Iron Colossus | **the Iron Brow** (F6 a) |

- **The Iron Brow** echoes **Chiyou** (Chinese), the war god with a head of bronze and a brow of iron, who ate stone and iron and forged the first weapons. Assembly Line is him making more. Hook: *"It eats what it makes, then makes more."*

### Hollowmarch (was the Crypt)

- **Region: Hollowmarch (K1 d).** Ties to its boss, the Hollow King.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Ghoul | **Ghoul** (kept) |
| Tank | Bone Knight | **Bone Knight** (kept) |
| Caster | Lich Acolyte | **Cantor** (K2 a): a singer of the dead's rites, whose hymn drains you |
| Archer | Grave Archer | **Culler** (K3 a): always shoots the weakest |
| Special | Wailing Spirit | **Wailing Spirit** (kept) |
| Special | Gravedigger | **Gravedigger** (kept) |
| Boss | The Hollow King | **the Hollow King** (kept) |
| Warden | The Pale Sovereign | **the First Dead** (K4 a) |

- **The First Dead** echoes **Yama** (Indian), the first mortal who ever died, who found the road down and now keeps it. In a cast that keeps dying and coming back, he is the one who never came back. Hook: *"He died first. He has been waiting for the rest of you."*

### Greenmaw (was the Wildwood)

- **Region: Greenmaw (D1 a).** The wood that eats.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Dire Wolf | **Packwolf** (D2 a) |
| Tank | Ironhide Boar | **Ironhide Boar** (kept) |
| Caster | Thornspeaker | **Thornspeaker** (kept) |
| Archer | Hunt-Marker | **Hunt-Marker** (kept) |
| Special | Shadow Panther | **Leaper** (D3 d) |
| Special | Moss Shambler | **Moss Shambler** (kept) |
| Boss | The Hunt-Lord | **the Hunt-Lord** (kept) |
| Warden | The Thorn Matriarch | **the Tiger King** (D4 b) |

- **The Tiger King** echoes **Dakshin Rai** (Bengali, Indian), the tiger lord of the mangrove forests, who claims the people who come for his wood. Hook (Claude's, approved): *"Everyone who takes from his wood pays. He has never been short."*

### Vesperhold (was the Sanctum)

- **Region: Vesperhold (S1 b).** *Vespers* are evening prayers.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Temple Guard | **Wrathguard** (S2 b) |
| Tank | Iron Saint | **Graven Saint** (S3 a): a statue that walks, immune to control because it's stone |
| Caster | Silencer | **Silencer** (kept) |
| Archer | Chainbow | **Chainbow** (kept) |
| Special | Bell-Ringer | **Bell-Ringer** (kept) |
| Special | Martyr | **Martyr** (kept) |
| Boss | The Arbiter | **the Arbiter** (kept) |
| Warden | The High Inquisitor | **the Scribe** (S4 c) |

- **The Scribe** echoes **Chitragupta** (Indian), the keeper of every deed, who reads them out to Yama; a thread to the First Dead in Hollowmarch. Sentence is him reading out what you've done. Hook (Claude's, approved): *"He has written down every time you died. He reads it back slowly."*

### Nightwell (was the Abyss)

- **Region: Nightwell (A1 a).** A well with no bottom.

| Role | Working name | Name |
|---|---|---|
| Bruiser | Gloomfang | **Gloomfang** (kept) |
| Tank | Veil Hulk | **Veil Hulk** (kept) |
| Caster | Void Seer | **Gazer** (A2 a) |
| Archer | Shade Archer | **Nightbow** (A3 a) |
| Special | Flicker | **Flicker** (kept) |
| Special | Mirror Shade | **Mirror Shade** (kept) |
| Boss | The Lightless One | **the Lightless One** (kept) |
| Warden | The Void Maw | **the Destroyer** (A4 c) |

- **The Destroyer** echoes **Ahriman** (Persian), the spirit of darkness and enemy of all light. Eclipse is his dark spreading. Hook (Claude's, approved): *"He doesn't want to win. He wants there to be nothing left to win."*


## The 12 characters (sheet 6, in progress)

### Framework

- **Subclass names (H1, designer):** only **Zealot** is renamed (on the Zealot's card). The other 11 stay.
- **Each character gets a card (H2 a):** where they're from (one glimpse), what they lost, their reason (W2), their belief about the maze (W1), how they carry dying (W7), and their 4 beats in one line each. Bonds and conflicts are left for 0.9 (designer).
- **Each from a different world (H3 a),** glimpsed through their name and what they lost. Their god doesn't have to be from the same world: the god found them.
- **Beats at the Wardens of tiers 1, 2, 4 and 6 (H4 a),** the same for everyone. Any start depth can reach those Wardens again, so late recruits can catch up.
- **One character at a time (H5 a),** in the design order: Ravager, Pistoleer, Zealot, Obsidian, Wildwalker, Rustmancer, Justiciar, Stalker, Augur, Ironclad, Penitent, Marrow.

### 1. Ravager: Batu

Vanguard of Primal · god: **Artio** · he/him · Hunger.

- **From and lost (V1 a):** a rider from a world of endless grass. In the worst winter his clan ever saw, he was the one who lived, because he ate when the others didn't. Artio, a goddess of plenty, found the one man who survived famine by taking. His Hunger is guilt as much as strength.
- **Reason (V2 a):** he's still hungry. The maze is the only thing that fills him, for a while.
- **Belief (V3 b):** a hunting ground the gods built.
- **Dying (V4 a):** he counts. A notch on his belt for each death, and he wakes up from each remaking a little hungrier.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden he eats, and for the first time since the winter he isn't hungry for an hour. It frightens him.
  2. **Tier 2:** he tells the camp about the winter: he ate while his clan starved. The gods built this ground, he says, to hunt men like him.
  3. **Tier 4:** his belt runs out of room for notches, so he starts a second one. He wonders aloud whether the hunger is his or the hunting ground's.
  4. **Tier 6:** he splits his food with the others, the first time he has given instead of taken. The hunger doesn't leave. He decides it's his to carry, not theirs, and goes down again.
- **Bond seeds for 0.9:** the Penitent (Ashur gives himself up; Batu took) and the Justiciar (Nanshe protects the starving; Batu let them starve).
