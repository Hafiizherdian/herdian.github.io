"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Bridge } from "./scene";
import type { Spot } from "./content";
import { useBanner, SPECIAL } from "./useBanner";
import Joystick from "./Joystick";

const ASSETS = `${process.env.NODE_ENV === "production" ? "/herdian.github.io" : ""}/game-assets`;
// angka setelah url = titik klik kursor
const CURSOR = `url(${ASSETS}/cursor.png) 22 17, auto`;
const POINTER = `url(${ASSETS}/pointer.png) 26 17, pointer`;

export default function GameShell({ onSkip }: { onSkip?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<Spot | null>(null);
  const [open, setOpen] = useState<Spot | null>(null);
  const bridge = useRef<Bridge>({ pad: { x: 0, y: 0 }, paused: false, near: null, onNear: () => {}, onOpen: () => {}, interact: () => {} });

  const [asking, setAsking] = useState(!!onSkip); // dialog pilihan mode
  const banner = useBanner(`${ASSETS}/banner.png`);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    bridge.current.paused = !!open || asking;
  }, [open, asking]);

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

  const move = useCallback((x: number, y: number) => {
    bridge.current.pad = { x, y };
  }, []);

  // pakai gambar banner kalau sudah siap, kalau belum pakai warna kertas biasa
  const paper = (width: string): React.CSSProperties => ({
    borderStyle: "solid",
    borderColor: "#c9b58a",
    borderWidth: width,
    imageRendering: "pixelated",
    ...(banner ? { borderImage: `url(${banner}) 68 84 111 100 fill stretch` } : { backgroundColor: "#e3dcae" }),
  });
  const small = paper("17px 21px 28px 25px");
  const special = useBanner(`${ASSETS}/special-paper.png`, SPECIAL);
  const dialog: React.CSSProperties = {
    borderStyle: "solid",
    borderColor: "#e0b565",
    borderWidth: "44px 55px 43px 55px",
    imageRendering: "pixelated",
    ...(special ? { borderImage: `url(${special}) 44 55 43 55 fill stretch` } : { backgroundColor: "#545b68" }),
  };

  return (
    <div
      className="fixed inset-0 top-0 h-dvh z-[100] bg-black text-white select-none [&_a]:[cursor:var(--pointer)] [&_button]:[cursor:var(--pointer)]"
      style={{ cursor: CURSOR, "--pointer": POINTER } as React.CSSProperties}
    >
      <div ref={host} className="h-full w-full touch-none" />

      <Link href="/?mode=biasa" onClick={onSkip} className="absolute right-2 top-2 z-10 text-stone-900" style={small}>
        <span className="-mx-2 -my-2 block text-sm font-bold">Lihat versi biasa</span>
      </Link>
      <p className="absolute left-2 top-2 hidden text-stone-900 md:block" style={small}>
        <span className="-mx-2 -my-2 block text-sm font-bold">Jalan: WASD / panah · Masuk/Bicara: E</span>
      </p>

      <Joystick onMove={move} />

      {asking && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-3">
          <div role="dialog" aria-modal="true" aria-label="Pilih mode" className="w-full max-w-sm text-center text-stone-100" style={dialog}>
            <div className="-mx-5 -my-3">
              <h2 className="mb-2 text-lg font-bold">Selamat datang!</h2>
              <p className="mb-4 text-sm leading-6">Pilih mode tampilan portofolio saya</p>
              <button autoFocus onClick={() => setAsking(false)} className="mb-2 w-full rounded-md border-2 border-amber-300 px-3 py-2 text-sm font-semibold">
                Game
              </button>
              <button onClick={onSkip} className="w-full rounded-md border-2 border-amber-300 px-3 py-2 text-sm font-semibold">
                Biasa
              </button>
            </div>
          </div>
        </div>
      )}

      {near && !open && (
        <button onClick={() => setOpen(near)} className="absolute bottom-10 right-4 z-10 text-amber-100" style={dialog}>
          <span className="-mx-1 -my-1 block px-2 text-sm font-bold">{near.talk ? "Bicara:" : "Masuk"} {near.label}</span>
        </button>
      )}

      {open && (
        // ketuk area gelap di luar kertas untuk menutup
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-black/40 p-2" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            className="relative flex max-h-full w-full max-w-xl flex-col text-stone-100"
            style={dialog}
            onClick={(e) => e.stopPropagation()}
          >
            <button aria-label="Tutup" onClick={close} className="absolute -right-8 -top-7 h-10 w-10 rounded-full border-2 border-amber-300 bg-red-500 text-lg font-bold text-white">
              ✕
            </button>
            {/* margin negatif supaya teks memakai bagian kertas di area bingkai */}
            <div className="-mx-5 -my-3 min-h-0 overflow-y-auto">
              <h2 className="mb-3 text-center text-lg font-bold">{open.title}</h2>
              {open.lines.map((l) => (
                <p key={l} className="mb-2 text-sm leading-6">{l}</p>
              ))}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {open.links?.map((a) => (
                  <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-amber-300 underline">{a.text}</a>
                ))}
                <button autoFocus onClick={close} className="ml-auto rounded-md border-2 border-amber-300 px-3 py-1.5 text-sm font-semibold">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}