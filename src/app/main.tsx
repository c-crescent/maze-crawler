import Phaser from "phaser";
import { render } from "preact";
import { BattleScene } from "../render/BattleScene";
import { MazeScene } from "../render/MazeScene";
import { App } from "../ui/App";
import { Game } from "./game";

const gameRoot = document.getElementById("game");
const uiRoot = document.getElementById("ui");
if (!gameRoot || !uiRoot) {
  throw new Error("index.html is missing #game or #ui");
}

const ctl = new Game();

// The canvas runs at device pixels and is shown at CSS size (zoom 1/dpr), so
// shapes and text are sharp on phones (TECH.md: text at devicePixelRatio).
const dpr = () => window.devicePixelRatio || 1;
const size = () => ({
  w: Math.max(1, gameRoot.clientWidth),
  h: Math.max(1, gameRoot.clientHeight),
});

const start = size();
const phaser = new Phaser.Game({
  type: Phaser.AUTO,
  parent: gameRoot,
  backgroundColor: "#111318",
  scale: {
    mode: Phaser.Scale.NONE,
    width: start.w * dpr(),
    height: start.h * dpr(),
    zoom: 1 / dpr(),
  },
  callbacks: {
    postBoot: (game) => {
      game.scene.add("maze", new MazeScene(ctl), false);
      game.scene.add("battle", new BattleScene(ctl), false);
      route();
    },
  },
});

const resize = () => {
  const { w, h } = size();
  phaser.scale.setZoom(1 / dpr());
  phaser.scale.resize(w * dpr(), h * dpr());
};
new ResizeObserver(resize).observe(gameRoot);
window.addEventListener("resize", resize);

/** The maze scene, or the battle scene while a battle is on screen. */
let shown: "maze" | "battle" | null = null;
function route(): void {
  const want = ctl.view.get().battle ? "battle" : "maze";
  if (want === shown) return;
  if (shown) phaser.scene.stop(shown);
  phaser.scene.start(want);
  shown = want;
}
ctl.view.subscribe(() => {
  if (shown) route();
});

render(<App ctl={ctl} />, uiRoot);

// The debug menu exists only in the dev build (TECH.md); Pages builds leave it out.
if (import.meta.env.DEV) {
  void import("../debug/DebugMenu").then(({ mountDebugMenu }) => mountDebugMenu(ctl));
}
