"use client";

import { useRef, useState } from "react";

const RADIUS = 44; // jarak geser maksimal knob (px)
const DEAD = 0.2; // geseran kecil diabaikan

export default function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const pointer = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const update = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    let x = (e.clientX - box.left - box.width / 2) / RADIUS;
    let y = (e.clientY - box.top - box.height / 2) / RADIUS;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    setKnob({ x: x * RADIUS, y: y * RADIUS });
    if (len < DEAD) onMove(0, 0);
    else onMove(x, y);
  };

  const release = (e: React.PointerEvent) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      aria-label="Analog untuk berjalan"
      className="absolute bottom-6 left-5 z-10 hidden h-32 w-32 touch-none rounded-full border-2 border-white/60 bg-black/40 [@media(pointer:coarse)]:block"
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => e.pointerId === pointer.current && update(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-white/80 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}