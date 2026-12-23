import * as Phaser from "phaser";
import type { Spot } from "./content";
import { COLS, ROWS, RAMPS, level } from "./terrain";

const T = 64;
const SPEED = 70;
const FEET = 10; // jarak posisi sprite di bawah titik tengah kaki

type Def = {
  id: string;
  name: string;
  idle: string;
  run: string;
  start: [number, number]; // tile awal
  lines: string[];
};

const NPCS: Def[] = [
  { id: "guard", name: "Ujang", idle: "warrior", run: "warrior-run", start: [18, 5], lines: ["Selamat datang", "Masuk ke Kantor kalau mau lihat pengalaman kerja."] },
  { id: "monk", name: "Subhan", idle: "monk", run: "monk-run", start: [39, 14], lines: ["Cerita kuliahnya ada di Kampus."] },
  { id: "archer", name: "Hendro", idle: "archer", run: "archer-run", start: [18, 15], lines: ["Skill bisa dilihat di Gudang Skill."] },
  { id: "courier", name: "Asep", idle: "courier-idle", run: "courier", start: [23, 15], lines: ["Mau kirim pesan? Mampir ke Guild."] },
  { id: "explorer", name: "Ibra", idle: "explorer", run: "explorer-run", start: [35, 2], lines: ["Hey!", "Pemandangan dari sini paling bagus."] },
  { id: "shepherd", name: "Saiful", idle: "shepherd", run: "shepherd-run", start: [35, 17], lines: ["Domba-domba saya suka kabur ke timur."] },
];

type Point = { x: number; y: number };
type Link = { to: number; via: Point[] }; // via: titik-titik yang dilewati (pixel)

const id = (x: number, y: number) => y * COLS + x;
const center = (x: number, y: number): Point => ({ x: (x + 0.5) * T, y: (y + 0.5) * T + FEET });

// peta jalan: tile mana tersambung ke mana
function buildGraph(scene: Phaser.Scene) {
  const walkable = (x: number, y: number) =>
    level(x, y) > 0 &&
    !RAMPS.some((r) => r.x === x && (y === r.y || y === r.y + 1)) &&
    // gedung, pohon, dan tebing sudah punya dinding fisik
    scene.physics.overlapRect(x * T + 12, y * T + 20, T - 24, T - 40, false, true).length === 0;

  const open = new Set<number>();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (walkable(x, y)) open.add(id(x, y));

  const graph = new Map<number, Link[]>();
  open.forEach((from) => {
    const x = from % COLS, y = Math.floor(from / COLS);
    const links: Link[] = [];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < COLS && open.has(id(nx, ny)) && level(nx, ny) === level(x, y)) links.push({ to: id(nx, ny), via: [center(nx, ny)] });
    });
    graph.set(from, links);
  });

  // tanjakan menyambungkan dua tingkat
  RAMPS.forEach((r) => {
    const high = id(r.x + r.up, r.y), low = id(r.x - r.up, r.y + 1);
    if (!open.has(high) || !open.has(low)) return;
    const top = { x: (r.x + (r.up > 0 ? 1 : 0)) * T, y: (r.y + 0.5) * T + FEET };
    const bottom = { x: (r.x + (r.up > 0 ? 0 : 1)) * T, y: (r.y + 1.5) * T + FEET };
    graph.get(high)!.push({ to: low, via: [top, bottom, center(r.x - r.up, r.y + 1)] });
    graph.get(low)!.push({ to: high, via: [bottom, top, center(r.x + r.up, r.y)] });
  });

  return graph;
}

// pilih tujuan acak yang bisa dicapai, lalu kembalikan jalurnya
function wander(graph: Map<number, Link[]>, from: number) {
  const prev = new Map<number, { from: number; link: Link }>();
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const link of graph.get(queue[i]) ?? []) {
      if (link.to === from || prev.has(link.to)) continue;
      prev.set(link.to, { from: queue[i], link });
      queue.push(link.to);
    }
  }
  const goal = queue[Math.floor(Math.random() * queue.length)];
  const points: Point[] = [];
  for (let at = goal; at !== from; at = prev.get(at)!.from) points.unshift(...prev.get(at)!.link.via);
  return { goal, points };
}

export function preloadNpcs(scene: Phaser.Scene) {
  NPCS.flatMap((n) => [n.idle, n.run]).forEach((key) => scene.load.spritesheet(key, `${key}.png`, { frameWidth: 192, frameHeight: 192 }));
}

// panggil setelah semua dinding (tebing, gedung, pohon) sudah dibuat
export function createNpcs(scene: Phaser.Scene, labelDepth: number) {
  NPCS.flatMap((n) => [n.idle, n.run]).forEach((key) => {
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(key), frameRate: 8, repeat: -1 });
  });

  const graph = buildGraph(scene);

  const npcs = NPCS.map((def) => {
    const [x, y] = def.start;
    const start = center(x, y);
    const sprite = scene.add.sprite(start.x, start.y, def.idle).setOrigin(0.5, 0.7).play(def.idle);
    const label = scene.add
      .text(0, 0, def.name, { fontFamily: "monospace", fontSize: "15px", color: "#ffffff", stroke: "#111827", strokeThickness: 4 })
      .setOrigin(0.5)
      .setDepth(labelDepth);
    const spot: Spot = { id: def.id, label: def.name, talk: true, x, y, title: def.name, lines: def.lines };
    return { def, sprite, label, spot, at: id(x, y), points: [] as Point[], wait: Math.random() * 2000 };
  });

  return {
    // dipanggil tiap frame; mengembalikan NPC yang sedang dekat dengan pemain
    update(hero: { x: number; y: number }, delta: number): Spot | null {
      let near: Spot | null = null;
      for (const n of npcs) {
        const s = n.sprite;
        const close = Phaser.Math.Distance.Between(hero.x, hero.y, s.x, s.y) < 90;
        let moving = false;
        if (close) {
          near = n.spot;
          s.setFlipX(hero.x < s.x); // menoleh ke pemain
        } else if (n.wait > 0) {
          n.wait -= delta;
        } else if (!n.points.length) {
          const next = wander(graph, n.at);
          n.at = next.goal;
          n.points = next.points;
        } else {
          const to = n.points[0];
          const dist = Phaser.Math.Distance.Between(s.x, s.y, to.x, to.y);
          const move = (SPEED * delta) / 1000;
          if (Math.abs(to.x - s.x) > 1) s.setFlipX(to.x < s.x);
          if (dist <= move) {
            s.setPosition(to.x, to.y);
            n.points.shift();
            if (!n.points.length) n.wait = 1000 + Math.random() * 2000;
          } else {
            s.x += ((to.x - s.x) / dist) * move;
            s.y += ((to.y - s.y) / dist) * move;
          }
          moving = true;
        }
        s.anims.play(moving ? n.def.run : n.def.idle, true);
        s.setDepth(s.y);
        n.label.setPosition(s.x, s.y - 80).setText(close ? "Halo!" : n.def.name);
      }
      return near;
    },
  };
}