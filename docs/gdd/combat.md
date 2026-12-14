# Combat

## Model

- **Real-time with cooldowns.** Each unit has a basic attack and equipped skills, each on its own timer. Only **haste** from gear affixes and skills shortens cooldowns.
- Fights are fully automatic. You shape them beforehand with formation, skills, gear and attribute points.

## Formation

- **Two rows, split freely.** You can put any number of the 4 in front or in back.
- The **front row** takes most enemy attacks and is where melee does full damage.
- The **back row** is attacked less but does reduced melee damage. Ranged attacks and spells work from either row.
- **Enemy rows:** enemies also stand in front and back rows. Their casters and archers stand in back. Attacks mostly hit the front row, unless a skill reaches past it (for example, the Wildwalker's Wolf form).
- Exact targeting weights and the melee penalty: TBD.

## Skills

- Every unit has an automatic **basic attack**.
- **Skill slots grow with level:** characters start with 1 equipped skill slot. More open at levels 5, 15 and 30, for 4 at most.
- A skill's pool comes from its class and is shaped by the character's god.
- **Built-in skills** are the exception: a gimmick can grant a skill that's always available and doesn't use a slot (for example, the Zealot's ignite; see [characters.md](characters.md#gimmicks)).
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

- Each **region theme has its own family** of 4–6 enemy types, plus elites and a boss.
- **Elites** get random **modifiers** (for example: hasted, armored, vampiric).
- Enemy stats scale by depth (see [maze.md](maze.md#scaling)).

## Open

- Damage formula, crit and evasion, status effects.
- Hidden tabs are handled by the fixed-step time model (see [README](README.md#time-model)). Cooldowns count in game steps, not browser timers.
