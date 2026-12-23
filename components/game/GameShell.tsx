"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Bridge } from "./scene";
import type { Spot } from "./content";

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

  const move = (x: number, y: number) => () => (bridge.current.pad = { x, y });

  return (
    <div className="fixed inset-0 z-[100] bg-black text-white select-none">
      <div ref={host} className="h-full w-full" />

      <Link href="/" className="absolute right-3 top-3 rounded-md bg-black/70 px-3 py-2 text-sm">
        Lewati, lihat versi biasa
      </Link>
      <p className="absolute left-3 top-3 hidden rounded-md bg-black/70 px-3 py-2 text-sm md:block">
        Jalan: WASD / panah · Masuk: E
      </p>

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

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.title} className="absolute inset-x-3 bottom-3 mx-auto max-h-[70%] max-w-xl overflow-y-auto rounded-xl border-4 border-cyan-500 bg-gray-950 p-5">
          <h2 className="mb-3 text-xl font-bold text-cyan-400">{open.title}</h2>
          {open.lines.map((l) => (
            <p key={l} className="mb-2 text-sm leading-6">{l}</p>
          ))}
          <div className="mt-4 flex flex-wrap gap-3">
            {open.links?.map((a) => (
              <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer" className="text-sm text-cyan-400 underline">{a.text}</a>
            ))}
            <button autoFocus onClick={close} className="ml-auto rounded-md border border-cyan-500 px-4 py-2 text-sm">Tutup (Esc)</button>
          </div>
        </div>
      )}
    </div>
  );
}
