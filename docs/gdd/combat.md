# Combat

## Model

- **Real-time with cooldowns.** Each unit has a basic attack and equipped skills, each on its own timer. Only **haste** from gear affixes and skills shortens cooldowns (see [Stacking limits](#stacking-limits)).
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
- **Recovery** (Tuning 6, starting values):
  - **After each fight:** heal **10% of max HP + the Vit regen %** (+0.5% per Vit point), plus the Quartermaster bonus.
  - **Rest node:** heal **40%** of max HP.
  - **In-fight trickle:** **a tenth** of the Vit regen % per second.
- A run's risk therefore builds up over a run, and a fall is usually the end of a slow decline.

## Damage formula

Starting values (Tuning 1), to adjust in play. Each hit goes through these steps in order:

1. **Base:** physical = **weapon damage + physical power**. Magic = **magic power** (a focus in the offhand adds magic power).
2. **Skill %:** base × the skill's %. A basic attack is **100%**.
3. **Bonuses:** two pools that multiply together.
   - **The user's** "+X% damage" bonuses (Hunger, Overclock, Alpha…) **add together**.
   - **The target's** "takes +X%" effects (Ill Omen, Mark of Contrition…) **add together**.
4. **Crit:** **×1.5**, and "+crit damage" adds to the 1.5. An **overcrit** applies the crit multiplier **twice** (×2.25 by default).
5. **Mitigation:** armor against physical, **magic resistance against magic**. Both use the same ratio: value / (value + K × depth factor), with the same K.
6. **Variance:** **±10%**.

Example at level 1: 15 Str gives 30 physical power. With a 10-damage weapon, Cleave does (10 + 30) × 120% = **48** to each front-row enemy before armor.

## Armor and evasion

Starting values (Tuning 2), to adjust in play.

- **Depth factor = 1 + 0.5 × (tier − 1)**, the same steps as enemy stats.
- **Armor and magic resistance:** reduction = value / (value + **100** × depth factor). Example: 40 armor gives −29% in tier 1, and 150 armor gives −33% in tier 5.
- **Evasion:** evade chance = evasion rating / (evasion rating + the attacker's accuracy). **No hard cap**; the ratio keeps it below 100%.
  - **Enemy accuracy = 100 × depth factor.**
  - **Party accuracy = 100 × depth factor + Agi (+1 per point) + gear** (an accuracy affix).
  - "+X% evasion rating" effects (Smoke Bomb, Shadow Veil, Hunter's Eye) **multiply the rating**.
  - Example in tier 1: 15 evasion gives 13% evade, 60 gives 38%, and 60 with Smoke Bomb gives 44%.
- Attacks that **can't be evaded** (spells, area attacks, boss slams) skip the evasion roll.

## Targeting

Starting values (Tuning 3), to adjust in play. These apply to **both sides**, for any attack that doesn't name its own target.

- **Weights:** each unit has a weight of **3 in the front row** and **1 in the back row**, and targets are picked at random by weight. Example: with 2 in front and 2 in back, each front-row member takes 37.5% of attacks and each back-row member 12.5%.
- **"Targeted more often"** (Zombie, Iron Sentinel) **doubles** the unit's weight.
- **Ranged attacks and spells** use the same weights. They just don't take the melee penalty.
- **Empty front row:** that side's back row counts as the front row (weight 3, and no melee penalty against it).
- **Taunts** override the weights, and the newest taunt wins (see [skills.md](skills.md)).
- **Back-row melee penalty:** melee **from** the back row deals **−50%** damage. Skills that "reach the back row" refer to the target's row and don't lift this penalty.

## Stacking limits

Starting values (Tuning 4), to adjust in play.

- **Haste** cuts cooldowns directly: cooldown × (1 − net haste), where **net haste = haste − slow**. Net haste is capped at **+75%** (cooldowns at a quarter). Below zero it lengthens cooldowns, at most **doubling** them (net −100%).
- **Enemy "deals less damage" debuffs** (Rot's curse, Dread, Enfeeble…) **add together**, capped at **−50%**.
- **Party "takes less damage" effects** (Last Rites, Hallowed Line, Necrotic Bond…) **add together**, capped at **−75%**.
- **Control on bosses:** after **any stun**, a boss or Warden is **immune to stuns for 8 s**.
- Every gimmick number in [characters.md](characters.md#gimmicks) stays as drafted for the first playable build. The flagged combos (Festering with Deep Curse, Cloak and Dagger with Backstab, Coup de Grâce with Killing Rhythm, Overdrive Core with Reinforced Frame) are kept as they are, except that **Overclock is capped at +50% haste and +50% physical power**, whatever the Pressure and Str.

## Falling

- When all 4 are down, the **party falls**. The run ends, the party returns to camp at full HP, and the maze shifts.
- A fall costs only position and the explored map. Pack contents are kept.

## Enemies

- Each **region theme has its own family** of 5–6 enemy types in fixed roles (see [maze.md](maze.md#region-themes)), plus elites and a boss.
- **Elites** get random **modifiers** (for example: hasted, armored, vampiric).
- Enemy stats scale by depth (see [maze.md](maze.md#scaling)).

## Open

- Status effect rules.
- Hidden tabs are handled by the fixed-step time model (see [README](README.md#time-model)). Cooldowns count in game steps, not browser timers.
