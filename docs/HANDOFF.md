# Handoff

Written 2026-12-22. Working rules are in [CLAUDE.md](../CLAUDE.md); the design is in [gdd/](gdd/README.md).

## Where we are

**MVP 0.1 is built and playable from a new character to floor 30** (2026-12-23), in `src/`. The designer asked for it all in one go: "build the MVP all the way through. fill any design gaps yourself, and inform me of those decisions after". See the [README](../README.md) to run it. The fights were committed as `04292e0`, the rest in the commit after it.

## Waiting for the designer

1. Playtest (see "For the playtest").
2. Approve or change the gaps below. **All of them are Claude's, to approve.**

### Gaps filled for the new look (to approve)

The style and the item screen in `docs/gdd/ui.md` are approved. These details aren't:

- **In the maze** the stash can't be reached, so on desktop "Your numbers" takes its place on the left of the gear screen.
- **An item taken off** goes to the stash at the entrance and to the bag in the maze. Dragging can put it in either at the entrance.
- **Loot** uses the same preview, and shows your bag so you can make room. An item you replace stays with the loot until you take it.
- **Damage type colours** on enemy icons: Primal orange, Devotion gold, Umbra violet, Machina teal, physical pale green. Elites and bosses have no colour of their own.
- **An item whose needs you no longer meet** has a dashed red edge.
- **Discard** is a bin icon that asks once more.
- **Title, death, memories, settings,** and the desktop skills, shop and loot screens weren't drawn first; they follow the same style.
- The fonts are packed inside the built file, so it works offline.

### Gaps filled for the full build (to approve)

Data is in `src/data/items.ts`, `enemies.ts` and `economy.ts`; rules in `src/rules/game.ts` and `items.ts`.

**Enemies and bosses**

- 3 regions: **The Kiln Below**, **The Ten Ledgers**, **The Quiet Shore** (echoes of Naraka, Diyu and Yomi), in an order rolled per save. Each has 4 melee and 2 ranged pack types, 1 rare group, 2 elites, 3 bosses and a guardian on its 10th floor.
- Each type has its own life and damage, within 30% of the approved averages, and its own damage type: 11 of the 18 pack types are physical.
- Enemies now put burn, bleed, poison, chill, shock and dread on you, with the docs' numbers. No confusion or blind.
- Elites and bosses follow a fixed pattern. Moves besides Attack and Big hit: Flurry (3 hits of 45%), Afflict (80%, sure effect), Guard (50% less damage until its next action), Mend (5% life, only below 70%), Drain mana (60%, and 20% of your mana), Call for help (a pack of 3; one at a time, three per fight; no XP, Gold or loot).
- **Hidden boss moves** (HB1 a): each boss hides 1-2 moves as "?" until it has used them once. The big hit is never hidden.
- An elite's big hit is 1.8x its ordinary one.

**Items**

- 7 bases per weapon type (item levels 1-30), alternating quick (+5 speed, 5% less damage) and heavy (the reverse). Daggers deal 10% less, sceptres 5% more. 4 bases per armour line and slot, from the docs' tables. 5 belts, 9 rings, 6 amulets.
- One innate effect per weapon type (axe: bleed; hammer: stun; sceptre: Primal damage; dao: attack speed; sword: accuracy; dagger: crit chance; flail and spear: crit damage; staff: block) and per armour slot (body: life; helmet: mana; gloves: accuracy; boots: life per turn; shield: stun recovery).
- Requirements: 10 / 26 / 42 / 56 of one attribute at item levels 1 / 10 / 20 / 30, or 60% of that in two. None on belts, rings and amulets.
- Only gear the Vanguard can use drops: no bows, guns, wands, quivers or focuses.
- A flat defence affix is split on pieces with two defences. A Rare has 4 affixes on average.
- A third flask: **Cleansing Flask**, removes every status. Dropped flasks are 50% life, 35% mana, 15% cleansing.
- With no weapon you deal 2-4 and can't crit.

**Economy and levels**

- Prices by tier 1 / 5 / 10 / 20 / 35: **20 / 27 / 40 / 85 / 180 Gold**. You start with 80, enough for the four level 1 skills but not the supports too.
- Level 1 to 2 takes 440 XP, x1.08 per level. XP comes only from fights you win.
- Dying costs 10% of the XP the current level needs, never below 0. Gold picked up on the delve is lost too; Gold at the entrance is safe.
- You own one copy of each support, so it sits in one skill at a time.
- Skill levels follow the expected pace (3 at floor 10, 6 at 20, 9 at 30).

**The maze and the entrance**

- 8-10 nodes from start to boss, 3-4 lanes, 17% elites from the third step on, at least one per floor. One fight node in five is a rare fight; you don't see which.
- A new game asks which weapon you hold: axe, hammer, sceptre or dao.
- You can take passive points anywhere outside fights, but give them back only at the entrance.
- Reloading the page in a fight resumes it exactly, so it can't be used to escape.
- After floor 30 there's a short "this is as deep as it goes" note, and you can replay any floor.

**Texts:** the 30 memories, boss lines, region lines and two keepers' lines are drafts.

### Rules from the fight build (to approve)

**Decided and approved** (in combat.md and the build): ranged packs stay back, and a new **Advance** action (100 time), offered to every build, brings one into reach until it dies (RP1 a, RP2 b, RP3 a). You choose whether melee enemies start close or far (SD1 a). "Main skill" is a design concept, never a mechanical one.

**Rules the docs don't have**

- Normal attack: 100% of weapon damage. A Wait action (100 time) when nothing is in reach.
- Boss big hit: every 4th action, shown one action ahead.
- Enemy hits vary by 20% either way, and crit 5% of the time for 150%.
- Ranged packs appear from floor 10, in about 2 of 5 normal fights, and differ by region (see above).
- Packs: size 3, 4 from floor 9, 5 from floor 17; 2 packs, 3 from floor 10 (sometimes 2).
- A pack facing a totem in front attacks it half the time.
- Converted damage (Smite, Infernal Blow, Ice Crash, Shield Bash's Devotion half) gets increases to both its old and new type.
- Added damage (Anger): 100% effect on Exsanguinate, Shield Bash and Meat Hook, 60% on Rage Vortex, 50% on Shock Wave Totem and Flamewood.
- A buff's turns include the action you take right after it.
- Damage absorbed by Steelskin and Molten Shell counts toward stuns, like ward.
- Last One Standing can't kill you. A skill can't be used if its life cost would kill you.
- Auras start each fight already on.

**Not built:** sound and export/import (out of MVP 0.1). The single-fight test screen still uses stand-in gear.

## For the playtest

**Whole runs** (2026-12-23): a simple bot finishes the game with both builds, reaching level 33-35. Median actions with real gear, floors 10 / 20 / 30:

| | Rage: normal | Rage: boss | Pure: normal | Pure: boss |
|---|---|---|---|---|
| Today's numbers | 3 / 2 / 2 | 17 / 12 / 18 | 4 / 3 / 3 | 9 / 7 / 12 |
| BT1-BT3 | 4 / 2 / 2 | 30 / 19 / 30 | 7 / 4 / 4 | 18 / 13 / 17 |

The targets are 4-8 and 15-25. The guardians are walls: at today's numbers the bot died 8 times (rage) and 3 times (pure) on floor 30, on average. BT1-BT3 are still **off by default**, as decided; switch them on in Settings -> Test tools.

**Full build test** (BT1-BT3). Simulated whole floors (1, 10, 20, 30) for both builds. Fights are too short: bosses 7-13 actions against 15-25, normal fights 2-3 against 4-8. Normal packs barely hurt (1-7% of life per fight). The floor 1 boss hits for 29% and 68% of life, because its damage uses level 4 expected life. Mana and healing hold up. **The designer will playtest first, so no numbers changed.** Fixes to consider after the playtest:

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

4. **Floors past 30:** enemy life and armour still use the old numbers (and floor 70 ignores the +2 and +3 levels). After MVP 0.1.

After MVP 0.1: hand crossbows are weak unless the Skirmisher's skills fire both.
