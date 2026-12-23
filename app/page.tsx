"use client";

import { useEffect, useState } from "react";
import GameShell from "@/components/game/GameShell";
import Hero from "@/components/Hero"
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Education from "@/components/Education";
import Skills from "@/components/Skills";

export default function Home() {
  const [game, setGame] = useState(true);

  // /?mode=biasa langsung membuka versi biasa
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "biasa") setGame(false);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {game && <GameShell onSkip={() => setGame(false)} />}

      {/* KONTEN UTAMA */}
      <main className="flex-grow">
        <Hero />
        <Experience />
        <Projects />
        <Education />
        <Skills />
      </main>
    </div>
  );
}