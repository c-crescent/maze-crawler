import Phaser from "phaser";

/** Placeholder scene for build step 1: proves the canvas renders and resizes. */
export class BootScene extends Phaser.Scene {
  private label?: Phaser.GameObjects.Text;
  private box?: Phaser.GameObjects.Rectangle;

  constructor() {
    super("Boot");
  }

  create(): void {
    this.box = this.add.rectangle(0, 0, 160, 160).setStrokeStyle(3, 0x8fb3ff);
    this.label = this.add
      .text(0, 0, "Maze Crawler", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "28px",
        color: "#e8e6e3",
        resolution: window.devicePixelRatio,
      })
      .setOrigin(0.5);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
  }

  private layout(): void {
    const { width, height } = this.scale.gameSize;
    this.box?.setPosition(width / 2, height / 2);
    this.label?.setPosition(width / 2, height / 2 + 120);
  }
}
