# Combat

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
  - **Turning an aura on is instant too**, and an aura **stays on across fights until you turn it off**, so its mana stays reserved (SN0b a).
- A few skills have **cooldowns**, counted in your turns instead of mana. Cooldowns count your own turns, not timeline time.
- The **normal attack** is the only free fallback: a weak attack that costs no mana and is always available, so you can never be stuck without a legal move. It's an attack, so attack speed applies.

## Position (C4, reworked by C12 a)

- **Approach distance:** each **melee enemy** has a distance from you of **2, 1 or 0**. It can attack only at **0**; each action it spends approaching closes one step.
- **Ranged enemies** stay back for the whole fight and attack from there.
- **Your melee** hits only enemies at distance 0. **Ranged attacks and spells** hit everyone.
- **How a fight starts depends on your main skill:** with a ranged attack or a spell, melee enemies start at **2**; with a melee skill, at **0**. A ranged build gets free turns while enemies close in.
- **There's no move action.** Pushing enemies back comes **bundled with damage** on certain skills and supports (**knockback: +1 distance**). **Chill** also slows their approach on the timeline.
- Reaching ranged enemies with melee is a skill's job (for example the Vanguard's Meat Hook).
- **Lanes** (MG2 a): **3 lanes** (left, middle, right). Each enemy has a **lane and a distance**; ranged enemies stand at the back of their lane, and melee enemies approach within their lane. **Adjacent** means the next lane over, at the same distance.

## Summons (MG3 a)

- **Summons are allies on the timeline**, with their own HP and speed. They last **until the fight ends or they die**, and are gone after it. Their strength scales with the skill's level.
- **Every summon, totems included, is placed in front of you or behind you, as you choose when summoning.** In front, it stands at **distance 0** in a lane, and melee enemies there **may attack it instead of you** (their intentions show whom they target). Behind you, it can't be targeted.
- With a summon as your main skill, melee enemies start at distance 2.

## Hits, evasion and crits (NU)

- **Chance to evade** an attack:

  Chance to evade = 1 − (attacker's accuracy × 1.25) / (attacker's accuracy + (defender's evasion × 1/5)^0.9)

  **Clamped between 0% and 95%** (with 0 evasion the formula gives −25%). An evaded attack deals no damage.
- **Evasion only works against attacks**, not spells.
- **Base crit chance:** an attack uses its **weapon's** base crit chance; a spell lists its own on the skill. **Unarmed attacks have 0 base crit chance.**
- **Ward** is a pool, like life, that absorbs damage before life. **Max ward is a flat amount from gear** (Machina gear especially), and **skills only refill it** (DF6 d). **Intelligence raises its maximum.** You have no base ward.
- **Steelskin doesn't give ward.** It stays its own **pool** that absorbs damage until depleted (W12 b, SS1 a), sized by the spell's level, and it's **used up before ward**: Steelskin, then ward, then life.
- **A crit deals 150% damage** by default, raised by **crit damage** (NU5 a).

## Enemies per fight (C5 a)

- **1–4** in normal fights, growing with depth.
- **Bosses** fight alone or with a few others.

## Defences (DF)

- **Armour** (DF1 a) reduces physical hits: **reduction = armour / (armour + 10 × hit damage)**, **capped at 90%**. It's strong against many small hits and weak against big boss hits.
  - A body armour base gives about **20 armour at item level 1** and **600 at item level 70**, the best base in steps like weapons. That's about 30% against a normal hit early and about 18% at floor 70 (against a 280 hit), so armour from passives and skills matters more deep down.
- **Player resistances** (DF2 b) start at 0% and take a **−10% penalty per region beaten**, **down to −60%**. Gear and passives raise them, up to the 75% cap.
  - "Beaten" means you've beaten the region's 10th-floor guardian. The penalty is shown on the character sheet.
- **Recovery after a fight** (DF5 a): **10% of max life**, plus "life recovered after fights" from gear and passives. **Mana refills fully.**

## Enemy numbers (EN)

- **Character level tracks depth** (EN1 a): about the floor number, so level 30 around floor 30. In MVP 0.1 the last levels (31–35) come from **replaying floors 25–30**.
- **Enemy life** (EN2 a) is measured in **benchmark hits**: the damage of a typical spell at the expected skill level for that depth (gear.md). A normal enemy has about **2 hits** of life at its level, an elite **×4** that and a boss **×20**. AoE skills deal less per target, so mixed fights still take 4–8 actions.

  | Floor | Normal | Elite (+2 levels) | Boss (+3 levels) |
  |---|---|---|---|
  | 1 | 25 | ~60 | ~310 |
  | 10 | 50 | ~115 | ~620 |
  | 20 | 105 | ~250 | ~1,340 |
  | 30 | 230 | ~530 | ~2,860 |
  | 70 | 4,800 | ~9,600 | ~48,000 |

- **Enemy life keeps the same curve past floor 70** (EN5 c), even though skills stop at level 20. The deep floors are meant to need a near-perfect build.
- **Expected life** (LF1 a) means life **with expected gear and passives**: **66 at level 1**, rising in a straight line to **3,500 at level 70** (about 514 at level 10 and 1,500 at level 30). Base life alone is about 894 at level 70.
- **Enemy damage** (EN3 d): **each enemy type lists its own damage.** As averages, measured against your expected life at that level before your defences:
  - A **normal** enemy hit is about **8%** of your life (about 5 at floor 1, 41 at floor 10, 121 at floor 30 and 280 at floor 70).
  - An **elite** hit is about **12%**.
  - A **boss's** ordinary hit is about **15%**, and its telegraphed big hit about **35%**.
- **Enemy resistances rise with depth** (EN4 c): **0% at level 1, up to 40% at about level 70**, then they **stay at 40%**.
  - They rise in a straight line (about 17% at level 30), equally for Primal, Umbra, Devotion and Machina. Physical damage goes through enemy armour instead, which comes with the armour numbers later.
  - **No region bonuses**: a region only changes the enemies.
  - Elites and bosses use their own level (floor +2 and +3).

## Fleeing (C6 d)

- You can flee **normal fights only**. **Never elites or bosses.**
- Fleeing **ends the delve**: you're back at the entrance and a new maze rolls. You **keep everything you carry**, the same as going back (C11 a): fleeing is an emergency exit that only works in normal fights.

## HP and recovery (C7 a)

- **HP carries between fights.**
- You recover **a little after each fight**, more with **consumables** and from **events**, **fully after beating a floor boss** (M12) and **fully at the entrance**. How much you recover after a fight depends on your stats (Sheet 2).

## Fight length (C8 a)

- A normal fight takes about **4–8 of your actions** (a minute or two).
- **Elites** take longer; **bosses** about **15–25** actions.

## Elements instead of statuses (C9 c)

- Elements such as **fire, frost and lightning** each carry their own effect, shared by you and enemies, in place of a list of statuses.
- **Which elements there are and what each does: [elements.md](elements.md).**
- Defence isn't an element. **Blocking** is passive (W22 a). There's no defend action.
- **Two block chances** (VT13 a): **attack block**, from shields and dual wielding (a base 15% while dual wielding), and **spell block**, from a few nodes and items. Block chance is capped at 75%; some effects raise the cap.
- **A blocked hit deals no damage** (VT12 a, changing W22 a's "much less").

## Death in a fight (C10 a)

- When your HP reaches 0, the delve **ends at once**: you're back at the entrance, the next delve starts at any floor whose boss you've beaten (M7), and you lose what you picked up and didn't equip (Q1).
- No last chance, unless a skill or item gives one.
