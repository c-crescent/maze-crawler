import Phaser from "phaser";
import { render } from "preact";
import { BootScene } from "../render/BootScene";
import { BuildTag } from "../ui/BuildTag";

const gameRoot = document.getElementById("game");
const uiRoot = document.getElementById("ui");
if (!gameRoot || !uiRoot) {
  throw new Error("index.html is missing #game or #ui");
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: gameRoot,
  backgroundColor: "#111318",
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: "100%",
    height: "100%",
  },
  scene: [BootScene],
});

render(<BuildTag />, uiRoot);
