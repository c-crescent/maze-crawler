# Combat

## Model

- **Real-time with cooldowns.** Each unit has a basic attack and equipped skills, each on its own timer. Only **haste** from gear affixes and skills shortens cooldowns.
- Fights are fully automatic. You shape them beforehand with formation, skills, gear and attribute points.

## Formation

- **Two rows, split freely.** You can put any number of the 4 in front or in back.
- The **front row** takes most enemy attacks and is where melee does full damage.
- The **back row** is attacked less but does reduced melee damage. Ranged attacks and spells work from either row.
- **Changing rows during a fight:** party members normally keep their formation row. Some skills move them (for example, the Wildwalker's Bear and Stag forms), and they stay in the new row until something moves them again.
- **Enemy rows:** enemies also stand in front and back rows. Their casters and archers stand in back. Attacks mostly hit the front row, unless a skill reaches past it (for example, the Wildwalker's Wolf form).
- Exact targeting weights and the melee penalty: TBD.

## Skills

- Every unit has an automatic **basic attack**.

### Skill pools

- Each character's pool has **two halves**:
  - **Class skills**, shared by the class's 4 followers: **6 active and 6 passive**.
  - **God skills**, belonging to that character only: **6 active and 6 passive**.
- **Built-in skills** granted by a gimmick (the Zealot's ignite, the Wildwalker's Return) come on top and don't use slots (see [characters.md](characters.md#gimmicks)).
- **Every skill in the pool is available from the start.** Only the slots limit what's equipped.
- Skills are **fixed**: they have no ranks. They grow only through attributes and gear.

### Slots

- **Active slots** open at levels **1, 5, 15 and 30** (4 at most).
- **Passive slots** are **separate** and open at levels **10, 20 and 40** (3 at most).
- Each new slot of either kind gives a free respec (see [characters.md](characters.md#levels)).

### Design order

- **Class skills** are designed at the full **6 + 6** from the start (36 in total).
- **God skills** were designed as a first set of **3 + 3** per character, then filled out to **6 + 6** (180 skills in total), with part of the fill-out answering enemy mechanics (see [skills.md](skills.md#later)).
- The skills themselves are in [skills.md](skills.md).
- Equipped skills can be changed at camp, and during a run outside fights (see [Changes during a run](#changes-during-a-run)).

## Changes during a run

| Can change | At camp | In the maze, outside fights | During a fight |
|---|---|---|---|
| Party members | ✓ | — | — |
| Gear | ✓ | ✓ | — |
| Equipped skills | ✓ | ✓ | — |
| Formation | ✓ | ✓ | — |
| Attribute points | ✓ (respec, for a cost) | At level-up stops only | — |

- **Opening the Party tab during a run pauses the maze** until you close it. The other tabs (Camp, Codex) don't pause it.
- Changes take effect as soon as you close the Party tab.
- **During a fight**, opening the Party tab pauses the fight too, but the tab is **read-only**. You can look, but you can't change anything until the fight is over.

## HP and attrition

- **HP carries over between fights** and **partly regenerates** after each one. The regen amount scales with Vit and the Quartermaster.
- Vit's regen also gives a **small trickle during fights**.
- **Ward** (from Int) is each character's own shield. It is refilled at the start of each fight and absorbs damage before HP.
- **Armor** reduces physical damage only. **Magic resistance** comes only from gear affixes.
- Rest nodes heal more.
- A run's risk therefore builds up over a run, and a fall is usually the end of a slow decline.

## Falling

- When all 4 are down, the **party falls**. The run ends, the party returns to camp at full HP, and the maze shifts.
- A fall costs only position and the explored map. Pack contents are kept.

## Enemies

- Each **region theme has its own family** of 5–6 enemy types in fixed roles (see [maze.md](maze.md#region-themes)), plus elites and a boss.
- **Elites** get random **modifiers** (for example: hasted, armored, vampiric).
- Enemy stats scale by depth (see [maze.md](maze.md#scaling)).

## Open

- Damage formula, crit and evasion, status effects.
- Hidden tabs are handled by the fixed-step time model (see [README](README.md#time-model)). Cooldowns count in game steps, not browser timers.
