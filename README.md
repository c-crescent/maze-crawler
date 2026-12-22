# Maze Crawler

Started over on 2026-12-21. The design is in [docs/gdd/](docs/gdd/README.md); where work stands is in [docs/HANDOFF.md](docs/HANDOFF.md).

So far the game is **fights only**, for testing MVP 0.1's numbers.

## Run it

- `npm install` once, then `npm run dev` and open the address it prints. To play on a phone on the same network: `npm run dev -- --host`.
- `npm run build` makes `dist/index.html`, one file that opens in any browser.
- `npm test` checks the rules against the docs and plays 1,500 random fights.

The test tools (enemy sliders, build test switch, replay codes, all numbers, Auto and Quit) show in development, in a local file, or with `?test` in the address.

## Where things are

- `src/data/`: every number, skill, support, passive and ready-made build. Entries marked `GAP` aren't in the docs.
- `src/rules/`: the fight itself, with no screen code. The same seed and actions always give the same fight.
- `src/ui/`: the screens.

The previous version, 0.8.1, is archived: its design docs and changelog are in [archive/](archive/README.md), and its code is at commit `4e4e00b` (`git checkout 4e4e00b`).
