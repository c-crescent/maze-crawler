# Combat

## Model

- **Real-time with cooldowns.** Each unit has a basic attack and equipped skills, each on its own timer. Agi shortens cooldowns.
- Fights are fully automatic. You shape them beforehand with formation, skills, gear and attribute points.

## Formation

- **Two rows, split freely.** You can put any number of the 4 in front or in back.
- The **front row** takes most enemy attacks and is where melee does full damage.
- The **back row** is attacked less but does reduced melee damage. Ranged attacks and spells work from either row.
- Exact targeting weights and the melee penalty: TBD.

## Skills

- Every unit has an automatic **basic attack**.
- **Skill slots grow with level:** characters start with 1 equipped skill slot, and more open at level milestones up to a maximum (4 as a draft).
- A skill's pool comes from its class and is shaped by the character's god.
- Equipped skills can be changed at camp. Whether they can be changed mid-run is TBD (gear can be).

## HP and attrition

- **HP carries over between fights** and **partly regenerates** after each one. The regen amount scales with Vit and the Quartermaster.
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
- How real-time fights continue in a hidden tab (see [open-questions.md](open-questions.md)).
