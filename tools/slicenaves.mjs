// Corta una hoja con varias tiras de 7 cuadros de giro de la nave (una tira por fila, una por jugador).
// Limpia las motas sueltas del fondo, corta entre nave y nave por los huecos, y saca todos los cuadros con el mismo
// tamaño y el mismo centro de tira (para que la nave no salte al girar). Imprime la tabla ROLL de cada tira.
// Uso: node tools/slicenaves.mjs <hoja.png> <carpeta> j2,j1 [cuadros] [caja]
//   nombres de las filas de arriba abajo; cuadros por tira (7 por defecto).
//   'caja': centra cada cuadro en su propia caja en vez de repartirlos parejo (para tiras de giro completo,
//   donde las naves de canto son angostas y el espaciado de la hoja no es parejo).
import fs from 'node:fs';
import { decode, cropScale } from './slice.mjs';

const [, , file, outDir, namesArg] = process.argv;
const im = decode(file), N = +(process.argv[5] || 7), BOXC = process.argv[6] === 'caja', names = namesArg.split(',');
const A = (x, y) => im.px[(y * im.w + x) * 4 + 3];

// filas: bandas con alfa, separadas por huecos
const rowHas = []; for (let y = 0; y < im.h; y++) { let n = 0; for (let x = 0; x < im.w; x++) if (A(x, y) > 128) n++; rowHas.push(n >= 6); }
const bands = []; for (let y = 0; y < im.h; y++) if (rowHas[y] && (y === 0 || !rowHas[y - 1])) bands.push([y, y]); else if (rowHas[y]) bands[bands.length - 1][1] = y;
const rows = bands.filter(b => b[1] - b[0] > 40);
if (rows.length !== names.length) throw new Error(`filas encontradas: ${rows.length}, nombres: ${names.length}`);

const out = {};
rows.forEach(([ry0, ry1], ri) => {
  ry0 = Math.max(0, ry0 - 4); ry1 = Math.min(im.h - 1, ry1 + 4);
  const bw = im.w, bh = ry1 - ry0 + 1, a = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) a[y * bw + x] = A(x, ry0 + y);
  // componentes conexas (alfa > 60): las chicas son motas y se borran
  const lab = new Int32Array(bw * bh).fill(-1), sizes = [], st = [];
  for (let i = 0; i < a.length; i++) if (a[i] > 60 && lab[i] < 0) {
    const id = sizes.length; let n = 0; lab[i] = id; st.push(i);
    while (st.length) { const j = st.pop(); n++; const x = j % bw, y = (j / bw) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue; const k = Y * bw + X; if (a[k] > 60 && lab[k] < 0) { lab[k] = id; st.push(k); } } }
    sizes.push(n);
  }
  const big = Math.max(...sizes), keep = sizes.map(n => n >= big * .01);
  // máscara: lo que pertenece a una pieza grande, más su borde suave (alfa bajo) a 3 px
  const mask = new Uint8Array(bw * bh); for (let i = 0; i < a.length; i++) if (lab[i] >= 0 && keep[lab[i]]) mask[i] = 1;
  for (let pass = 0; pass < 3; pass++) { const m2 = mask.slice(); for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) { const i = y * bw + x; if (!mask[i] && a[i] && (mask[i - 1] || mask[i + 1] || mask[i - bw] || mask[i + bw])) m2[i] = 1; } mask.set(m2); }
  // columnas limpias y cortes por los huecos
  const col = new Array(bw).fill(0); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (mask[y * bw + x]) col[x] += a[y * bw + x];
  const cuts = [0]; for (let k = 1; k < N; k++) { const c = bw * k / N; let best = 0, bv = 1e18; for (let x = Math.round(c - bw * .05); x < c + bw * .05; x++) if (col[x] < bv) { bv = col[x]; best = x; } cuts.push(best); } cuts.push(bw);
  // caja de cada nave
  const box = []; for (let i = 0; i < N; i++) { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < bh; y++) for (let x = cuts[i]; x < cuts[i + 1]; x++) if (mask[y * bw + x] && a[y * bw + x] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } box.push([x0, x1, y0, y1]); }
  // centros parejos (ajuste lineal de los centros de caja) y medio ancho que alcance para todas
  const cx = box.map(b => (b[0] + b[1]) / 2), mi = (N - 1) / 2, mc = cx.reduce((s, v) => s + v) / N;
  let num = 0, den = 0; cx.forEach((v, i) => { num += (i - mi) * (v - mc); den += (i - mi) ** 2; }); const step = num / den, C = i => BOXC ? cx[i] : mc + (i - mi) * step;
  const half = Math.ceil(Math.max(...box.map((b, i) => Math.max(C(i) - b[0], b[1] - C(i))))) + 3;
  const fy0 = Math.max(0, Math.min(...box.map(b => b[2])) - 3), fy1 = Math.min(bh - 1, Math.max(...box.map(b => b[3])) + 3);
  const meta = [];
  for (let i = 0; i < N; i++) {
    const fw = 2 * half + 1, fh = fy1 - fy0 + 1, px = Buffer.alloc(fw * fh * 4), X0 = Math.round(C(i)) - half;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const sx = X0 + x, sy = fy0 + y; if (sx < cuts[i] || sx >= cuts[i + 1]) continue;
      const k = sy * bw + sx; if (!mask[k]) continue;
      const s = ((ry0 + sy) * im.w + sx) * 4, o = (y * fw + x) * 4; px[o] = im.px[s]; px[o + 1] = im.px[s + 1]; px[o + 2] = im.px[s + 2]; px[o + 3] = im.px[s + 3];
    }
    const r = cropScale({ w: fw, h: fh, px }, [0, 0, fw - 1, fh - 1], 256);
    fs.writeFileSync(`${outDir}/${names[ri]}_${i}.png`, r.png);
    // toberas: brillo amarillo-naranja en la parte de abajo, en dos grupos
    const pts = []; for (let y = Math.round(fh * .6); y < fh; y++) for (let x = 0; x < fw; x++) { const o = (y * fw + x) * 4; if (px[o + 3] > 200 && px[o] > 230 && px[o + 1] > 140 && px[o + 1] < 235 && px[o + 2] < 90) pts.push([x, y]); }
    let c = [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0]))];
    for (let it = 0; it < 10; it++) { const g = [[], []]; for (const p of pts) g[Math.abs(p[0] - c[0]) < Math.abs(p[0] - c[1]) ? 0 : 1].push(p); c = g.map((q, j) => q.length ? q.reduce((s, p) => s + p[0], 0) / q.length : c[j]); }
    const bottom = Math.max(...pts.map(p => p[1]));
    meta.push({ dx: c.map(v => +((v - fw / 2) / fw).toFixed(4)), dy: +((bottom - fh / 2) / fw).toFixed(4) });
    if (i === 0) console.log(names[ri], 'cuadro', fw + 'x' + fh, '->', r.w + 'x' + r.h);
  }
  out[names[ri]] = meta;
});
console.log(JSON.stringify(out));
