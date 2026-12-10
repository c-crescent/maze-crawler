# Handoff: GDD Session (updated 2026-12-10, after the class review checklist pass)

## Where things stand
The project is still in the design phase; there is no code yet. Two documents hold the design:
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
- **Balance pass:** the stag's healing limit (Feral), the Blur distance (Stalker), the Dreadlord's healing amount and buff radius (Marrow), Devour's cooldown and spread radius (Obsidian).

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
`tools/balance_check.py` applies the GDD formulas to the draft numbers and checks them: the GDD worked examples, the §4 totals, starting-armor eligibility for all 12, and the §9 kill-speed targets. Run `python3 tools/balance_check.py` (or `-q` for checks only) after any numbers change. In M1 its knobs move to `tuning.ts` and the checks become Vitest tests.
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
- **Augur Omen:** a wild-magic wheel (designer asked for D&D-wild-magic craziness). Each run draws 12 segments (4 good / 4 mixed / 4 bad) from a pool of 24 (8/8/8), shown when she joins. Spins at the start of her turn, even while Stunned or Downed; stops if she dies (Classic). Effects are spells; random picks use visible units only; nothing reaches outside the battle (Call of the Hunter was cut, replaced by Starburn). Soul Swap is same-side only. Star-fall is telegraphed one turn. Conjunction gives every ally +1 AP. Fatebinder doesn't change the wheel. Talents at 10/15/20 remove bad segments or add undrawn pool segments.

## Next steps
**Order set by the designer (2026-12-10): mechanics first; bonds, conflicts, and each character's concrete narrative come last.**
1. ~~**Character mechanics:** stats, base HP, growths, and Move for all 12 sheets; Unflinching as Move 2; the Zealot's brands and Empower; the Augur's Omen pool~~ (done 2026-12-10).
2. **Balance pass numbers:** stag healing, Blur distance, Dreadlord radius and healing, Devour cooldown and spread, scrap costs and stock. (Armor thresholds done: Medium 10, Heavy 17.)
3. **M1 code build** (TECH.md), once the M1 characters' numbers exist.
4. **Last: narrative and relationships.** R5 bonds (parked), remaining conflicts, the Hunter's identity and the Devotion tie to it, Goal stories and endings, and _draft_ narrative fields (room names, bosses, epilogues).

## Current focus (2026-12-10, later)
The designer set the characters aside and moved to planning the rest of the game. The M1 scaffolding plan is approved and written to `docs/TECH.md` (M1: Ironclad/Juggernaut, Feral/Skinchanger, Marrow/Dreadlord; subclass at level 5; checkpoints every 5 levels, talents at 10, 15, 20…). **No code until the design pass is done.** The design pass runs through the list in TECH.md "Design pass", one topic at a time. Item 1 (combat math) is done and written to GDD §5 (Agility no longer feeds AP/movement). Item 2 (AP economy) is done too: 3 AP, Move value per AP spent, Guard. Item 3 (initiative) is done: rounds, initiative = Agility, 8-turn timeline. Item 4 (skill checks) is done: 40 + 3 × stat − tier, 5–100%, player picks the attempter. Item 5 (maze generation) is done: 11×11, center entrance, 12 Goal rooms leading to 3×3 Goal mini-mazes (sealed unless the character is in the party), the Hunter guards the exit. Item 6 (corruption and the Hunter) is done: spreads outward from the center, 1 room per move plus neighbor spread after 5 moves, Hunter leaves the exit at move 16, retreats after escapes (8 moves), damage carries over, joins the exit battle at round 3. Item 7 (status effects) is done: 13 generic statuses in GDD §5, kit statuses stay on sheets, brands map onto generic statuses, Poisoned stacks to 10, bosses take −5 Agility instead of Stun. Item 8 (progression) is done: rising curve 50 + 10/level, cap 20, typical run ≈ level 15, full XP to everyone, Growth mode Random/Fixed chosen per run (M1: Fixed), max HP = base + 2 × Vigor. **The M1 design pass (items 1–8) is complete.** Committed on branch `design-pass-m1`. Item 9 (not M1) is split into 9a–9f and done one at a time: 9a recruiting is done (GDD §6); 9b run curses is done (GDD §4: one character each, max 3, removed by cleansing events, shrines, or Empowered Solace); 9c rewind is done (GDD §12: Classic 3, Story unlimited, current round, sequential RNG). 9d equipment is done (GDD §8: 1 weapon, 1 armor, 2 accessories; shared weapon types; Light/Medium/Heavy armor gated by Vigor + Brutality; cursed gear; 1 AP swaps). 9e consumables and keys is done (GDD §8: 3-slot belts, no stacking, bag overflow refilled outside battle, generic keys required, Stalker skips keys). 9f boons is done (GDD §4: per character, max 3, pacts pick 1 of 3 with a random curse, events, sometimes pick 1 of 3 rewards, separate 15% strip roll in corrupted rooms). **The whole design pass (items 1–9) is complete.** Next: the designer's call between the M1 code build (TECH.md) and the waiting character items. Character items above (R4, approval of #2–4) are still waiting.

## To resume
Tell Claude: *"Read docs/HANDOFF.md and continue from Next steps."*
