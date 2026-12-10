# Characters

The roster has **12 characters**. Each one combines one **occult force** with one **pillar of power**, and every combination is used exactly once.

> **Status: first pass by the designer, revised by Claude.** The name, concept, and fighting style of each character are the designer's (typos fixed). Every other field is a Claude draft for review. Edit freely.

## Roster Grid

| | Brutality | Agility | Arcana |
|---|---|---|---|
| **Machina** | #1 The Ironclad | #2 The Pyreman | #3 The Rustmancer |
| **Primal** | #4 The Ravager | #5 The Feral | #6 The Augur |
| **Umbra** | #7 The Obsidian | #8 The Stalker | #9 The Marrow |
| **Devotion** | #10 The Justiciar | #11 The Penitent | #12 The Zealot |

**Forces:** Machina > Primal > Umbra > Machina. Devotion sits outside the triangle and is strong against corruption and the Hunter.
**Pillars:** Brutality, Agility, and Arcana are a character's defining stat. Dominion (occult power) and Vigor (constitution) are secondary stats.

---

## Roster Analysis

### Design rules
- **No Goal depends on another character.** Every Goal can be pursued with any party.
- **Healing is limited.** No character's main role is healing, but several characters have limited healing capabilities (so far: the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). More healing powers will be added. Most sustain comes from rest rooms, scarce items, lifesteal, and damage prevention (Pressure defense, intercepts, Overpressure).
- **Cleansing is spread out.** In-battle debuffs can be cleansed by several kits. Run curses are removed by cleansing events, shrines (for a price), and the Zealot's Empowered Solace; the Penitent's Atone moves them. Curses from cursed gear end only when the item is taken off (GDD §8).
- **The Hunter is an established character** with a fixed identity. Their real name is revealed only in the epilogue of the ending where they are killed (the Stalker's Goal).

### Role coverage
| Role | Characters |
|---|---|
| Frontline / tank | Ironclad, Obsidian, Justiciar |
| Melee damage | Ravager, Penitent |
| Assassin (bow and daggers) | Stalker |
| Adaptation (shifts role by terrain, companion, or form) | Feral |
| Ranged damage | Pyreman, Zealot |
| Area damage | Marrow (Wraithcaller wraiths), Rustmancer (Swarmwright bomber bots), Zealot (empowered area brands) |
| Chaos Binder (random wheel effects) | Augur |
| Summoner | Rustmancer (long range: builds from afar), Marrow (close range: Dreadlord buffs its nearby summons) |
| Limited healing (never the main role) | Zealot (Chant: Mend brand), Feral (Skinchanger stag form only), Marrow (Dreadlord: summons near it heal it, self only) |
| Sustain without healing | Penitent (lifesteal), Obsidian (intercepts), Ironclad (Pressure defense), Marrow (Bloodletting pays for summons) |
| Controller | Augur, Rustmancer |
| Support | Justiciar (Unyielding hallowed ground) |
| Cleanse | Zealot (Chant: Solace; Empowered Solace also removes a run curse), Justiciar (Unyielding ground), Marrow (Bloodletting an ally), Feral (stag form), Penitent (Atone: moves run curses) |
| Maze utility | Feral (Scouting, Reclaim), Stalker (Light Fingers, Pickpocket), Justiciar (Unwavering), Zealot (Vigil) |
| Vision / reveal | Pyreman (Flare ammo), Rustmancer (lantern turret), Stalker (Farshot: Signal arrow) |

**Weapons and armor (GDD §8):** each character can use **2 weapon types** and starts with a basic weapon of the first. Range is exact: melee types (Gauntlets, Warhammer, Claws, Daggers, Sword & Shield, Hooks, Spear, Staff) hit at 1, ranged types (Dual Pistols, Wand, Focus (Orb), Tome) at 2, and Bow and Rifle at 3. Starting armor follows the pillar: Brutality Heavy, Agility Medium, Arcana Light. Kit abilities work with either weapon type (only Farshot's extra range needs a Bow). Beast forms, summons, and companions use fixed stats from the sheet, not the equipped weapon.

**Starters:** Ironclad, Feral, and Marrow are unlocked from the start. They cover Machina, Primal, and Umbra, and Brutality, Agility, and Arcana, as a tank, an adapter, and a summoner. Only the Feral has any healing: limited, in stag form (Skinchanger). The other nine are met in the maze as recruits (GDD §6), and meeting one unlocks them.

### Goal web (thematic tension, no mechanical dependency)
- **What the maze is:** Rustmancer says it's a machine to repair, Feral says it's a parasite to kill, and Zealot says it's a god to serve. These three endings reveal contradictory truths, as the GDD intends.
- **The Hunter:** The Stalker's Goal is to kill them.
- **The maze's future:** The Feral would kill the maze and the Justiciar would contain it, while the Augur would unleash it on the world. The Rustmancer would repair it and the Zealot would serve it. Obsidian would slay its heart or devour it, the Penitent would reverse it, and the Marrow would make it home, a city of the dead.
- **Law and sin:** The Justiciar would put the maze itself under judgment. He condemns the Stalker's lies, the Ravager and the Marrow as abominations, and the Penitent's sect. The Penitent believes the maze is his own sin.

---

# Machina (beats Primal)

## #1 — The Ironclad · Machina × Brutality
**Concept:** Muted rage of hissing pistons.
**Fighting style:** Brutal close-quarters fighting with fists of steel; slow but explosive power.

**Combat role:** Frontline, melee
**Secondary lean:** Vigor
**Weapon types:** Gauntlets (starting weapon), Warhammer
**Starting armor:** Heavy
**Core mechanic — *Pressure*:**
- **Gaining Pressure:** from unspent AP at the end of his turn, and from **taking hits**.
- **Scaling:** his abilities grow stronger with current Pressure (damage, knockback, defense, depending on the ability).
- **Cap and vent:** Pressure has a cap. Reaching it triggers an **automatic Vent**, a burst of steam that damages adjacent tiles and resets Pressure to 0.
- **The tension:** sit near the cap for maximum scaling and risk an uncontrolled vent, or spend Pressure deliberately first. Enemies that keep hitting him push him toward a vent, so ganging up on the Ironclad is dangerous for them. The forecast shows how much Pressure a hit will add and whether it will trigger a Vent.

**Signature ability — *Piston Strike*:** A heavy blow whose damage and knockback scale with Pressure. It can be used at any level of Pressure, and **consumes it all**.
**Subclasses:**
- *A: Juggernaut.* Gains physical defense that scales with Pressure, and venting knocks enemies into walls and hazards.
- *B: Overheat.* A lower cap that fills faster. Vents deal much more damage, but each vent also burns the Ironclad for some HP.

**Personality:** **Mute** and in constant, silent pain. The machinery grafted onto his body never stops hurting, and he can't voice it. The "muted rage" is pain with no outlet. He is controlled and enduring, with flashes of violence when the pressure gets too high.
**Says they're here for:** He can't say. He carries a worn contract naming him as hired muscle for an escort, and lets others assume that's the whole story. (_Draft:_ he communicates through gestures, scratched notes, and the pitch of his steam.)
**Hidden Goal:** **Replace his brain with a machine** so he will never feel pain again. Somewhere in the maze is a device rumored to do exactly that.
**Goal leads:** Deeper (Goal room: *The Quiet Engine* (draft name))
**Goal ending:** The procedure works and the pain stops forever. So does everything else: memory, fear, the rage, whatever was left of the man. The epilogue is told from a perfectly calm, empty machine that keeps walking. Was it peace or death? The game doesn't say.
**Goal boss:** *The Anesthetist* (draft), an automaton surgeon that guards the Quiet Engine and "operates" on anyone who reaches it. Earlier patients, emptied husks, fight alongside it.
**Conflicts with:** Penitent, who shares his wish to end the pain but insists on enduring it first, and calls the machine the easy way (thematic only).
**Availability:** Unlocked from start
**Notes:**
- **Pressure is his pain made mechanical:** every hit he takes builds it, and a Vent is the only scream he has.
- His barks are not speech: hisses, whistles, grinding gears. The pitch rises with Pressure.
- His Goal clues come through other means: notes he carries, medical schematics, and events where the party sees him suffering.

---

## #2 — The Pyreman · Machina × Agility
**Concept:** Geometry of oblivion.
**Fighting style:** Gunslinger who picks off enemies from a distance with great accuracy.

**Combat role:** Ranged damage
**Secondary lean:** Dominion
**Weapon types:** Rifle (starting weapon), Dual Pistols
**Starting armor:** Medium
**Signature — *Hot Streak* (stacking crits):** Every crit adds a **Streak** stack, and each stack raises both crit chance and crit damage. The more he crits, the more he crits and the harder those crits land. _Draft rules:_ a miss resets the Streak, stacks carry between turns but not between battles, and the forecast shows the current Streak and the crit % with it applied.

**Occult rounds:** He conjures occult projectiles rather than carrying ammo. Switching the loaded type is an action with a small AP cost, and nothing is used up. Each type adds a secondary effect to his shots, and Dominion scales the strength of those effects. Draft types:
- *Incendiary:* sets the target's tile burning (ties into the Pyreman name).
- *Piercing:* passes through the first target, or ignores cover.
- *Concussive:* knocks back and can **break a locked enemy intent**.
- *Scatter:* a short-range cone with lower damage per target.
- *Flare:* lights a radius around the impact point for 2 rounds (draft). Tiles inside are revealed for good, and enemies inside, with their intents, stay visible while it burns. Dominion scales the radius or duration.
- **Starting set:** Incendiary, Piercing, and Flare.
- **More from talents:** some talent options (levels 10, 15, 20…) grant a new round type, chosen instead of the other options at that level. Concussive and Scatter come this way, as do any future types. Which talents grant which rounds is _TBD_.

**Subclasses:**
- *A: Ricochet.* Shots bounce **from one target to the next** nearby enemy, with no wall geometry needed. Each bounce rolls its own crit, so it builds Streak faster. _Draft:_ damage drops with each bounce, the number of bounces grows with level, and the forecast shows the whole chain.
- *B: Deadeye.* **Execute threshold:** a normal enemy hit while below a certain HP % is killed outright. Against **bosses**, which can't be executed, a hit below the threshold gains **+100% crit chance** instead. Combined with his base crit and Streak, this pushes him past 100% into **Red Crit** territory (see the GDD, §5). _Draft:_ the threshold grows with Streak stacks, and the forecast marks targets in execute range.

**Personality:** Cold and precise. He counts everything (bullets, steps, odds) and speaks in probabilities.
**Says they're here for:** A bounty on someone who fled into the maze.
**Background:** A **bounty hunter**. A friendly bartender slipped him a tip: there's a fortune hidden in the maze, and a treasure map torn into five pieces to lead the way.
**Hidden Goal:** **Find the 5 pieces of a treasure map** scattered throughout the maze. The treasure is **purely money**.
**Goal mechanic (draft):**
- The 5 map pieces are placed in random rooms each run, usually inside events, treasure rooms, or as battle rewards. Some are deep in the maze or in corrupted rooms.
- Map pieces are quest items _(draft)_: they don't use belt or bag slots.
- Each piece reveals part of the map. With all 5, the treasure's location appears as a Goal room on the parchment map.
- This is a **collection Goal**, unlike the others, which rush toward a single room. It pulls the party across the whole maze while corruption and the Hunter close in.
- **Open:** how many pieces can be lost if the run goes badly? Draft: none. Pieces are only missed, never lost.
**Goal leads:** Deeper (Goal room: *the treasure vault*; name _TBD_)
**Goal ending:** He finds the fortune and walks out of the maze rich. A deliberately simple ending, without cosmic truths or tragic transformation: in a grim world, one man got paid. (_Draft:_ the epilogue might show him back at the bar, buying the bartender a drink.)
**Goal boss:** _Draft:_ *The Vault Warden*, the hoard's guardian. Or a rival band of lost delvers who followed the same rumor (the "lost delvers" faction).
**Conflicts with:** Rustmancer, a rival collector of the maze's valuables (thematic only).
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).
**Notes:** Smells of cordite and ash. His shots leave lingering embers.

---

## #3 — The Rustmancer · Machina × Arcana
**Concept:** Weaver of scrap and steel.
**Fighting style:** Summons a horde of clockwork machines to do their bidding.

**Combat role:** Summoner, controller
**Secondary lean:** Dominion
**Weapon types:** Wand (starting weapon), Staff
**Starting armor:** Light
**Signature ability — *Salvage*:** The Rustmancer carries a stock of scrap and assembles clockwork minions (turrets, walls, crawlers) from it at the start of every battle. Each minion costs scrap, so the stock limits how many can be fielded. The stock is fully refilled between battles. The minions act on the Rustmancer's initiative. Minions can be deployed anywhere in a long range around the Rustmancer and fight without him nearby, so he stays at the back.
- **Lantern turret:** a stationary minion with a light radius. Enemies can destroy it. Available to both subclasses, but it suits Fortress best.
**Subclasses:**
- *A: Swarmwright.* Many weak crawlers; buffs for each minion on the field. Crawlers can be built as **bomber bots**, which run at an enemy and explode in a small radius, destroying themselves.
- *B: Fortress.* Turret-focused: area damage and overwatch fire from fixed emplacements, with walls as cover. Trades mobility for zone control. _Draft details._

**Personality:** Chatty, manic tinkerer and hoarder who talks to the machines more than to people.
**Says they're here for:** Salvage, since the maze is full of strange mechanisms.
**Hidden Goal:** Believes the maze **is a machine** that is broken, not evil, and that the corruption is a malfunction. Wants to reach the *Governor Engine* and repair it.
**Goal leads:** Deeper (Goal room: *The Governor Engine*)
**Goal ending:** The corruption stops and the maze runs perfectly. The Rustmancer becomes its new operator and never leaves. One of the contradictory truths about the maze.
**Goal boss:** *The Governor*, the maze's self-repair system, which treats the party as a fault.
**Conflicts with:** Feral, who wants the maze dead; Pyreman, who would strip the maze's mechanisms for coin, when the Rustmancer wants them kept running; Zealot, who would worship the maze rather than repair it.
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

# Primal (beats Umbra)

## #4 — The Ravager · Primal × Brutality
**Concept:** Hurricane of sinew and gore.
**Fighting style:** Close-quarters fighting with barbaric weaponry like claws and hooks.

**Combat role:** Melee damage
**Secondary lean:** Vigor
**Weapon types:** Claws (starting weapon), Hooks
**Starting armor:** Heavy
**Signature ability — *Frenzy*:** Each kill grants a stack of Frenzy (+damage, −defense), and the first kill each turn refunds AP. The hook only pulls an enemy to the Ravager; it does not chain.
**Subclasses:**
- *A: Bloodhook.* The hook can pull the Ravager to a target instead of pulling the target to her.
- *B: Berserker.* Frenzy never decays, but the first AP of every turn must be spent moving toward the closest enemy.

**Personality:** Speaks in an old tongue that most cannot decipher. In it for the thrill.
**Says they're here for:** The thrill.
**Hidden Goal:** She is in the maze searching for her **pack**, kin who wandered in and never came back. Their scent is still on the walls.
**Goal leads:** Deeper (Goal room: *The Den*)
**Goal ending:** The Ravager finds the pack, corrupted and feral. Two branches: she puts her kin to rest, or joins them in the dark.
**Goal boss:** *The Pack-Mother*, the Ravager's corrupted kin.
**Conflicts with:** Justiciar, who sees the Ravager as an abomination to be judged.
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## #5 — The Feral · Primal × Agility
**Concept:** Fangs of the Earth.
**Fighting style:** Nature-based hunter relying on fangs, teeth, and adaptation to the land.

**Combat role:** Adaptation
**Secondary lean:** Balanced
**Weapon types:** Bow (starting weapon), Claws
**Starting armor:** Medium
**Signature ability — *Scouting*:** An out-of-combat-exclusive ability to pick up on points of interest in the maze (how far away, which direction, etc.). It detects everything worth finding (Goal rooms, loot, rest rooms, shops, events) but gives only direction and rough distance. The Feral has no combat passive; his subclasses carry his combat identity.
**Subclasses:**
- *A: Wildheart.* One bonded beast companion, a bear or a wolf, decided randomly once per run when the subclass is picked.
- *B: Skinchanger.* Can transform into various beasts: bear (tank), wolf (agile), or stag (spellcaster, can heal and cleanse debuffs in a limited capacity; the limit is set in the balance pass).

**Maze ability (out of combat) — *Reclaim*:** Purges corruption from the room he's in, returning it to normal. Its enemies weaken, and entering it no longer risks curses or boon strips. One use, recharged at rest rooms.

**Personality:** Calm and respectful to nature, but discerns that this maze is anything but natural.
**Says they're here for:** The land is sick, and he's following the sickness to its source.
**Hidden Goal:** The maze **swallowed the Feral's forest**, and its roots still drink the land outside. The Goal is to reach the *Root Heart* and sever it.
**Goal leads:** Deeper (Goal room: *The Root Heart*)
**Goal ending:** The maze withers and the forest returns. Anyone still inside dies with it, though the party escapes in the epilogue. Contradicts the Rustmancer's truth: here the maze was a parasite.
**Goal boss:** *The Root Heart*, a living organ that grows walls mid-battle.
**Conflicts with:** Rustmancer and Zealot, who both want the maze preserved; Augur, who would spread the maze's sickness across the world; Obsidian, when the mare dominates: she would feed on the sickness instead of cutting it out.
**Availability:** Unlocked from start

---

## #6 — The Augur · Primal × Arcana
**Concept:** Reads the entrails of dying stars.
**Fighting style:** Gathers unparseable knowledge and power from the heavens.

**Combat role:** Chaos Binder
**Secondary lean:** Dominion
**Weapon types:** Staff (starting weapon), Focus (Orb)
**Starting armor:** Light
**Signature ability — *Omen*:** Spins a wheel at the beginning of every turn, and a random thing can happen: a mix of good and bad results across the battlefield (e.g. star-fall on a random tile, the party gaining AP, an enemy losing its turn). _The outcome list is TBD._
**Subclasses:**
- *A: Starseer.* Defies fate: at the start of the turn the wheel lands on two mutually exclusive options, and the player chooses one. This replaces respinning, so the flow isn't disrupted.
- *B: Fatebinder.* Manipulates initiative order and redirects intents.

**Personality:** Detached and uncommunicative. She has already seen so many fates severed and rewoven that nothing feels real.
**Says they're here for:** A prophecy led her here.
**Hidden Goal:** The Augur has **foreseen humanity's descent into degeneracy** and judged it a blight. The maze is the cure: the Augur means to **expand it beyond its walls** and let it consume and cleanse the world.
**Goal leads:** Deeper (Goal room: *The Observatory*, where the stars that govern the maze's bounds can be realigned)
**Goal mechanic (approved):** This route inverts the corruption threat. Clues and events ask the party to *feed* the maze, by letting corruption spread, walking corrupted rooms, and accepting curses, to empower the ritual. As a result the Hunter arrives sooner and enemies grow stronger.
**Goal ending:** The walls of the maze unfold across the land. The epilogue shows the world outside swallowed room by room, with the Augur watching from the Observatory. She treats it as a service but expects no appreciation. Possibly the bleakest ending in the game.
**Goal boss:** *The Last Light*, the stars themselves resisting realignment as a celestial guardian.
**Conflicts with:** Feral, who wants the maze dead; Justiciar, who wants it contained; Zealot, if the maze is the Zealot's god, since the Augur would use it as a tool, not worship it; Obsidian, who would kill or devour the corruption the Augur needs; Penitent, who would reverse the maze (thematic only).
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

# Umbra (beats Machina)

## #7 — The Obsidian · Umbra × Brutality
**Concept:** Pale Rider.
**Fighting style:** Inflicts curses on enemies through imbued weapons.
**Who they are:** Two entities: Obsidian the Black Mare and her rider, a female knight. The knight was exiled from her kingdom after her gender was ousted, and Obsidian came to her. The pair's personalities fused, and they now speak as one. Obsidian represents famine, like the black horse of the Apocalypse. In-game the pair is treated as one character and referred to as "she."

**Combat role:** Frontline, curser
**Secondary lean:** Vigor
**Weapon types:** Sword & Shield (starting weapon), Spear
**Starting armor:** Heavy
**Signature ability — *Famine's Mark*:** Each hit curses the enemy with Hunger, which stacks and drains the enemy's AP or damage.
**Subclasses:**
The subclasses are the choice of which personality dominates.
- *A: Vowkeeper.* The knight dominates: chivalrous. Protects allies and curses whoever attacks them.
- *B: Gloom Blade.* The mare dominates: vengeful and starving. ***Devour:*** she consumes all of an enemy's Hunger stacks for burst damage that scales with the stacks, and gains a short **Fed** damage bonus. The consumed stacks then **spread**: they are split among enemies adjacent to the target, rounded down. Devour is an ability with a cooldown (draft), so chains have to be timed.

**Personality:** The knight and the mare speak as one. The knight's side is chivalrous; the mare's is vengeful. The mare's vengeance shows in her voice and barks, not her mechanics.
**Says they're here for:** An exile with nowhere else to go; the maze doesn't ask where she came from.
**Hidden Goal:** Changes with the subclass. **Vowkeeper (knight):** slay the heart of the corruption. **Gloom Blade (mare):** feast on it.
**Goal leads:** Deeper (Goal room: *The Heart of the Corruption*)
**Goal ending:** Knight: the heart is slain and the corruption recedes; the knight rides out, fused with the mare forever. Mare: Famine devours the corruption and grows stronger, and the pair leaves the maze as something worse than what entered.
**Goal boss:** *The Blighted Heart*, the source of the corruption, the same fight on both routes.
**Conflicts with:** Augur, who wants the corruption to spread, not die or be eaten; Feral (Gloom Blade only), who would cut out the heart she means to eat (thematic only).
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## #8 — The Stalker · Umbra × Agility
**Concept:** Crimson blades of grass.
**Fighting style:** Silent assassin who prefers stealth and precise takedowns, fighting with bows and daggers.

**Combat role:** Assassin
**Secondary lean:** Balanced
**Weapon types:** Bow (starting weapon), Daggers
**Starting armor:** Medium
**Signature ability — *Blur*:** Becomes invisible if far enough from an enemy (the distance is set in the balance pass). Breaking Blur to attack can Red Crit: it adds crit chance, but not as much as the Pyreman's.
**Subclasses:**
- *A: Farshot.* Leans into the bow: significantly further attack range. (The signature covers the stealth.) **Signal arrow:** a shot that lights a radius around where it lands (draft: smaller radius than the Pyreman's Flare, longer range).
- *B: Throatcutter.* Leans into the daggers: teleports from enemy to enemy.

**Maze abilities (out of combat):**
- ***Light Fingers:*** she opens locked doors without using a key (GDD §8), and gets a big bonus to lock and trap checks inside events.
- ***Pickpocket:*** extra loot from events, and one extra option in post-battle reward choices (pick 1 of 4 instead of 1 of 3).

**Personality:** Playful, charming, and cruel underneath. Unreliable, and lies for fun.
**Says they're here for:** A thief after treasure.
**Hidden Goal:** **Kill the Hunter.** Years ago the Hunter was the only one who ever caught the Stalker, and it left a mark that has been slowly spreading through her. The Goal is to find the Hunter's *Lair*, its origin room, to learn how it can be truly killed, then kill it for good.
**Goal leads:** Other: visit the Lair, then defeat the Hunter. This is the only Goal tied to the "Hunter is killable" rule.
**Goal ending:** The Hunter falls and the mark fades. In the epilogue the Hunter's **real name** is revealed, the only place in the game where it is.
**Goal boss:** *The Hunter, unmasked.* A stronger form only fought on this route.
**Conflicts with:** None.
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## #9 — The Marrow · Umbra × Arcana
**Concept:** Unlife architect.
**Fighting style:** Raises the dead to do their bidding.

**Combat role:** Summoner, caster
**Secondary lean:** Dominion
**Weapon types:** Focus (Orb) (starting weapon), Wand
**Starting armor:** Light
**Signature ability — *Bloodletting*:** Summoning requires health. The Marrow drains the life from an enemy, or from an ally as a desperate option when it is low, to pay for its summons. Draining an ally also pulls out that ally's debuffs.
**Subclasses:**
- *A: Dreadlord.* Summons a variety of zombies or skeletons: mindless minions. No corpse source is needed, because the maze is littered with them. **Proximity buffs:** its own summons within a short radius of the Marrow (draft: 2 tiles) gain damage and defense, and heal the Marrow a little when they hit (limited healing; amount set in the balance pass). The Dreadlord is a **close-range summoner** that fights in the middle of its horde.
- *B: Wraithcaller.* Summons wraiths, which cast **area spells**, making the Wraithcaller the party's main area caster. Draft spells: ***Wail*** (damage in a cone) and ***Grave-chill*** (damage in a radius that also slows).

**Personality:** Talks with the dead more than the living. Gentle and melancholic.
**Says they're here for:** The dead here are restless, and someone should listen to them.
**Hidden Goal:** The Marrow **died long ago** and is held together only by will and stolen craft, and that is failing. The *Wellspring of Unlife* in the depths could make its unlife permanent.
**Goal leads:** Deeper (Goal room: *The Wellspring*)
**Goal ending:** The Marrow drinks and becomes undying. It stays to build a city of the dead inside the maze, which becomes a new power in the dark.
**Goal boss:** *The Wellspring's Keeper*, a necromancer who drank before it and never stopped.
**Conflicts with:** Justiciar and Zealot, who see unlife as an abomination.
**Availability:** Unlocked from start

---

# Devotion (neutral; strong vs. corruption & the Hunter)

## #10 — The Justiciar · Devotion × Brutality
**Concept:** Blindness of sanctity.
**Fighting style:** Smite the weak, enforce the law.

**Combat role:** Frontline, support
**Secondary lean:** Vigor
**Weapon types:** Sword & Shield (starting weapon), Warhammer
**Starting armor:** Heavy
**Signature ability — *Unflinching*:** Turns himself impervious to enemy spells at the cost of speed: his max movement distance is reduced. All of his features follow the Un-x-ing naming format.
**Subclasses:**
- *A: Unyielding.* More supportive: summons hallowed ground, which grants protection to allies. Hallowed ground also clears one debuff per turn from each ally standing on it.
- *B: Unbending.* Becomes an avatar, granting himself significantly boosted stats.

**Maze ability (out of combat) — *Unwavering*:** Consecrates the room he's in, and corruption can't spread into it for a few moves (draft: 3). His Goal in miniature: the maze held under law. One use, recharged at rest rooms.

**Personality:** Rigid and righteous. Literally blindfolded, and judges by voice and deed. He does not believe in deception: he has no reason to lie and simply states his intention outright.
**Says they're here for:** His Goal, stated outright. He is the special case with no cover story.
**Goal (not hidden):** The Justiciar intends to **put the maze itself on trial** at the *Tribunal* in its depths, for every soul it has taken.
**Goal leads:** Deeper (Goal room: *The Tribunal*)
**Goal ending:** The Justiciar binds the maze under law. Corruption is contained, the maze is sealed, and the Justiciar walks out.
**Goal boss:** *The Accused*, the maze's champion, which speaks in the voices of the dead.
**Conflicts with:** Stalker, a liar, and he has no tolerance for deception (one-sided: she doesn't care about him); Ravager; Marrow; Penitent, who serves the same gods through a sect the Justiciar would condemn; Augur, who would set the maze loose instead of letting it face judgment; Zealot, who kneels to the thing he came to judge (thematic only).
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## #11 — The Penitent · Devotion × Agility
**Concept:** Ascetic of unrealized sins.
**Fighting style:** Salvation through pain; stronger the more hurt he is.

**Combat role:** Melee damage, self-harm sustain (_draft_)
**Secondary lean:** Dominion
**Weapon types:** Daggers (starting weapon), Hooks
**Starting armor:** Medium
**Signature ability — *Mortification*:** Can spend HP instead of AP. Damage and speed scale with missing HP. Can be good synergy with the Marrow's Bloodletting.
**Subclasses:**
- *A: Flagellant.* Self-damage spreads to adjacent enemies, and he lifesteals on kills.
- *B: Martyr.* Can force an enemy's health to be as low as his, as a percentage of max HP.

**Maze ability (out of combat) — *Atone*:** He takes one ally's run curse onto himself. One use, recharged at rest rooms. He can't take one if he already has 3, and curses from cursed gear can't be moved.

**Personality:** Quiet, kind, and self-punishing. Apologizes to the enemies he kills.
**Backstory:** The Penitent was a religious child, of the same gods as the Justiciar. As part of a disparate sect, he was routinely whipped as a boy. His suffering was so great that it manifested the maze, or so he thinks.
**Says they're here for:** Pilgrimage, to atone.
**Hidden Goal:** He must continue to suffer in an attempt to reverse the maze. The *Reliquary* in the depths is where his suffering first took shape, and enduring enough there could undo it.
**Goal leads:** Deeper (Goal room: *The Reliquary*)
**Goal ending:** His mind finally finds peace, and he cannot know if it's real or not.
**Goal boss:** *The Sin*, his younger, whipped self given form by the maze.
**Conflicts with:** Ironclad: both want the pain gone, but the Ironclad would cut it out with a machine. The Penitent sees that as the easy way; pain must be endured until it can be undone. Augur, who wants the maze to grow while he wants it reversed; Justiciar, who serves the same gods but would condemn the Penitent's sect; Zealot, who worships what he believes is his own sin given form (thematic only).
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## #12 — The Zealot · Devotion × Arcana
**Concept:** Pray for submission. Pray for punishment.
**Fighting style:** Passes judgment from afar to enforce her gods' teachings (the same gods as the Justiciar and the Penitent).

**Combat role:** Ranged caster
**Secondary lean:** Dominion
**Weapon types:** Staff (starting weapon), Tome
**Starting armor:** Light
**Brands:** The Zealot's skills are various types of brands that can be cast on a unit and last several turns.
**Signature ability — *Empower Brand*:** Activate to enhance the next brand cast; the enhancement depends on the brand. Certain brands (_list TBD_), from either subclass, become **area brands** when empowered. The brand lands on the target and on every enemy in a small radius around it. Supportive brands spread to allies instead.
**Subclasses:**
- *A: Chant.* Focuses on supportive brands, e.g. Ward (damage reduction), Mend (limited healing over time), Solace (cleanses debuffs; **Empowered**, it also removes one run curse, but not a curse from cursed gear).
- *B: Purge.* Focuses on offensive brands, e.g. Sear (damage over time), Shackle (less movement), Judgment (more damage taken).

**Maze ability (out of combat) — *Vigil*:** She prays to the voice in the maze, and it quiets: the corruption clock doesn't tick for a few moves (draft: 2). She sees it as worship, not resistance. One use, recharged at rest rooms.

**Personality:** Fervent, commanding, and genuinely compassionate to believers. Merciless to everyone else.
**Says they're here for:** A missionary bringing light to the darkness.
**Hidden Goal:** A voice **from inside the maze** speaks to the Zealot, claiming to be one of her gods. She must reach the *Sanctum* and commune.
**Goal leads:** Deeper (Goal room: *The Sanctum*)
**Goal ending:** The god is the maze, or something wearing it. The Zealot becomes its prophet and leaves to spread its word. A third contradictory truth: the maze as divinity.
**Goal boss:** *The Voice*, a test of faith in which the Zealot's own allies are briefly turned against her.
**Conflicts with:** Rustmancer and Augur, who would use the maze as a tool rather than worship it; Justiciar, who would put her god on trial; Penitent, who claims his suffering made her god, which is blasphemy.
**Availability:** Locked at start. Unlocked by entering their recruit room (GDD §6).

---

## Open Questions
1. The Hunter's identity. The designer will decide later; it's needed before lore fragments are written.
