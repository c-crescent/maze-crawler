# Gaps filled while building 0.4

Status: **approved** (2026-12-25). The designer's go-ahead was "all approved as a, build" (2026-12-25). Everything here is Claude's.

## Scrolls and the Skills screen

1. A scroll can't go in a place while your level hasn't unlocked that skill or support, even if another character found it. A scroll that is only too high for you works at a lower level, as approved.
2. Putting a skill that's in one place into another swaps the two, and their supports go along. Supports that don't fit the smaller place go to the bag, or to the stash at the entrance.
3. Putting in a second copy of a support takes out the copy that's there.
4. A replaced scroll goes to where the new one came from. One you only take out goes to a spare place first, then to the bag or stash. *Changed by [skill-inventory.md](skill-inventory.md): it goes to the stash or bag, unless you choose a spare place.*
5. A scroll you buy goes to the first empty place (a support, to the first skill it fits), then to a spare place, then to the stash.
6. In the maze you can discard a scroll, like gear.
7. Each fight makes one extra roll for a scroll, next to the usual loot. The Shrine that doubles drops doubles it. Lockboxes and Rituals give none.

## Overreach and Soul Cores

8. A Soul Core is used at the entrance, under Skills, on a skill in one of your 3 places. Its support is random among those that fit the skill. If you already use that support on the skill, your copy is taken out.

## Bosses

9. **In triplicate** ignores totems and damage over time. Advancing or waiting doesn't break the repeat.
10. **Redrawn** counts all your damage since the last Big hit, damage over time included.
11. **Packed for the trip** drinks before its action, and still acts.
12. Heart phase 2: Mend heals 5% of the phase's life.
13. When a phase ends, or The Rewound comes back, the rest of that hit is lost: no burn, bleed or other effect carries over.

## Characters and saves

14. No two characters can have the same name. Leaving the name empty on the title screen makes you "Someone".
15. Deleting a character moves its scrolls and flasks to the stash too, not only its gear. Making and deleting characters can earn a few Gold this way.
16. You can also import a save on the title screen.
17. With the game open in two tabs, the older one stops and says so, so it can't overwrite the newer one.
18. The key for Characters is N.

## Texts and screens

19. Small new texts: labels and hints on Characters, Skills, Overreach and the save tools, one sentence for each boss rule, "A different place every time" on the gate past floor 70, and "The game is open in another tab".
20. The ending shows a new line every 3.2 seconds, or sooner if you click or press Enter. Afterwards it's under Memories, as "The heart".
21. Memories stop at floor 70, because the places below have none.

## What the simple bot found

Nothing here changes a number. One run each, from a new character, with at most 260 tries.

| Build | Reached | Level | Median actions per boss, floors 91-100 |
|---|---|---|---|
| Mana | 100, heart beaten | 95 | 37 |
| Totems | 100, heart beaten | 95 | 37 |
| Rage | 100, heart beaten | 100 | 78 |
| Pure | 53 | | |

Pure reached floor 70 in 2 of 4 runs that aimed for 70, and stopped at 48 and 53 in the others. Version 0.3 also gets stuck on some seeds. Pure hasn't been seen below floor 70, so whether it can reach the heart is unknown.
