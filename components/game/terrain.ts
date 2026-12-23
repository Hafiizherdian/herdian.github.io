import * as Phaser from "phaser";

const T = 64;
const COLS = 31;
const ROWS = 20;

// tanjakan samping: kolom, baris atas, arah naik (-1 = ke kiri, 1 = ke kanan)
const RAMPS = [
  { x: 9, y: 8, up: -1 },
  { x: 19, y: 8, up: 1 },
];
const isRamp = (x: number, y: number) => RAMPS.some((r) => r.x === x && (y === r.y || y === r.y + 1));

// teluk dan lekukan pantai, plus kolam: [x, y, lebar, tinggi] dalam tile
const WATER = [
  [0, 0, 2, 1], [0, 1, 1, 1], [12, 0, 3, 1], [29, 0, 2, 1], [30, 1, 1, 1],
  [0, 8, 1, 3], [30, 7, 1, 3], [0, 16, 1, 4], [1, 19, 1, 1], [5, 19, 3, 1],
  [13, 19, 5, 1], [15, 18, 2, 1], [24, 19, 3, 1], [30, 15, 1, 5], [29, 19, 1, 1],
  [19, 11, 3, 2], [20, 13, 2, 1],
];

// baris terbawah daratan tinggi di tiap kolom (tepi tebing dibuat naik turun)
const cliffRow = (x: number) => (x >= 9 && x <= 19 ? 7 : 8);

const isLand = (x: number, y: number) =>
  x >= 0 && y >= 0 && x < COLS && y < ROWS && !WATER.some(([wx, wy, w, h]) => x >= wx && x < wx + w && y >= wy && y < wy + h);
const isHigh = (x: number, y: number) => isLand(x, y) && y <= cliffRow(x);

// pilih potongan tile dari tetangganya
function frame(x: number, y: number, has: (x: number, y: number) => boolean, offset: number) {
  const l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), d = has(x, y + 1);
  const col = l && r ? 1 : r ? 0 : l ? 2 : 3;
  const row = u && d ? 1 : d ? 0 : u ? 2 : 3;
  return row * 9 + col + offset;
}

export function preloadTerrain(scene: Phaser.Scene) {
  scene.load.spritesheet("high", "high.png", { frameWidth: T, frameHeight: T });
  scene.load.spritesheet("foam", "foam.png", { frameWidth: 192, frameHeight: 192 });
}

// block(x, y, w, h) menambah dinding; x,y = pojok kiri atas dalam pixel
export function buildTerrain(scene: Phaser.Scene, block: (x: number, y: number, w: number, h: number) => void) {
  if (!scene.anims.exists("foam")) {
    scene.anims.create({ key: "foam", frames: scene.anims.generateFrameNumbers("foam"), frameRate: 10, repeat: -1 });
  }
  const tile = (key: string, x: number, y: number, f: number, depth: number) =>
    scene.add.image(x * T, y * T, key, f).setOrigin(0).setDepth(depth);

  RAMPS.forEach(({ x, y, up }) => {
    const col = up < 0 ? 3 : 0;
    tile("high", x, y, 4 * 9 + col, -1.4);
    tile("high", x, y + 1, 5 * 9 + col, -1.4);
    block(x * T, y * T - 8, T, 8); // tanjakan hanya bisa dimasuki dari samping
    block(x * T, (y + 2) * T, T, 8);
  });

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!isLand(x, y)) {
        block(x * T, y * T, T, T);
        continue;
      }
      const coast = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isLand(x + dx, y + dy));
      if (coast) scene.add.sprite(x * T + T / 2, y * T + T / 2, "foam").setDepth(-4).play("foam");
      tile("ground", x, y, frame(x, y, isLand, 0), -2);

      if (isHigh(x, y)) {
        tile("high", x, y, frame(x, y, isHigh, 5), -1.8);
        // tepi kiri, kanan, atas daratan tinggi tidak bisa dilewati
        if (!isHigh(x - 1, y) && !isRamp(x - 1, y)) block(x * T, y * T, 8, T);
        if (!isHigh(x + 1, y) && !isRamp(x + 1, y)) block(x * T + T - 8, y * T, 8, T);
        if (!isHigh(x, y - 1)) block(x * T, y * T, T, 8);
      } else if (isHigh(x, y - 1) && !isRamp(x, y)) {
        // dinding tebing tepat di bawah daratan tinggi
        const l = isHigh(x - 1, y - 1), r = isHigh(x + 1, y - 1);
        tile("high", x, y, 4 * 9 + 5 + (l && r ? 1 : r ? 0 : l ? 2 : 3), -1.6);
        block(x * T, y * T, T, T);
      }
    }
  }
}

// Kecepatan karakter di tanjakan (jalan miring). null kalau tidak sedang di tanjakan.
// cx, cy = titik tengah kaki; x, y = arah input
export function rampVelocity(cx: number, cy: number, x: number, y: number, speed: number) {
  const r = RAMPS.find((r) => cx >= r.x * T && cx <= (r.x + 1) * T && cy >= r.y * T && cy <= (r.y + 2) * T);
  if (!r) return null;
  const dir = x || -y * r.up; // tombol atas/bawah juga bisa dipakai
  const t = (cx - r.x * T) / T; // 0 di sisi kiri, 1 di sisi kanan
  const lineY = (r.y + 0.5 + (r.up < 0 ? t : 1 - t)) * T;
  const vx = dir * speed * Math.SQRT1_2;
  return { x: vx, y: -r.up * vx + (lineY - cy) * 10 };
}