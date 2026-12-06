import fs from 'node:fs';
import { decode, cropScale } from './slice.mjs';
const [, , file, outDir] = process.argv;
const im = decode(file); console.log(im.w + 'x' + im.h);
// columnas con algo de alfa (incluye el brillo), cortando por valles
const col = []; for (let x = 0; x < im.w; x++) { let s = 0; for (let y = 0; y < im.h; y++) s += im.px[(y * im.w + x) * 4 + 3]; col.push(s / im.h); }
// tres celdas: buscar los 2 mínimos de alfa entre los tercios
const cut = [0]; for (const f of [1 / 3, 2 / 3]) { let best = -1, bv = 1e9; for (let x = Math.round(im.w * (f - .08)); x < im.w * (f + .08); x++) if (col[x] < bv) { bv = col[x]; best = x; } cut.push(best); } cut.push(im.w);
const names = (process.argv[4] || 'caja_p,caja_s,caja_a').split(',');
for (let i = 0; i < 3; i++) {
  let X0, X1; const x0 = cut[i], x1 = cut[i + 1] - 1; let y0 = im.h, y1 = 0;
  for (let y = 0; y < im.h; y++) for (let x = x0; x <= x1; x++) if (im.px[(y * im.w + x) * 4 + 3] > (process.env.TH||40)) { X0 = Math.min(X0 ?? x, x); X1 = Math.max(X1 ?? x, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const r = cropScale(im, process.env.TH ? [X0, y0, X1, y1] : [x0, y0, x1, y1], 128);
  fs.writeFileSync(`${outDir}/${names[i]}.png`, r.png); console.log(names[i], [x0, y0, x1, y1].join(','), '->', r.w + 'x' + r.h);
}
