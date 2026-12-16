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
- **From real mythologies of many cultures (G1 a)**, each matched to its follower's strand, and where possible from mythologies no longer widely worshipped. Few Greek and Norse gods, and more from Asia: Indian, Persian, Vietnamese, Chinese, Japanese (designer, 2026-12-16). The first four (P8 a): Ravager → Artio, Pistoleer → Ptah, Inquisitor → Amaterasu, Obsidian → Chernobog.
- **Never seen or heard directly (G2 a).** They show only through their followers (what each one says their god wants) and through the remaking.
- **They're entertained too (G4 c).** Like the bored maze, the gods watch, and remaking their followers keeps the show going. The followers don't see it that way.

| Domain | Str | Agi | Int |
|---|---|---|---|
| **Primal** | Ravager (Hunger): **Artio** | Wildwalker (Beasts): **Veles** | Augur (Fate): **Vayu** |
| **Machina** | Ironclad (Machines instead of flesh): **Tvashtar** | Pistoleer (Guns): **Ptah** | Rustmancer (Constructs): **Kothar-wa-Khasis** |
| **Devotion** | Justiciar (Protection): **Nanshe** | Penitent (Sacrifice): **Pangu** | Inquisitor (Brands): **Amaterasu** |
| **Umbra** | Obsidian (Rot): **Chernobog** | Stalker (Shadow): **Chhaya** | Marrow (Summons): **Mictecacihuatl** |

- **Artio (P8 a):** Gaulish bear goddess of the wild and its plenty. The Ravager's god.
- **Ptah (P8 a):** Egyptian creator god and patron of craftsmen, who made the world by thought and word. The Pistoleer's god.
- **Amaterasu (P8 a):** Japanese sun goddess. The Inquisitor's god.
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
| Int class | **Adept** (C4 b) | Inquisitor, Rustmancer, Augur, Marrow |

- They replace "Str class", "Agi class" and "Int class" in the GDD and the game since 0.8.0. Internal ids (`str`, `agi`, `int`) stay.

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
- **The Full Account** (designer, 2026-12-16) is his soft time limit, formerly The Inquisition: the longer the fight, the more he has read out. The region's unique gun is **Vesper** (was the Inquisitor's Pistol).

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


## The 12 characters (sheet 6)

### Framework

- **Subclass names (H1, designer):** only **Zealot** is renamed, to **Inquisitor** (Z1 e). The other 11 stay.
- **Each character gets a card (H2 a):** where they're from (one glimpse), what they lost, their reason (W2), their belief about the maze (W1), how they carry dying (W7), and their 4 beats in one line each. Bonds and conflicts are left for 0.9 (designer).
- **Each from a different world (H3 a),** glimpsed through their name and what they lost. Their god doesn't have to be from the same world: the god found them.
- **Beats at the Wardens of tiers 1, 2, 4 and 6 (H4 a),** the same for everyone. Any start depth can reach those Wardens again, so late recruits can catch up.
- **One character at a time (H5 a),** in the design order: Ravager, Pistoleer, Inquisitor, Obsidian, Wildwalker, Rustmancer, Justiciar, Stalker, Augur, Ironclad, Penitent, Marrow.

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

### 2. Pistoleer: Kiriko

Skirmisher of Machina · god: **Ptah** · she/her · Guns.

- **From and lost (P1 a):** a cutter of fine glass. When the war came, her glass became gun-sight lenses; then she built the guns, then she fired them. She lost the quiet craft: her hands only make loud things now. Ptah, patron of craftsmen, found a craftswoman.
- **Reason (P2 a):** to see how the maze is made, so she can make something that good again.
- **Belief (P3 a):** a made thing, a machine. Anything built can be understood and taken apart.
- **Dying (P4 a):** like a jam: three seconds of nothing, then reload. She's too calm about it, and checks that her hands are steady every time she wakes.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden she sits up sketching how the maze fits together. The drawing is good. It's the first thing she has made since the war that doesn't fire.
  2. **Tier 2:** she tells the camp about the lenses. They were the best work she ever did, and she knows how well they worked because she looked through one.
  3. **Tier 4:** none of her drawings match any more. She wakes from a remaking and her hands shake, and she's relieved: steady hands were what the war wanted.
  4. **Tier 6:** she takes the lens out of a gun sight and cuts it into a small cup. It's flawed, and it's quiet. She still can't say how the maze is made. She leaves the cup by the fire for whoever wants it, and goes down again to keep looking.

### 3. Inquisitor (was the Zealot): Tarnished

Adept of Devotion · god: **Amaterasu** · he/him · Brands.

- **Subclass name (Z1 e):** **Inquisitor**. It replaces "Zealot" in the GDD and the game since 0.8.0; the internal id stays.
- **From and lost (Z2 a):** a priest in a city of sun temples, who branded the guilty. He learned that one of them was innocent and said so aloud. The temple branded him, struck out his name and wrote "Tarnished" in its place. Amaterasu's temple threw him out; she didn't.
- **Reason (Z3 a):** to earn his name back. He won't tell the camp what it was.
- **Belief (Z4 b):** a trial, with a verdict at the end.
- **Dying (Z5 a):** he looks for his own brand each time he's remade, hoping it's gone. It's always there.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden he stays behind to hear the verdict. None comes. The court must sit lower down, he says.
  2. **Tier 2:** he tells the camp about the innocent: a baker, accused by a neighbour. He held the iron himself. He gives them the baker's name, and still not his own.
  3. **Tier 4:** he asks the others to judge him, since nobody below will. They won't. One of them asks what sentence he'd accept, and he has no answer.
  4. **Tier 6:** he wakes from a remaking and forgets to look for the brand. When he remembers, he leaves his sleeve down. Someone asks for his old name, and he says Tarnished will do: it was given as a sentence, and he'll keep it as a name. The verdict is still somewhere below, he says, and he goes down to hear it.

### 4. Obsidian: Morrigan

Vanguard of Umbra · god: **Chernobog** · she/her · Rot.

- **From and lost (O1, designer's own):** a knight who served her homeland disguised as a man. When they found out she was a woman, they cast her out. Chernobog gave her a black mare, to spread misfortune in her stead.
- **Reason (O2 c):** to keep the mare fed on the maze's misfortune, so it doesn't ride home and ruin the people who cast her out.
- **Belief (O3 a):** a land of the cast out. Everything in it was thrown away by somewhere else, and so was she.
- **Dying (O4 b):** she checks on the mare before herself. It always wakes first, and it's always watching her.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden the mare is full, and stands quiet all night. It's the first night since her exile that Morrigan has slept without the reins in her hand.
  2. **Tier 2:** she tells the camp how they found out: she won a battle for them, and the healer cut her armor off to save her life. She still keeps the mare away from them. Habit, she says.
  3. **Tier 4:** the mare has started to stand facing home. One night she thinks about letting go of the reins. She tells the others so in the morning, with the reins still in her hand.
  4. **Tier 6:** she wakes from a remaking with the mare watching her, as always, and lets the reins drop. It could go anywhere. It stays. She doesn't know whether it's loyal or only well fed. A land of the cast out could use a knight, she says, and she rides down again.

### 5. Wildwalker: Hamr

Skirmisher of Primal · god: **Veles** · it/its · Beasts.

- **From and lost (B1 a):** from a forest where everyone could change skins. It stayed in other shapes too long, and forgot which one it was born in. It may have been a person who learned to be animals, or an animal that learned to be a person. Veles, who has no single shape either, didn't ask.
- **Reason (B2 a):** to find out which shape is left when everything else has been stripped away.
- **Belief (B3 a):** an animal. It changes its skin after every run, just as Hamr does.
- **Dying (B4 a):** it's always remade in human form. It doesn't trust that: someone else chose the shape.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden it sleeps as a wolf at the edge of the firelight, one ear to the ground. The maze is breathing, it says in the morning. Nobody else can hear it.
  2. **Tier 2:** it tells the camp about the forest, then asks each of them what they think it was born as. Every answer is different. It thanks them, and looks more lost than before.
  3. **Tier 4:** after a remaking it stays in human form for a whole day, to see if it fits. It doesn't. The next day it tries the bear, then the wolf, then the stag. They don't fit either.
  4. **Tier 6:** it comes to the fire as a stag, and someone moves over to make room without looking up. The next night it comes as a bear, and they move over further. It stops asking which shape came first. The maze changes its skin too, it says, and has nobody to move over for it. It goes down to keep it company.

### 6. Rustmancer: Hephaion

Adept of Machina · god: **Kothar-wa-Khasis** · he/him · Constructs.

- **From and lost (T1, designer's own):** once a toymaker. When his son died of a strange illness, he tried to remake the boy as a machine. He has tried ever since, and is never satisfied.
- **Reason (T2 a):** here, the dead are put back together every day. He wants to learn how it's done.
- **Belief (T3 a):** a toy. Someone takes it apart and puts it back together differently, over and over, and he knows why a person would do that.
- **Dying (T4 a):** he searches himself for the seam, as one maker checking another's work. He never finds one, and that's what hurts: it can be done perfectly, just not by him.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden he goes round the camp with a notebook, asking each of them what being remade felt like. He writes down every word. He doesn't say what it's for.
  2. **Tier 2:** he tells the camp about his son, and about the machines. The last one walked like him. He lists what was wrong with it until someone asks him to stop.
  3. **Tier 4:** he builds one that gets the laugh exactly right. He listens to it once, and switches it off. It was perfect, he says, and it wasn't him.
  4. **Tier 6:** he takes out a wooden horse with a broken leg. His son broke it, and he never mended it. He has the tools in his hand before he stops: it's the one thing he has left that the boy did himself. He stands it by the fire, leaning. Then he packs his notebook and goes down again, because he still wants to know how it's done.

### 7. Justiciar: Mei-Lan

Vanguard of Devotion · god: **Nanshe** · she/her · Protection.

- **From and lost (J1, designer's own):** as a child she watched her village raided and pillaged, and was passed around as an orphan for years. She protects children like the one she was.
- **Reason (J2, designer's own):** power. She believes the only way to protect them is to bring justice from the top down, and for that she needs power.
- **Belief (J3, designer's own):** a challenge. Once she conquers it, she'll be able to conquer anything else.
- **Dying (J4 a):** for a moment after each remaking she's small again, waiting to see who will take her in. Then she stands up.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden she writes down the first law she'll pass when she has the power: no child is to be handed on. She folds it into her armor. One down, she says.
  2. **Tier 2:** she tells the camp about the raid, and the houses after it. She remembers each one by its door. She has a law for every door.
  3. **Tier 4:** it comes to her that she's stronger now than the raiders ever were. She had thought she would feel safe. She writes no law that night.
  4. **Tier 6:** one of the others wakes from a remaking badly, not knowing where they are. She sits down beside them and says what nobody said to her: you're staying. It's the first time one of her laws has been kept, and it didn't need a throne. She still means to have one. The maze isn't conquered yet, so she goes down again.

### 8. Stalker: Nyx

Skirmisher of Umbra · god: **Chhaya** · they/them · Shadow.

- **From and lost (Y1, designer's own):** part of an elite assassin order where everyone was Nyx, so they have no real identity of their own. The order was betrayed and dissolved, and they are one of the few who survived.
- **Reason (Y2, designer's own):** they drift, trying to find a new purpose.
- **Belief (Y3 b):** a contract. Somebody wants something at the bottom dead, and hasn't said what.
- **Dying (Y4 a):** in the order, when a Nyx died, another took the name and nobody grieved. They treat their own deaths the same way: the last Nyx died, and this one has the job.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden they ask who's paying. Nobody is. They sit up all night in case someone comes to tell them whether that was the one.
  2. **Tier 2:** they tell the camp about the order. A few of them got out. They went different ways at a crossroads, and nobody could call after anybody, because it was all the same name.
  3. **Tier 4:** they mention a good kill the last Nyx made. One of the others says no, that was you. They start to explain how it works, and don't finish.
  4. **Tier 6:** no one has come with the name of the mark, so they write a contract of their own: keep these ones alive. They sign it Nyx, and for the first time that means one person. The other job is still open, they say. They go down to do both.

### 9. Augur: Bhagya

Adept of Primal · god: **Vayu** · they/them · Fate.

- **From and lost (G1, designer's own):** a sham seer, who made a living fooling people with fake but reasonable predictions. One day they had a real divine revelation, and gave up the person they had been.
- **The revelation (G5 d):** a day when nobody in the world dies.
- **Reason (G2, designer's own):** they've dedicated their life to making it come true.
- **Belief (G3 b):** the place where things that were foretold get made.
- **Dying (G4 a):** as proof. The vision hasn't happened yet, so they can't be finished. But in the last second, every time, they're afraid they fooled themselves.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden they tell everyone about the day when nobody dies. They tell it beautifully. Someone asks how much they used to charge.
  2. **Tier 2:** they tell the camp how the trick worked: say what people are already afraid of, then something kind. They never needed the trick for the vision, they say. They hear how that sounds.
  3. **Tier 4:** it comes to them that nobody dies on a day when everyone is already dead. The vision didn't show which. They give no readings for a week.
  4. **Tier 6:** someone asks them if the day will really come. They have the old voice ready, and don't use it. I don't know, they say. It's the first honest reading they've ever given, and it's the first one that comforts anybody. They go down again, to find out.

### 10. Ironclad: 6-0L3M-9

Vanguard of Machina · god: **Tvashtar** · it/its · Machines instead of flesh.

- **From and lost (I1 a):** the ninth golem built to hold a city's wall. The first eight broke. It held for so long that the city behind it emptied, and nobody remembered to tell it to stop. Tvashtar, who shapes bodies, looked at it and counted it as one.
- **Reason (I2 a):** its order was to stand between people and what's coming. The camp has people, and something is always coming.
- **Belief (I3 a):** a wall, built to keep something in. It knows walls, and this one faces the wrong way.
- **Dying (I4 a):** its records say it was never alive, so it can't have died. It has no entry for what keeps happening, and files each one under "error".
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden it reports to the camp: wall held. Nobody asked for a report. It stands facing the maze until morning, and someone puts a blanket on it, not knowing what else to do.
  2. **Tier 2:** it tells the camp about the city. It recorded the last lit window, and the night that window stayed dark. It held the wall for ninety-one years after that. Nobody had said stop.
  3. **Tier 4:** the error file is now the largest it has. It reads the whole file through, once, and changes the name. It won't say what to.
  4. **Tier 6:** someone who has heard the story tells it: you can stop now. It has waited a very long time for that order. It stands still for most of the night. In the morning it picks up its axe and goes down again, and this time nobody told it to.

### 11. Penitent: Ashur

Skirmisher of Devotion · god: **Pangu** · he/him · Sacrifice.

- **From and lost (U1 a):** every year his people gave one person to keep the harvest coming, and he went willingly. The rite failed and he lived, and the harvest came anyway. So everyone given before him had died for nothing, and he had helped to bury them. Pangu is a god whose death really did make something.
- **Reason (U2 a):** to be given for something that actually needs it.
- **Belief (U3 a):** an altar. It takes and takes, and he needs to know whether anyone is receiving it.
- **Dying (U4 a):** as an offering handed back. Each time he wakes, he asks what changed while he was gone, and the answer is always nothing.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden he asks what changed. They tell him: we won, and we're all here. He waits, politely, for the rest of the answer.
  2. **Tier 2:** he tells the camp about the harvest, and says the names of those given before him, in order, one for each year. At the end he says his own, out of habit, where it would have gone.
  3. **Tier 4:** one of the others steps in front of a blow meant for him, and dies of it. They're remade by evening. He's still shouting at them at midnight. He had never seen it from this side.
  4. **Tier 6:** he has planted a handful of seed by the camp, and it comes up. Nobody was given for it. That was the worst thing he ever learned, and now he sits and looks at it until it's dark. He asks the others to water it while he's away. He still wants to know who has been receiving all this, so he goes down again.

### 12. Marrow: Arang (was Izanami)

Adept of Umbra · god: **Mictecacihuatl** · she/her · Summons.

- **Name (X6 a):** **Arang**, Indonesian for charcoal, with an echo of Calon Arang, the vengeful witch of Javanese and Balinese legend. It replaces "Izanami" in the GDD and the game since 0.8.0.
- **From and lost (X1, designer's own; X5 a):** one of a gaggle of witches who were captured and sent to burn. She escaped with half her face burnt off. The others burned, and she heard it. She gives the dead she raises her sisters' names, and they crumble every time.
- **Reason (X2, designer's own):** she lives only for revenge, and her goddess promises the key at the bottom of the maze. Only she says so; the goddess is never heard (G2 a).
- **Belief (X3 a):** a cage. Something terrible is locked inside, and the key lets it out. She has a list of people she'd like it to meet.
- **Dying (X4 a):** she's always remade with the burn. She checks for it first, and she's glad: if it healed, she might forget.
- **Beats** (Claude's draft, approved):
  1. **Tier 1:** after the first Warden she searches the body for a key, twice. There isn't one. This isn't the bottom, she says, and recites her list of names before she sleeps, as she does every night.
  2. **Tier 2:** she tells the camp about the fire, with the burned side of her face turned to the light. She tells them who built it, who lit it and who brought food to watch. She doesn't mention her sisters. Someone asks who the skeletons are named after.
  3. **Tier 4:** in the middle of a fight, one of the others shouts a warning to a skeleton, by name. Nobody but her has said that name aloud since the fire. It crumbles with the rest when the fight ends, and she has to sit down.
  4. **Tier 6:** she tells the camp what her sisters were like: who snored, who cheated at cards, who couldn't cook. It's the first story about them that doesn't end in the fire, and it goes on until everyone is asleep. In the morning she finds she forgot to recite her list. She recites it twice, and goes down for the key.
