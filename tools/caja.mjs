// Recorta una caja suelta (una imagen por caja): borra las motas del brillo de afuera y corta justo al marco.
// Uso: node tools/caja.mjs <entrada.png> <salida.png>
import fs from 'node:fs';
import { decode, cropScale } from './slice.mjs';
const [, , file, outFile] = process.argv;
const im = decode(file), w = im.w, h = im.h, A = i => im.px[i * 4 + 3];
// pieza más grande con alfa alto = el marco con su contenido
const lab = new Int32Array(w * h).fill(-1), sizes = [], st = [];
for (let i = 0; i < w * h; i++) if (A(i) > 200 && lab[i] < 0) {
  const id = sizes.length; let n = 0; lab[i] = id; st.push(i);
  while (st.length) { const j = st.pop(); n++; const x = j % w, y = (j / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (A(k) > 200 && lab[k] < 0) { lab[k] = id; st.push(k); } } }
  sizes.push(n);
}
const big = sizes.indexOf(Math.max(...sizes));
let x0 = w, y0 = h, x1 = 0, y1 = 0;
for (let i = 0; i < w * h; i++) if (lab[i] === big) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
// rellenar huecos interiores: todo lo que está dentro de la caja se conserva; afuera de ella, nada
const px = Buffer.from(im.px);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < x0 || x > x1 || y < y0 || y > y1) px[(y * w + x) * 4 + 3] = 0;
const r = cropScale({ w, h, px }, [x0, y0, x1, y1], 128);
fs.writeFileSync(outFile, r.png); console.log(outFile, (x1 - x0 + 1) + 'x' + (y1 - y0 + 1), '->', r.w + 'x' + r.h);
