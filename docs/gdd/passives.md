# Passive trees

> **Changed in 0.3:** every class shares one tree with 32 branches, some notables and keystones moved, and the Ravager's points come at levels 55, 60, 65 and 70. See [0.3/passive-tree.md](0.3/passive-tree.md) and [0.3/trials.md](0.3/trials.md). Effects and older rank values below still hold.

Status: **approved** (2026-12-21): the Ravager's tree (RV1–RV7) and the Vanguard's main tree (VT1–VT13).

## The Ravager's tree (aspect, approved)

- **Points in MVP 0.1** (RV1 a): **1 point at levels 20, 25, 30 and 35**: 4 points.
- **Shape** (RV2): a **starting point in the middle**, with **several branches**, all leading out from it.
- **5 branches** (RV7): **3 with 1 node** and **2 with 2 nodes**, so **7 nodes** for 4 points. The two 2-node branches are the Rage and Pure damage paths.
- **No start node** (RV3 d): the starting point gives nothing; points begin on the branches.
- **Nodes** (written by the designer, RV4 e, RV5 e), with their numbers (RN1–RN7):

| Branch | Node | Effect |
|---|---|---|
| Strike | **Savage Strike** | **Strike** skills hit **an additional target** at distance 0. **+1 target, at full damage** (RN1 a). |
| Rage | **Bloodshot Focus** | **Rage also grants attack speed.** **1% increased attack speed per rage** (20% at 20, RN2 a). |
| Rage | **Last One Standing** (requires Bloodshot Focus) | **Increased rage effect.** You **lose life continuously while raging**. **50% increased rage effect** (1.5% more attack damage per rage, and 1.5% attack speed per rage with Bloodshot Focus); you **lose 0.1% of max life per rage per turn** (2% at 20 rage) (RN3). |
| Pure damage | **One After Another** | **Increased damage taken. More damage.** **10% increased damage taken, 40% more damage** (RN4). |
| Pure damage | **Gore Drinker** (requires One After Another) | Grants **lifesteal**, **some of it instant**. **3% of all damage dealt as lifesteal**, with **25% of it healed instantly** (RN5). The lifesteal cap rises to **20% of max life per turn**. |
| Defence | **Makeshift Armour** | **Less damage taken, scaling with your missing health.** **1% less damage taken per 5% of missing life**, up to **20% less** (RN6 c). |
| Battlecry | **Primal Roar** | **Battlecries last longer.** **+2 turns**, with no change to their cooldowns (RN7 a). |

- **Strikes can hit up to 3 targets** (Savage Strike plus Ancestral Cry), and with **Support: Melee Splash** each hit splashes onto the others, **greatly increasing area damage**. That's intended.
- **Bloodshot Focus's attack speed** helps both builds; that's fine.
- Keystones (the signature mechanic, MV10 a): Last One Standing and Gore Drinker.
- "Raging" means having any rage.
- Attack speed lowers the time cost of attacks on the timeline.
- Lifesteal heals a share of the damage you deal over a few turns; "instant" heals part of it at once.
- "Increased" adds to other increases; "more" multiplies.

## The Vanguard's main tree (approved)

- **Points** (VT1 a): **1 per level from level 2**: **34 points** at MVP 0.1's cap of 35, and 99 at level 100.
- **Free spending is a deliberate design choice**: the player can spend points wherever they like, and **the balance is for them to figure out** (the designer's words). There are no connecting nodes to pay for.
- **Branches** (VT2): each branch has its own starting point and is a group of **rank nodes**: each node takes points **up to a maximum**.
- **Notables and keystones** (VT3 a) need **"free" points** invested in their branch: points not already counted toward another notable or keystone. Example: with 20 points in Melee, you can unlock **2 notables needing 10 each**, or **1 keystone needing 15** (and 5 left over). **A notable or keystone also costs 1 point itself** (VT8 b). **A notable needs 10 free points, a keystone 15.** **A requirement can span branches**, for example 5 in Defences and 10 in Melee.
- **The designer writes the branches, notables and keystones** (VT10 a, replacing VT4 a).
- **Maximum ranks** (VT9 a): **20 per node** in Attributes, **10 per node** in branches 2–7, subject to change. **Battlecry nodes have a low max: 5** (PV3).

| Branch | Rank nodes |
|---|---|
| **1. Attributes** (each node max 20) | +10 Dexterity · +10 Strength · +10 Intelligence · +4 to all attributes (PN2 a) |
| **2. Melee** | Melee physical damage · Melee crit chance · Melee crit damage · Melee attack speed |
| **3. Defences** | Maximum life (flat) · Maximum life (increased) · All resistances · Primal resistance · Umbra resistance · Devotion resistance · Machina resistance (VT11 c: one node each) · Armour · Block chance |
| **4. Battlecry** | Battlecry cooldown rate · Battlecry power |
| **5. One-handed** | Like Melee, for one-handed weapons only |
| **6. Two-handed** | Like Melee, for two-handed weapons only |
| **7. Primal** | Like Melee, for Primal skills; its speed node is **attack speed only** (VT11 c) |

- **Agility is renamed Dexterity, and Intellect is renamed Intelligence.**

### Rank values (PV1–PV3, PN1–PN6)

The values below are **per rank** (per point spent). They sit at about **the average of Path of Exile's small passive nodes** (PN1–PN6, all a, from its 3.30 tree).

| Branch | Value per rank |
|---|---|
| **Melee** (generic) | **Physical damage +11% increased** (PN5 a) · **Crit chance +20% increased** · **Crit damage multiplier +12%** · **Attack speed +4% increased** (PV1) |
| **One-handed** (specific) | **Damage +15% increased** (PN5 a) · **Crit chance +20% increased** · **Crit damage multiplier +13%** · **Attack speed +4% increased** (PN6 a) |
| **Two-handed** (specific) | **Damage +13% increased** (PN5 a) · crit chance, crit damage and attack speed as One-handed (PN6 a) |
| **Primal** | **Primal damage +12% increased** (PN5 a). The rest is generic, like Melee: crit chance +20%, crit damage +12%, attack speed +4%. |
| **Defences** | **Max life +14 (flat)** (PN1 a) · **Max life +5% increased** · **All resistances +4%** · **Primal, Devotion or Machina resistance +13%** · **Umbra resistance +6%** (PN4 a) · **Armour +10% increased** (PN3 a) · **Attack block chance +3%** (PV2) |
| **Battlecry** (max 5 ranks) | **Cooldown recovery +12%** · **Battlecry effect +10% increased** (PV3) |

- PN6 a replaces PV1's rule that weapon nodes are about 1.3× the generic ones.
- **Gaps Claude filled (approved):**
  - For these values, Umbra is compared with Path of Exile's chaos, and Primal, Devotion and Machina with its fire, cold and lightning.
  - Path of Exile has no small node for all attributes; +4 doubles the old +2, in step with the single ones.
  - Nimble, Mighty and Learned stay at +30, now worth 3 ranks instead of 6.
  - Generic crit chance, crit damage and attack speed, increased life, block and both battlecry nodes keep their values, all within about 15% of Path of Exile's.

- **Lifesteal** (PV6 a) heals over your next **3 turns**. Total lifesteal healing per turn is **capped at 10% of max life**.

### Notables

| Branch | Name | Effect |
|---|---|---|
| Attributes | Nimble | +30 Dexterity |
| Attributes | Mighty | +30 Strength |
| Attributes | Learned | +30 Intelligence |
| Defences | Shieldbearer | Increased shield block chance. Flat shield block chance. Increased damage while holding a shield. **30% increased shield block chance, +8% shield block chance, 30% increased damage while holding a shield** (NT1). |
| Defences | Hardy | Regenerates a share of max life per turn. Increased max life. **Regenerate 2% of max life per turn, 15% increased max life** (NT2 a). |
| Battlecry | War Chant | Increased damage for each battlecry effect on you. **15% increased damage per battlecry effect** (NT3 a). |
| Melee | Bloodthirst | Physical attack damage lifesteal. Increased damage while lifestealing. **3% of physical attack damage as lifesteal, 30% increased damage while lifestealing**, and your **lifesteal cap rises to 15% of max life per turn** (NT4 d). |
| Primal | Thunder Maul | Increased Primal damage with sceptres or hammers. Increased accuracy with sceptres or hammers. **30% increased Primal damage and 100% increased accuracy** with sceptres or hammers (NT5 c). |
| Two-handed | Hewer | Increased physical damage with axes. Axes deal more damage over time. **30% increased physical damage with axes; axes deal 30% more damage over time** (NT6). |
| One-handed | Twin Guard | Flat attack block chance while dual wielding. Flat maximum attack block chance. **+12% attack block chance while dual wielding, +3% maximum attack block chance** (IW2 a, replacing NT7's 12% increased). |

- Blocking rules: [combat.md](combat.md) (base 15% attack block while dual wielding; cap 75%).

### Keystones

| Name | Requires | Effect |
|---|---|---|
| Ancestral Host | 10 Battlecry, 5 Defences | **+1 maximum totems.** **You can't deal any damage.** |
| Blood Pact | 10 Defences, 5 Melee | **Removes all mana.** **More maximum life.** **All skills cost life.** **10% more max life**; skills cost **life equal to their mana cost** (support multipliers still apply); auras reserve life instead of mana, and flat reservations become flat life; **mana flasks do nothing** (KS1). Share-reserving auras reserve 50% of max life, like mana. |
| Iron Wall | 15 Defences | **Attack block and spell block chances are doubled**, but **blocked hits deal reduced damage** instead of none (VT12 a, VT13 a). Blocked hits deal **50% of their damage**; the block cap stays at 75% (KS2, IW1 a). A blocked hit still counts as a block, and can still cause bleed or burn, based on the reduced hit. |
| Brute Force | 10 Attributes, 5 Primal | **Strength's bonus damage applies to spells.** Strength's **0.2% increased damage per point** applies to **all spell damage** too, at the full rate (KS3 a). |
| True Aim | 10 Melee, 5 Two-handed | **Your hits can't miss. You can't crit.** |
