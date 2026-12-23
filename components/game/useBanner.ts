import { useEffect, useState } from "react";

// gambar berisi 9 potongan yang dipisah ruang kosong, jadi dirapatkan dulu
type Parts = { cols: number[][]; rows: number[][] }; // [posisi, ukuran]

export const BANNER: Parts = {
  cols: [[28, 100], [192, 64], [320, 84]],
  rows: [[60, 68], [192, 64], [320, 111]],
};
export const SPECIAL: Parts = {
  cols: [[9, 55], [128, 64], [256, 55]],
  rows: [[20, 44], [128, 64], [256, 43]],
};

export function useBanner(src: string, parts: Parts = BANNER) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const { cols, rows } = parts;
      const canvas = document.createElement("canvas");
      canvas.width = cols.reduce((n, [, w]) => n + w, 0);
      canvas.height = rows.reduce((n, [, h]) => n + h, 0);
      const ctx = canvas.getContext("2d")!;
      let dy = 0;
      for (const [y, h] of rows) {
        let dx = 0;
        for (const [x, w] of cols) {
          ctx.drawImage(img, x, y, w, h, dx, dy, w, h);
          dx += w;
        }
        dy += h;
      }
      setUrl(canvas.toDataURL());
    };
    img.src = src;
  }, [src, parts]);
  return url;
}