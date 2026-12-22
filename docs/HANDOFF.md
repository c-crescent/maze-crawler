# Handoff

Written 2026-12-22. Working rules are in [CLAUDE.md](../CLAUDE.md); the design is in [gdd/](gdd/README.md).

## Where we are

The MVP 0.1 numbers were checked against Path of Exile, and the first playable part of the game, fights, is built in `src/`. The reference is `reference/poedb/` (git-ignored, numbers only).

## Waiting for the designer

**The fight build is done** (NS1 a, PT1 d, PT2 a, TS1 a): all seven steps, built in one go at the designer's request ("build all the way through with the gaps as approved"). See the [README](../README.md) to run it. Next: the designer playtests and answers the differences below. Nothing is committed.

### Differences between the build and the docs (Claude's, to approve)

**Goes against the docs**

- Bosses have no hidden "?" actions yet. Decided (HB1 a): they're added with the real bosses.

**Decided and approved** (in combat.md and the build): ranged packs stay back, and a new **Advance** action (100 time), offered to every build, brings one into reach until it dies (RP1 a, RP2 b, RP3 a). You choose whether melee enemies start close or far (SD1 a). "Main skill" is a design concept, never a mechanical one.

**Rules the docs don't have**

- Normal attack: 100% of weapon damage. A Wait action (100 time) when nothing is in reach.
- Boss big hit: every 4th action, shown one action ahead.
- Enemy hits vary by 20% either way, and crit 5% of the time for 150%.
- Ranged packs appear from floor 10, in about 2 of 5 normal fights, and deal Primal damage. Everything else is physical. The boss's signature type is Primal.
- Packs: size 3, 4 from floor 9, 5 from floor 17; 2 packs, 3 from floor 10 (sometimes 2).
- A pack facing a totem in front attacks it half the time.
- Converted damage (Smite, Infernal Blow, Ice Crash, Shield Bash's Devotion half) gets increases to both its old and new type.
- Added damage (Anger): 100% effect on Exsanguinate, Shield Bash and Meat Hook, 60% on Rage Vortex, 50% on Shock Wave Totem and Flamewood.
- A buff's turns include the action you take right after it.
- Damage absorbed by Steelskin and Molten Shell counts toward stuns, like ward.
- Last One Standing can't kill you. A skill can't be used if its life cost would kill you.
- Auras start each fight already on.

**Stand-ins:** gear is three presets (no items or affixes, no attribute requirements); flasks carried are 1+1, 2+1 from floor 5, 3+2 from floor 10; the two builds' skills and passives are Claude's picks.

**Not active:** shock, dread, poison, confusion and blind (nothing in MVP 0.1 causes them yet); enemies cause no status except stun.

**Not built:** maze, loot, shop, saving, sound, rebindable keys, desktop side panels.

## For the playtest

**Full build test** (BT1-BT3). Simulated whole floors (1, 10, 20, 30) for both builds. Fights are too short: bosses 7-13 actions against 15-25, normal fights 2-3 against 4-8. Normal packs barely hurt (1-7% of life per fight). The floor 1 boss hits for 29% and 68% of life, because its damage uses level 4 expected life. Mana and healing hold up. **The designer will playtest first, so no numbers changed.** Fixes to consider after the playtest:

- **BT1:** boss life x2 / x1.7 / x1.7 / x1.5 at floors 1 / 10 / 20 / 30: 240 / 4,200 / 16,000 / 43,000.
- **BT2:** normal members' life and pack damage x2, rare and elite life x1.5.
- **BT3:** boss damage uses expected life at the floor's own level, not +3.

The simulation assumed: gear and passives picked by Claude; attacks' base crit chance (weapon bases list none). Nothing is committed; the designer hasn't answered whether to commit.

## Approved since the last commit (not committed)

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
