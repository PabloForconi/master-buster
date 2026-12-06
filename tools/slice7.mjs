// Corta la tira de 7 cuadros de la nave en celdas iguales, con el mismo recorte vertical,
// y ubica las toberas (píxeles amarillo-naranja brillantes) de cada cuadro.
import fs from 'node:fs';
import { decode, cropScale } from './slice.mjs';

const [, , file, outDir] = process.argv;
const im = decode(file), N = 7, cw = im.w / N;
const A = (x, y) => im.px[(y * im.w + x) * 4 + 3];
// rango vertical común
let y0 = im.h, y1 = 0;
for (let y = 0; y < im.h; y++) { let n = 0; for (let x = 0; x < im.w; x++) if (A(x, y) > 128) n++; if (n >= 6) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
y0 = Math.max(0, y0 - 4); y1 = Math.min(im.h - 1, y1 + 4);
const meta = [];
for (let i = 0; i < N; i++) {
  const x0 = Math.round(i * cw), x1 = Math.round((i + 1) * cw) - 1;
  const r = cropScale(im, [x0, y0, x1, y1], 256);
  fs.writeFileSync(`${outDir}/nave_${i}.png`, r.png);
  // toberas: brillo amarillo en la mitad inferior
  const pts = [];
  for (let y = Math.round(y0 + (y1 - y0) * .6); y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const p = (y * im.w + x) * 4, R = im.px[p], G = im.px[p + 1], B = im.px[p + 2];
    if (im.px[p + 3] > 200 && R > 230 && G > 140 && G < 235 && B < 90) pts.push([x, y]);
  }
  // separar en 2 grupos por x (k-means simple)
  let c = [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0]))];
  for (let it = 0; it < 10; it++) {
    const g = [[], []]; for (const p of pts) g[Math.abs(p[0] - c[0]) < Math.abs(p[0] - c[1]) ? 0 : 1].push(p);
    c = g.map(q => q.reduce((s, p) => s + p[0], 0) / q.length);
  }
  const bottom = Math.max(...pts.map(p => p[1]));
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, wpx = x1 - x0 + 1;
  // en fracciones del ancho de celda, relativo al centro de la celda
  meta.push({ dx: c.map(v => +((v - cx) / wpx).toFixed(4)), dy: +((bottom - cy) / wpx).toFixed(4), size: [r.w, r.h] });
}
console.log('celda', Math.round(cw) + 'x' + (y1 - y0 + 1));
console.log(JSON.stringify(meta));
