import * as Phaser from "phaser";

const T = 64;

// [nama file, lebar frame, tinggi frame, fps (0 = gambar diam)]
const SHEETS: [string, number, number, number][] = [
  ["bush2", 128, 128, 8], ["bush3", 128, 128, 8], ["tree2", 192, 256, 7], ["tree3", 192, 192, 7],
  ["waterrock", 64, 64, 8], ["duck", 32, 32, 4],
  ...[2, 3, 5, 6, 7, 8].map((n): [string, number, number, number] => [`cloud-${n}`, 576, 256, 0]),
  ["rock1", 64, 64, 0], ["rock2", 64, 64, 0], ["stump", 192, 256, 0], ["gold", 128, 128, 0],
  ["cloud1", 576, 256, 0], ["cloud2", 576, 256, 0],
];

export function preloadDecor(scene: Phaser.Scene) {
  SHEETS.forEach(([key, w, h]) => scene.load.spritesheet(key, `${key}.png`, { frameWidth: w, frameHeight: h }));
}

export function addDecor(scene: Phaser.Scene, mapW: number, mapH: number) {
  SHEETS.filter(([, , , fps]) => fps).forEach(([key, , , fps]) =>
    scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(key), frameRate: fps, repeat: -1 }),
  );

  // posisi dalam tile; depth mengikuti y supaya karakter bisa lewat di depan atau belakang
  const put = (key: string, x: number, y: number, originY = 0.7) => {
    const s = scene.add.sprite(x * T, y * T, key).setOrigin(0.5, originY).setDepth(y * T);
    if (scene.anims.exists(key)) s.play({ key, startFrame: Phaser.Math.Between(0, 2) });
    return s;
  };

  // laut di sekeliling pulau
  const sea = 192;
  scene.add.tileSprite(-sea, -sea, mapW + sea * 2, mapH + sea * 2, "water").setOrigin(0).setDepth(-5);
  [[-1.5, 3], [-1, 14], [7, -1.2], [23, -1], [45.3, 7], [45, 16], [12, 21.3], [27, 21]].forEach(([x, y]) => put("waterrock", x, y));

  // hutan kecil dan batu
  [[3.3, 3.2], [27.8, 3.4], [3, 11.8], [27.5, 12]].forEach(([x, y]) => put("tree2", x, y, 0.92));
  [[8, 2.6], [22, 2.4], [7.5, 18.9], [23.5, 19]].forEach(([x, y]) => put("tree3", x, y, 0.9));
  [[12.5, 3.5], [27, 10.6], [2.5, 9], [18, 17.5]].forEach(([x, y]) => put("bush2", x, y));
  [[18.5, 4], [24, 12.5], [7, 13], [13, 18]].forEach(([x, y]) => put("bush3", x, y));
  [[12, 13], [28, 7], [2, 14.5], [17, 11.5]].forEach(([x, y]) => put("rock1", x, y));
  [[21, 8.6], [8, 10.4], [28.2, 14.6]].forEach(([x, y]) => put("rock2", x, y));
  [[23.5, 10.5], [24.5, 11.3]].forEach(([x, y]) => put("stump", x, y, 0.85));
  [[28, 4.6], [28.8, 5.3]].forEach(([x, y]) => put("gold", x, y));

  // bebek berenang
  const duck = put("duck", 4, -0.8).setScale(1.5);
  scene.tweens.add({
    targets: duck, x: 11 * T, duration: 9000, yoyo: true, repeat: -1,
    onYoyo: () => duck.setFlipX(true),
    onRepeat: () => duck.setFlipX(false),
  });

  // bukit timur
  [[30.8, 2], [42.3, 4], [33, 1.5], [42.3, 13], [32, 12], [42, 16]].forEach(([x, y]) => put("tree2", x, y, 0.92));
  [[30.3, 4], [41, 1.5], [34.5, 4.8], [39.5, 13]].forEach(([x, y]) => put("bush3", x, y));
  [[38, 4.7], [36, 12], [31, 18.3]].forEach(([x, y]) => put("rock2", x, y));
  [[39.3, 0.8], [35.6, 0.8]].forEach(([x, y]) => put("gold", x, y));

  // awan melintas: [gambar, baris, detik untuk sekali lewat, posisi awal 0..1]
  const clouds: [string, number, number, number][] = [
    ["cloud1", 2, 80, 0.1], ["cloud-2", 5, 110, 0.5], ["cloud2", 8, 95, 0.8], ["cloud-3", 11, 70, 0.3],
    ["cloud-5", 14, 120, 0.65], ["cloud-6", 17, 90, 0.05], ["cloud-7", 0, 100, 0.4], ["cloud-8", 9, 130, 0.95],
    ["cloud-2", 19, 85, 0.75], ["cloud-5", 3, 105, 0.7],
  ];
  clouds.forEach(([key, row, seconds, start]) => {
    const cloud = scene.add.image(-600, row * T, key).setAlpha(0.4).setDepth(mapH + 10);
    scene.tweens.add({ targets: cloud, x: mapW + 600, duration: seconds * 1000, repeat: -1 }).seek(start * seconds * 1000);
  });

  // kamera boleh sedikit melewati pulau supaya lautnya kelihatan
  scene.cameras.main.setBounds(-128, -128, mapW + 256, mapH + 256);
}