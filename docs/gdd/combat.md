# Combat

> **Changed in 0.4:** enemy numbers past floor 70 are in [0.4/climb.md](0.4/climb.md) (life grows 3% per floor, not on the same curve).

> **Changed in 0.3:** enemy life and armour past floor 30 grow 8% per floor (EN7 a), up to 2 totems stand in a lane. See [0.3/numbers-and-screens.md](0.3/numbers-and-screens.md).

Status: **approved** (2026-12-21), C1–C11. Elements: [elements.md](elements.md).

## The timeline (C1 a)

- Every action has a **time cost**: a normal action costs **100**, light ones **50**, heavy ones **150**.
- **Speed** lowers your costs. Cost × 100 / speed, with speed 100 as the baseline.
  - **Action speed** is the universal speed (CS1): it applies to **every action**, attacks and spells alike. Using an item is instant, so speed doesn't touch it.
  - **Attack speed** applies only to attacks, and **cast speed** is the same for spells.
  - Increases to action speed and to attack or cast speed **add together** (the "increased" rule). For example, 10% increased action speed plus 20% increased attack speed makes attacks 30% faster (speed 130).
- After acting, a unit's next turn comes when its cost has passed. Fast actions come back around sooner.
- A **timeline bar** shows the order of the next ~6 actions for everyone, so you can see when each enemy acts relative to you.
- The game waits for you on your turn (S11).

## Enemy intentions (C2 d)

- **Normal enemies and elites** show their **next action** truthfully: what it is and how strong ("Attack ~12", "Block", "Charging…").
- **Bosses keep some actions hidden** and show "?" in their place. Each boss has one or two hidden actions; after its first use of one, that action's kind is shown for the rest of the fight.

## Actions and costs (C3 a)

- Each turn you choose your **main skill**, a **secondary skill** or the normal attack: 3–5 real options (see the README, Q4).
- **Using an item is instant and doesn't cost an action**: it takes no time on the timeline and you still act afterwards.
  - There's **no limit per turn** other than the item's charges.
- **Mana** (MG6 a, formerly energy) refills a little at the start of each of your turns. The main skill usually costs mana, and supports can change the cost.
  - **Every class starts with 40 max mana, +6 per level**, before Intelligence (DF3).
  - Mana refills only **2% of max mana** at the start of each of your turns. Keeping up **requires active mana flask use and mana regeneration** from gear and passives.
  - **Skill costs**: a **spell costs 5 mana at level 1 and 20 at level 20**, and an **attack 7 at level 1 and 13 at level 20**. **Supports significantly increase mana usage.**
  - **Auras that reserve a share of max mana reserve 50% each** (replacing SN0's 10%) instead of a cost. Some auras (Vitality, Clarity) reserve **flat mana** instead: reserved mana can't be spent while the aura is on.
  - **Buffs, guards and battlecries cost double spell mana** (10 → 40), but they're **instant**: they take no time on the timeline, and you still act afterwards. **Only their cooldown limits them.**
  - **A cooldown is about twice the skill's duration** (SN0c), and it **can be scaled** (cooldown recovery from gear, passives and supports).
  - **A guard's cooldown doesn't start until its duration is over** (for Steelskin, until its absorb is used up).
  - Skills with no fixed duration use a set cooldown: **Steelskin and Molten Shell 6** (they last until depleted), and **Enduring Cry and Ancestral Cry 8** (twice their typical 4 turns).
  - **Every retaliate skill has a cooldown** (CF1), starting when it's used. **Crushing Fist: 4 turns** (twice its 2-turn window). Blocks during the cooldown don't count: you need a new one once it's ready. General cooldown recovery affects it; battlecry cooldown nodes don't.
  - **Turning an aura on is instant too**, and an aura **stays on across fights until you turn it off**, so its mana stays reserved (SN0b a).
- A few skills have **cooldowns**, counted in your turns instead of mana. Cooldowns count your own turns, not timeline time.
- The **normal attack** is the only free fallback: a weak attack that costs no mana and is always available, so you can never be stuck without a legal move. It's an attack, so attack speed applies.

## Position (C4, reworked by C12 a)

- **Approach distance:** each **melee enemy** has a distance from you of **2, 1 or 0**. It can attack only at **0**; each action it spends approaching closes one step.
- **Ranged enemies** stay back for the whole fight and attack from there.
- **Your melee** reaches only enemies at distance 0, and ranged packs you've **advanced** to. **Ranged attacks and spells** reach every distance. How many they hit depends on their area (Packs).
- **You choose how far away melee enemies start** (SD1 a, replacing "depends on your main skill"): **close (0)** or **far (2)**. Starting far gives a ranged build free turns while enemies close in. You choose it with your build, outside fights, and the game remembers it until you change it. No skill changes it.
- **Advance** (RP1 a, replacing "there's no move action") is the only move in the game: you spend time to reach a ranged pack. It's offered whenever there's a ranged pack you haven't advanced to, **whatever your skills are**: "main skill" is a design concept, not a mechanical one (the designer's words).
  - It takes **100 time**, in one go (RP2 b).
  - **That pack stays in your melee reach until it dies.** It keeps shooting, and melee enemies stay next to you (RP3 a).
  - It costs no mana, and action speed shortens it like any action. It counts as a turn without attacking, so one Advance keeps your rage, but another turn without attacking right after it loses the rage. Each ranged pack needs its own Advance. A pack you've reached counts as being at distance 0 for your skills and battlecries.
- Pushing enemies back comes **bundled with damage** on certain skills and supports (**knockback: +1 distance**; bosses are immune, BO4 a). **Chill** also slows their approach on the timeline.
- **Skills can reach ranged enemies faster**, for example the Vanguard's Meat Hook (50 time, and it hits).
- **Lanes** (MG2 a): **3 lanes** (left, middle, right). Each enemy has a **lane and a distance**; ranged enemies stand at the back of their lane, and melee enemies approach within their lane. **Adjacent** means the next lane over, at the same distance.

## Packs (ST, approved)

Status: **approved** (2026-12-22), ST1 a, ST2 a, ST3 e, ST4 a, ST5 a, ST6 c (changed), ST7 a.

- **A pack is one card and one turn on the timeline** (ST1 a), for example "Ghoul ×4". **Each member has its own life.** Hits land on the most wounded member first.
- **A pack fills one lane at one distance.** At most one melee pack per lane; ranged packs stand at the back of a lane.

### What's in a fight (ST2 a)

- **Normal:** 2–3 packs of 3–5 members.
- **Rare:** one group of 3 tougher enemies, plus a normal pack.
- **Elite:** 1 elite, plus a pack of 3–4.
- **Packs grow with depth** (ST7 a): 2 packs of 3 on early floors, up to 3 packs of 5 by about floor 20.
- Life per member, in benchmark hits: normal 0.7, rare 2, elite 4, boss 20.
- A rare fight is a kind of normal fight node, not a new node type.

### Area (ST3 e)

- **Single** hits 1 member. **Area** hits **every member of a pack**, and **spreads to neighbouring lanes as it grows**.
- Area 1: the target's lane. Area 2: one neighbouring lane too. Area 3: all 3 lanes.
- Melee area reaches distance 0 only, plus ranged packs you've advanced to. Spells and ranged area reach every distance in the lanes they cover.
- Supports and passives can add +1 area. Area 3 is the maximum.

### Damage (ST4 a)

- **Strikes deal about 1.6× Cleave's damage per unit of time.** Leftover damage from a kill is **lost**.
- **Attacks don't lose damage with distance**: an area attack deals **full damage in every lane it covers** (replacing the falloff in ST6 c). A skill can have falloff as **its own effect**, such as Ice Crash.
- **Area spells deal less damage everywhere the larger they are** (ST6 c, LA1 a): **1×** at Area 1, **0.85×** at Area 2 and **0.7×** at Area 3. Large attacks keep full damage.
  - The numbers listed on a skill already include this.
- A spell's reduction comes from its own area. Area added by supports or passives doesn't lower its damage.
- Support: Melee Splash hits the rest of the target's pack. "An additional target" (Savage Strike, Ancestral Cry) means another member, in the same pack first.

### A pack's attack (ST5 a)

- **One action, one small hit per living member**, so killing members lowers its damage.
- A normal member hits for about 2% of your expected life (a full pack of 4: 8%), a rare member for 4%. Elites (12%) and bosses (15%) are unchanged.
- Each hit is evaded, blocked and reduced by armour on its own.
- **Stun on a pack** (SB2 a): each member rolls on its own, and **stunned members don't hit in the pack's next action**. The rest of the pack acts as usual. Bosses keep their rule (elements.md).
- **Chill on a pack** (CH2 a): each member rolls on its own, and **the pack slows by the share of living members chilled**. With 2 of 4 chilled, it's 15% slower. When members die, the share is worked out again.
- **Chill works at once**: it also lengthens the wait the target is already in, so its marker moves back on the timeline. A re-chill restarts the 3 actions without adding more slow. On you, chill is the full 30%.

## Summons (MG3 a)

- **Summons are allies on the timeline**, with their own HP and speed. They last **until the fight ends or they die**, and are gone after it. **Totems last 8 of your turns** (TO6 a). Their strength scales with the skill's level.
- **Every summon, totems included, is placed in front of you or behind you, as you choose when summoning.** In front, it stands at **distance 0** in a lane, and melee enemies there **may attack it instead of you** (their intentions show whom they target). Behind you, it can't be targeted.

## Hits, evasion and crits (NU)

- **Chance to evade** an attack:

  Chance to evade = 1 − (attacker's accuracy × 1.25) / (attacker's accuracy + (defender's evasion × 1/5)^0.9)

  **Clamped between 0% and 95%** (with 0 evasion the formula gives −25%). An evaded attack deals no damage.
- **Evasion only works against attacks**, not spells. An evaded hit can't stun, burn or bleed you.
- **Enemy accuracy and evasion** (WE3 a, WE4 a), bosses included. Accuracy is Path of Exile's; evasion is half of it:

  | Enemy level | Accuracy | Evasion |
  |---|---|---|
  | 1 | 14 | 34 |
  | 10 | 23 | 130 |
  | 20 | 37 | 280 |
  | 30 | 59 | 500 |
  | 50 | 140 | 1,210 |
  | 70 | 314 | 2,540 |

  - Without an accuracy affix, a Vanguard hits about 90% / 80% / 73% of the time on floors 10 / 20 / 30; one good affix brings that close to 100%.
  - A full evasion set without a shield evades about 47–50% of attacks on floors 10–30, before affixes.
- **Base crit chance:** an attack uses its **weapon's** base crit chance; a spell lists its own on the skill. **Unarmed attacks have 0 base crit chance.** "Increased crit chance" multiplies the base (100% increased turns 5% into 10%), up to 100%. While dual wielding, each weapon uses its own ([gear.md](gear.md), WC).
- **Ward** is a pool, like life, that absorbs damage before life. **Max ward is a flat amount from gear** (Machina gear especially), and skills only refill it, never raise it (DF6 d). **It's full at the start of every fight, and recharges 33% per turn once you've gone 2 turns without taking damage** (WE2 a). Damage it absorbs still counts toward the stun chance. **Intelligence raises its maximum.** You have no base ward.
- **Steelskin doesn't give ward.** It stays its own **pool** that absorbs damage until depleted (W12 b, SS1 a), sized by the spell's level, and it's **used up before ward**: Steelskin, then ward, then life.
- **A crit deals 150% damage** by default, raised by **crit damage** (NU5 a).

## Enemies per fight (C5 a)

- **2–3 packs of 3–5** in normal fights, growing with depth (see Packs, replacing 1–4 enemies).
- **Bosses** fight alone or with a few others.

## Defences (DF)

- **Armour** (DF1 a) reduces physical hits: **reduction = armour / (armour + 5 × hit damage)** (AR2 a, replacing 10×), **capped at 90%**. It's strong against many small hits and weak against big boss hits.
  - Armour on bases matches Path of Exile, for every slot (AR1 a, [gear.md](gear.md)). From floor 10 on, a full set **without a shield**, before bonuses, stops about **85%** of a pack member's hit, **45–57%** of an elite's, **40–51%** of a boss's and **22–31%** of a boss's big hit, the most around floor 10.
  - Each hit is reduced on its own, after evasion and block. A crit counts as one bigger hit. Armour doesn't reduce damage over time.
- **Player resistances** (DF2 b) start at 0% and take a **−10% penalty per region beaten**, **down to −60%**. Gear and passives raise them, up to the 75% cap.
  - "Beaten" means you've beaten the region's 10th-floor guardian. The penalty is shown on the character sheet.
- **Recovery after a fight** (HL5 d, replacing DF5 a's 10%): **no life**, and no affix or passive for it (AF4). You heal with flasks and life regeneration. **Life regeneration between fights** (SR3): after each fight you get **5 turns' worth** of it. **Mana refills fully.**

- **When you're stunned** (SR):
  - Your next action comes **100 time later** (SR1 a). **Stun recovery** shortens that: 100 ÷ (1 + recovery). One good affix makes it about 85, five about 53.
  - An enemy hit's **chance to stun you is twice the share of your max life it takes**, after your defences, and a quarter higher for melee hits (SR2 a, Path of Exile's rule). **20% or less counts as zero.**
  - After a stun, you can't be stunned again until you've acted.
  - Enemies keep their own rule: a stunned enemy skips its next action (elements.md).

## Enemy numbers (EN)

- **Character level tracks depth** (EN1 a): about the floor number, so level 30 around floor 30. In MVP 0.1 the last levels (31–35) come from **replaying floors 25–30**.
- **Enemy life** (EN2 a, BF1 a) is measured in **hits from a typical build at that depth**: skill level, supports, passives and affixes together, not a bare skill. A normal pack member has about **0.7 hits** of life, a rare member **2**, an elite **4** and a boss **20** (Packs).
  - That's the bare benchmark hit (gear.md) **× 1.3 at floor 1, × 4 at floor 10, × 7 at floor 20 and × 10 at floor 30**.
  - **Bosses start gently:** the floor 1 boss has **120 life**, growing by the same factor each floor up to floor 10 (about 460 at floor 5).

  | Floor | Normal member | Rare member | Elite (+2 levels) | Boss (+3 levels) |
  |---|---|---|---|---|
  | 1 | 12 | 32 | 78 | 120 |
  | 10 | 70 | 200 | 460 | 2,480 |
  | 20 | 260 | 740 | 1,750 | 9,380 |
  | 30 | 800 | 2,300 | 5,300 | 28,600 |
  | 70 (old numbers) | 1,680 | 4,800 | ~9,600 | ~48,000 |

  - **Floors past 30 keep their old numbers** until after MVP 0.1; they need their own check.

- **Enemy life keeps the same curve past floor 70** (EN5 c), even though skills stop at level 20. The deep floors are meant to need a near-perfect build.
- **Expected life** (LF1 a) means life **with expected gear and passives**: **66 at level 1, 250 at 10, 580 at 20, 1,100 at 30, 2,300 at 50 and 3,500 at 70**, in straight lines between (HL1 a, replacing one straight line). Base life alone is about 894 at level 70.
- **Enemy damage** (EN3 d, raised by ED1 a after the 0.3 playtest): **each enemy type lists its own damage.** As averages, measured against your expected life at that level before your defences:
  - A **full normal pack of 4** deals about **20%** of your life per action (about 13 at floor 1, 50 at floor 10, 220 at floor 30 and 700 at floor 70): **5% per member**, as separate hits. A **rare** member hits for about **9%** (Packs).
  - An **elite** hit is about **18%**.
  - A **boss's** ordinary hit is about **15%**, and its telegraphed big hit about **35%**.
- **Enemy resistances rise with depth** (EN4 c): **0% at level 1, up to 40% at about level 70**, then they **stay at 40%**.
  - They rise in a straight line (about 17% at level 30), equally for Primal, Umbra, Devotion and Machina. Physical damage goes through enemy armour instead.
  - **Enemy armour** (AR3 a) stops the same share of **one typical hit** (as for enemy life) as the resistance at that level, and **+10% for bosses**: armour = 5 × hit × share / (1 − share). Bigger hits lose less, smaller ones more. By floor:

    | Floor | Armour | Boss |
    |---|---|---|
    | 1 | 0 | 0 |
    | 10 | 28 | 88 |
    | 20 | 230 | 490 |
    | 30 | 1,160 | 2,090 |
    | 70 (old numbers) | 8,000 | 12,000 |

  - **No region bonuses**: a region only changes the enemies.
  - Elites and bosses use their own level (floor +2 and +3).
  - **Bosses have natural resistances** (BO1 a): the depth curve **+10%** to every type, except **one signature type** (Primal, Umbra, Devotion or Machina, set for each boss) at **+25%**. The 75% cap applies. **The bonus grows from 0 at floor 1 to its full value at floor 10**, and so does boss armour's +10% (BF2 a). A floor 30 boss has about 29%, and 44% to its signature type; from about level 70, 50% and 65%.

## Fleeing (C6 d)

- You can flee **normal fights only**. **Never elites or bosses.**
- Fleeing **ends the delve**: you're back at the entrance and a new maze rolls. You **keep everything you carry**, the same as going back (C11 a): fleeing is an emergency exit that only works in normal fights.

## HP and recovery (C7 a)

- **HP carries between fights.**
- **You recover no life after a fight** (HL5 d, AF4). You heal with **flasks**, **life regeneration** and **events**, **fully after beating a floor boss** (M12) and **fully at the entrance**.

## Fight length (C8 a)

- A normal fight takes about **4–8 of your actions** (a minute or two).
- **Elites** take longer; **bosses** about **15–25** actions.

## Elements instead of statuses (C9 c)

- Elements such as **fire, cold and lightning** each carry their own effect, shared by you and enemies, in place of a list of statuses.
- **Which elements there are and what each does: [elements.md](elements.md).**
- Defence isn't an element. **Blocking** is passive (W22 a). There's no defend action.
- **Two block chances** (VT13 a): **attack block**, from shields and dual wielding (a base 15% while dual wielding), and **spell block**, from a few nodes and items. Block chance is capped at 75%; some effects raise the cap, **never above 90%**.
  - **Shields give 22–29% attack block by base**, mostly 24–26%, at every item level (IW3 a).
  - "Increased" block multiplies the total of your flat block.
- **A blocked hit deals no damage** (VT12 a, changing W22 a's "much less").

## Death in a fight (C10 a)

- When your HP reaches 0, the delve **ends at once**: you're back at the entrance, the next delve starts at any floor whose boss you've beaten (M7), and you lose what you picked up and didn't equip (Q1).
- No last chance, unless a skill or item gives one.

## Fight details (FR)

Status: **approved** (2026-12-23), FR1–FR6, all a.

**Enemies**

- **Pack size** (FR1 a): 3 members, 4 from floor 9, 5 from floor 17. From 4 up, a pack has a 40% chance to be one smaller.
- **Packs per normal fight:** 2, or 3 from floor 10, where 40% of fights still have only 2.
- **Ranged packs** appear from floor 10, in 40% of normal fights, one at most.
- **Speed:** every enemy acts once per 100 time. Its first action comes at a random 20–100.
- **Hits** vary by 20% either way, and crit 5% of the time for 150% (FR2 a).
- **Totems:** a pack facing a totem placed in front attacks it half the time (FR3 a).
- Enemy lists, moves, ward and guardians: [enemies.md](enemies.md).

**You**

- **Normal attack:** 100% of weapon damage (FR5 a).
- **Wait:** 100 time, offered only when nothing is in reach.
- **Converted damage** (Smite, Infernal Blow, Ice Crash, the Devotion half of Shield Bash) gets increases to both its old and new type (FR4 a).
- **Anger's added damage:** 100% on Exsanguinate, Shield Bash and Meat Hook, 60% on Rage Vortex, 50% on Shock Wave Totem and Flamewood.
- **Buffs:** a buff's turns include the action you take right after it.
- **Stuns:** damage absorbed by Steelskin and Molten Shell counts toward stunning you, like ward. A boss's stun makes you immune for your next 3 actions (EB3 a, enemies.md).
- **Life costs** (FR6 a): Last One Standing can't kill you, and you can't use a skill whose life cost would.
- **Auras** start each fight already on.
