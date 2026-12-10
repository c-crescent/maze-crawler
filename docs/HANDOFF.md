# Handoff: GDD Session (updated 2026-12-10)

## Where things stand
The project is still in the design phase; there is no code yet. Two documents hold the design:
- `docs/GDD.md` is the main game design document. Most systems are decided.
- `docs/characters.md` has the 12 character sheets. The first review pass is complete (2026-12-10).

**Workflow in use:** Claude pastes the whole item being reviewed, then puts lettered multiple-choice questions (with suggested options and a recommendation) at the bottom of the message. The designer answers or revises, and Claude writes the result into the docs. Claude never moves on to the next item without the designer's explicit approval. Fields Claude made up are marked _draft_ or _TBD_. The designer's own words are kept as written, with typos fixed.

## Character review progress
Every character has had a first review. #1 and #5–12 were explicitly approved. #2–4 were revised, but they were reviewed before the explicit-approval rule existed, so the designer should confirm them.

| # | Character | Status |
|---|---|---|
| 1 | Ironclad | ✅ Approved (Pressure mechanic, mute, always in pain, Goal: replace his brain with a machine) |
| 2 | Pyreman | 🔄 Revised, needs approval (Hot Streak crits, ammo swap, Ricochet/Deadeye subclasses, bounty hunter, Goal: 5 treasure-map pieces, the treasure is just money). The Goal boss is still a draft. |
| 3 | Rustmancer | 🔄 Revised, needs approval (scrap stock refilled between battles, each minion costs scrap, assembled every battle; Swarmwright/Fortress subclasses, Fortress is turret-focused). Fortress wording is still a draft. |
| 4 | Ravager | 🔄 Revised, needs approval (she/her; hook only pulls, no chaining; Frenzy AP refund once per turn; Bloodhook pulls the Ravager to targets; Berserker must spend the first AP each turn moving toward the closest enemy; speaks an old tongue; cover story is the thrill, hidden Goal is finding her pack). |
| 5 | Feral | ✅ Approved (he/him; role: Adaptation; signature: Scouting, out of combat only, detects all points of interest by direction and rough distance, no combat passive; Wildheart: random bear/wolf companion picked once per run; Skinchanger: bear tank / wolf agile / stag spellcaster with limited healing, limit set in the balance pass; calm, respectful to nature; cover story: following the land's sickness to its source). |
| 6 | Augur | ✅ Approved (she/her; role: Chaos Binder; Omen: wheel spun each turn, mixed good/bad battlefield results, outcome list TBD; Starseer: wheel lands on 2 mutually exclusive options, player picks one; Fatebinder unchanged; detached and uncommunicative; Goal: expand the maze, she treats it as a service but expects no appreciation; boss: The Last Light). |
| 7 | Obsidian | ✅ Approved (reworked: Obsidian the Black Mare, who represents famine, fused with her rider, an exiled female knight; referred to as "she"; concept: Pale Rider; role: frontline, curser; Famine's Mark Hunger curses; subclasses pick the dominant personality, Vowkeeper (knight, chivalrous) or Gloom Blade (mare, vengeful); the Goal depends on the subclass: the knight slays the heart of the corruption, the mare feasts on it; boss: The Blighted Heart; conflicts with the Augur). |
| 8 | Stalker | ✅ Approved (she/her; bows and daggers; role: Assassin; Blur: invisible when far enough from enemies, distance set in the balance pass, and breaking it can Red Crit with less bonus than the Pyreman; subclasses Farshot (long bow range) / Throatcutter (dagger teleports between enemies); Goal: kill the Hunter; no conflicts). |
| 9 | Marrow | ✅ Approved (pronoun "it"; role: summoner, caster; Bloodletting: summoning costs health, and it drains enemies, or allies when desperate, to pay; subclasses Dreadlord (mindless zombies and skeletons) / Wraithcaller (spellcasting wraiths); talks with the dead, gentle and melancholic). |
| 10 | Justiciar | ✅ Approved (he/him; no hidden Goal, states it outright, the one exception; features follow Un-x-ing names: Unflinching (impervious to enemy spells, reduced max movement), Unyielding (hallowed ground protects allies), Unbending (avatar, boosted stats); role: frontline, support; ending: the maze is sealed and he walks out; conflicts with the Stalker, Ravager, and Marrow). |
| 11 | Penitent | ✅ Approved (he/him; backstory: a religious child of the Justiciar's gods, whipped in a disparate sect, and believes his suffering manifested the maze; Goal: keep suffering to reverse it at the Reliquary; ending: his mind finds peace, and he cannot know if it's real; Martyr forces an enemy's HP% down to his; conflicts with the Augur and Justiciar). |
| 12 | Zealot | ✅ Approved (she/her; same gods as the Justiciar and Penitent, and the voice in the maze claims to be one of them; skills are brands cast on units that last several turns; Empower Brand: activate to enhance the next brand cast, depending on the brand; Chant: supportive brands (Ward, Mend for limited healing, Solace cleanses curses and debuffs); Purge: offensive brands (Sear, Shackle, Judgment); conflicts with the Feral, Rustmancer, Marrow, and Augur). |

## Rules the designer has set (don't break these)
- The grid is 4 forces × 3 pillars, and each of the 12 characters uses one combination. Forces: Machina > Primal > Umbra > Machina, with Devotion outside the triangle (strong against corruption and the Hunter). Pillars: Brutality, Agility, Arcana.
- **No Goal can depend on another character** being in the party.
- **Healing is limited.** No character's main role is healing, but several characters have limited healing capabilities (so far the Zealot's Mend brand, the Feral's stag form, and the Marrow's Dreadlord summons, self only). More healing powers will be added.
- **Don't move on to the next character without the designer's explicit approval.**
- **The Hunter** is one established character whose real name is revealed only in the epilogue of the Stalker's ending. The designer will decide who the Hunter is later; don't invent it.
- **Red Crit:** crit chance above 100% guarantees a crit, and the excess is the chance of a *separate* second crit hit.
- The designer wants options to pick from when being asked questions.
- **Pronouns are set per character:** Ironclad, Pyreman, Feral, Justiciar, and Penitent are he; Ravager, Augur, Obsidian (the fused mare and knight), Stalker, and Zealot are she; Marrow is it. Rustmancer is not set yet.
- **Devotion characters** (Justiciar, Penitent, Zealot) share the same gods.
- **One-sided conflicts are allowed** (e.g. the Stalker lists none; her focus is the Hunter).
- **The Justiciar is the one character without a hidden Goal**; he states it outright. All of his features use Un-x-ing names.

## Leftover character items (drafts and TBDs still in `characters.md`)
- **Ironclad:** the gesture/notes communication line, the Goal room name (*The Quiet Engine*), and the boss (*The Anesthetist*) are still drafts.
- **Pyreman:** Hot Streak rules, ammo types, the Ricochet and Deadeye details, the treasure-map Goal mechanic, the vault name, the epilogue, and the Goal boss are still drafts.
- **Rustmancer:** Fortress details are a draft; pronouns not set.
- **Augur:** the Omen wheel's outcome list is TBD.
- **Zealot:** the full brand list, what Empower Brand does to each brand, and which brands go area.
- **Penitent:** possible: carrying curses (Atone) counts toward his Goal. Not decided.
- **Balance pass:** the stag's healing limit (Feral), the Blur distance (Stalker), the Dreadlord's healing amount and buff radius (Marrow), Devour's cooldown and spread radius (Obsidian).
- The intro note at the top of `characters.md` (line 5) still says every field is a Claude draft; update it once #2–4 are confirmed.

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
- [x] **R3. Fix stale text.** _Done 2026-12-10: Rustmancer/Pyreman reason updated; Feral and Marrow removed from the Zealot's line (their lines toward her stay one-sided); Law and sin rewritten; Obsidian, Penitent, and Marrow added to The maze's future._
- [ ] **R4. Connect isolated characters.** The Stalker (no conflicts of her own), the Pyreman (one weak conflict), Obsidian, and the Ravager (one each) barely connect. Unused links: the Marrow talks to the dead and the Ravager's pack is corrupted kin; the Ironclad wants a machine brain and the Rustmancer sees the maze as a machine; Devotion is strong against the Hunter, but no Devotion character has a tie to the Hunter.
- [ ] **R5. Add positive relationships.** The web is only conflicts: no bonds, mentors, or rivals-turned-allies. Camp conversations will need positive pairs.

## Open items (beyond the character review)
- The Hunter's identity (designer to decide).
- Hit, damage, and crit formulas built on the 5 stats (Brutality, Agility, Dominion, Vigor, Arcana).
- AP values; rules for how corruption spreads and when the Hunter triggers; room mix and maze generation.
- The status effects list; how recruiting works; which events remove run curses.
- Battle visuals, audio, UI layout, and the count of rewinds per run.
- See also §14 of the GDD and the open questions at the bottom of `characters.md`.

## Next steps
1. Get the designer's explicit approval of #2 Pyreman, #3 Rustmancer, and #4 Ravager (paste each full sheet, with questions at the bottom).
2. Settle the leftover character items above.
   - Work through the **Class review checklist** one item at a time, when the designer picks one.
3. Then go back to the open systems (formulas, AP, corruption tuning).
4. After that, plan M1: the thin full loop described in §13 of the GDD.

## To resume
Tell Claude: *"Read docs/HANDOFF.md and continue from Next steps."*
