# Handoff

Updated 2026-12-25. Working rules are in [CLAUDE.md](../CLAUDE.md); the design is in [gdd/](gdd/README.md); the approved order of versions is in [roadmap.md](roadmap.md).

## Where we are

**0.4 is designed and approved** (2026-12-25), in [gdd/0.4/](gdd/0.4/README.md), **and built**. The designer's go-ahead: "all approved as a, build".

**0.3 is built** (2026-12-24): the approved sheets are in [gdd/0.3/](gdd/0.3/README.md). The designer's go-ahead: "commit, then build all the way through". **0.2 is built** (2026-12-23).

**MVP 0.1 is built and playable from a new character to floor 30** (2026-12-23), in `src/`. The designer asked for it all in one go: "build the MVP all the way through. fill any design gaps yourself, and inform me of those decisions after". See the [README](../README.md) to run it. The fights were committed as `04292e0`, the rest in the commit after it.

## Approved on 2026-12-24: enemies hit harder (ED1 a)

After testing 0.3, the designer wanted enemies more lethal. **Normal members now hit for 5% of expected life (was 2%), rare members 9% (was 4%) and elites 18% (was 12%).** Bosses stay at 15% and 35%, and enemy life is unchanged, so fights stay quick. The rule is in [combat.md](gdd/combat.md).

- **Why not bosses:** with the old numbers, every death of the simple bot was to a boss. Everything x1.5 dropped its boss wins on floors 10-30 from 84% to 24%.
- **Simulated** (one run per build): all four reach floor 70, with 0-23 deaths per run in normal fights. A normal fight on floors 21-30 costs Rage, Pure and Mana 15-47% of their life (was 5-12%), and Totems about 100%, healed with flasks.
- **Gaps, approved:** BT2 no longer doubles pack damage, because it would stack. A fight in progress restarts once (`REPLAY_VERSION` 7).
- **Fixed:** the game crashed when Flamewood killed a boss during its own attack and the boss would mend next.
- Measurements further down are from before this change.

## Waiting for the designer

Nothing. The gaps of the 0.4 build, in [gdd/0.4/gaps.md](gdd/0.4/gaps.md), and of the new Inventory screen, in [skill-inventory.md](gdd/0.4/skill-inventory.md), are approved (2026-12-25). The gaps of its build are approved (2026-12-24), in [gdd/0.3/gaps.md](gdd/0.3/gaps.md).

### 0.4 is built (2026-12-25)

- **Where things are:** scrolls, Overreach and Soul Cores in `src/rules/scrolls.ts`; several characters in `src/rules/characters.ts`; saves and save codes in `src/rules/save.ts`; boss rules in `src/rules/fight.ts`, with their numbers in `src/data/enemies.ts`; the ending in `src/data/ending.ts`. The one screen for gear and skills is `Inventory.tsx` ([skill-inventory.md](gdd/0.4/skill-inventory.md)); `Skills.tsx` has the scroll preview and the merchant's list. New screens: `Characters.tsx`, `Ending.tsx`, `SaveCode.tsx`.
- **Saves:** 0.4 uses a new save, so everyone starts over (SV5 c). The old save stays in the browser, unread. `REPLAY_VERSION` is 8.
- **Tests:** what 0.4 adds is in `src/rules/deep.test.ts`. Whole games are in `src/rules/runs.test.ts`: Totems and Mana to the heart, Pure to floor 70, Rage to floor 30.
- **For the better bot:** every number for floors 71-100, the remixes and the heart, two attacks at once, how often scrolls drop, and Pure, which gets stuck between floors 48 and 60 on some seeds. Results are in [gaps.md](gdd/0.4/gaps.md).

### 0.3 is built and closed (2026-12-24)

- **Where things are:** the tree in `src/data/passives.ts`, builds and their passive plans in `src/data/builds.ts`, Uniques in `src/data/uniques.ts`, trials in `src/rules/game.ts` (`startTrial`, `finishTrial`), and the new screens in `src/ui/PassiveTree.tsx` and `src/ui/Shrines.tsx`.
- **Saves:** 0.3 uses a new save, so older characters start over (UC5 d). The old save stays in the browser, unread.
- **Tests:** what 0.3 adds is in `src/rules/new.test.ts`, and whole games are in `src/rules/runs.test.ts`.
- **The simple bot** took all four builds from a new character to floor 70 and level 70, and each won its trial. Actions per boss at floors 10 / 30 / 50 / 70, one run each: Rage 15 / 16 / 26 / 40, Pure 12 / 15 / 15 / 29, Totems 85 / 133 / 47 / 23, Mana 39 / 62 / 28 / 31. Attempts to win the trial: Rage 4, 17 and 21 in three runs; Pure 1, 10 and 1; Totems and Mana 1 each, in one run.
- **For the better bot:** totems are slow against bosses until about floor 40, Artio's trial is hard for Rage (its boss resists Primal and heals), Mana takes almost no damage past floor 50. The bot never picks an Invasion, so blueprint prices are untested.

### 0.2 is built and closed (2026-12-23)

The designer's go-ahead: build it straight on `main`, two parts at once. The design is approved: [crafting.md](gdd/crafting.md), [items.md](gdd/items.md), [entrance.md](gdd/entrance.md), [events.md](gdd/events.md) and [screens-0.2.md](gdd/screens-0.2.md).

1. **Shared pieces: done.** They're tested in `src/rules/shared.test.ts`.
   - `src/rules/purse.ts`, `src/data/currencies.ts`: Scraps, boss material and rare currencies. They drop already; `g.purse` is yours, `g.delve.purse` is lost if you die.
   - `src/data/flasks.ts`: the utility flasks and flask affixes. `NEW_FLASKS` is on, so they drop and the merchant sells them.
   - `src/rules/items.ts`: `affixOptions`, `rollAffix`, `openTiers`, `itemName`, and the same for flasks. Items can carry `crafted`, `sealed`, `holds` and `fixed`.
   - `src/data/economy.ts`: `priceAt`, `MERCHANT`, `resale`. `g.stock` is null when the merchant is due new stock.
   - `parseSave` fills in what older saves don't have (`upgrade` in `game.ts`).
   - New keys: bench, sell, walk past.
2. **Flasks and events**, and **merchant and crafting**: two threads at the same time.
   - **Flasks and events: built.** Flask bonuses are in `src/rules/flasks.ts`, events in `src/rules/events.ts` and `src/data/events.ts`. Raise `REPLAY_VERSION` in `src/rules/fight.ts` when fights change; `parseSave` then drops a saved fight, not the save.
   - **Merchant and crafting: built.** Rules in `src/rules/merchant.ts` and `src/rules/crafting.ts`, data in `src/data/crafting.ts`, screens in `src/ui/Merchant.tsx` and `src/ui/Bench.tsx`. `change` works out a bench result without touching the item; `craft` pays and applies it.
3. **The finish: done.** The bot in `src/rules/bot.ts` now wears flasks, fights events (never the Gambler) and buys, sells and crafts. Every screen was tried at 1280×800 and 390×844. Fixed:
   - The buttons of a long item preview fell off the bottom of the window. They now stay in view.
   - At the Gambler, "Take off" and a double click took your gear off. There you can now only pick.
   - Auto (and the bot) drinks bonus flasks in rare, elite and boss fights.

   **The designer's decisions** (2026-12-23):
   - **Every gap Claude filled is approved**, in crafting.md, entrance.md, items.md, events.md and screens-0.2.md, and the three fixes above.
   - **Enemy numbers (EN1 d):** today's stay the default (damage changed later, by ED1 a). BT1–BT3 are judged later, with a better bot.
   - **Gold (GD1 a):** nothing changes for now. Crafting is the main Gold sink.
   - More testers come after 0.4.

### Approved on 2026-12-23: skill and healing animations

The rules, the ten shared moves and every detail are in [ui.md](gdd/ui.md). The moves are in `src/ui/effects.ts`, and `src/ui/playback.ts` plays a turn in order. Not tried on a real phone yet.

### Approved on 2026-12-23: the new look

Lacquer and shell, the item screen and every detail filled while building them are in [ui.md](gdd/ui.md).

### Approved on 2026-12-23: the gaps of the full build and the fight build

All answered (RE1 c, RE2-RE4 a; EB1-EB6, IT1-IT6, EC1-EC3, MZ1-MZ4, FR1-FR6 and TX1-TX3, all a) and written into the design docs: [enemies.md](gdd/enemies.md), [items.md](gdd/items.md), [mvp.md](gdd/mvp.md) (economy, floors, the entrance), [combat.md](gdd/combat.md) (fight details) and [narrative.md](gdd/narrative.md) (texts).

**What changed in the game:**

- Machina packs give their whole side 10% ward every 3rd action; Bronze Auditor does it instead of guarding.
- Slag Imps are Primal and Grave Crabs Machina, so 9 of 18 pack types are physical.
- Guardians' Attack and Flurry are physical, and they have titles only.
- After a boss stuns you, you're immune for your next 3 actions.
- A floor never brings the boss you beat last.
- The maze shows rare fights. The stash keeper has a line.

**Not built:** sound and export/import (out of MVP 0.1). The single-fight test screen still uses stand-in gear.

## For the playtest

Measured on 2026-12-23 with 0.2's systems. A simple bot plays 20 runs per build. It crafts at the bench but uses no rare currencies, no Gambler, and avoids elites, so a careful player may do better. Every run reached floor 30.

**Whole runs.** Median actions at about floors 10 / 20 / 30 (targets: normal 4–8, bosses 15–25), life lost per normal fight on floors 1–10 / 11–20 / 21–30, and deaths per run:

| Enemy numbers | Build | Normal | Boss | Floor 1 boss | Life lost per normal fight | Deaths |
|---|---|---|---|---|---|---|
| Today | Rage | 3 / 2 / 2 | 15 / 13 / 18 | 4 | 0 / 1 / 2% | 2.9 |
| Today | Pure | 4 / 3 / 3 | 10 / 7 / 12 | 4 | 1 / 1 / 2% | 1.4 |
| BT1–BT3 | Rage | 3 / 2 / 3 | 26 / 22 / 25 | 7 | 1 / 10 / 28% | 5.1 |
| BT1–BT3 | Pure | 6 / 4 / 3 | 16 / 12 / 17 | 10 | 7 / 21 / 26% | 1.3 |
| BT1–BT3, normal life ×3 | Rage | 4 / 3 / 3 | 26 / 22 / 26 | 8 | 2 / 21 / 44% | 3.9 |
| BT1–BT3, normal life ×3 | Pure | 7 / 5 / 4 | 17 / 15 / 16 | 10 | 10 / 36 / 39% | 2.9 |

Deaths vary a lot between runs, so small differences mean little.

**Guardians.** Share of 30 fights won per run, at full life and flasks, and median actions in the fights won:

| Enemy numbers | Floor | Rage | Pure |
|---|---|---|---|
| Today | 10 | 88%, 18 | 85%, 11 |
| Today | 20 | 68%, 18 | 68%, 11 |
| Today | 30 | 64%, 18 | 86%, 11 |
| BT1–BT3 | 10 | 85%, 31 | 82%, 17 |
| BT1–BT3 | 20 | 81%, 28 | 68%, 18 |
| BT1–BT3 | 30 | 45%, 24 | 88%, 18 |

**What the merchant and bench do.** With BT1–BT3, the bot dies 5.1 (rage) and 1.3 (pure) times a run when it buys and crafts, and 17.9 and 8.6 times when it doesn't.

**Gold.** A run earns about 15,000–18,000. The bot spends about 10,000 and ends with about 4,000. Nearly all of it goes to Reroll; without rerolling spare Rares, about 10,000 stays unspent. The Gold of one floor 30 still improves the character by about 2–3%. So Gold keeps a use at floor 30, but Reroll is almost the only one.

BT1–BT3 are still **off by default**; switch them on in Settings -> Test tools.

**Full build test** (BT1-BT3), before 0.2. Simulated whole floors (1, 10, 20, 30) for both builds. Fights are too short: bosses 7-13 actions against 15-25, normal fights 2-3 against 4-8. Normal packs barely hurt (1-7% of life per fight). The floor 1 boss hits for 29% and 68% of life, because its damage uses level 4 expected life. Mana and healing hold up. **The designer will playtest first, so no numbers changed.** Fixes to consider after the playtest:

- **BT1:** boss life x2 / x1.7 / x1.7 / x1.5 at floors 1 / 10 / 20 / 30: 240 / 4,200 / 16,000 / 43,000.
- **BT2:** normal members' life and pack damage x2, rare and elite life x1.5.
- **BT3:** boss damage uses expected life at the floor's own level, not +3.

The simulation assumed: gear and passives picked by Claude; attacks' base crit chance (weapon bases list none).

## Approved in the last round (committed in `04292e0`)

In `combat.md`, `elements.md`, `gear.md`, `skills.md` and `passives.md`:

- **Packs** (ST1–ST7), with enemy life and damage tables updated
- **Cleave and Ice Crash** (IC1–IC3)
- **Strike damage** (SD1–SD3) and **area sizes** (SD4 b)
- **Crushing Fist:** 4-turn cooldown, time 140 (CF1, CF2 a)
- **Weapon damage** matches Path of Exile (WB1 a)
- **Shield Bash:** +3–5 → +8–12 per 15 armour or evasion rating (SB1 a)
- **Maces are now sceptres** (the designer's words)
- **Weapon attack speeds** (WS1 a) and their gaps
- **Stun on a pack** (SB2 a): each member rolls; stunned members don't hit in the pack's next action. Shield Bash's 20% → 40% is final
- **Chill on a pack** (CH2 a) and its gaps
- **Burn and bleed** mirror Path of Exile (BU): 500% over 4 turns, 350% over 5
- **Totems and Flamewood** (TO1-TO6, all a)
- **Primal sub-tags** (fire, cold, lightning; "frost" is now "cold"), **Anger** 7-10 -> 109-155, and **how totems use your stats**
- **Armour** (AR1-AR3, all a): Path of Exile's bases, formula with 5x, enemy armour
- **Healing** (HL1-HL4 a, HL5 d): new expected-life curve, gem tables, Vitality 10 -> 193, no base recovery after fights
- **Counting with packs** (PC1-PC6, all a): flask charges, XP, Gold, drops, rage, cries
- **Block** (IW1-IW3, all a): Iron Wall stays at 50%, Twin Guard gives flat +12%, shields 22-29%
- **Enemy life against a real build** (BF1 a, BF2 a): x1.3 / x4 / x7 / x10 at floors 1 / 10 / 20 / 30; the floor 1 boss has 120 life
- **Affix values and stun on you** (AF1 a, AF2 a plus stun recovery, AF3 e, AF4 none, AF5 a, SR1 a, SR2 a) and their gaps
- **Ward and evasion** (WE1-WE4 a), 2 accuracy per level, 15 base evasion; 5 turns' worth of regeneration after a fight (SR3)
- **Shock, dread and poison** (SH, SK b, PS a): Path of Exile's numbers, shock raises all damage, dread is its Wither, no poison limit
- **Dual wielding** (DW1-DW3 a) and its gaps
- **Large attacks against large spells** (LA1 a): rule kept
- **Weapon crit chance** (WC1, WC2 a) and **Exsanguinate** (EX1, EX2 a): hits, plus its own stacking debuff
- **Bosses** (BO1-BO4, all a): natural resistances, chill at 30% (15% on bosses) for 3 actions, stun immunity for 3 actions, knockback immunity

## Still to do, after the playtest

4. **Floors past 30:** 0.3 gave them their own numbers ([numbers-and-screens.md](gdd/0.3/numbers-and-screens.md)). They still have to be judged with a better bot.

After MVP 0.1: hand crossbows are weak unless the Skirmisher's skills fire both.
