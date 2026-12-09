# Handoff: GDD Session (2026-12-09)

## Where things stand
The project is still in the design phase; there is no code yet. Two documents hold the design:
- `docs/GDD.md` is the main game design document. Most systems are decided.
- `docs/characters.md` has the 12 character sheets, which are being reviewed one at a time.

**Workflow in use:** Claude asks multiple-choice questions (via the question tool, with suggested options) or presents a draft, the designer revises it, and Claude writes the result into the docs. Fields Claude made up are marked _draft_ or _TBD_. The designer's own words are kept as written, with typos fixed.

## Character review progress
We are going through `docs/characters.md` character by character. For each one, Claude presents the drafted fields as a table, and the designer revises or approves them.

| # | Character | Status |
|---|---|---|
| 1 | Ironclad | ✅ Approved (Pressure mechanic, mute, always in pain, Goal: replace his brain with a machine) |
| 2 | Pyreman | ✅ Revised (Hot Streak crits, ammo swap, Ricochet/Deadeye subclasses, bounty hunter, Goal: 5 treasure-map pieces, the treasure is just money). The Goal boss is still a draft. |
| 3 | Rustmancer | ⏳ **Next.** The draft was presented, but the designer hasn't responded yet. |
| 4–12 | Ravager, Feral, Augur, Obsidian, Stalker, Marrow, Justiciar, Penitent, Zealot | Not reviewed yet. The Augur's Goal was already rewritten by the designer (expand the maze to cleanse humanity; the route inverts corruption, which is approved). The Stalker's Goal is set: kill the Hunter. |

**Pending question for the Rustmancer:** should scrap come only from Machina enemies and destroyed objects, or should every enemy drop some?

## Rules the designer has set (don't break these)
- The grid is 4 forces × 3 pillars, and each of the 12 characters uses one combination. Forces: Machina > Primal > Umbra > Machina, with Devotion outside the triangle (strong against corruption and the Hunter). Pillars: Brutality, Agility, Arcana.
- **No Goal can depend on another character** being in the party.
- **Healing is rare.** Only the Zealot heals, and only in a limited way. The starters (Ironclad, Feral, Marrow) have no healer.
- **The Hunter** is one established character whose real name is revealed only in the epilogue of the Stalker's ending. The designer will decide who the Hunter is later; don't invent it.
- **Red Crit:** crit chance above 100% guarantees a crit, and the excess is the chance of a *separate* second crit hit.
- The designer wants options to pick from when being asked questions.

## Open items (beyond the character review)
- The Hunter's identity (designer to decide).
- Hit, damage, and crit formulas built on the 5 stats (Brutality, Agility, Dominion, Vigor, Arcana).
- AP values; rules for how corruption spreads and when the Hunter triggers; room mix and maze generation.
- The status effects list; how recruiting works; stress thresholds and effects.
- Battle visuals, audio, UI layout, and the count of rewinds per run.
- See also §14 of the GDD and the open questions at the bottom of `characters.md`.

## Next steps
1. Continue the character review from **#3 Rustmancer** through #12.
2. Then go back to the open systems (formulas, AP, corruption tuning).
3. After that, plan M1: the thin full loop described in §13 of the GDD.

## To resume
Tell Claude: *"Read docs/HANDOFF.md and continue the character review."*
