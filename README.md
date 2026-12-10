# maze-crawler

Design docs live in `docs/` (start with `docs/HANDOFF.md`); the build plan is `docs/TECH.md`.

## Development
Needs Node 22.12+ (`.nvmrc`).

```sh
npm ci            # install the pinned dependencies
npm run dev       # dev server with hot reload
npm run check     # type check (core and app), Biome, tests, build: same as CI
npm run format    # apply Biome fixes and formatting (code only, not Markdown)
```

`src/core/` is pure game rules. Its own tsconfig has no DOM types, and Biome rejects
Phaser, UI imports, `Math.random`, `Date.now`, `new Date`, and `performance.now` there
(`biome/core-no-nondeterminism.grit`).

Every push to `main` runs the checks and deploys to GitHub Pages
(`.github/workflows/deploy.yml`).
