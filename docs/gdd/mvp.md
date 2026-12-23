# MVP scope

Status: **approved** (2026-12-21). Answers MV1–MV10; the Ravager's focus and paths. Aspect is the term for prestige classes (PC1).

The MVP exists to find out quickly **whether the game is fun**, before building anything else.

## Character

- The first release is **MVP 0.1**.
- **1 class: the Vanguard.** **All work on the Skirmisher and the Adept is ignored until after MVP 0.1.**
- **1 aspect: the Ravager**, the **Primal** blessing from **Artio** (MV1 a).
- **The Ravager's focus:** dealing a lot of damage and taking a lot of damage, scaling **generic damage**.
- **Its two paths**, one designed build each:
  - **Rage:** a generic mechanic called **rage**, a buff that **improves attack damage** and whose **duration refreshes when you attack**.
  - **Pure damage:** **more damage dealt, at the cost of more damage taken**.
- **2 designed builds** (MV2). **Every build has an area component, to hit the adds, and a single-target component, to hit bosses.** Builds differ in **how the power budget is split** between the two, and in their **synergies** with supports and secondary skills. **More skills will be added to the Vanguard's pool** to flesh out the two builds (MV5, MV8); the builds are designed through the Vanguard's skills, the supports and the passive trees, and **the player puts them together themselves**; there's no preset build. **The Ravager is only a skill tree** (MV8): it adds no skills of its own. Its signature mechanic lives in the tree as keystones (MV10 a).

## Maze and levels (MV3 a)

- **Floors 1–30** (3 regions).
- **Levels capped at 35**, so every skill tier unlocks.
- The **Ravager comes at level 20** for the MVP, with **no trial**: the aspect simply **unlocks when you return to the entrance at level 20 or above**.

## What's in and out (MV4)

| In | Out |
|---|---|
| Combat; the Vanguard's skills; **10 supports** (SP1, listed by the designer); gear up to Rare (no Uniques); the bag; the stash; flasks; the skill shop and Gold; floors with bosses | Crafting; more than one character per save; narrative beyond names and short texts; sound; export and import; **the merchant**; **events** |

- Saving stays local.
- **No gear merchant, no events** (MV6 a). The entrance has a **skill shop** (SH1 a) that sells **skills and supports** only, for Gold. **Flasks come only from drops.** Floor nodes are only **fights and elites**, plus the boss. Healing comes only from skills, gear and passives (HL5 d), flasks, the full heal after a boss, and the entrance.
- **Gold is the only currency** (SH1 a, replacing MV7 a's "no currencies"): it drops from fights and is spent only at the skill shop.
  - Gold is **generous**: a floor at matching depth gives enough to buy **about 5 skills or supports**. Prices rise with the tier.
  - Every fight drops Gold, scaled by enemy level (elites ×4, bosses ×15, like XP). Items are equipped, stashed or discarded. Passive refunds are free. Changing god isn't possible, with only one blessing.

## Economy and levels

Status: **approved** (2026-12-23), EC1–EC3, all a. The data is in `src/data/economy.ts`.

- **Prices** for a skill or support, by unlock level 1 / 5 / 10 / 20 / 35: **20 / 27 / 40 / 85 / 180 Gold** (EC1 a).
- **You start with 80 Gold**, enough for the four level 1 skills but not the supports too.
- **Gold drops:** 2.2 per XP unit, ×1.08 per enemy level: about 97 Gold on floor 1, 190 on floor 10, 420 on floor 20 and 900 on floor 30.
- **Levels:** going from 1 to 2 takes 440 XP, then ×1.08 per level.
- **XP comes only from fights you win** (EC2 a). Fleeing or dying gives none.
- **Dying** costs 10% of the XP the current level needs, never below 0. Skills and supports lose nothing. Gold found on this delve is lost; Gold at the entrance is safe.
- **You own one copy of each support** (EC3 a), so it sits in one skill at a time.
- **Skill levels** follow the expected pace (WD4): 3 at floor 10, 6 at 20, 9 at 30.

## Floors and the entrance

Status: **approved** (2026-12-23), MZ1–MZ4, all a.

- **A floor** has 8–10 nodes from start to boss, across 3–4 lanes (MZ1 a, within M2's 8–12).
- **Elites** are 17% of nodes from the third step on, with at least one per floor.
- **One fight node in five is a rare fight**, and **the node shows it** as "Rare fight" (MZ2 a).
- **A new game asks which weapon you hold:** axe, hammer, sceptre or dao (MZ3 a).
- **Passive points** can be spent anywhere outside fights, but taken back only at the entrance (MZ4 a). It's free in MVP 0.1.
- **Reloading the page in a fight** resumes it exactly, so it can't be used to escape.
- **After floor 30**, a short note says this is as deep as the maze goes for now, and you can replay any floor.
