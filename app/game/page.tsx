import type { Metadata } from "next";
import GameShell from "@/components/game/GameShell";

export const metadata: Metadata = { title: "Mode Game | Hafiizh Herdian" };

export default function GamePage() {
  return <GameShell />;
}
