// Corta una hoja de asteroides sueltos (fondo transparente) en un PNG por pieza.
// Agrupa por componentes conexas del alfa (con un margen, para que el brillo del borde quede con su piedra),
// descarta motas y ordena las piezas de chica a grande.
// Uso: node tools/sliceasteroides.mjs <hoja.png> <carpeta> [prefijo] [lado máximo]
import fs from 'node:fs';
import { decode, cropScale } from './slice.mjs';

const [, , file, outDir, pre = 'ast', maxArg = '320'] = process.argv;
const im = decode(file), W = im.w, H = im.h, A = i => im.px[i * 4 + 3];
// máscara gruesa: alfa > 10, engordada 4 px para unir el halo con su piedra
let m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) m[i] = A(i) > 10 ? 1 : 0;
for (let p = 0; p < 4; p++) { const m2 = m.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!m[i] && (m[i - 1] || m[i + 1] || m[i - W] || m[i + W])) m2[i] = 1; } m = m2; }
const lab = new Int32Array(W * H).fill(-1), comps = [], st = [];
for (let i = 0; i < W * H; i++) if (m[i] && lab[i] < 0) {
  const id = comps.length, c = { n: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1 }; lab[i] = id; st.push(i);
  while (st.length) { const j = st.pop(), x = j % W, y = (j / W) | 0; c.n++; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y);
    for (const k of [j - 1, j + 1, j - W, j + W]) if (k >= 0 && k < W * H && m[k] && lab[k] < 0 && Math.abs((k % W) - x) <= 1) { lab[k] = id; st.push(k); } }
  comps.push(c);
}
const big = Math.max(...comps.map(c => c.n)), keep = comps.map((c, id) => ({ ...c, id })).filter(c => c.n > big * .005).sort((a, b) => a.n - b.n);
keep.forEach((c, k) => {
  // sólo los píxeles de esta pieza (los vecinos que caigan en la caja quedan transparentes)
  const bw = c.x1 - c.x0 + 1, bh = c.y1 - c.y0 + 1, px = Buffer.alloc(bw * bh * 4);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = (c.y0 + y) * W + c.x0 + x; if (lab[i] !== c.id) continue; im.px.copy(px, (y * bw + x) * 4, i * 4, i * 4 + 4); }
  const r = cropScale({ w: bw, h: bh, px }, [0, 0, bw - 1, bh - 1], +maxArg);
  fs.writeFileSync(`${outDir}/${pre}_${k}.png`, r.png);
  console.log(`${pre}_${k}`, `${bw}x${bh}`, '->', `${r.w}x${r.h}`);
});
