import * as Phaser from "phaser";
import { SPOTS, type Spot } from "./content";
import { addDecor, preloadDecor } from "./decor";
import { buildTerrain, preloadTerrain, rampVelocity, COLS, ROWS } from "./terrain";
import { createNpcs, preloadNpcs } from "./npc";

const T = 64;
const ART_BOTTOM: Record<string, number> = { about: 173, experience: 249, projects: 245, education: 310, skills: 240, contact: 230 };
export const MAP_W = COLS * T;
export const MAP_H = ROWS * T;

export type Bridge = {
  pad: { x: number; y: number }; // tombol sentuh
  paused: boolean;
  near: Spot | null;
  onNear: (s: Spot | null) => void;
  onOpen: (s: Spot) => void;
  interact: () => void;
};

const BASE = process.env.NODE_ENV === "production" ? "/herdian.github.io" : "";

export class Town extends Phaser.Scene {
  private hero!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private npcs!: ReturnType<typeof createNpcs>;

  constructor(private bridge: Bridge) {
    super("town");
  }

  preload() {
    this.load.setPath(`${BASE}/game-assets/`);
    const sheet = (key: string, w: number, h: number) => this.load.spritesheet(key, `${key}.png`, { frameWidth: w, frameHeight: h });
    sheet("idle", 192, 192);
    sheet("run", 192, 192);
    sheet("ground", 64, 64);
    sheet("tree", 192, 256);
    sheet("bush", 128, 128);
    sheet("sheep", 128, 128);
    this.load.image("water", "water.png");
    preloadDecor(this);
    preloadTerrain(this);
    preloadNpcs(this);
    SPOTS.forEach((s) => this.load.image(s.id, `${s.id}.png`));
  }

  create() {
    (["idle", "run", "tree", "bush", "sheep"] as const).forEach((key) => {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key), frameRate: key === "run" ? 10 : 8, repeat: -1 });
    });

    this.add.tileSprite(0, 0, MAP_W, MAP_H, "water").setOrigin(0).setDepth(-4.5);

    // jalan (paket gratis tidak punya tile tanah, jadi digambar)
    // const g = this.add.graphics().setDepth(-1);
    // g.fillStyle(0xd9b77e);
    // g.fillRoundedRect(3 * T, 6 * T, 25 * T, T, 24);
    // g.fillRoundedRect(3 * T, 15 * T, 25 * T, T, 24);
    // g.fillRect(8 * T, 6.5 * T, T, 2.5 * T); // turun menuju tanjakan kiri
    // g.fillRect(10 * T, 9 * T, T, 6.5 * T);
    // g.fillRect(20 * T, 6.5 * T, T, 2.5 * T); // menuju tanjakan kanan
    // [5, 15, 25].forEach((x) => {
    //   g.fillRect(x * T, 5 * T - 8, T, T + 40);
    //   g.fillRect(x * T, 14 * T - 8, T, T + 40);
    // });

    const walls = this.physics.add.staticGroup();
    const solid = (cx: number, bottom: number, w: number, h: number) => {
      const z = this.add.zone(cx, bottom - h / 2, w, h);
      this.physics.add.existing(z, true);
      walls.add(z);
    };

    buildTerrain(this, (x, y, w, h) => solid(x + w / 2, y + h, w, h));

    SPOTS.forEach((s) => {
      const x = s.x * T + T / 2, base = s.y * T;
      const img = this.add.image(x, base, s.id).setOrigin(0.5, 1).setDepth(base);
      img.y += img.height - ART_BOTTOM[s.id]; // buang ruang kosong di bawah gambar
      solid(x, base, img.width - 28, 110);
      this.add
        .text(x, base + 14, s.label, { fontFamily: "monospace", fontSize: "18px", color: "#ffffff", stroke: "#111827", strokeThickness: 5 })
        .setOrigin(0.5, 0)
        .setDepth(MAP_H);
    });

    const prop = (key: string, x: number, y: number, originY: number) =>
      this.add.sprite(x * T, y * T, key).setOrigin(0.5, originY).setDepth(y * T).play({ key, startFrame: Phaser.Math.Between(0, 5) });
    [[1.5, 3], [10, 3], [20, 3.5], [29.3, 3], [1.5, 11], [8.5, 11.5], [11.5, 12], [18, 11], [22.5, 13.3], [29.3, 11], [1.5, 18.8], [10, 18.8], [20.5, 18.8], [29.3, 18.5]].forEach(([x, y]) => {
      prop("tree", x, y, 0.92);
      solid(x * T, y * T, 40, 28);
    });
    [[8, 4], [12, 9.5], [22, 4], [18, 14], [3, 17], [26, 18]].forEach(([x, y]) => prop("bush", x, y, 0.7));
    [[13, 11], [23, 11.2], [23.5, 12.6]].forEach(([x, y]) => prop("sheep", x, y, 0.7));

    this.physics.world.setBounds(24, 24, MAP_W - 48, MAP_H - 48);
    this.hero = this.physics.add.sprite(15.5 * T, 7 * T, "idle").setOrigin(0.5, 0.7);
    this.hero.body.setSize(40, 24).setOffset(76, 112);
    this.hero.setCollideWorldBounds(true);
    this.physics.add.collider(this.hero, walls);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, MAP_W, MAP_H).startFollow(this.hero, true, 0.12, 0.12);

    // peta selalu menutupi layar
    // zoom mengikuti sisi layar terpendek, supaya di HP kamera masih bisa mengikuti karakter
    const fit = () => {
      const { width, height } = this.scale;
      // landscape dibuat lebih jauh karena tinggi layar HP sempit
      const base = width > height
        ? Phaser.Math.Clamp(height / 640, 0.55, 1)
        : Phaser.Math.Clamp(width / 480, 0.65, 1);
      cam.setZoom(Math.max(base, width / MAP_W, height / MAP_H));
    };
    fit();
    this.scale.on("resize", fit);
    this.events.once("destroy", () => this.scale.off("resize", fit));
    this.npcs = createNpcs(this, MAP_H);

    addDecor(this, MAP_W, MAP_H);

    this.keys = this.input.keyboard!.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT", false) as Record<string, Phaser.Input.Keyboard.Key>;
    this.bridge.interact = () => {
      if (this.bridge.near && !this.bridge.paused) this.bridge.onOpen(this.bridge.near);
    };
  }

  update(_time: number, delta: number) {
    const k = this.keys, p = this.bridge.pad;
    let x = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0) || p.x;
    let y = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0) || p.y;
    if (this.bridge.paused) x = y = 0;

    const v = new Phaser.Math.Vector2(x, y).limit(1).scale(260);
    const { x: cx, y: cy } = this.hero.body.center;
    const step = (n: number) => (Math.abs(n) > 0.35 ? Math.sign(n) : 0);
    const ramp = rampVelocity(cx, cy, step(x), step(y), 260);
    this.hero.setVelocity(ramp?.x ?? v.x, ramp?.y ?? v.y);
    if (Math.abs(x) > 0.2) this.hero.setFlipX(x < 0);
    this.hero.anims.play(x || y ? "run" : "idle", true);
    this.hero.setDepth(this.hero.y);

    const npc = this.npcs.update(this.hero, delta);
    const near = SPOTS.find((s) => Phaser.Math.Distance.Between(this.hero.x, this.hero.y, s.x * T + T / 2, s.y * T + 16) < 60) ?? npc;
    if (near !== this.bridge.near) {
      this.bridge.near = near;
      this.bridge.onNear(near);
    }
  }
}