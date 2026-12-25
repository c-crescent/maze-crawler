# Maze Crawler

Started over on 2026-12-21. The design is in [docs/gdd/](docs/gdd/README.md); what comes next is in [docs/roadmap.md](docs/roadmap.md), and where work stands is in [docs/HANDOFF.md](docs/HANDOFF.md).

**Version 0.4** is playable from start to finish: one class, 100 floors with an ending, loot and Uniques, skills as scrolls, crafting, one passive tree, and two gods whose trials you can win. It saves by itself in the browser, holds several characters, and can be copied out and back in.

## Run it

- `npm install` once, then `npm run dev` and open the address it prints. To play on a phone on the same network: `npm run dev -- --host`.
- `npm run build` makes `dist/index.html`, one file that opens in any browser.
- `npm test` checks the rules against the docs, plays 1,500 random fights, and plays whole games: two builds to floor 100, one to floor 70, one to floor 30.

The test tools show in development, in a local file, or with `?test` in the address. They're in Settings: enemy numbers, jump to a floor, and single test fights. In a fight there's an Auto button.

## Where things are

- `src/data/`: every number, skill, support, passive, item, enemy and price. Entries marked `GAP` only serve the test screens.
- `src/rules/`: the fight (`fight.ts`), everything around it (`game.ts`), items, and a bot, with no screen code. The same seed and actions always give the same fight.
- `src/ui/`: the screens.

The previous version, 0.8.1, is archived: its design docs and changelog are in [archive/](archive/README.md), and its code is at commit `4e4e00b` (`git checkout 4e4e00b`).
