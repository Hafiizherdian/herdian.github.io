"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Bridge } from "./scene";
import type { Spot } from "./content";
import { useBanner } from "./useBanner";

const ASSETS = `${process.env.NODE_ENV === "production" ? "/herdian.github.io" : ""}/game-assets`;
// angka setelah url = titik klik kursor
const CURSOR = `url(${ASSETS}/cursor.png) 22 17, auto`;
const POINTER = `url(${ASSETS}/pointer.png) 26 17, pointer`;

const PAD = [
  { t: "▲", x: 0, y: -1, pos: "col-start-2 row-start-1" },
  { t: "◀", x: -1, y: 0, pos: "col-start-1 row-start-2" },
  { t: "▶", x: 1, y: 0, pos: "col-start-3 row-start-2" },
  { t: "▼", x: 0, y: 1, pos: "col-start-2 row-start-3" },
];

export default function GameShell() {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<Spot | null>(null);
  const [open, setOpen] = useState<Spot | null>(null);
  const bridge = useRef<Bridge>({ pad: { x: 0, y: 0 }, paused: false, near: null, onNear: () => {}, onOpen: () => {}, interact: () => {} });

  const banner = useBanner(`${ASSETS}/banner.png`);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    bridge.current.paused = !!open;
  }, [open]);

  useEffect(() => {
    const b = bridge.current;
    b.onNear = setNear;
    b.onOpen = setOpen;
    let game: import("phaser").Game | undefined;
    let cancelled = false;
    // Phaser hanya bisa jalan di browser
    Promise.all([import("phaser"), import("./scene")]).then(([Phaser, { Town }]) => {
      if (cancelled || !host.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host.current,
        pixelArt: true,
        scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
        physics: { default: "arcade" },
        scene: new Town(b),
      });
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if ((e.key === "e" || e.key === "E" || e.key === "Enter") && !e.repeat && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) b.interact();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      game?.destroy(true);
    };
  }, []);

  // banner versi kecil untuk tombol dan petunjuk
  const small: React.CSSProperties = {
    borderStyle: "solid",
    borderWidth: "17px 21px 28px 25px",
    borderImage: `url(${banner}) 68 84 111 100 fill stretch`,
    imageRendering: "pixelated",
  };

  const move = (x: number, y: number) => () => (bridge.current.pad = { x, y });

  return (
    <div
      className="fixed inset-0 z-[100] bg-black text-white select-none [&_a]:[cursor:var(--pointer)] [&_button]:[cursor:var(--pointer)]"
      style={{ cursor: CURSOR, "--pointer": POINTER } as React.CSSProperties}
    >
      <div ref={host} className="h-full w-full" />

      {banner && (
        <>
          <Link href="/" className="absolute right-2 top-2 text-stone-900" style={small}>
            <span className="-mx-2 -my-2 block text-sm font-bold">Lihat versi biasa</span>
          </Link>
          <p className="absolute left-2 top-2 hidden text-stone-900 md:block" style={small}>
            <span className="-mx-2 -my-2 block text-sm font-bold">Jalan: WASD / panah · Masuk: E</span>
          </p>
        </>
      )}

      <div className="absolute bottom-6 left-4 grid touch-none grid-cols-3 gap-1">
        {PAD.map((d) => (
          <button key={d.t} aria-label={`Jalan ${d.t}`} className={`${d.pos} h-12 w-12 rounded-lg bg-black/60 active:bg-cyan-600`}
            onPointerDown={move(d.x, d.y)} onPointerUp={move(0, 0)} onPointerLeave={move(0, 0)} onPointerCancel={move(0, 0)}
            onContextMenu={(e) => e.preventDefault()}>
            {d.t}
          </button>
        ))}
      </div>

      {near && !open && (
        <button onClick={() => setOpen(near)} className="absolute bottom-10 right-4 rounded-full bg-cyan-500 px-5 py-4 text-sm font-bold text-black">
          Masuk {near.label}
        </button>
      )}

      {open && banner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.title}
          className="absolute inset-x-2 bottom-2 mx-auto flex max-h-[80%] max-w-xl flex-col text-stone-900"
          style={{
            borderStyle: "solid",
            borderWidth: "41px 50px 67px 60px",
            borderImage: `url(${banner}) 68 84 111 100 fill stretch`,
            imageRendering: "pixelated",
          }}
        >
          {/* margin negatif supaya teks memakai bagian kertas di area bingkai */}
          <div className="-mx-5 -my-3 min-h-0 overflow-y-auto">
            <h2 className="mb-3 text-center text-lg font-bold">{open.title}</h2>
            {open.lines.map((l) => (
              <p key={l} className="mb-2 text-sm leading-6">{l}</p>
            ))}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {open.links?.map((a) => (
                <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-cyan-800 underline">{a.text}</a>
              ))}
              <button autoFocus onClick={close} className="ml-auto rounded-md border-2 border-stone-800 px-3 py-1.5 text-sm font-semibold">Tutup (Esc)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}