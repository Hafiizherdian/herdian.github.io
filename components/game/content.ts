export type Spot = {
  id: string;
  label: string;
  x: number; // posisi pintu, dalam tile
  y: number;
  title: string;
  lines: string[];
  links?: { text: string; href: string }[];
};

export const SPOTS: Spot[] = [
  {
    id: "about", label: "Rumah", x: 5, y: 5,
    title: "Tentang Saya",
    lines: ["Halo! Saya Hafiizh Herdian.", "Lulusan S1 Sistem Informasi Telkom University dengan fokus pada analisis data, pengembangan web, dan AI (Generative AI & Big Data)."],
  },
  {
    id: "experience", label: "Kantor", x: 15, y: 5,
    title: "Pengalaman & Sertifikasi",
    lines: [
      "Telkom Indonesia, Lab ISR (Agu-Sep 2024): model dan pipeline machine learning untuk evaluasi kualitas data.",
      "Kimia Farma x Rakamin (Feb-Mar 2024): dashboard penjualan dengan Looker Studio dan SQL di GCP.",
      "BNSP Associate Data Scientist (2025).",
      "EPrT, Telkom University (2025): skor 520.",
    ],
  },
  {
    id: "projects", label: "Bengkel", x: 25, y: 5,
    title: "Proyek",
    lines: [
      "Sistem Pembuatan Soal Otomatis: microservices dengan Gemini 1.5, Express, PostgreSQL, Next.js, Docker.",
      "Dashboard Analitik Penjualan: Google Data Studio, SQL, GCP.",
    ],
    links: [{ text: "Video demo", href: "https://www.youtube.com/watch?v=Y2YqQ2c14RA" }],
  },
  {
    id: "education", label: "Kampus", x: 5, y: 14,
    title: "Pendidikan",
    lines: ["Telkom University, S1 Sistem Informasi (2018-2025), Bandung.", "IPK 3.00/4.0.", "Proyek akhir: web app microservices."],
  },
  {
    id: "skills", label: "Gudang Skill", x: 15, y: 14,
    title: "Kemampuan",
    lines: ["Web: React, Next.js, Node.js, TypeScript, REST API.", "Data: SQL, Python, GCP, Looker Studio, ETL.", "Tools: Git, Docker, PostgreSQL."],
  },
  {
    id: "contact", label: "Kantor Pos", x: 25, y: 14,
    title: "Hubungi Saya",
    lines: ["Ada tawaran kerja atau mau ngobrol? Kirim pesan ya."],
    links: [
      { text: "Email", href: "mailto:hafiizh.herdian@gmail.com" },
      { text: "LinkedIn", href: "https://www.linkedin.com/in/hafiizh-herdian-89291b2a7" },
      { text: "GitHub", href: "https://github.com/Hafiizherdian" },
    ],
  },
];
