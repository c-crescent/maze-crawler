# Roadmap

Status: **approved** (2026-12-23), RM1–RM8. It gives an order, not dates.

0.1 is built. The next three versions, 0.2 to 0.4, complete the core game, ending with levels and floors 1–100. After that, each version adds content: classes, aspects with their skills and supports, and a more varied maze.

## The order

| Version | Goal | Levels | Floors | Classes | Aspects |
|---|---|---|---|---|---|
| 0.1 | Find out if it's fun | 35 | 30 | Vanguard | 1 |
| 0.2 | Core 1: loot and paths | 35 | 30 | Vanguard | 1 |
| 0.3 | Core 2: deeper, with trials | 70 | 70 | Vanguard | 2 |
| 0.4 | Core 3: the bottom | 100 | 100 | Vanguard | 2 |
| 0.5 | Second class | 100 | 100 | + Skirmisher | 4 |
| 0.6 | Third class | 100 | 100 | + Adept | 6 |
| 0.7 | More events, modifiers and side bosses | 100 | 100 | All 3 | 6 |
| 0.8 | Third aspect for each class | 100 | 100 | All 3 | 9 |
| 0.9 | Last aspect for each class | 100 | 100 | All 3 | 12 |
| 1.0 | Finished game | 100 | 100 | All 3 | 12 |

## The versions

### 0.1: Is it fun?

Built and playable to floor 30, with nothing more to add. Its open questions are part of planning 0.2 (RM1).

### 0.2: Core 1, loot and paths

The systems around the fights, on the 30 floors that already exist.

- **Settle first, from 0.1:**
  - The playtest: **the game is fun** (2026-12-23).
  - What Gold and spare loot are for. Simulated runs end floor 30 with 7,500–12,600 Gold unspent.
- **Adds:** the merchant, selling, salvage, all of crafting, paid passive refunds, and four [events](gdd/events.md): Lockbox, Ritual, Shrine and Gambler.
- **Design first:** flask affixes, all prices, the list of events and the [screens](gdd/screens-0.2.md): **all approved** (2026-12-23). **Built and approved.**
- **Moved later:** whether the tougher enemy numbers (BT1–BT3) become the default. Today's stay for now, until a better bot can simulate them (measurements in [HANDOFF.md](HANDOFF.md)).
- **Gold:** crafting is the main sink; nothing more until later (GD1).
- **Done when:** the next node is a real choice, and Gold is still worth having at floor 30. **Closed on 2026-12-23.**

### 0.3: Core 2, deeper with trials

- **Adds:** floors 31–70 with 4 new regions, levels up to 70, skill levels up to 20, the 5th support slot at level 40, trials at level 50, a second Vanguard aspect (Tvashtar) with its skills and supports, changing gods, the first Uniques, and the Invasion event with its blueprints (LG1 a). Also **one passive tree and one pool of skills for every class** (the designer's words, 2026-12-24). Later versions add more Uniques as needed.
- **Changes:** the Ravager moves from level 20 to its designed level 50. **Existing characters start over** (UC5 d, replacing "characters who already have it keep it").
- **Design: approved** (2026-12-24), in [gdd/0.3/](gdd/0.3/README.md). **Built**, and [its gaps](gdd/0.3/gaps.md) are approved.
- **Watch:** the Vanguard's last base skills unlock at level 35. Past that, growth comes from skill and support levels (about 10 at floor 35, 20 at floor 70, WD4), passives, gear, the 5th slot and aspect points.
- **Done when:** both aspects can win their trial, reach floor 70 and fill their 4 aspect points.

### 0.4: Core 3, the bottom

- **Adds:** floors 71–100, where every floor is a random region with a boss from a pool of 12 remixes; two new guardians; the heart guardian and the ending; levels up to 100, slower after 70; affix tiers to item level 86 with 6 new affixes; Overreach, which corrupts a scroll to push it past level 20; and Soul Cores.
- **Changes:** skills and supports become **scrolls**, items that drop and can be owned twice (the designer's idea, 2026-12-25). Any skill fits any place. **Everyone starts over** (SV5 c).
- **Also:** save export and import, and several characters per save with a shared stash, ready for the new classes.
- **Design: approved** (2026-12-25), in [gdd/0.4/](gdd/0.4/README.md). **Built**; [its gaps](gdd/0.4/gaps.md) are to approve.
- **Watch:** aspect points stop at 70, and gear at item level 86. After that only passives and corrupted scrolls are left.
- **Done when:** a new Vanguard can go from level 1 to beating floor 100, and Gold and path choices still matter at the end.

### 0.5: The Skirmisher

- **Adds:** the Skirmisher with 2 aspects (Pangu and Chhaya) and their trials, its ranged weapons and quivers, and new skills and supports for those aspects.
- **Design first:** skill numbers, the shared tree's Ranged and Traps branches, weapon bases, 2 aspects with 2 builds each, and the new skills and supports. What its first 10 skills do is already approved (R1–R14).
- **Watch:** hand crossbows are weak unless its skills fire both.
- **Done when:** all 4 of its builds can beat floor 100 and play differently from the Vanguard's.

### 0.6: The Adept

- **Adds:** the Adept with 2 aspects (Vayu and Kothar-wa-Khasis) and their trials, summons, wands and focuses, and new skills and supports for those aspects.
- **Design first:** its first 10 skills are still a draft with MG7 open. Fireball, Chain Lightning and Clarity arrive in 0.3. Then numbers, the shared tree's Summons and Curses branches, weapon bases, 2 aspects with 2 builds each, and the new skills and supports.
- **Done when:** all 4 of its builds can beat floor 100, and all three classes are about equally strong.

### 0.7: More events, modifiers and side bosses

- **Adds:** more events, floor modifiers and side bosses.
- **Modifiers:** they change a whole floor. You see a floor's modifier at the gate or before going down, and harder ones pay more loot, Gold or XP (RM8 a).
- **Side bosses:** starting from a certain floor, floor bosses have a chance to drop certain items that can unlock portals to certain side bosses (the designer's words).
- **Design first:** the new events, the list of modifiers and what each one pays, and the side bosses with their moves, lines and loot. For the portals: the starting floor, the drop chance, which item opens which boss, where a portal opens, and whether the item is used up.
- **Done when:** two trips through the same floor feel different, and a portal item is an exciting drop.

### 0.8: A third aspect for each class

- **Adds:** a third aspect per class (Nanshe, Veles, Mictecacihuatl), their trials, and new skills and supports for them.
- **Design first:** those 3 aspects, with 2 builds each.
- **Done when:** all 6 new builds can beat floor 100.

### 0.9: The last aspect for each class

- **Adds:** the last 3 aspects (Chernobog, Ptah, Amaterasu), their trials, and new skills and supports for them.
- **Design first:** those 3 aspects, with 2 builds each.
- **Done when:** all 24 builds can beat floor 100.

### 1.0: The finished game

- **Adds:** a guide that explains the game's terms and rules, sound, accessibility options, the final name, and a last balance pass over all 24 aspect builds.
- **Done when:** the designer is happy to show it to strangers.

## Aspects

The rules are in [character.md](gdd/character.md#aspects). The Ravager and the Flamewright are designed.

| Blessing | Vanguard | Skirmisher | Adept |
|---|---|---|---|
| **Primal** | **Ravager** (Artio): built, 0.1 | Veles: 0.8 | Vayu: 0.6 |
| **Machina** | **Flamewright** (Tvashtar): 0.3 | Ptah: 0.9 | Kothar-wa-Khasis: 0.6 |
| **Devotion** | Nanshe: 0.8 | Pangu: 0.5 | Amaterasu: 0.9 |
| **Umbra** | Chernobog: 0.9 | Chhaya: 0.5 | Mictecacihuatl: 0.8 |

- **Each new class arrives with 2 aspects** (RM4), so every class has 2 by 0.6, 3 by 0.8 and 4 by 0.9.
- **All 4 blessings are in as early as possible**, by 0.5: Primal in 0.1, Machina in 0.3, then Devotion and Umbra with the Skirmisher.
- A god doesn't tie you to its element (EL11), so a class's skills don't have to match the gods it starts with.
- **Unlocking:** from 0.3, every aspect is won in its trial at level 50. Until then, the Ravager still unlocks at level 20.
- **Skills and supports** arrive with aspects. The aspect itself still adds none (MV10): they join the class's pool or the shared supports, so every aspect can use them. Each aspect brings what its 2 builds need, with at least 1 skill and 1 support (RM7 a).

**Still to design:** the other 10 aspects (name, focus, tree with keystones, 2 builds), 10 trials, and the identities those gods give back.

**When to design them**

- **Before building each new class:** a name and one-line focus for all 4 of its aspects, so its skills leave room for them. Nanshe's and Chernobog's shrines show only a name and damage type for now (NC1 b).
- **In the version each aspect arrives:** its full tree, 2 builds, trial, and new skills and supports. The Ravager's trial also comes in 0.3.

## Gaps Claude filled (approved)

- The version numbers after 0.1, and what each one is called.
- Every "done when" line.
- Reading "1-100" as both levels and floors.
- Where the core game splits: floors 30, 70 and 100. Skill levels and aspect points both finish at 70.
- The event for skills past level 20 in 0.4, once skills can reach 20.
- Save management meaning several characters per save with a shared stash (E7, E11).
- Tvashtar in 0.3, because changing gods can't be tested with only one aspect.
- Which god arrives in which version, and when each aspect is designed.
- Sound, accessibility and the final name in 1.0.
- The third and last aspects moving to 0.8 and 0.9 to make room for 0.7.
