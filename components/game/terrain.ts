import * as Phaser from "phaser";

const T = 64;
export const COLS = 44;
export const ROWS = 20;

// tanjakan samping: kolom, baris atas, arah naik (-1 = ke kiri, 1 = ke kanan)
export const RAMPS = [
  { x: 9, y: 8, up: -1 },
  { x: 19, y: 8, up: 1 },
  { x: 31, y: 5, up: 1 }, // tingkat 2 ke 3
  { x: 40, y: 2, up: -1 }, // tingkat 3 ke 4 (puncak)
  { x: 33, y: 14, up: 1 }, // bukit selatan
];
const isRamp = (x: number, y: number) => RAMPS.some((r) => r.x === x && (y === r.y || y === r.y + 1));

// teluk dan lekukan pantai, plus kolam: [x, y, lebar, tinggi] dalam tile
const WATER = [
  [0, 0, 2, 1], [0, 1, 1, 1], [12, 0, 3, 1], [28, 0, 2, 1],
  [0, 8, 1, 3], [0, 16, 1, 4], [1, 19, 1, 1], [5, 19, 3, 1],
  [13, 19, 5, 1], [15, 18, 2, 1], [24, 19, 3, 1], [29, 19, 2, 1],
  [19, 11, 3, 2], [20, 13, 2, 1],
  [43, 0, 1, 3], [43, 9, 1, 4], [42, 18, 2, 2], [36, 19, 3, 1],
];

// daratan tinggi tambahan: [x, y, lebar, tinggi]
const HILLS = [
  { level: 3, rect: [32, 0, 10, 6] },
  { level: 4, rect: [35, 0, 5, 3] },
  { level: 2, rect: [34, 11, 7, 4] },
];

// baris terbawah daratan tinggi utara di tiap kolom (tepi tebing dibuat naik turun)
const cliffRow = (x: number) => (x >= 9 && x <= 19 ? 7 : 8);

const isLand = (x: number, y: number) =>
  x >= 0 && y >= 0 && x < COLS && y < ROWS && !WATER.some(([wx, wy, w, h]) => x >= wx && x < wx + w && y >= wy && y < wy + h);

// 0 = air, 1 = dataran, 2 ke atas = bukit
export function level(x: number, y: number) {
  if (!isLand(x, y)) return 0;
  let n = y <= cliffRow(x) ? 2 : 1;
  HILLS.forEach(({ level, rect: [hx, hy, w, h] }) => {
    if (x >= hx && x < hx + w && y >= hy && y < hy + h) n = Math.max(n, level);
  });
  return n;
}

const TILESET = ["", "ground", "high", "high3", "high4"];

// pilih potongan tile dari tetangganya
function frame(x: number, y: number, min: number, offset: number) {
  const has = (hx: number, hy: number) => level(hx, hy) >= min;
  const l = has(x - 1, y), r = has(x + 1, y), u = has(x, y - 1), d = has(x, y + 1);
  const col = l && r ? 1 : r ? 0 : l ? 2 : 3;
  const row = u && d ? 1 : d ? 0 : u ? 2 : 3;
  return row * 9 + col + offset;
}

export function preloadTerrain(scene: Phaser.Scene) {
  ["high", "high3", "high4"].forEach((key) => scene.load.spritesheet(key, `${key}.png`, { frameWidth: T, frameHeight: T }));
  scene.load.spritesheet("foam", "foam.png", { frameWidth: 192, frameHeight: 192 });
}

// block(x, y, w, h) menambah dinding; x,y = pojok kiri atas dalam pixel
export function buildTerrain(scene: Phaser.Scene, block: (x: number, y: number, w: number, h: number) => void) {
  if (!scene.anims.exists("foam")) {
    scene.anims.create({ key: "foam", frames: scene.anims.generateFrameNumbers("foam"), frameRate: 10, repeat: -1 });
  }
  const tile = (key: string, x: number, y: number, f: number, depth: number) =>
    scene.add.image(x * T, y * T, key, f).setOrigin(0).setDepth(depth);
  const depth = (n: number) => -2.2 + n * 0.2;

  RAMPS.forEach(({ x, y, up }) => {
    const top = level(x + up, y); // tingkat yang dituju
    const col = up < 0 ? 3 : 0;
    tile(TILESET[top], x, y, 4 * 9 + col, depth(top) + 0.1);
    tile(TILESET[top], x, y + 1, 5 * 9 + col, depth(top) + 0.1);
    block(x * T, y * T - 8, T, 8); // tanjakan hanya bisa dimasuki dari samping
    block(x * T, (y + 2) * T, T, 8);
    block(up > 0 ? x * T - 8 : (x + 1) * T, y * T, 8, T);
  });

  // apakah tepi ke arah (nx, y) adalah mulut tanjakan
  const mouth = (x: number, y: number, nx: number) => RAMPS.some((r) => r.x === nx && r.y === y && r.x + r.up === x);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const n = level(x, y);
      if (!n) {
        block(x * T, y * T, T, T);
        continue;
      }
      const coast = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isLand(x + dx, y + dy));
      if (coast) scene.add.sprite(x * T + T / 2, y * T + T / 2, "foam").setDepth(-4).play("foam");
      tile("ground", x, y, frame(x, y, 1, 0), depth(1));
      for (let k = 2; k <= n; k++) tile(TILESET[k], x, y, frame(x, y, k, 5), depth(k));

      // tepi bukit tidak bisa dilewati
      if (n > 1) {
        if (level(x - 1, y) < n && !mouth(x, y, x - 1)) block(x * T, y * T, 8, T);
        if (level(x + 1, y) < n && !mouth(x, y, x + 1)) block(x * T + T - 8, y * T, 8, T);
        if (level(x, y - 1) < n) block(x * T, y * T, T, 8);
      }

      // dinding tebing tepat di bawah tempat yang lebih tinggi
      const above = level(x, y - 1);
      if (above > n && !isRamp(x, y)) {
        const l = level(x - 1, y - 1) >= above, r = level(x + 1, y - 1) >= above;
        tile(TILESET[above], x, y, 4 * 9 + 5 + (l && r ? 1 : r ? 0 : l ? 2 : 3), depth(n) + 0.15);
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