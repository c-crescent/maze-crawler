# Roadmap

Approved 2026-12-14. Each version is playable and builds on the one before. Everything uses **placeholder text** until 0.8–0.9, so names and lore stay free to change. The design is in [gdd/](gdd/README.md); the tech in [gdd/tech.md](gdd/tech.md).

**Who plays:** from **0.1**, every push to `main` deploys to GitHub Pages through a **GitHub Actions** workflow, so the designer can test online. Through 0.3 the link is **unadvertised** (a Pages site can be reached by anyone with the URL). From **0.4** (all 12 characters) the link is **shared publicly** for balance feedback.

## 0.1: Vertical slice

- **Simulation core:** fixed steps and catch-up; the damage formula, armor and evasion, targeting, statuses and stacking limits.
- **4 characters** with full class and god skills: Ravager, Pistoleer, Zealot, plus the Obsidian.
- **One region:** the Mire, ending in a Warden.
- **Maze loop:** forks, node types, decision stops, level-ups. Shrine, event, merchant and recruit-hint nodes appear at their normal chances as **stubs marked "Not ready yet"** for testers (they do nothing); they're filled in by 0.2 and 0.5.
- Basic gear drops.
- A simple camp with only the Umbra shrine.
- Saving with export and import, **versioned from day one**.
- Unit tests and the headless balance runner.
- **A GitHub Actions workflow** that runs the tests and deploys to **GitHub Pages** on every push to `main`, for the designer to test online.

## 0.2: Camp and economy

- **Buildings:** Forge, Quartermaster, Waygate (with shortcuts).
- **Recruiting:** all 4 shrines, plus recruit hints.
- **Gear:** merchants, pack and auto-salvage, respecs, rarity and affixes, uniques (system only).
- **Tiers and Warden progression.**

## 0.3: Roster I and regions I

- **3 more characters** (the shrine-level-1 followers): Wildwalker, Rustmancer, Justiciar. 7 in total.
- **2 more regions:** Foundry, Crypt.

## 0.4: Roster II and regions II (public from here)

- **The last 5 characters:** Stalker, Augur, Ironclad, Penitent, Marrow. All 12.
- **The last 3 regions:** Wildwood, Sanctum, Abyss. All 6.
- The link is shared publicly for balance feedback.

## 0.5: Maze content

- Shrine blessings and offerings.
- **The event system** with 20 events (working mechanics, placeholder text).
- All elite modifiers.
- Unique pools for every theme.

## 0.6: UI and quality of life

- **Screens:** Codex, catch-up summary, browser notifications.
- **Settings:** 2× speed, turning decision stops on and off.
- **A layout that works on phones.**

## 0.7: Balance (done, 0.7.0, 2026-12-16)

- The balance runner across all 12 characters and 6 regions.
- Playtests (including the 5-minute first fall), plus public feedback.
- Revise the tuning values.
- Agi characters' damage (R5 a, from 0.3): physical power comes only from Str, so the Agi characters trail the Str ones: the Wildwalker (~7% of party damage), the Penitent (~8%), the Pistoleer (~10–12%) and the Stalker (~13%). Look at all Agi characters together.

## 0.8: Narrative design

**Done (2026-12-16):** all sheets approved and the names applied as 0.8.0.

The GDD's narrative pass: the maze's goal and ending, the gods, final names, backstories, bonds and conflicts.

**Plan (P1–P8 a, P9 c, P10 a, 2026-12-16):**

- **How (P1):** Claude drafts one **sheet** per topic: a short write-up plus lettered questions. Each sheet is reviewed and approved before the next.
- **Order (P2), top-down:**
  1. **World and premise:** what the maze is, why the camp is at its entrance.
  2. **Goal and ending:** fitting a maze with no bottom that reshapes after every run.
  3. **The domains and their gods:** each of the 4 domains (Primal, Machina, Devotion, Umbra) has **several gods**, and **each character gets their own god**, even when they share a domain: 12 gods in all, 3 per domain (designer, 2026-12-16). Who they are and what they want.
  4. **Class names** for the Str, Agi and Int classes.
  5. **Regions:** final names and their place in the world; enemy names.
  6. **The 12 characters:** final subclass names and backstories.
  7. ~~Bonds and conflicts~~ **moved to 0.9** (designer, 2026-12-16).
  8. **Final naming pass** across the GDD and the game.
- **Mechanics (P3):** the story may ask only for small mechanics it needs (an ending trigger, Codex lore entries, camp lines), listed as build items for 0.9. Nothing that changes balance. No bonus for party makeup.
- **Tone (P4):** grim but humane. Dark fantasy in short, dry lines, in the *A Dark Room* style; the horror is in the maze, the warmth in the camp and between the characters.
- **Names (P5):** personal names stay. Open: the 12 subclass names, the 3 class names, region and enemy working names, and 8 new gods.
- **The 4 existing god names (P8 a):** each becomes the god of its domain's first follower: Ravager → Artio, Pistoleer → Ptah, Zealot → Amaterasu, Obsidian → Chernobog. 8 gods are left to name in step 3.
- **Domains (P9 c):** the 4 themes are now called **domains**; each character's own god grants them their domain's gifts. Game and GDD text that calls a theme a "god" (shrines, the character sheet's "Theme (name)") changes in the 0.8.0 naming pass; internal ids stay.
- **Shrines (P10 a):** no mechanical change. Each domain keeps one shrine, shared by its 3 gods; its text says each level calls on the next god.
- **Where (P6):** a new `docs/gdd/narrative.md` holds the story. At the end of 0.8, approved names go into the other GDD files and the game text as a **0.8.0** build; internal ids stay, so saves carry over.
- **What players meet (P7):** light and in the world: Codex entries, region intros, event text and short camp lines. No cutscenes.

## 0.9: Narrative writing

- Event and shrine text, region flavor, Codex lore, the ending.
- **Bonds and conflicts** between the characters (moved from 0.8, designer, 2026-12-16).
- **Better skill management.**
- ~~**Item names.**~~ Done in 0.8.1: items are named after their affixes.
- **Changing skills in combat.**
- **Content freeze.**

## 1.0: Release

- Final bug fixing and balance.
- Look again at the per-character balance dials from 0.7 (`dmg`, `hp`, `power` in `tuning.hero.characters`): they're character-wide, and `power` stacks with the Mend and summon dials. Consider moving them into specific skills.
- Checks that old saves still load.
- Public launch.
