# Handoff: GDD Session (updated 2026-12-10, after M1 build step 8)

## Where things stand
The design phase is done for M1 and there is no code yet; M1 is ready to build (`docs/TECH.md`). Two documents hold the design:
- `docs/GDD.md` is the main game design document. Most systems are decided.
- `docs/characters.md` has the 12 character sheets. The first review pass is complete (2026-12-10).

**Workflow in use:** Claude pastes the whole item being reviewed, then puts lettered multiple-choice questions (with suggested options and a recommendation) at the bottom of the message. The designer answers or revises, and Claude writes the result into the docs. Claude never moves on to the next item without the designer's explicit approval. Fields Claude made up are marked _draft_ or _TBD_. The designer's own words are kept as written, with typos fixed.

## Character review progress
Every character has had a first review. #1 and #5–12 were explicitly approved. #2–4 were confirmed on 2026-12-10, so all 12 sheets are approved.

| # | Character | Status |
|---|---|---|
| 1 | Ironclad | ✅ Approved (Pressure mechanic, mute, always in pain, Goal: replace his brain with a machine) |
| 2 | Pyreman | ✅ Approved 2026-12-10 (Hot Streak crits, occult rounds (real powder, occult effects; starts with Incendiary, Piercing, Flare), Ricochet/Deadeye, bounty hunter; Goal: 5 map pieces, never lost; Goal room *The Hoard* is a single boss room with no mini-maze; boss: a rival band of lost delvers; bar epilogue). |
| 3 | Rustmancer | ✅ Approved 2026-12-10 (they/them; Salvage builds only at battle start, scrap refilled between battles; turrets never move and counter at their range; Swarmwright: bomber, shock (stun), and rust (Exposed) bots that can all attack; Fortress: overwatch, walls, sturdier turrets that upgrade to flamethrowers (range-1 cone, Burning)). |
| 4 | Ravager | ✅ Approved 2026-12-10 (Frenzy max 5, −1 per turn without a kill, 1 AP refund on first kill; Hook is a 1 AP kit ability, range 2–3 draft; Berserker attacks if already adjacent; player picks the ending branch; she/her; hook only pulls, no chaining; Frenzy AP refund once per turn; Bloodhook pulls the Ravager to targets; Berserker must spend the first AP each turn moving toward the closest enemy; speaks an old tongue; cover story is the thrill, hidden Goal is finding her pack). |
| 5 | Feral | ✅ Approved (he/him; role: Adaptation; signature: Scouting, out of combat only, detects all points of interest by direction and rough distance, no combat passive; Wildheart: random bear/wolf companion picked once per run; Skinchanger: bear tank / wolf agile / stag spellcaster with limited healing, limit set in the balance pass; calm, respectful to nature; cover story: following the land's sickness to its source). |
| 6 | Augur | ✅ Approved (she/her; role: Chaos Binder; Omen: wild-magic wheel, 12 segments drawn each run from a pool of 24, spun at the start of her turn; Starseer: wheel lands on 2 mutually exclusive options, player picks one; Fatebinder unchanged; detached and uncommunicative; Goal: expand the maze, she treats it as a service but expects no appreciation; boss: The Last Light). |
| 7 | Obsidian | ✅ Approved (reworked: Obsidian the Black Mare, who represents famine, fused with her rider, an exiled female knight; referred to as "she"; concept: Pale Rider; role: frontline, curser; Famine's Mark Hunger curses; subclasses pick the dominant personality, Vowkeeper (knight, chivalrous) or Gloom Blade (mare, vengeful); the Goal depends on the subclass: the knight slays the heart of the corruption, the mare feasts on it; boss: The Blighted Heart; conflicts with the Augur). |
| 8 | Stalker | ✅ Approved (she/her; bows and daggers; role: Assassin; Blur: invisible when far enough from enemies, distance set in the balance pass, and breaking it can Red Crit with less bonus than the Pyreman; subclasses Farshot (long bow range) / Throatcutter (dagger teleports between enemies); Goal: kill the Hunter; no conflicts). |
| 9 | Marrow | ✅ Approved (pronoun "it"; role: summoner, caster; Bloodletting: summoning costs health, and it drains enemies, or allies when desperate, to pay; subclasses Dreadlord (mindless zombies and skeletons) / Wraithcaller (spellcasting wraiths); talks with the dead, gentle and melancholic). |
| 10 | Justiciar | ✅ Approved (she/her; no hidden Goal, states it outright, the one exception; features follow Un-x-ing names: Unflinching (80% damage from spells, no debuffs from spells, Move 2), Unyielding (hallowed ground protects allies), Unbending (avatar, boosted stats); role: frontline, support; ending: the maze is sealed and she walks out; conflicts with the Stalker, Ravager, and Marrow). |
| 11 | Penitent | ✅ Approved (he/him; backstory: a religious child of the Justiciar's gods, whipped in a disparate sect, and believes his suffering manifested the maze; Goal: keep suffering to reverse it at the Reliquary; ending: his mind finds peace, and he cannot know if it's real; Martyr forces an enemy's HP% down to his; conflicts with the Augur and Justiciar). |
| 12 | Zealot | ✅ Approved (he/him; same gods as the Justiciar and Penitent, and the voice in the maze claims to be one of them; skills are brands cast on units that last several turns; Empower Brand: activate to enhance the next brand cast, depending on the brand; Chant: supportive brands (Ward, Mend for limited healing, Solace cleanses curses and debuffs); Purge: offensive brands (Sear, Shackle, Judgment); conflicts with the Feral, Rustmancer, Marrow, and Augur). |

## Rules the designer has set (don't break these)
- The grid is 4 forces × 3 pillars, and each of the 12 characters uses one combination. Forces: Machina > Primal > Umbra > Machina, with Devotion outside the triangle (strong against corruption and the Hunter). Pillars: Brutality, Agility, Arcana.
- **No Goal can depend on another character** being in the party.
- **Healing is limited.** No character's main role is healing, but several characters have limited healing capabilities (so far the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). More healing powers will be added.
- **Don't move on to the next character without the designer's explicit approval.**
- **Difficulty (2026-12-10):** battles in the correct band should generally be on the **easy side**: the player chains them together with no guarantee of recovery, a run ending too early isn't fun, and not everyone is willing to go down a difficulty. Challenge comes from attrition across a run, bosses and off-band rooms, not from a single regular battle. Judge balance by what a run can survive, not by whether one battle is a fair fight. (Draft targets, to confirm: a competent player wins in-band battles nearly always, loses about a third of party HP, and rarely loses a character.)
- **Turn shape and AP costs (2026-12-10):** the aim is for each character to do something interesting every turn. At 3 AP: 1 AP to move into position, 1 AP to do something cool, 1 AP to attack and reap the reward of the cool thing. Therefore 1 AP is the default cost, and 2 or 3 AP actions must be very cool and impactful to justify the power budget they give up. Check every new ability against this (GDD §5 "Design intent").
- **The Hunter** is one established character whose real name is revealed only in the epilogue of the Stalker's ending. The designer will decide who the Hunter is later; don't invent it.
- **Red Crit:** crit chance above 100% guarantees a crit, and the excess is the chance of a *separate* second crit hit.
- The designer wants options to pick from when being asked questions.
- **Pronouns are set per character:** Ironclad, Pyreman, Feral, Penitent, and Zealot are he; Ravager, Augur, Obsidian (the fused mare and knight), Stalker, and Justiciar are she; Marrow is it; Rustmancer is they/them. (Justiciar and Zealot swapped on 2026-12-10.)
- **Devotion characters** (Justiciar, Penitent, Zealot) share the same gods.
- **One-sided conflicts are allowed** (e.g. the Stalker lists none; her focus is the Hunter).
- **The Justiciar is the one character without a hidden Goal**; she states it outright. All of her features use Un-x-ing names.

## Leftover character items (drafts and TBDs still in `characters.md`)
- **Ironclad:** the gesture/notes communication line, the Goal room name (*The Quiet Engine*), and the boss (*The Anesthetist*) are still drafts.
- **Pyreman:** the rival band's makeup, which talents grant which rounds, and the balance numbers (Streak, bounces, execute threshold).
- **Rustmancer:** the shock and rust bot names are drafts; scrap costs and stock size go in the balance pass.
- **Augur:** Omen pool done 2026-12-10 (see below); talent segments come with the talent pass.
- **Zealot:** brands and Empower done 2026-12-10 (see below); talent brand Empower effects are TBD.
- **Weapons on the sheets (done 2026-12-10):** every sheet now lists 2 weapon types and a starting armor weight (by pillar); GDD §8 has the 14 types and exact ranges. The Pyreman starts with Incendiary, Piercing, and Flare and gets more rounds from talent options. Still open: the armor thresholds versus base stats (balance pass).
- **Penitent:** possible: carrying curses (Atone) counts toward his Goal. Not decided.
- **Move values, base HP, growths (done 2026-12-10):** all 12 sheets have draft Stats blocks; the Justiciar's Unflinching is now Move 2. See "Balance check" above.
- **Balance pass:** ~~the stag's healing limit, the Blur distance, the Dreadlord's healing and radius~~ (done 2026-12-10); Devour's cooldown and spread radius and Hunger numbers (Obsidian).
- **Weapon crit values:** no weapon has a crit value yet (Blur's ambush math assumes crit 0).

## Class review checklist (from the 2026-12-10 roster review)
The designer reviewed the gaps Claude listed and kept the items below. Tackle them one at a time, when the designer chooses. Everything else Claude raised (tank intent redirection, healing behind subclasses, moving allies, initiative manipulation, the Pyreman/Stalker, Ravager/Penitent and self-buff-tank overlaps, the four "end the maze" Goals) was judged **not a problem**; don't raise it again.

### Systems
- [x] **N3. Plan the removal of stress as a mechanic.** _Done 2026-12-10: stress removed from GDD.md and characters.md. Nothing replaces its sources; Dominion keeps its other jobs; Mortification scales with missing HP only; Solace and Devotion now cleanse curses and debuffs; stress relief dropped from battle rewards._

### Niches to fill
- [x] **N4. No one helps in battle fog.** _Done 2026-12-10: fog is now two layers (fog of war is revealed permanently by sight or light; units and intents show only inside current sight or light). Added the Pyreman's Flare ammo (2 rounds, draft), the Rustmancer's lantern turret, and Farshot's Signal arrow; new Vision / reveal row in the role table._
- [x] **N6. Only the Feral has a maze-layer ability.** _Done 2026-12-10: Stalker gets Light Fingers (locks, traps) and Pickpocket (extra loot, 1-of-4 rewards); corruption is slowed by the Justiciar's Unwavering (holds a room), the Feral's Reclaim (cleanses a room), and the Zealot's Vigil (pauses the clock), each one use recharged at rest rooms. Delaying the Hunter and finding the exit are deliberately left to items, events, and clues._
- [x] **N7. Nothing removes curses or debuffs.** _Done 2026-12-10: in-battle debuffs are cleansed by Solace, Unyielding hallowed ground, Bloodletting an ally, and the Feral's stag form. The Penitent's Atone moves a run curse onto himself; only specific events remove run curses._
- [x] **N8. No main area-damage caster.** _Done 2026-12-10: Wraithcaller wraiths are the main area caster (draft spells Wail and Grave-chill); Swarmwright can build bomber bots; certain Zealot brands go area when empowered (list TBD); area damage hits enemies only._

### Overlaps
- [x] **O1. Rustmancer and Marrow** were both Arcana summoners with near-identical A subclasses. _Done 2026-12-10: the Rustmancer is the long-range summoner (deploys minions far away and stays at the back; Swarmwright bomber bots); the Dreadlord is the close-range summoner (proximity buffs: summons within 2 tiles, draft, gain damage and defense and heal the Marrow a little on hit)._
- [x] **O3. Update the Gloom Blade.** _Done 2026-12-10: "stronger against enemies that hurt her" replaced by Devour (consume Hunger stacks for burst damage and a Fed bonus; stacks split among adjacent enemies, rounded down; cooldown draft). Vengeance is now flavor only. The self-hurt overlap is down to the Ironclad and the Penitent._

### Relationship web
- [x] **R1. Make one-sided conflicts mutual (or drop them).** _Done 2026-12-10: Ironclad/Penitent (same goal, different method; he calls the machine the easy way), Augur/Feral, Augur/Justiciar, Augur/Obsidian, and Augur/Penitent are now mutual. Justiciar → Stalker stays one-sided by choice._
- [x] **R2. Add missing conflicts.** _Done 2026-12-10: Zealot/Justiciar, Zealot/Penitent (mutual), and Feral/Obsidian (Gloom Blade only)._
- [x] **R3. Fix stale text.** _Done 2026-12-10: Rustmancer/Pyreman reason updated; Feral and Marrow removed from the Zealot's line (their lines toward him stay one-sided); Law and sin rewritten; Obsidian, Penitent, and Marrow added to The maze's future._
- [x] **R4. Connect isolated characters.** _Done 2026-12-10: Ravager/Marrow conflict (mutual, thematic only), Pyreman/Augur conflict (mutual), Ironclad/Rustmancer bond. A **Bonds:** field now sits after Conflicts on all 12 sheets ("None yet" where empty). The applied edits were:_
  - _Marrow conflicts, add: "Ravager, who means to put her corrupted pack to rest when the Marrow would welcome them into its city of the dead."_
  - _Ravager conflicts, add: "Marrow, who would keep her corrupted pack in its city of the dead when she means to put them to rest."_
  - _Ironclad, new field after Conflicts: "**Bonds:** Rustmancer, who is fascinated by his machinery, offers to help build the machine brain, and listens to his steam as if it were speech."_
  - _Rustmancer, new field after Conflicts: "**Bonds:** Ironclad, whose machinery the Rustmancer finds fascinating. The Rustmancer would help build the machine brain and understands the steam."_
  - _Pyreman conflicts, add: "Augur, who trusts fate where he trusts odds."_ _Augur conflicts, add before "(thematic only)": "Pyreman, who trusts odds where she trusts fate."_
  - _A Devotion tie to the Hunter waits on the Hunter's identity. The Stalker keeps "None" by choice._
  - Original item: The Stalker (no conflicts of her own), the Pyreman (one weak conflict), Obsidian, and the Ravager (one each) barely connect. Unused links: the Marrow talks to the dead and the Ravager's pack is corrupted kin; the Ironclad wants a machine brain and the Rustmancer sees the maze as a machine; Devotion is strong against the Hunter, but no Devotion character has a tie to the Hunter.
- [ ] **R5. Add positive relationships. _Parked until the end (narrative goes last)._** Draft answers recorded 2026-12-10: all seven pairs approved in substance (Ironclad–Rustmancer, Feral–Ravager, Pyreman–Stalker, Marrow–Penitent, Justiciar–Obsidian, Zealot–Ironclad, Augur–Stalker), bonds are thematic only (camp conversations, barks, epilogues), and the Justiciar–Obsidian bond turns wary under Gloom Blade. Not yet written to the sheets. The web is only conflicts: no bonds, mentors, or rivals-turned-allies. Camp conversations will need positive pairs. _Started in R4: the Ironclad–Rustmancer bond, which adds a **Bonds:** field to the sheets._

## Open items (beyond the character review)
- The Hunter's identity (designer to decide). A Devotion character's tie to the Hunter waits on this decision.
- Battle visuals, audio, and UI layout.
- See also §14 of the GDD and the open questions at the bottom of `characters.md`.

## Balance check (2026-12-10)
`tools/balance_check.py` applies the GDD formulas to the draft numbers and checks them: the GDD worked examples, the §4 totals, starting-armor eligibility for all 12, and the §9 kill-speed targets. _Retired in M1 build step 4:_ the knobs now live in `src/core/tuning.ts` and the checks in `tests/balance.test.ts`; run `npm run balance` after any numbers change.
Decided in the wider sanity check:
- **Secondary leans reworked:** any non-pillar stat can be the lean. Pyreman Dominion, Ravager Agility, Feral Brutality, Obsidian Dominion, Stalker Brutality, Penitent Arcana, Zealot Brutality; the rest unchanged. No more "Balanced".
- **Stats framework (GDD §4):** level-1 total 35 (pillar 12, lean 9), growths total 200%, base HP 22/16/14 by role, Move 3/4/5. M1 trio stats are on their sheets.
- **Hit % is 75 + 3 × the stat difference** (was 4), to stop the Agility gap snowballing.
- **Armor thresholds:** Medium 10, Heavy 17.
- **Wand, Focus, and Tome basic attacks deal occult damage.**
- **Enemy baselines (GDD §9):** Brute, Skirmisher, Caster; band formula; Brutes use weapon power 4/4/4/6.
- **All 12 sheets have draft Stats blocks** (designer approved the recommended options): frontline 22 base HP (Ravager, Obsidian, Justiciar), middle 16 (Pyreman, Stalker, Penitent), back line 14 (Rustmancer, Augur, Zealot); Move 2 Justiciar, 3 Ironclad/Obsidian, 5 Feral/Stalker/Penitent, 4 the rest. Ravager and Obsidian keep 32 HP to the Vigor-lean tanks' 40.
- **Rifle, Dual Pistols, and Daggers add Agility** to power instead of Brutality (fixes the Pyreman and Penitent against Brutes).
- **The Augur starts with the Focus (Orb)**; the Staff is her second type.
- **Unflinching:** spells deal her 80% damage and can't inflict debuffs on her; Move 2.
- **Spells vs attacks (GDD §5):** a spell is anything that isn't an attack (Wand, Focus, and Tome basic attacks are attacks). Spells never miss, only mitigated (defense, Guard, Warded, triangle damage, cover −2/−4 damage, Unflinching). Spell crit comes only from the ability. Arcana ÷ 4 adds to spell shields and damage over time; spell heals stay flat; summons don't gain potency. Blinded and armor-weight hit penalties affect attacks only. The Ravager's Hook is a spell.
- **Zealot brands:** Sear and Ward at level 1; Chant adds Mend and Solace, Purge adds Shackle and Judgment; talent brands Zeal, Halo, Penance, Blind (names draft). Brands always land, 2 AP, range 4. Empower: 1 AP, 2-round cooldown; Sear and Shackle go area, Ward absorbs 16, Mend heals 6, Judgment −6. Empowered Solace removes a run curse **once per battle** (Claude flagged this makes curses short-lived; designer's call).
- **Ironclad kit (balance pass):** Pressure starts at 0, cap 6; +1 per hit taken (_unspent AP and per-attack gain: see the AP sweep_) (attack or spell that damages him; not DoT ticks). Vent fires at 6 even on enemy turns: weapon power + Brutality to adjacent enemies (spell). Piston Strike: 2 AP, no cooldown, weapon power + Brutality + 2 × Pressure, knockback Pressure ÷ 2, consumes all; one-shots a same-band Skirmisher/Caster at 6, never a Brute (checked in tools/balance_check.py). Juggernaut: +1 physical defense per 3 Pressure (max +2), vent pushes 1 tile, collisions 3 damage (_superseded by the Ironclad rework and Spell power below_). Overheat TBD.
- **Feral Skinchanger (balance pass):** shifting 1 AP, once per turn; forms ignore all gear; form attack power 5 + level ÷ 3. Bear +2 Bru/+4 Vig/−2 Agi, Move 3, Roar (adjacent Weakened); wolf +2 Agi, Move 6, Pounce (3-tile leap bite); stag +4 Arc, Move 5, Bloom (heal 5 flat, 2 AP, 2-round cooldown; designer chose a cooldown over rest-room charges) and Purify (cleanse, 1 AP, 2-round cooldown). Bear raises max HP only; leaving keeps current HP capped. The starting trio has no healing before level 5 (subclass unlock).
- **Marrow Bloodletting and Dreadlord (balance pass):** Blood cap 18, resets per battle. Drain an enemy: 2 AP, range 3, no cooldown (designer's call), half of (weapon power + Dominion − occult defense), +6 Blood flat. Drain an ally: ally −5 HP (min 1), +6 Blood, removes all its debuffs. Short on Blood: pay 1 HP per Blood (min 1). Dreadlord: raise 2 AP, max 3 minions; zombie 12 Blood (HP 10 + L), skeleton 6 Blood (HP 6 + L); minion power 5 + level ÷ 3; within 2 tiles +2 damage, +2 defense, heal the Marrow 1 per hit. Claude halved drain damage and set costs in whole drains so the drain doesn't replace the Focus attack ("balance accordingly").
- **Bear check scope:** the bear's "takes 4+ hits" target covers physical regulars only; Casters are its weakness (the stag is the anti-caster form).
- **Stalker Blur (balance pass):** enters Blur at the end of any turn with no enemy within 4 tiles; moving doesn't break it; attacking, casting, or taking damage does. Ambush: +60% crit (Red Crit only with crit gear, Keen, or talents; checked in tools/balance_check.py). Claude noted 3 AP keeps shoot-and-vanish rare (bow range is exactly 3).
- **Invisibility rule (GDD §5):** attacks from invisibility can't be countered, from any source.
- **M1 clarifications (TECH.md):** bands 1–2 only on the 5×5 (1–3 steps / 4+); rooms Battle, event, Rest, Empty; rest heals 50%; no Hunter, the exit room wins; corruption without curse rolls; Reclaim in, Scouting out; map sizes; 3 / 4 enemies; enemies move once then attack, target in reach, advance otherwise, no attack if the target escapes; M1 weapons 5 + level ÷ 3; subclass auto-granted; Classic only; XP-only rewards; the rusted gate event.
- ~~**Armor defense (GDD §8, §9):**~~ _(superseded by the armor rework below)_ Light +0/+0, Medium +1/+1, Heavy +2/+2; forms and summons get none. Brutes retuned: lean Vigor 6 + 2(b − 1), HP base 10 (one HP lower and a full Piston one-shots a band 1 Brute).
- **Spell power (GDD §5):** attacks scale with weapon power, spells with level: spell power = 5 + level ÷ 3. Vent, Piston, drain, Pounce, form and minion attacks use it. Fixed-damage spells use spell power − 2, ignoring defense (Snare, collisions). Supersedes "weapon power" in the Ironclad and Marrow entries above.
- **Base abilities (GDD §4):** every character has base abilities outside signature and subclasses, known from level 1: 2, or 3 for the Arcana pillars (Rustmancer, Augur, Marrow, Zealot). Drafted for the M1 trio: Ironclad Haul, Bulwark; Feral Pinning Shot (an attack), Snare; Marrow Hex of Rot, Blood Ward, Grave Grasp. The other 9 characters' base abilities are still to draft.
- **Armor rework, Vigor gives HP only (GDD §1, §5, §8, §9; supersedes "Armor defense" above):** physical defense comes from armor alone and scales by band: Light 2 + 2 × band (4/6/8/10), Medium +2, Heavy +4. Armor never adds occult defense (occult defense = Arcana), so Casters counter the Ironclad (they kill him in 6/5/5/4 hits; Brutes 7/7/7/6, Skirmishers 10/9/8/7). M1 stand-in: player Light = 4 + 2 × (level ÷ 4). Beast forms get natural hides (bear Heavy, wolf Medium, stag Light; whether hides carry the hit penalty is TBD); summons get none. Brutes: normal lean Vigor, HP base 8. Designer: Vigor needs no second job (it already gates armor and covers endurance checks). Considered and dropped: Skirmishers attacking with Agility, and the bear at +7 Vigor. Flat armor values can't work: Brutes would two-shot the back line at bands 1–3.
- **AP sweep (balance pass, 2026-12-10; designer: "most actions should be 1 AP, and 2 or 3 AP actions must be reserved for very strong attacks. Heavy Blow is not worth 3 AP. Grave Grasp is not worth 2 AP"; intent: see "Turn shape and AP costs" in the rules above):** basic attack 1 AP; every ability and Zealot brand 1 AP except Piston Strike and Raise (2 AP); nothing costs 3. Heavy Blows are 1 AP with +2 (a 2 AP Heavy Blow cost 4 AP per Brute kill against 3 AP for a plain hit); they kill Skirmishers and Casters in 2 hits and Brutes in 2–3. **Drain has a 1-round cooldown** (once per round; Blood 6 a round). Other cooldowns and the Zealot's brands (no cooldowns) unchanged.
  - **Enemies spend all 3 AP** (designer: "The enemy should realistically be able to spend 3 AP worth of actions if able... they have 3 AP, they should already be able to do that"). First tried a cap of 2 attacks; the designer wanted no cap. An enemy moves as many times as needed, then attacks with every AP left (adjacent ×3, one move ×2, two moves ×1); its intent only locks on a target it can attack this turn. Intents show ×N.
  - **Ironclad Pressure:** simulated (greedy bot, 60–80 seeds per level, bands 1–2): with 1 AP actions Pressure was nearly dead (0.3 at turn start, a Piston per ~10 battles) since he never had spare AP. Now **+1 per attack he makes and +1 per hit taken; unspent AP gives nothing** (designer: P1). Result: about 1.5 Pressure at turn start and 0.5 Pistons per battle, like the old numbers.
  - **Simulation (new vs old, level 1 band 1 / level 5 band 2):** win 92% vs 93% / 73% vs 88%; party HP lost 57% vs 64% / 72% vs 64%; rounds about 3.7 vs 7. Battles are about half as long. Band 1 is about the same as before, band 2 is harder, with a naive bot (no Guard, no focus).
  - **New checks:** only Piston and Raise cost over 1 AP; a full enemy turn (3 attacks) never kills a full-HP Ironclad or Justiciar at any band, nor Obsidian or the Ravager at bands 1–2.
  - **Open:** at bands 3–4 three Caster hits kill a full-HP Obsidian or Ravager, and at band 4 two hits already kill the Pyreman, Feral, Stalker, Augur and Zealot in places; back-liners can die to one full enemy turn at any band. Fix in the band 3–4 pass (M1 is bands 1–2). Watch: cooldowns against 3–4 round battles, three-AP enemy turns against the Marrow and Feral at band 2, the Ravager's Frenzy AP refund and the Augur's AP effects (+1 AP is now a whole action), the Stalker Blur note "3 AP keeps shoot-and-vanish rare" (stale), the Zealot's brands stacking at 1 AP.
- **Difficulty and magic-versus-armor pass (2026-12-10):** designer: "Battles in the correct band should generally be on the easy side as the player needs to chain them together... not everyone is willing to go down a difficulty"; targets **90% wins and at most 40% HP lost** ("there are other variables to be threatening"); "Tune the casters up. It should always be correct to target a physical tank's lower resistance, otherwise it becomes universal." Simulated with two bots (naive: rushes, no Guard; smart: holds position, attacks only what it can reach, Guards): the old numbers were 70% wins and 73% HP lost at level 5 band 2 for the naive bot. Applied (designer: V1, W1, Y3, AA3, BB1, CC1, DD1): **band 2 has 3 enemies** (was 4); **Brutes −2 Arcana**, so magical attackers kill a Brute in 2 hits and beat every physical attacker; **enemy Casters +1 weapon power**. Result (smart bot, levels 1–8): 100% wins, 20–30% HP lost, 0.1–0.5 deaths a battle; naive bot 90–96% wins, 40–58% HP lost. Enemy damage was not cut (the −1 test gained 2 points of HP and broke the spell-power-equals-weapon-power rule and the Ironclad hit check). New checks: magic kills a Brute in 2 hits and outdamages physical (Heavy Blows included); physical beats magic on Casters; Casters are the fastest regular on Medium/Heavy characters except the Penitent (high Arcana, designer: DD1). The full-enemy-turn check now covers the Obsidian and Ravager at band 1 only (a +1 Caster kills a full-HP Obsidian in 3 hits at band 2). Open: bands 3–4 and back-liners vs a full enemy turn; the simulation bots live only in the scratchpad.
- **Battle simulation (2026-12-10):** `tests/support/simBot.ts` holds the two bots from the difficulty pass (naive: rushes, never Guards; smart: holds ground, moves only to attack, Guards otherwise) and `simulate`/`playBattle`; `npm run sim` prints the report (`SIM_SEEDS=100` for more battles; `tests/sim.test.ts`, skipped by `npm test` except two quick checks). HP lost counts the trio only, not minions (the first scratch version counted minion HP in the total, which made the Marrow's levels look easier). Current numbers: smart bot 100% wins, 21–30% HP lost; naive 88–100% wins, 41–65% HP lost. The balance-pass skill points at it.
- **Ironclad rework:** "pressure shouldn't give defence but offence; his attacks should hit hard but cost more AP". Heavy Blows: basic attacks cost 3 AP, power weapon power + Brutality + 4, on counters and with both weapons; they kill every regular in exactly 2 hits. Juggernaut Momentum: +1 attack power per 3 Pressure (max +2), replacing the defense bonus. Follow-ups (designer approved the recommended options): the Piston now reads "one-shots a same-band Caster (a Skirmisher at bands 1–2), never a Brute"; the Ironclad is off the sustain lists; Heavy Blows mean no move-and-attack turns (3 AP), kept on purpose with Haul covering the gap, to be judged in M1 playtests. The GDD §5 example is now the Obsidian against a Machina construct (same numbers).
- **Star-fall exception (GDD §5):** the one area effect that hits allies; telegraphed.
- **M1 gap review (2026-12-10; full answers in TECH.md "M1 clarifications"):**
  - **Hex battle grid:** flat-top hexes, battle maps only (the maze stays square), same map sizes; 6 neighbors, hex-step ranges, 6 straight-line directions.
  - **Cover is tile-based:** rubble gives light cover against everything, melee included; pillars only block sight; nothing in M1 gives heavy cover.
  - **Four damage types (designer's rule):** every hit is an attack or a spell, and has one damage type: physical (armor), magical (Arcana; "occult damage" renamed), pure (ignores all defense, Guard and Exposed included; cover, triangle, Unflinching, crit still apply: Snare, collisions), divine (Arcana; ×1.5 vs corrupted, the Hunter, undead; replaces the Devotion force bonus). The Marrow and its minions are undead. Divine power per ability is TBD with the Devotion kits.
  - **Party XP is shared:** all XP goes to the whole party and the party always levels together (event XP was attempter-only); recruits join at the shared level.
  - **No corruption in M1.** Rooms ~17 on the 5×5; cleared rooms stay cleared; the rusted gate opens a shortcut.
  - **Enemies:** Brute Warhammer/Move 3, Skirmisher Bow (range 3)/Move 4, Caster Focus/Move 4. Intents lock at deployment and never change; a dead target means "advance".
  - **Weapon crit/hit (M1 stand-ins):** Gauntlets 5/+5, Bow 5/0, Claws 10/0, Focus 0/+5, Warhammer 10/0 (was −10; Brutes hit the Feral only 28–46%, now about 38–56%). Checks pass.
  - **Other rules:** only attacks trigger counters; hides carry no hit penalty; Pounce jumps to any empty hex within 3 in line of sight (units and rubble don't block); the Feral starts with Claws in the bag; player-set party order; move undo; no retreat; statuses clear after battle; level-ups raise current HP with max HP.
- **Tech gap review (2026-12-10; full text in TECH.md Stack, Architecture, Build order):**
  - **Designer's picks:** Biome with TypeScript 7 (typescript-eslint only supports TypeScript up to 6.0); Preact for the HTML overlays; the debug menu only in the desktop dev build (never on Pages, so the phone has none); phone testing through Pages builds only; full battle XP kept, M1 capped at level 9, band 2 difficulty judged in playtests; pinch zoom and pan on the battle board from the start.
  - **Defaults approved:** exact version pins (Node 22, Phaser 4.2.1, Vite 8.4, Vitest 5.1); a core tsconfig with no DOM types, and Biome bans Phaser, `Math.random`, and `Date.now` in core; whole-number percentage math (floats get `floor(15 × 1.2 × 1.5)` wrong); sfc32 RNG with hashed stream seeds; axial hex coordinates, lenient line-of-sight ties; one `legalCommands`; illegal commands return errors; save after every command with a hand-bumped `SAVE_VERSION` and the command log; typed render events; maze and fuzz tests; GitHub Actions checks and the Pages deploy on every push to `main`; phone browser basics; no images, audio, or offline mode in M1.
  - **Plan additions:** title, party order, and battle results screens; balance-pass skill rewrite listed in build step 4.
  - **Manual step for the designer:** set GitHub Pages' source to "GitHub Actions" in the repo settings at build step 1.
- **Augur Omen:** a wild-magic wheel (designer asked for D&D-wild-magic craziness). Each run draws 12 segments (4 good / 4 mixed / 4 bad) from a pool of 24 (8/8/8), shown when she joins. Spins at the start of her turn, even while Stunned or Downed; stops if she dies (Classic). Effects are spells; random picks use visible units only; nothing reaches outside the battle (Call of the Hunter was cut, replaced by Starburn). Soul Swap is same-side only. Star-fall is telegraphed one turn. Conjunction gives every ally +1 AP. Fatebinder doesn't change the wheel. Talents at 10/15/20 remove bad segments or add undrawn pool segments.

## Next steps
**Order set by the designer (2026-12-10): mechanics first; bonds, conflicts, and each character's concrete narrative come last.**
1. ~~**Character mechanics:** stats, base HP, growths, and Move for all 12 sheets; Unflinching as Move 2; the Zealot's brands and Empower; the Augur's Omen pool~~ (done 2026-12-10).
2. **Balance pass numbers:** ~~Ironclad Pressure, Vent, Piston Strike, Juggernaut~~ (done 2026-12-10); ~~the Feral's Skinchanger; the Marrow's Bloodletting and Dreadlord~~ (done 2026-12-10; **the M1 trio's numbers are finished**); ~~Blur~~ (done 2026-12-10); next Obsidian's Devour cooldown and spread (with her Hunger numbers), then scrap costs and stock. (Armor thresholds done: Medium 10, Heavy 17.)
3. **M1 code build** (TECH.md), **next**. ~~M1 clarifications~~ and ~~the M1 gap review~~ (done 2026-12-10, TECH.md); the trio's base abilities are drafted. The other 9 characters' base abilities join the balance pass list.
4. **Last: narrative and relationships.** R5 bonds (parked), remaining conflicts, the Hunter's identity and the Devotion tie to it, Goal stories and endings, and _draft_ narrative fields (room names, bosses, epilogues).

## Current focus (2026-12-10, after the tech gap review)
The design pass (items 1–9), the M1 trio's balance numbers, the M1 clarifications, the M1 gap review, and the tech gap review are all done. All 12 character sheets are approved and R1–R4 are written; R5 waits for the narrative pass. Work on `main`.

**M1 build step 1 (tooling) is built and passes locally (2026-12-10):** pinned Vite 8.4.2, Phaser 4.2.1, Preact 11.3.0, TypeScript 7.0.2, Vitest 5.1.2, Biome 2.6.10; `npm run check` runs the same steps as CI. Core bans are enforced and were tested against a probe file: `tsconfig.core.json` has no DOM types, Biome's `noRestrictedImports` blocks Phaser and UI imports in `src/core/`, and a GritQL plugin (`biome/core-no-nondeterminism.grit`) blocks `Math.random`, `Date.now`, `new Date`, and `performance.now`. JSX uses Vite's built-in oxc transform (no `@preact/preset-vite`, which would need Babel). Biome skips Markdown (its formatter broke the skill's frontmatter). The placeholder canvas rendered in headless Chromium at desktop and phone sizes. Pushed, deployed to GitHub Pages, and confirmed on the designer's phone (2026-12-10). **Step 1 is done.**

**M1 build step 2 (core skeleton) is built and passes (2026-12-10):**
- `src/core/rng.ts`: sfc32 with the state stored as plain data. Stream seeds hash the run seed plus the stream name (`maze`, `events`, `battle:<room>`). `rollInt` is unbiased, and `rollPercent` always draws exactly one roll. A test checks the generator against the published sfc32 (it caught a bug), and another pins its first values so seeds can't drift.
- `src/core/seed.ts`: run seeds are 8 characters of Crockford base32 (no I, L, O, U). Typed seeds are normalized for the debug menu. The app makes new seeds from `crypto`.
- `src/core/engine.ts`: a generic `apply(rules, state, command)`. It refuses any command `legalCommands` doesn't list, works on a deep copy, and turns a thrown rules bug into an `internal` error with the state unchanged. `replay` reports the first failing command.
- `src/core/save.ts` and `session.ts`: the save holds the version, seed, state, and command log. The session saves when a run starts and after every successful command. A save from another version, or an unreadable one, is cleared and reported. Storage is passed in; `src/app/storage.ts` is the localStorage one.
- `src/core/types.ts`, `commands.ts`, `run/rules.ts`: `RunState` (seed, status, maze and events streams) and `newRun`. The command and event lists are empty until step 3; tests drive the engine with a toy dice game (`tests/toy-rules.ts`).
- Not wired into the page yet; the title screen (step 8) will start and continue runs.

**M1 build step 3 (maze) is built and passes (2026-12-10).** Designer's calls (all the recommended options):
- **Entrance:** at most 2 doors, and every room next to it is non-battle (Empty first, then Rest; the event room may also land there).
- **Rusted gate:** it shuts the possible door that saves the most steps (never on the entrance). The event room is the end nearer the entrance. Bands are fixed at generation, with the gate counted as shut.
- **Resting:** a Rest command, once per rest room, so the party can come back later. The 50% heal lands once the party has HP (step 4).
- **Exit:** a random band-2 room. Entering it wins.

What's built: `src/core/tuning.ts` (maze numbers); `src/core/maze/` (grid, generator, fog). The generator grows a tree, adds 2 loop doors, places the gate, sets bands, picks the exit, and assigns room types; a layout that breaks a rule is retried from the same stream. Fog shows visited rooms; rooms behind their doors (the gate included) show as outlines with no type. Commands: Move and Rest. Entering an uncleared battle or the event switches the run to a battle or event phase (with the side the party entered from). Those phases have no commands until steps 4 and 7. The maze test checks 1,000 seeds.

Observed over 2,000 seeds (for playtests, nothing changed): the exit is exactly 4 steps away 76% of the time; band 2 usually has 3–6 rooms; 77% of rest rooms are in band 1, because the entrance's neighbors take them; the gate's shortcut replaces a path of 3 steps in a third of mazes and 5 or more otherwise.

**M1 build step 4 (battle rules) is built and passes (2026-12-10).** Designer's calls:
- **Bend map:** 8×8 with arms 4 wide (48 hexes).
- **Collisions:** every knockback collides from level 1: spell power − 2 pure damage at the Ironclad's level, to both units (a wall hurts only the pushed unit).
- **Forms:** in a form the Feral has only the form's attack and ability, Guard, Move, and Shift (no kit abilities, no weapon swap).
- **Bloom:** can target the Feral himself.

What's built, all in `src/core/battle/` and pure: hex geometry (flat-top axial), maps per room shape with pillars and rubble (always connected, deploy hexes clear), line of sight, pathfinding, the whole-number damage math, statuses, counters, the turn loop (initiative by Agility, a summon slot after a Dreadlord), the enemy AI (intents lock at deployment and after each enemy turn), forecasts, and the trio's kits. The run now carries the party (level, HP, alive, weapons); entering a battle room builds the battle from the room's `battle:<room>` stream; a win writes HP and deaths back and clears the room; a loss ends the run (Classic). Rest heals 50%. `SAVE_VERSION` is 2. Tests: `tests/board.test.ts`, `tests/battle.test.ts` (kits, statuses, AI, and 60 seeded random battles that must always end without an error), `tests/balance.test.ts` (the Python checks, ported; its tables match the old script's for all four bands), and run tests for battles in the run. `tools/balance_check.py` is deleted; the balance-pass skill now uses `tuning.ts` and `npm run balance`.

Calls Claude made while building (for the designer to confirm or change):
- A status put on a unit during its own turn ticks at that turn's end, following the Snare text ("Rooted for 2 rounds, through its next turn"). So Blood Ward on the Marrow itself gives 2 more rounds of Ward, not 3.
- Defense isn't floored at 0 (Exposed can take it below 0). **Designer changed (B3, 2026-12-10):** there is no minimum damage; a hit can do 0 (never less). A 0-damage hit still counts as a hit (on-hit effects and the minion heal-on-hit still happen) but gives no Pressure.
- Haul pulls without collision damage.
- Blood Ward needs real Blood; only Raise pays a Blood shortfall in HP.
- Pressure comes only from hits that cost HP (a hit the Ward absorbs gives none).
- Bulwark and Roar need at least one unit to affect; Bloom only targets wounded allies; Drain can't target the Marrow itself.
- A Snare is sprung by enemies only, also when knocked back or pulled onto it.
- Enemies prefer an attack hex their target can't counter from. An enemy whose target escaped moves toward it without attacking. Intents re-aim when the party swaps during deployment.
- Weapons stay as left at the end of a battle (the Feral keeps whichever he swapped to).

**M1 build step 5 (battle screen) is built and passes (2026-12-10).** Designer's calls (all the recommended options):
- **Maze screen:** a simple one now (rooms, fog, tap a lit room to walk, Rest), so a Pages build plays a run end to end.
- **Layout:** strips top and bottom. The initiative timeline runs across the top, the board fills the middle, and the actions and preview sit in a bottom panel. In landscape the panel moves to the right.
- **Tap flow:** pick, preview, confirm. Tap an action to light its targets, tap a target to see the forecast, then Confirm or tap the same target again. Move is the default.
- **Playback:** short tweens (about 0.25 s per event), enemy turns in order, input locked while playing, and a tap skips to the end.

What's built:
- `src/ui/battle/` holds the screen logic as pure functions, all derived from `legalCommands`: the action list with reasons for what can't be used, tap paths (Pounce is landing hex then enemy), the selection flow, previews, and log lines.
- `src/render/` holds the Phaser scenes. The battle scene draws tiles, units, intent arrows, target highlights, and the move path, and plays the events. The maze scene draws the 5×5 map. The camera math is in `layout.ts`, with no Phaser in it.
- `src/app/game.ts` is the controller between the session, the Preact panels, and the scenes.
- The debug menu (dev build only, and kept out of the production build): new run from a seed, jump to a battle with a chosen map, band, and enemies, set the level, reveal the map, heal or revive, and copy the run log.
- Tests: `tests/screen.test.ts` covers hex and pixel conversion, fit, zoom limits, pan limits, pinch, the action list, and the tap flow.
- Checked in headless Chromium at phone portrait, phone landscape, and desktop sizes. The maze walk, deployment, Begin, a move, an ability, enemy turns, and wheel zoom all worked.
- Not yet seen in a browser: the Victory and Defeat screens, a real two-finger pinch on a phone, the Rest button, and the event room's Leave button.

Calls Claude made while building (for the designer to confirm or change):
- **Event stand-in:** the event room had a temporary "Leave" command until step 7. Step 7 replaced it with the rusted gate.
- **Placeholder tokens:** each unit is a disc in its force's color with a short label (I, F, M; B1 and B2 when a kind repeats). Party units have a blue ring and enemies a red one.
- A stray tap keeps the picked action and clears only its targets. Tapping a different lit target switches to it.
- Tapping a picked action that needs no target (Guard, End turn) a second time confirms it. Tapping a picked targeted action again drops it.
- Attack and Pinning Shot previews show the forecast (hit chance, damage, crit, counter). Other previews list what the command does, worked out on a copy of the battle and stopped before the next unit's turn, so no hidden roll leaks.
- The log shows the last 3 lines, skips moves, and isn't saved (a reload clears it).
- In portrait the panel has a fixed height (40% of the screen, 200–360 px), so the board doesn't refit as the preview text changes.
- Timeline chips show each enemy's intent ("→ Marrow" or "advancing").
- The canvas draws at the screen's full pixel density, so it is sharp on phones.
- The debug menu's "Jump to battle" builds the fight in the current room, entered from the south.

**M1 build step 6 (progression) is built and passes (2026-12-10).** Designer's calls:
- **Results:** a saved run phase. A won battle puts the run in a `results` phase holding the XP and the levels before and after; the `CloseResults` command goes back to the maze. A reload comes back to the results screen.
- **Subclass screen:** one card listing all three subclasses, shown after the results card when the party passes level 5.
- **Results detail:** gains only: XP gained, an XP bar, and on a level-up each living character's stats that grew and their new max HP (several level-ups in one battle are combined).
- **XP display:** the maze screen's top strip shows the level and a thin XP bar. The battle screen is unchanged.

What's built:
- `src/core/progress/xp.ts`: the XP curve (50 + 10 × (n − 1)), the level for a total (capped at 9), battle XP by band (60 / 80 / 100 / 120, in `tuning.ts`), progress within a level, level gains, and the subclass checkpoint.
- The party carries `xp`. A won battle gives the battle's band XP to the whole party; a level-up raises the living's current HP by the max HP gained; the dead stay at 0. XP past the cap is kept and does nothing. `SAVE_VERSION` is 3.
- Events: `XpGained`, `LeveledUp` (with a `subclass` flag), `ResultsClosed`.
- `src/ui/Results.tsx`, `XpBar.tsx`, and `subclasses.ts` (the subclass text, with numbers read from `tuning.ts`).
- The debug menu's Set level also sets the XP that level needs, and is capped at 9.
- Tests: `tests/progress.test.ts` (the curve against the GDD table, the cap, gains, HP on level-up, the subclass flag); `tests/run.test.ts` checks a won battle's results phase, its events, and `CloseResults`.
- Checked in headless Chromium (phone portrait and landscape): a real band-2 win at level 4 showed +80 XP, "Level up! 4 → 5", each character's gains, the subclass card, a reload back to the results, then the maze at Lv 5 with HP raised. A no-level-up results card showed the XP bar part filled. No page errors.

Calls Claude made while building (for the designer to confirm or change):
- XP is by the battle's own band (the same as the room's in a real run; a debug battle uses the band picked).
- Fallen characters don't appear on the results or subclass cards.
- The results screen shows "Level 9, the most there is for now" at the cap. **Designer changed (U2):** no XP bar at the cap, on the results card or in the maze strip.

Observed (for the designer): Fixed growth with running totals starting at 0 bunches the gains. Over levels 2–9 the trio gain 0 stat points at levels 2, 4, and 7, and 4–5 points at level 5 (every 25% stat crosses 100% there). Starting the totals at 50% instead gives 1–3 points almost every level and about the same total (14–15 from 0, 15–16 from 50). **Designer's call (step 6 call R, option R2, 2026-12-10):** keep the totals starting at 0, as TECH.md says. The bunching stays.

**M1 build step 7 (one skill-check event: the rusted gate) is built and passes (2026-12-10).** Designer's calls:
- **Walk away:** you can come back. Walking away leaves the room not done, and the gate can be tried later.
- **Failure HP:** can kill. A failure costs the attempter 5 HP (_draft_), and that can take them to 0. If it kills the last one standing, the run is lost.
- **Outcome:** a saved outcome card, like the battle results: the roll, XP, the XP bar, level-up gains, and the subclass card at level 5. Continue goes back to the maze; a reload comes back to the card.
- **Roll shown:** the card shows the roll, e.g. "rolled 67, needed 61 or less".

What's built:
- `tuning.ts` `gate`: Brutality, Medium, 25 XP, failHp 5 (_draft_). `checks/odds.ts` `rollCheck` rolls 1–100 from the `events` stream; success is roll ≤ odds. At level 1: Ironclad 61%, Feral 52%, Marrow 37%.
- `src/core/run/event.ts`: `AttemptCheck {member}`, `WalkAway`, `OpenEvent` (reopen the gate after walking away), `CloseOutcome`. A new run phase `outcome` holds the roll, HP lost, death, and the levels before and after. `gainXp` moved to `run/party.ts`.
- Success opens the gate: the door is added to both rooms, so the maze gains a loop. Any try marks the room done (one try).
- Events: `CheckRolled`, `GateOpened`, `MemberHurt`, `MemberDied`, `EventWalkedAway`, `OutcomeClosed`. The old `LeaveEvent` is gone. `SAVE_VERSION` is 4.
- UI: `src/ui/GateEvent.tsx` (the gate card and the outcome card), `src/content/gate.ts` (placeholder text). `Results.tsx` was split into shared pieces (XP summary, level-up gains, subclass card) that both cards use. The maze shows a "Look at the gate" button in the gate room after walking away.
- The debug menu's "Go to the gate" puts the party at the gate with the event reset.
- Tests: 8 new in `tests/run.test.ts` (legal commands, odds, walk away and come back, the same roll for anyone, success and the shortcut walk, failure, death losing the run, a level-up from the gate). 234 tests pass.
- Checked in headless Chromium (phone portrait and landscape): the gate card, walk away and come back, a failure (Feral rolled 96, 26 → 21 HP), a reload back to the failure card, a success (Ironclad rolled 41 against 61, +25 XP), the open north door on the map with the room done, the "3 HP: a failure kills" warning, and a Marrow success that leveled the party to 2. No page errors.

Calls Claude made while building (for the designer to confirm or change):
- Pick, then confirm: no one is picked at first; the button reads "X tries (N%)". The best odds get a "best" tag, and anyone a failure would kill gets a red warning.
- After walking away, the gate is reopened with a "Look at the gate" button in that room, not by walking back in.
- A failed try marks the room done, and the gate can't be tried again.
- If the last one standing dies at the gate, the loss comes when Continue is pressed, after the outcome card.
- On short (landscape) screens the three attempters sit side by side so the buttons stay in view.
- All the gate's text is placeholder (narrative comes last).

**M1 build step 8 (title screen, party order, win and lose screens, the fuzz test) is built and passes (2026-12-10).** Designer's calls:
- **New run over a saved run:** confirm first: "Start a new run? Your current run will be lost." with Start a new run / Cancel.
- **Reordering:** tap two characters to swap them.
- **Changing the order mid-run:** a "Party order" button in the maze panel, only in the maze (not in battle, at the gate, or on a card).
- **End screens:** a summary, then back to the title. The summary shows won or lost, moves, rooms explored, battles won, level, who survived and who fell, and the seed. One button, "Back to title"; the title then offers only New run.

What's built:
- Core: a `SetPartyOrder {order}` command (event `PartyOrderSet`), legal in the maze for every ordering but the current one. It takes all three, the fallen included, and doesn't count as a move. `newRun(seed, order)` and `newParty(level, order)` take a starting order. `run/summary.ts` `runSummary(state)` builds the end summary.
- App: screens `title`, `order` (New run's party order), and `run`. The app always opens on the title. Continue shows "Level N · M moves" and only appears for a saved run that is still going. New run → the order card ("New run: party order", Start the run / Back) → a new seed. The stand-in run behind the title is never saved, so a fresh visit leaves no save.
- UI: `src/ui/Title.tsx`, `src/ui/PartyOrder.tsx` (shared by New run and the maze button; each row shows the place, name, Agility, and HP or "fallen"), `src/ui/RunEnd.tsx` ("You found the exit" or "Defeat", the summary, Back to title). A battle loss and a death at the gate both use RunEnd.
- Fuzz test (`tests/fuzz.test.ts`): 200 seeded runs with random legal commands, in 8 batches of 25. After every command the save must load back to the same state. It fails on a crash, a refused command, a stuck state (no legal command and no end), or more than 8000 commands. At the end of a run: no legal commands, and replaying the save's commands from the start gives the same state. A last test checks that, across the runs, wins, losses, won and lost battles, level-ups, rests, walking away, the gate opening, gate damage, and party reorders all happened.
- Tests: 15 new (party order, the run summary, the fuzz test). 249 tests pass.
- Checked in headless Chromium (phone portrait and landscape): first visit shows only New run and leaves no save; swapping on the order card; the saved start order; Party order from the maze, saved as one command; reload → title with Continue; New run's confirm card (Cancel and Start); Back from the order card keeps the old run; walking into the exit → the win summary → Back to title → only New run; a death at the gate with the last one standing → Defeat with the summary; an ended save gives a title with only New run. Both cards fit a 390px-tall landscape screen. No page errors.

Calls Claude made while building (for the designer to confirm or change):
- The fuzz bot first picks a kind of command (move, rest, a battle command type...), then one of that kind; odd-numbered runs start at level 9. Picking among all commands evenly, the bots lost every run in the first battle and never tested the rest.
- The fuzz test adds about 30 seconds to `npm run check` (each save carries the whole command list, so checking the save after every command is slow).
- The app always opens on the title, even mid-run.
- Reordering doesn't count as a move, and the fallen can be reordered.
- The order card shows Agility and HP, and a hint: 1st starts a battle in the middle of the party's side, and the higher one acts first on an Agility tie.
- Back on the New run order card returns to the title and keeps the old run.
- All text is placeholder (narrative comes last).

Step 8 was committed as b180c49 and pushed by the designer.

**M1 done checklist: passed (2026-12-10).** The designer tested the Pages build on the phone and reports that everything works as expected:
- [x] A full run from start to the exit, with no debug tools, on desktop and on a phone (GitHub Pages build).
- [x] Losing all three characters shows the lose screen; reaching the exit shows the win screen.
- [x] Quitting mid-run and reloading resumes the same state; an old-version save is discarded with a notice.
- [x] The same seed makes the same maze (also covered by the maze test).
- [x] All tests pass, including the ported balance checks, the maze test, and the fuzz test (249 tests, on the designer's machine and Claude's).

Claude's step 8 calls (fuzz bot picks a kind first with level-9 odd runs; all 200 fuzz runs in `npm run check`; reordering isn't a move and the fallen can be reordered; the app opens on the title; Back on the order card keeps the old run; one Defeat summary for battle and gate losses) stand as built, under the designer's "all works as expected".

The playtest questions in TECH.md (run length, band 2 difficulty, pinch zoom, Heavy Blows, reaching level 5, Brutes against the Feral, forecasts on touch) have no specific answers recorded yet.

**M1 is done.**

**Priorities after M1 (set by the designer, 2026-12-10): UX and battle feel.** First item: **unit inspection.** In battle, tapping or clicking any unit on the field shows its stats (today the panel only shows the unit whose turn it is). Designer's picks (all the recommended options): any tap on a unit opens its card, on top of whatever the tap does; the card takes the actions' place, or is a compact strip above a forecast; the inspected unit's move and attack reach light up; timeline chips open it too.

**Unit inspection is built and passes locally (2026-12-10),** not yet tried on the phone. `src/ui/battle/inspect.ts` (card contents and reach, pure), `UnitCard.tsx`, `tests/inspect.test.ts`. Calls Claude made (for the designer to confirm or change): AP shows only for the unit now acting; reach is drawn only for a unit other than the acting one, while nothing is being picked; the panel scrolls to keep Confirm in view under the compact card. A ranged enemy's attack reach can ring most of the board.

**Floating action bar and forecast popup are built and pass locally (2026-12-10),** not yet tried on the phone. Designer's calls: turn actions float above the details panel (which is shorter and scrolls); no Move button; Undo (icon), Attack, Spells, End turn (icon); Attack and Spells open a list with Cancel, even with one entry; Guard and Swap weapon are in the Attack list; only attacks (basic, Pinning Shot) are under Attack, every other ability, Raise, and shifts under Spells; the bar shows on your unit's turn and hides while another unit is inspected; bottom center of the board on desktop; the forecast is a small popup top left (like Fire Emblem) for attacks and spells that touch units; confirm by tapping the target again or with Confirm / Cancel in the bar's place; moves just show their path. This replaces the compact card strip above. `src/ui/battle/actionBar.ts`, `ActionBar.tsx`, `Forecast.tsx`.

Calls Claude made (to confirm or change): Undo acts at once; End turn and Begin battle need Confirm; other commands without a popup (Guard, Raise, Snare, shifts, swaps) describe themselves in a line above Confirm; long lists wrap upward over the board's bottom row.

**Action bar rework is released as 0.1.2 (2026-12-10),** not yet tried on the phone: buttons fan out from End turn, Cancel takes its place in menus, portrait buttons float over the board with an eye button to hide them, and unavailable buttons show reason icons (`blocked.ts`, `BlockBadge.tsx`). See CHANGELOG.

**The AP sweep and difficulty pass are released as 0.1.3 (2026-12-10);** see CHANGELOG and the Balance check entries. Not yet played on the phone.

**Build setup (decided 2026-12-10, in TECH.md):** separate seeded RNG streams (maze, events, one per battle); versioned saves, discarded on mismatch; balance checks ported to Vitest at build step 4, then the Python retired; a dev-only debug menu; phone testing via GitHub Pages builds; Phaser 4 (latest 4.x); an M1 done checklist with playtest questions. No heavy cover tile in M1.

## To resume
Tell Claude: *"Read docs/HANDOFF.md and continue from Next steps."*
