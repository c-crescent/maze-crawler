# Saves and characters (0.4)

Status: **approved** (2026-12-24): SV1 a, SV2 a, SV3 a, SV4 a, SV5 c, with the gaps. For skills, SV2 a is replaced by scrolls, which characters can share through the stash (skill-items.md).

## Already decided

- One save holds any number of characters (E7 d, E12 a).
- Shared: the stash, the currencies and the region order (E11 a). Per character: class, level, gear, bag, passives, god and deepest beaten floor.
- A new character starts at the entrance with enough Gold for its level 1 skills, a weapon and two flasks (E8 a).
- Autosave after every fight, node and entrance action. Export and import are a copyable text code in the settings (U10 a).

## Characters (SV1, SV2)

- SV1 a: a **Characters** station at the entrance lists everyone, with name, level, god and deepest floor. You switch, create or delete there. Only at the entrance, never in the maze.
- SV2 a: each character earns its own memories. Skills and supports are scrolls, which can go through the shared stash. The merchant's stock, resets and blueprints belong to the save.

## Export and import (SV3, SV4)

- SV3 a: the code holds the **whole save**: every character, the stash and the currencies. A level 70 character's save today is about 5,300 characters long, packed. Buttons copy it or download it as a small text file.
- SV4 a: importing **replaces the save in this browser**. It first shows what's in the code and what it replaces, and keeps the replaced save as a backup you can restore once.

## Characters from 0.3 (SV5)

SV5 c: **everyone starts over**, as in 0.3. The game says so first. The old save isn't deleted, only no longer used.

## Gaps Claude filled (approved)

1. You name a character when you create it, up to 20 letters.
2. A new character only tops the shared Gold up to 80, so making characters can't earn Gold.
3. Deleting asks you to type the character's name. Its worn gear and bag go to the stash. The last character can't be deleted.
4. The merchant's stock follows the character who last returned. Each character sees gear up to its own deepest floor.
5. Rare currencies, blueprints and boss material still need a floor within 10 of that character's own deepest.
6. A code carries a version and a check, so a cut-off or damaged one is refused and nothing changes. Codes from a newer version are refused too. 0.3 has no codes, so there are no older ones.
7. A code can be edited by anyone who tries. The game is single-player, so nothing stops that.
8. Settings and hotkeys stay in the browser and aren't in the code.
9. With the game open in two tabs, the older tab stops and asks you to reload, so it can't overwrite the newer one.
