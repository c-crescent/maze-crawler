# Events (for 0.2)

> **Changed in 0.4:** a sixth event, Overreach, from floor 71 ([0.4/past-level-20.md](0.4/past-level-20.md)).

> **Changed in 0.3:** Invasion is designed in [0.3/invasion.md](0.3/invasion.md).

Status: **approved** (2026-12-23), LG1 a, LG2 d (changed), LG3 b, LG4 a, LG5 c, LG6 a, LG7 a, LG8 a. The five events are the designer's. **0.2 has Lockbox, Ritual, Shrine and Gambler; Invasion comes in 0.3** with the first Uniques.

**Events are this game's version of Path of Exile's league mechanics.** Every event is just a fight, modified in some way. The player can always refuse to take part. Events can be added to a rotation later. This replaces M14 a ("a short choice with a risk and a reward").

## The five events (the designer's)

- **Lockbox:** loot of a specific category will drop (targeted loot hunting).
- **Ritual:** after the fight, the player is offered 1 of 5 random items, with better odds for better gear.
- **Shrine:** the player gets a buff that lasts for X more fights of this floor.
- **Invasion:** heavenly creatures that don't appear elsewhere. Once beaten, they drop blueprints. Enough blueprints redeem a Unique of the player's choice; each Unique takes a specific number.
- **Gambler:** the player chooses an equipped item. Either a copy of it drops or it is destroyed.

## Details

- **Lockbox** (LG5 c): each box has **1 fixed category**, shown before you decide: weapon, armour, jewellery, flask or Scraps. It drops 2 items of that category at elite odds, or Scraps worth 2 salvaged Rares, instead of the fight's normal loot.
- **Ritual** (LG6 a): the 5 items use **boss odds** (76% Magic, 24% Rare). You take 1, instead of the fight's normal loot.
- **Shrine** (LG7 a): the buff lasts for **the next 3 fights** after the Shrine's own, the boss included. You see it before you decide. One at random: 30% increased damage; 25% less damage taken; 20% increased attack and cast speed; double flask charges; 3% of max life restored per turn; double item drops.
- **Invasion** (LG1 a, 0.3): its creatures, blueprints and prices get their own sheet.
- **Gambler** (LG8 a): you choose the item before the fight. If you win, **50% each way**. The copy **can't be crafted or gambled**.

## Rules

- **How often** (LG2 d, changed by the designer): **exactly one on every path, never on the first or last step.** The last step is the one just before the boss.
- **Refusing** (LG3 b): you walk past, with no fight and no reward.
- **Difficulty** (LG4 a): like a rare fight, with a rare fight's XP and Gold.

### How one per path works

- Each floor has one **event step**, at a random depth between the second step and the second-to-last. **Every node on that step is an event**, so every path crosses exactly one.
- The nodes on that step are **different events** wherever possible, and each door shows its event's name, and a Lockbox its category. Choosing the door is choosing the event.
- **One event fight per floor.** Once you've won one, the others on the step are gone and you walk past them. Until then you can refuse one, step back and look at another.
- Every floor keeps at least one elite outside the event step.
- **Fleeing** works like in a normal fight: it ends the delve and you keep what you carry. The event pays nothing, and a gambled item is safe. Death follows the normal rules (X8 a).

## Gaps Claude filled while building (approved)

Built 2026-12-23 in `src/data/events.ts` and `src/rules/events.ts`.

- **Walk past** is one button (W). With several events in front of you, it then asks which one you walk past, because each leads on to different fights.
- **You can come back** to an event you walked past by stepping back, until you win one.
- **Lockbox:** belts count as jewellery. Within its category, each kind is as likely as in normal drops. The Scraps are worth 2 salvaged Rares of the floor's level.
- **Ritual** offers gear only, never flasks. Equipping or salvaging an item counts as taking it. You may also take none.
- **Shrine and Gambler fights drop a normal fight's loot** on top. Every event fight can still drop a rare currency, at a normal fight's chance.
- **The Shrine's bonus ends when you go down a floor**, even with fights left ("of this floor").
- **Double item drops** rolls a fight's loot twice, flasks included, but not rare currencies.
- **3% of max life per turn** counts as life regeneration, so it also counts in the 5 turns' worth after a fight.
- **Shrine bonuses add up with flask bonuses.** The 25% less damage taken also counts for burns, bleeds and poison.
- **Gambler:** only worn gear, not flasks. Nothing is picked for you, so a stray key can't stake an item.
- **Rare fights can be fled, like events.** Their door already said so, but the fight didn't allow it.
- **New icons:** a chest, candles, a shrine gate and dice.
