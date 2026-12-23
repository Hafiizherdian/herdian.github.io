import { useEffect, useState } from "react";

// banner.png berisi 9 potongan yang dipisah ruang kosong, jadi dirapatkan dulu.
const COLS = [[28, 100], [192, 64], [320, 84]]; // [x, lebar]
const ROWS = [[60, 68], [192, 64], [320, 111]]; // [y, tinggi]

export function useBanner(src: string) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 248;
      canvas.height = 243;
      const ctx = canvas.getContext("2d")!;
      let dy = 0;
      for (const [y, h] of ROWS) {
        let dx = 0;
        for (const [x, w] of COLS) {
          ctx.drawImage(img, x, y, w, h, dx, dy, w, h);
          dx += w;
        }
        dy += h;
      }
      setUrl(canvas.toDataURL());
    };
    img.src = src;
  }, [src]);
  return url;
}