export type Spot = {
  id: string;
  label: string;
  talk?: boolean; // true untuk NPC
  x: number; // posisi pintu, dalam tile
  y: number;
  title: string;
  lines: string[];
  links?: { text: string; href: string }[];
};

export const SPOTS: Spot[] = [
  {
    id: "about", label: "Home", x: 5, y: 5,
    title: "Tentang Saya",
    lines: ["Halo! Saya Hafiizh Herdian.", "Lulusan S1 Sistem Informasi Telkom University dengan fokus pada analisis data, pengembangan web, dan AI (Generative AI & Big Data)."],
  },
  {
    id: "experience", label: "Kantor", x: 15, y: 5,
    title: "Pengalaman & Sertifikasi",
    lines: [
      "1. PT. Cakra Guna Karya Nusa, IT Staff (Des 2025 - Sekarang): membuat dashboard internal perusahaan untuk monitoring",
      "2. Telkom Indonesia, Lab ISR (Agu-Sep 2024): model dan pipeline machine learning untuk evaluasi kualitas data.",
      "3. Kimia Farma x Rakamin (Feb-Mar 2024): dashboard penjualan dengan Looker Studio dan SQL di GCP.",
      "4. BNSP Associate Data Scientist (2025).",
      "5. EPrT, Telkom University (2025): skor 520.",
    ],
  },
  {
    id: "projects", label: "Workshop", x: 37, y: 2,
    title: "Proyek",
    lines: [
      "Sistem Pembuatan Soal Otomatis: microservices dengan Gemini 1.5, Express, PostgreSQL, Next.js, Docker.",
      "Dashboard Analitik Penjualan: Google Data Studio, SQL, GCP.",
    ],
    links: [{ text: "Video demo", href: "https://www.youtube.com/watch?v=Y2YqQ2c14RA" }],
  },
  {
    id: "education", label: "Kampus", x: 37, y: 14,
    title: "Pendidikan",
    lines: ["Telkom University, S1 Sistem Informasi (2018-2025), Bandung.", "IPK 3.00/4.0.", "Proyek akhir: web app microservices Sistem Pembuatan Soal Otomatis dengan Generative AI."],
  },
  {
    id: "skills", label: "Gudang Skill", x: 15, y: 14,
    title: "Skill",
    lines: ["Web: React, Next.js, Node.js, TypeScript, REST API.", "Data: SQL, Python, GCP, Looker Studio, ETL.", "Tools: Git, Docker, PostgreSQL."],
  },
  {
    id: "contact", label: "Guild", x: 25, y: 14,
    title: "Hubungi Saya",
    lines: ["Ada yang perlu dibicarakan? hubungi saya ya."],
    links: [
      { text: "Email", href: "mailto:hafiizh.herdian@gmail.com" },
      { text: "LinkedIn", href: "https://www.linkedin.com/in/hafiizh-herdian-89291b2a7" },
      { text: "GitHub", href: "https://github.com/Hafiizherdian" },
    ],
  },
];
