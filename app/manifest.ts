import type { MetadataRoute } from "next";

export const dynamic = "force-static"; // wajib untuk output: "export"

const BASE = process.env.NODE_ENV === "production" ? "/herdian.github.io" : "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hafiizh Herdian | Portofolio",
    short_name: "Herdian Portfolio",
    description: "Portofolio interaktif Hafiizh Herdian",
    start_url: `${BASE}/`,
    scope: `${BASE}/`,
    display: "standalone",
    background_color: "#47aba9",
    theme_color: "#47aba9",
    icons: [192, 512].map((n) => ({ src: `${BASE}/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}