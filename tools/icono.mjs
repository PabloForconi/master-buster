// Genera los íconos de la app (pantalla de inicio) con la nave roja centrada sobre el fondo espacial.
// Uso: node tools/icono.mjs   → img/icono-180.png, img/icono-192.png, img/icono-512.png
import fs from 'node:fs';
import { decode, encode } from './slice.mjs';

const ship = decode('img/nave_3.png');
// recorte al contenido de la nave
let x0 = ship.w, y0 = ship.h, x1 = 0, y1 = 0;
for (let y = 0; y < ship.h; y++) for (let x = 0; x < ship.w; x++) if (ship.px[(y * ship.w + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const sw = x1 - x0 + 1, sh = y1 - y0 + 1;

// muestra bilineal de la nave (color premultiplicado)
function sample(u, v) {
  const fx = Math.max(0, Math.min(sw - 1.001, u)), fy = Math.max(0, Math.min(sh - 1.001, v));
  const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, o = [0, 0, 0, 0];
  for (const [dx, dy, w] of [[0, 0, (1 - tx) * (1 - ty)], [1, 0, tx * (1 - ty)], [0, 1, (1 - tx) * ty], [1, 1, tx * ty]]) {
    const p = ((y0 + iy + dy) * ship.w + x0 + ix + dx) * 4, a = ship.px[p + 3] / 255;
    o[0] += ship.px[p] * a * w; o[1] += ship.px[p + 1] * a * w; o[2] += ship.px[p + 2] * a * w; o[3] += a * w;
  }
  return o;
}

for (const N of [180, 192, 512]) {
  const px = Buffer.alloc(N * N * 4), SS = 3;
  const scale = (N * .62) / Math.max(sw, sh), ox = (N - sw * scale) / 2, oy = (N - sh * scale) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    // fondo: verde casi negro con un halo menta suave detrás de la nave
    const d = Math.hypot(x / N - .5, y / N - .5);
    const g = Math.max(0, 1 - d / .5) ** 2;
    let r = 2 + 20 * g, gg = 10 + 52 * g, b = 8 + 40 * g;
    // nave con supermuestreo
    let sr = 0, sg = 0, sb = 0, sa = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const s = sample((x + (i + .5) / SS - ox) / scale, (y + (j + .5) / SS - oy) / scale);
      const inside = x + (i + .5) / SS >= ox && x + (i + .5) / SS <= N - ox && y + (j + .5) / SS >= oy && y + (j + .5) / SS <= N - oy;
      if (inside) { sr += s[0]; sg += s[1]; sb += s[2]; sa += s[3]; }
    }
    const n = SS * SS; sr /= n; sg /= n; sb /= n; sa /= n;
    const k = (y * N + x) * 4;
    px[k] = Math.round(sr + r * (1 - sa)); px[k + 1] = Math.round(sg + gg * (1 - sa)); px[k + 2] = Math.round(sb + b * (1 - sa)); px[k + 3] = 255;
  }
  fs.writeFileSync(`img/icono-${N}.png`, encode(N, N, px));
  console.log('img/icono-' + N + '.png');
}
