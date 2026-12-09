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
**Pillars:** Brutality, Agility, and Arcana are a character's defining stat. Dominion (occult power and stress resistance) and Vigor (constitution) are secondary stats.

---

## Roster Analysis

### Design rules
- **No Goal depends on another character.** Every Goal can be pursued with any party.
- **Healing is rare.** The Zealot is the only character with true healing, and even that is limited. Most sustain comes from rest rooms, scarce items, lifesteal, and damage prevention (armor, intercepts, Overpressure).
- **The Hunter is an established character** with a fixed identity. Their real name is revealed only in the epilogue of the ending where they are killed (the Stalker's Goal).

### Role coverage
| Role | Characters |
|---|---|
| Frontline / tank | Ironclad, Obsidian, Justiciar |
| Melee damage | Ravager, Feral, Stalker, Penitent |
| Ranged damage | Pyreman, Zealot |
| Caster / area | Augur, Marrow |
| Summoner | Rustmancer, Marrow |
| Healer (limited) | Zealot |
| Sustain without healing | Penitent and Ravager (lifesteal), Obsidian (intercepts), Ironclad (armor) |
| Controller | Augur, Rustmancer, Justiciar |
| Stress manipulator | Marrow (inflicts), Penitent (feeds on pain), Zealot (cleanses) |

**Starters:** Ironclad, Feral, and Marrow are unlocked from the start. They cover Machina, Primal, and Umbra, and Brutality, Agility, and Arcana, as a tank, a striker, and a summoner. None of them heals, by design. The other nine are met in the maze.

### Goal web (thematic tension, no mechanical dependency)
- **What the maze is:** Rustmancer says it's a machine to repair, Feral says it's a parasite to kill, and Zealot says it's a god to serve. These three endings reveal contradictory truths, as the GDD intends.
- **The Hunter:** The Stalker's Goal is to kill them, and the Penitent's memory may reveal how they came to be.
- **The maze's future:** The Feral would kill the maze and the Justiciar would contain it, while the Augur would unleash it on the world. The Rustmancer would repair it and the Zealot would serve it.
- **Law and sin:** The Justiciar wants to put the maze itself under judgment, while the Obsidian, Stalker, and Ravager each carry guilt the Justiciar would condemn.

---

# Machina (beats Primal)

## #1 — The Ironclad · Machina × Brutality
**Concept:** Muted rage of hissing pistons.
**Fighting style:** Brutal close-quarters fighting with fists of steel; slow but explosive power.

**Combat role:** Frontline, melee
**Secondary lean:** Vigor
**Core mechanic — *Pressure*:**
- **Gaining Pressure:** from unspent AP at the end of his turn, and from **taking hits**.
- **Scaling:** his abilities grow stronger with current Pressure (damage, knockback, armor, depending on the ability).
- **Cap and vent:** Pressure has a cap. Reaching it triggers an **automatic Vent**, a burst of steam that damages adjacent tiles and resets Pressure to 0.
- **The tension:** sit near the cap for maximum scaling and risk an uncontrolled vent, or spend Pressure deliberately first. Enemies that keep hitting him push him toward a vent, so ganging up on the Ironclad is dangerous for them. The forecast shows how much Pressure a hit will add and whether it will trigger a Vent.

**Signature ability — *Piston Strike*:** A heavy blow whose damage and knockback scale with Pressure. It can be used at any level of Pressure, and **consumes it all**.
**Subclasses:**
- *A: Juggernaut.* Gains armor that scales with Pressure, and venting knocks enemies into walls and hazards.
- *B: Overheat.* A lower cap that fills faster. Vents deal much more damage, but each vent also burns the Ironclad for some HP.

**Personality:** **Mute** and in constant, silent pain. The machinery grafted onto his body never stops hurting, and he can't voice it. The "muted rage" is pain with no outlet. He is controlled and enduring, with flashes of violence when the pressure gets too high.
**Says they're here for:** He can't say. He carries a worn contract naming him as hired muscle for an escort, and lets others assume that's the whole story. (_Draft:_ he communicates through gestures, scratched notes, and the pitch of his steam.)
**Hidden Goal:** **Replace his brain with a machine** so he will never feel pain again. Somewhere in the maze is a device rumored to do exactly that.
**Goal leads:** Deeper (Goal room: *The Quiet Engine* (draft name))
**Goal ending:** The procedure works and the pain stops forever. So does everything else: memory, fear, the rage, whatever was left of the man. The epilogue is told from a perfectly calm, empty machine that keeps walking. Was it peace or death? The game doesn't say.
**Goal boss:** *The Anesthetist* (draft), an automaton surgeon that guards the Quiet Engine and "operates" on anyone who reaches it. Earlier patients, emptied husks, fight alongside it.
**Conflicts with:** Penitent, who believes pain is meant to be endured and redeemed, not erased (thematic only).
**Availability:** Unlocked from start
**Notes:**
- **Pressure is his pain made mechanical:** every hit he takes builds it, and a Vent is the only scream he has.
- His barks are not speech: hisses, whistles, grinding gears. The pitch rises with Pressure and stress.
- His Goal clues come through other means: notes he carries, medical schematics, and events where the party sees him suffering.

---

## #2 — The Pyreman · Machina × Agility
**Concept:** Geometry of oblivion.
**Fighting style:** Gunslinger who picks off enemies from a distance with great accuracy.

**Combat role:** Ranged damage
**Secondary lean:** Dominion
**Signature — *Hot Streak* (stacking crits):** Every crit adds a **Streak** stack, and each stack raises both crit chance and crit damage. The more he crits, the more he crits and the harder those crits land. _Draft rules:_ a miss resets the Streak, stacks carry between turns but not between battles, and the forecast shows the current Streak and the crit % with it applied.

**Ammo swap:** He carries several bullet types and can swap the loaded type for a small AP cost. Each type adds a secondary effect to his shots, and Dominion scales the strength of those effects. Draft ammo types:
- *Incendiary:* sets the target's tile burning (ties into the Pyreman name).
- *Piercing:* passes through the first target, or ignores cover.
- *Concussive:* knocks back and can **break a locked enemy intent**.
- *Scatter:* a short-range cone with lower damage per target.
- More types can be found or unlocked as loot during a run.

**Subclasses:**
- *A: Ricochet.* Shots bounce **from one target to the next** nearby enemy, with no wall geometry needed. Each bounce rolls its own crit, so it builds Streak faster. _Draft:_ damage drops with each bounce, the number of bounces grows with level, and the forecast shows the whole chain.
- *B: Deadeye.* **Execute threshold:** a normal enemy hit while below a certain HP % is killed outright. Against **bosses**, which can't be executed, a hit below the threshold gains **+100% crit chance** instead. Combined with his base crit and Streak, this pushes him past 100% into **Red Crit** territory (see the GDD, §5). _Draft:_ the threshold grows with Streak stacks, and the forecast marks targets in execute range.

**Personality:** Cold and precise. He counts everything (bullets, steps, odds) and speaks in probabilities.
**Says they're here for:** A bounty on someone who fled into the maze.
**Background:** A **bounty hunter**. A friendly bartender slipped him a tip: there's a fortune hidden in the maze, and a treasure map torn into five pieces to lead the way.
**Hidden Goal:** **Find the 5 pieces of a treasure map** scattered throughout the maze. The treasure is **purely money**.
**Goal mechanic (draft):**
- The 5 map pieces are placed in random rooms each run, usually inside events, treasure rooms, or as battle rewards. Some are deep in the maze or in corrupted rooms.
- Each piece reveals part of the map. With all 5, the treasure's location appears as a Goal room on the parchment map.
- This is a **collection Goal**, unlike the others, which rush toward a single room. It pulls the party across the whole maze while corruption and the Hunter close in.
- **Open:** how many pieces can be lost if the run goes badly? Draft: none. Pieces are only missed, never lost.
**Goal leads:** Deeper (Goal room: *the treasure vault*; name _TBD_)
**Goal ending:** He finds the fortune and walks out of the maze rich. A deliberately simple ending, without cosmic truths or tragic transformation: in a grim world, one man got paid. (_Draft:_ the epilogue might show him back at the bar, buying the bartender a drink.)
**Goal boss:** _Draft:_ *The Vault Warden*, the hoard's guardian. Or a rival band of lost delvers who followed the same rumor (the "lost delvers" faction).
**Conflicts with:** Rustmancer, a rival collector of the maze's valuables (thematic only).
**Availability:** Recruited in maze
**Notes:** Smells of cordite and ash. His shots leave lingering embers.

---

## #3 — The Rustmancer · Machina × Arcana
**Concept:** Weaver of scrap and steel.
**Fighting style:** Summons a horde of clockwork machines to do their bidding.

**Combat role:** Summoner, controller
**Secondary lean:** Dominion
**Signature ability — *Salvage*:** Destroyed objects and Machina enemies leave scrap on their tiles. The Rustmancer spends scrap to build clockwork minions (turrets, walls, crawlers) that act on the Rustmancer's initiative.
**Subclasses:**
- *A: Swarmwright.* Many weak crawlers; buffs for each minion on the field.
- *B: Engineer.* One large construct that upgrades as it fights.

**Personality:** Chatty, manic tinkerer and hoarder who talks to the machines more than to people.
**Says they're here for:** Salvage, since the maze is full of strange mechanisms.
**Hidden Goal:** Believes the maze **is a machine** that is broken, not evil, and that the corruption is a malfunction. Wants to reach the *Governor Engine* and repair it.
**Goal leads:** Deeper (Goal room: *The Governor Engine*)
**Goal ending:** The corruption stops and the maze runs perfectly. The Rustmancer becomes its new operator and never leaves. One of the contradictory truths about the maze.
**Goal boss:** *The Governor*, the maze's self-repair system, which treats the party as a fault.
**Conflicts with:** Feral, who wants the maze dead; Pyreman, who would burn the Armory the Rustmancer wants to salvage.
**Availability:** Recruited in maze

---

# Primal (beats Umbra)

## #4 — The Ravager · Primal × Brutality
**Concept:** Hurricane of sinew and gore.
**Fighting style:** Close-quarters fighting with barbaric weaponry like claws and hooks.

**Combat role:** Melee damage
**Secondary lean:** Vigor
**Signature ability — *Frenzy*:** Each kill refunds AP and grants a stack of Frenzy (+damage, −defense). Hooks pull enemies to the Ravager. It chains through crowds but can overextend.
**Subclasses:**
- *A: Bloodhook.* Pulls and drags enemies into hazards and allies' reach.
- *B: Berserker.* Frenzy never decays, but the Ravager can't stop attacking (no Wait).

**Personality:** Loud and laughing, with simple appetites. More tender than they look.
**Says they're here for:** Blood and glory.
**Hidden Goal:** The maze took the Ravager's **pack**, kin who wandered in and never came back. Their scent is still on the walls.
**Goal leads:** Deeper (Goal room: *The Den*)
**Goal ending:** The Ravager finds the pack, corrupted and feral. Two branches: they put their kin to rest, or join them in the dark.
**Goal boss:** *The Pack-Mother*, the Ravager's corrupted kin.
**Conflicts with:** Justiciar, who sees the Ravager as an abomination to be judged.
**Availability:** Recruited in maze

---

## #5 — The Feral · Primal × Agility
**Concept:** Fangs of the Earth.
**Fighting style:** Nature-based hunter relying on fangs, teeth, and adaptation to the land.

**Combat role:** Melee damage, skirmisher
**Secondary lean:** Balanced
**Signature ability — *Adapt*:** Gains a passive buff based on the terrain they end their turn on: cover gives stealth, hazards give resistance, and open ground gives speed. Strikes and leaps away with no positional penalty, rewarding reading the map.
**Subclasses:**
- *A: Packcaller.* Summons beast companions.
- *B: Apex.* Bonus damage and AP refund against targets that already acted this round.

**Personality:** Watchful and wordless, with a predator's patience. Trusts no wall.
**Says they're here for:** Tracking prey.
**Hidden Goal:** The maze **swallowed the Feral's forest**, and its roots still drink the land outside. The Goal is to reach the *Root Heart* and sever it.
**Goal leads:** Deeper (Goal room: *The Root Heart*)
**Goal ending:** The maze withers and the forest returns. Anyone still inside dies with it, though the party escapes in the epilogue. Contradicts the Rustmancer's truth: here the maze was a parasite.
**Goal boss:** *The Root Heart*, a living organ that grows walls mid-battle.
**Conflicts with:** Rustmancer and Zealot, who both want the maze preserved.
**Availability:** Unlocked from start

---

## #6 — The Augur · Primal × Arcana
**Concept:** Reads the entrails of dying stars.
**Fighting style:** Gathers unparseable knowledge and power from the heavens.

**Combat role:** Caster, controller, support
**Secondary lean:** Dominion
**Signature ability — *Omen*:** Reveals the next enemy intents beyond the locked one, two turns ahead, or rewrites one enemy's locked intent to a new target. Star-fall area attacks land on a delay.
**Subclasses:**
- *A: Starseer.* Delayed area damage, plus fog and scouting reveals on the maze map.
- *B: Fatebinder.* Manipulates initiative order and redirects intents.

**Personality:** Serene, cryptic, and unsettlingly calm. Always seems to know a little too much.
**Says they're here for:** A prophecy led them here.
**Hidden Goal:** The Augur has **foreseen humanity's descent into degeneracy** and judged it a blight. The maze is the cure: the Augur means to **expand it beyond its walls** and let it consume and cleanse the world.
**Goal leads:** Deeper (Goal room: *The Observatory*, where the stars that govern the maze's bounds can be realigned)
**Goal mechanic (approved):** This route inverts the corruption threat. Clues and events ask the party to *feed* the maze, by letting corruption spread, walking corrupted rooms, and accepting curses, to empower the ritual. As a result the Hunter arrives sooner and enemies grow stronger.
**Goal ending:** The walls of the maze unfold across the land. The epilogue shows the world outside swallowed room by room, with the Augur watching from the Observatory, serene and certain it was mercy. Possibly the bleakest ending in the game.
**Goal boss:** *The Last Light*, the stars themselves resisting realignment as a celestial guardian. A variant could pit the party against the Augur's own foreseen visions of the humanity they want to erase.
**Conflicts with:** Feral, who wants the maze dead; Justiciar, who wants it contained; and Zealot, if the maze is their god, since the Augur would use it as a tool, not worship it (thematic only).
**Availability:** Recruited in maze

---

# Umbra (beats Machina)

## #7 — The Obsidian · Umbra × Brutality
**Concept:** Alive at dusk.
**Fighting style:** Solemn knight fighting with high-class medieval weapons.

**Combat role:** Frontline, melee
**Secondary lean:** Vigor
**Signature ability — *Dusk Vow*:** Gets a stronger counter. Each round the Obsidian can mark one ally; attacks on that ally provoke the Obsidian's counter instead. This works around the once-per-round counter limit.
**Subclasses:**
- *A: Vowkeeper.* Protects allies: intercepts attacks and shares damage.
- *B: Gloom Blade.* Fights stronger in fog and darkness; heavy single-target damage.

**Personality:** Solemn, honor-bound, and weary. Speaks formally, as if to a court long gone.
**Says they're here for:** A sworn quest to recover their fallen order's relic.
**Hidden Goal:** The Obsidian **betrayed their order** and led them into the maze to die. The Goal is to reach the *Ossuary* where the order fell and face judgment.
**Goal leads:** Deeper (Goal room: *The Ossuary*)
**Goal ending:** The dead knights rise to judge them. The Obsidian either earns forgiveness and is released, or takes up eternal watch over the bones.
**Goal boss:** *The Fallen Order*, a multi-unit battle against their former brothers and sisters.
**Conflicts with:** Justiciar, who is hunting exactly this oathbreaker.
**Availability:** Recruited in maze

---

## #8 — The Stalker · Umbra × Agility
**Concept:** Crimson blades of grass.
**Fighting style:** Silent assassin who prefers stealth and precise takedowns.

**Combat role:** Skirmisher, melee damage
**Secondary lean:** Balanced
**Signature ability — *Vanish*:** Becomes hidden in battle fog or cover. Enemies can't target or lock intents onto a hidden Stalker. The first attack from hidden is a guaranteed crit and doesn't provoke a counter.
**Subclasses:**
- *A: Shade.* Re-stealths after kills; can pass through enemies.
- *B: Butcher.* Applies bleed and stress, and finishes off wounded targets.

**Personality:** Playful, charming, and cruel underneath. Unreliable, and lies for fun.
**Says they're here for:** A thief after treasure.
**Hidden Goal:** **Kill the Hunter.** Years ago the Hunter was the only one who ever caught the Stalker, and it left a mark that has been slowly spreading through them. The Goal is to find the Hunter's *Lair*, its origin room, to learn how it can be truly killed, then kill it for good.
**Goal leads:** Other: visit the Lair, then defeat the Hunter. This is the only Goal tied to the "Hunter is killable" rule.
**Goal ending:** The Hunter falls and the mark fades. In the epilogue the Hunter's **real name** is revealed, the only place in the game where it is.
**Goal boss:** *The Hunter, unmasked.* A stronger form only fought on this route.
**Conflicts with:** Penitent, whose forgotten past may be bound up with the Hunter's.
**Availability:** Recruited in maze

---

## #9 — The Marrow · Umbra × Arcana
**Concept:** Unlife architect.
**Fighting style:** Raises the dead to do their bidding.

**Combat role:** Summoner, caster, stress manipulator
**Secondary lean:** Dominion
**Signature ability — *Raise*:** Fallen enemies, and fallen allies on Classic, can be raised as thralls for the rest of the battle. Thralls keep their force but lose their abilities. Raising a former ally is very stressful for the party.
**Subclasses:**
- *A: Bonewright.* Builds bone walls and constructs from corpses.
- *B: Dread.* Inflicts stress on enemies, and terror makes them flee or waste turns.

**Personality:** Clinical, curious, and morbidly polite. Treats death as an engineering problem.
**Says they're here for:** Study, since the maze's dead don't stay dead.
**Hidden Goal:** The Marrow **died long ago** and is held together only by will and stolen craft, and that is failing. The *Wellspring of Unlife* in the depths could make their unlife permanent.
**Goal leads:** Deeper (Goal room: *The Wellspring*)
**Goal ending:** The Marrow drinks and becomes undying. They stay to build a city of the dead inside the maze, which becomes a new power in the dark.
**Goal boss:** *The Wellspring's Keeper*, a necromancer who drank before them and never stopped.
**Conflicts with:** Justiciar and Zealot, who see unlife as an abomination.
**Availability:** Unlocked from start

---

# Devotion (neutral; strong vs. corruption & the Hunter)

## #10 — The Justiciar · Devotion × Brutality
**Concept:** Blindness of sanctity.
**Fighting style:** Smite the weak, enforce the law.

**Combat role:** Frontline, controller
**Secondary lean:** Vigor
**Signature ability — *Sentence*:** Passes a sentence on one enemy. Until it dies, the Justiciar's attacks against it can't miss, and that enemy's intent is forced onto the Justiciar. A taunt, framed as judgment.
**Subclasses:**
- *A: Inquisitor.* Bonus against corrupted enemies and the Hunter; burns away curses.
- *B: Executioner.* Massive damage against sentenced targets below half HP.

**Personality:** Rigid and righteous. Literally blindfolded, and judges by voice and deed.
**Says they're here for:** Pursuing a fugitive.
**Hidden Goal:** There is no fugitive. The Justiciar intends to **put the maze itself on trial** at the *Tribunal* in its depths, for every soul it has taken.
**Goal leads:** Deeper (Goal room: *The Tribunal*)
**Goal ending:** The Justiciar binds the maze under law. Corruption is contained, but someone must stand as its warden forever, and the Justiciar does. This echoes the Hunter's origin.
**Goal boss:** *The Accused*, the maze's champion, which speaks in the voices of the dead.
**Conflicts with:** Obsidian, Stalker, Ravager, and Marrow (thematic only).
**Availability:** Recruited in maze

---

## #11 — The Penitent · Devotion × Agility
**Concept:** Ascetic of unrealized sins.
**Fighting style:** Salvation through pain; stronger the more hurt they are.

**Combat role:** Melee damage, stress manipulator
**Secondary lean:** Dominion
**Signature ability — *Mortification*:** Can spend HP instead of AP. Damage and speed scale with missing HP and with their own stress. The only character for whom stress helps; it still risks a breakdown.
**Subclasses:**
- *A: Flagellant.* Self-damage spreads to adjacent enemies, and they lifesteal on kills.
- *B: Martyr.* Takes allies' damage and stress onto themself.

**Personality:** Quiet, kind, and self-punishing. Apologizes to the enemies they kill.
**Says they're here for:** Pilgrimage, to atone.
**Hidden Goal:** They **don't remember their sin**, only that it's here. The *Reliquary of Memory* holds the truth.
**Goal leads:** Deeper (Goal room: *The Reliquary*)
**Goal ending:** They remember. Possible reveals: the Penitent was the first delver, or the one whose wish made the maze, or the one who made the Hunter what it is (without revealing the Hunter's name).
**Goal boss:** *The Sin*, their forgotten self.
**Conflicts with:** Augur, who has condemned the humanity the Penitent seeks to redeem.
**Availability:** Recruited in maze

---

## #12 — The Zealot · Devotion × Arcana
**Concept:** Pray for submission. Pray for punishment.
**Fighting style:** Passes judgment from afar to enforce their gods' teachings.

**Combat role:** Ranged caster, limited healer
**Secondary lean:** Dominion
**Signature ability — *Litany*:** Each prayer either blesses or punishes. A blessing heals a small amount and removes stress from an ally; it has a long cooldown, so healing stays rare. A punishment damages an enemy and lowers its hit %. Using the same kind twice in a row strengthens it, which pushes the player to commit to one.
**Subclasses:**
- *A: Confessor.* Better stress cleansing and slightly stronger blessings. Still no revives.
- *B: Scourge.* Ranged holy damage; punishments spread to nearby enemies.

**Personality:** Fervent, commanding, and genuinely compassionate to believers. Merciless to everyone else.
**Says they're here for:** A missionary bringing light to the darkness.
**Hidden Goal:** The Zealot's god speaks to them **from inside the maze**. They must reach the *Sanctum* and commune.
**Goal leads:** Deeper (Goal room: *The Sanctum*)
**Goal ending:** The god is the maze, or something wearing it. The Zealot becomes its prophet and leaves to spread its word. A third contradictory truth: the maze as divinity.
**Goal boss:** *The Voice*, a test of faith in which the Zealot's own allies are briefly turned against them.
**Conflicts with:** Feral, Rustmancer, Marrow.
**Availability:** Recruited in maze

---

## Open Questions
1. The Hunter's identity. The designer will decide later; it's needed before lore fragments are written.
