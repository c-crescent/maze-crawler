import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/maze-crawler/",
  oxc: {
    jsx: { runtime: "automatic", importSource: "preact" },
  },
  build: {
    target: "es2022",
    // Phaser alone is ~1.4 MB minified; split later if load time matters.
    chunkSizeWarningLimit: 1600,
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
