import * as Phaser from "phaser";

const T = 64;

// [nama file, lebar frame, tinggi frame, fps (0 = gambar diam)]
const SHEETS: [string, number, number, number][] = [
  ["bush2", 128, 128, 8], ["bush3", 128, 128, 8], ["tree2", 192, 256, 7], ["tree3", 192, 192, 7],
  ["waterrock", 64, 64, 8], ["duck", 32, 32, 4], 
  ["warrior", 192, 192, 8], ["monk", 192, 192, 7], ["archer", 192, 192, 7], ["courier", 192, 192, 10],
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

  // laut di sekeliling pulau, dengan buih di tepi
  const sea = 192;
  scene.add.tileSprite(-sea, -sea, mapW + sea * 2, mapH + sea * 2, "water").setOrigin(0).setDepth(-5);
//   for (let x = T / 2; x < mapW; x += T) [20, mapH - 20].forEach((y) => scene.add.sprite(x, y, "foam").setDepth(-4).play("foam"));
//   for (let y = T / 2; y < mapH; y += T) [20, mapW - 20].forEach((x) => scene.add.sprite(x, y, "foam").setDepth(-4).play("foam"));
  [[-1.5, 3], [-1, 14], [7, -1.2], [23, -1], [32.3, 7], [32, 17], [12, 21.3], [27, 21]].forEach(([x, y]) => put("waterrock", x, y));

  // hutan kecil dan batu
  [[3.3, 3.2], [27.8, 3.4], [3, 11.8], [27.5, 12]].forEach(([x, y]) => put("tree2", x, y, 0.92));
  [[8, 2.6], [22, 2.4], [7.5, 18.9], [23.5, 19]].forEach(([x, y]) => put("tree3", x, y, 0.9));
  [[12.5, 3.5], [27, 10.6], [2.5, 9], [18, 17.5]].forEach(([x, y]) => put("bush2", x, y));
  [[18.5, 4], [24, 12.5], [7, 13], [13, 18]].forEach(([x, y]) => put("bush3", x, y));
  [[12, 13], [28, 7], [2, 14.5], [17, 11.5]].forEach(([x, y]) => put("rock1", x, y));
  [[21, 8.6], [8, 10.4], [28.2, 14.6]].forEach(([x, y]) => put("rock2", x, y));
  [[23.5, 10.5], [24.5, 11.3]].forEach(([x, y]) => put("stump", x, y, 0.85));
  [[28, 4.6], [28.8, 5.3]].forEach(([x, y]) => put("gold", x, y));

  // penduduk desa
  put("warrior", 18.3, 5.6);
  put("monk", 7.2, 14.6);
  put("archer", 18, 14.4);

  // kurir bolak-balik di jalan bawah
  const courier = put("courier", 19, 15.7);
  scene.tweens.add({
    targets: courier, x: 27 * T, duration: 6000, yoyo: true, repeat: -1, hold: 800, repeatDelay: 800,
    onYoyo: () => courier.setFlipX(true),
    onRepeat: () => courier.setFlipX(false),
  });

  // bebek berenang
  const duck = put("duck", 4, -0.8).setScale(1.5);
  scene.tweens.add({
    targets: duck, x: 11 * T, duration: 9000, yoyo: true, repeat: -1,
    onYoyo: () => duck.setFlipX(true),
    onRepeat: () => duck.setFlipX(false),
  });

  // awan melintas
  [["cloud1", 3], ["cloud2", 11], ["cloud1", 17]].forEach(([key, row], i) => {
    const cloud = scene.add.image(-600, Number(row) * T, String(key)).setAlpha(0.45).setDepth(mapH + 10);
    scene.tweens.add({ targets: cloud, x: mapW + 600, duration: 60000, delay: i * 4000, repeat: -1 })
      .seek((i + 1) * 15000);
  });

  // kamera boleh sedikit melewati pulau supaya lautnya kelihatan
  scene.cameras.main.setBounds(-128, -128, mapW + 256, mapH + 256);
}