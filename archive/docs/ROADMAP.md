# Roadmap

Approved 2026-12-14. Each version is playable and builds on the one before. The design is in [gdd/](gdd/README.md); what each release changed is in [CHANGELOG.md](../CHANGELOG.md).

**Who plays:** every push to `main` deploys to GitHub Pages through a GitHub Actions workflow. Since 0.4 the link is shared publicly for balance feedback.

## Done

| Version | Content |
|---|---|
| **0.1** Vertical slice | Simulation core, the first 4 characters, Lowmere and its Warden, the maze loop, basic gear, a simple camp, versioned saves, tests and the balance runner, deploys to Pages |
| **0.2** Camp and economy | Forge, Quartermaster, Waygate and shortcuts; all 4 shrines and recruit hints; merchants, pack, auto-salvage, respecs, rarity and affixes, uniques; tiers and Wardens |
| **0.3** Roster I, regions I | Wildwalker, Rustmancer, Justiciar; Cinderhall, Hollowmarch |
| **0.4** Roster II, regions II | The last 5 characters (all 12) and the last 3 regions (all 6) |
| **0.5** Maze content | Shrine blessings and offerings, the 20 events, all elite modifiers, the 36 uniques |
| **0.6** UI and quality of life | Codex, catch-up summary, browser notifications, settings (2× speed, decision stops on and off), phone layout |
| **0.7** Balance | Every character within 1.2× of each other's contribution, Wardens evened out, the affix rework, economy and run length tuned |
| **0.8** Narrative design | World, ending, 12 gods, class, region and enemy names, the 12 characters' stories ([narrative.md](gdd/narrative.md)); final names applied in 0.8.0. 0.8.1 named items after their affixes |

## 0.9: Narrative writing (in progress)

- Event and shrine text, region flavor, Codex lore, the beats and the last line (build items in [narrative.md](gdd/narrative.md#build-items-for-09)).
- **Bonds and conflicts** between the characters (bond seeds are on each character's card in narrative.md).
- **Better skill management** (in progress; steps in [HANDOFF.md](HANDOFF.md)).
- **UI review** (in progress; see HANDOFF.md).
- **Changing skills in combat.**
- **Content freeze.**

Tone and how players meet the story: [narrative.md](gdd/narrative.md).

## 1.0: Release

- Final bug fixing and balance.
- Look again at the per-character balance dials from 0.7 (`dmg`, `hp`, `power` in `tuning.hero.characters`): they're character-wide, and `power` stacks with the Mend and summon dials. Consider moving them into specific skills.
- Look again at capped affixes (Damage Reduction, Crit Resistance, Hardy…), which fade at deep tiers.
- Checks that old saves still load.
- Public launch.
