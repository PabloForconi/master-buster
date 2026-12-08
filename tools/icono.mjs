// Genera los íconos de la app (pantalla de inicio): la nave de frente, mitad rosa y mitad azul, sobre un fondo
// espacial como el del juego (nebulosa rosa arriba y celeste abajo, estrellas).
// Uso: node tools/icono.mjs   → img/icono-180.png, img/icono-192.png, img/icono-512.png
// Necesita sharp (como towebp.mjs): npm i -g sharp, o SHARP=<ruta a node_modules/sharp>.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let sharp;
try { sharp = require(process.env.SHARP || 'sharp'); }
catch { console.error('Falta sharp: npm i -g sharp, o SHARP=<ruta a node_modules/sharp> node tools/icono.mjs'); process.exit(1); }

const N = 512, SEED = 7;
// --- ruido (value noise con fbm), determinista ---
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263 + SEED * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const sm = t => t * t * (3 - 2 * t);
function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), tx = sm(x - xi), ty = sm(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty; }
const fbm = (x, y) => { let v = 0, a = .5, f = 1; for (let o = 0; o < 6; o++) { v += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return v; };

// --- fondo ---
const PINK = [255, 45, 140], CYAN = [30, 200, 240], BASE = [7, 5, 15];
const bg = Buffer.alloc(N * N * 3);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const u = x / N, v = y / N;
  const w = fbm(u * 3 + 10, v * 3 + 4), q = fbm(u * 3 + w * 1.6, v * 3 + w * 1.6 + 7);   // nebulosa retorcida
  let n = Math.max(0, q - .38) / .62; n = Math.pow(n, 1.35);
  const t = sm(Math.min(1, Math.max(0, (v - .3) / .4)));                                   // rosa arriba, celeste abajo
  const col = PINK.map((p, i) => p + (CYAN[i] - p) * t);
  const glow = Math.max(0, 1 - Math.hypot(u - .5, v - .52) / .42) ** 2 * .35;               // halo suave detrás de la nave
  const k = (y * N + x) * 3;
  for (let i = 0; i < 3; i++) bg[k + i] = Math.min(255, BASE[i] + col[i] * (n * 1.1 + glow));
}
// estrellas
for (let s = 0; s < 260; s++) {
  const x = hash(s, 1) * N, y = hash(s, 2) * N, b = .35 + .65 * hash(s, 3) ** 3, r = hash(s, 4) < .08 ? 1.6 : .8;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const px = Math.round(x) + dx, py = Math.round(y) + dy; if (px < 0 || py < 0 || px >= N || py >= N) continue;
    const a = Math.max(0, 1 - Math.hypot(px - x, py - y) / r) * b, k = (py * N + px) * 3;
    for (let i = 0; i < 3; i++) bg[k + i] = Math.min(255, bg[k + i] + (232 - bg[k + i]) * a);
  }
}

// --- nave: mitad rosa (como es) y mitad azul (el mismo giro de color que la nave azul del juego) ---
const HUE = -110, A = HUE * Math.PI / 180, C = Math.cos(A), S = Math.sin(A);
const M = [.213 + C * .787 - S * .213, .715 - C * .715 - S * .715, .072 - C * .072 + S * .928,
  .213 - C * .213 + S * .143, .715 + C * .285 + S * .140, .072 - C * .072 - S * .283,
  .213 - C * .213 - S * .787, .715 - C * .715 + S * .715, .072 + C * .928 + S * .072];
const ship = await sharp('img/j3_0.webp').trim().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: sw, height: sh } = ship.info, sp = ship.data, cl = v => v < 0 ? 0 : v > 255 ? 255 : v;
for (let y = 0; y < sh; y++) for (let x = Math.ceil(sw / 2); x < sw; x++) {   // mitad derecha → azul
  const k = (y * sw + x) * 4, r = sp[k], g = sp[k + 1], b = sp[k + 2];
  if (r > 150 && r > b * 1.6 && g > b * 1.1) continue;   // el fuego del motor queda naranja en las dos mitades
  sp[k] = cl(M[0] * r + M[1] * g + M[2] * b); sp[k + 1] = cl(M[3] * r + M[4] * g + M[5] * b); sp[k + 2] = cl(M[6] * r + M[7] * g + M[8] * b);
}
const SW = Math.round(N * .68), SH = Math.round(SW * sh / sw);
const shipImg = await sharp(sp, { raw: { width: sw, height: sh, channels: 4 } }).resize(SW, SH, { kernel: 'lanczos3' }).png().toBuffer();
const icon = await sharp(bg, { raw: { width: N, height: N, channels: 3 } })
  .composite([{ input: shipImg, left: Math.round((N - SW) / 2), top: Math.round((N - SH) / 2 + N * .02) }]).png().toBuffer();
for (const n of [180, 192, 512]) {
  await sharp(icon).resize(n, n, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(`img/icono-${n}.png`);
  console.log(`img/icono-${n}.png`);
}
