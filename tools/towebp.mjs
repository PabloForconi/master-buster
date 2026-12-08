// Pasa a WebP las imágenes PNG de img/ que usa el juego (pesan unas 6 veces menos y se ven igual) y borra los PNG.
// Los íconos de la app (img/icono-*.png) quedan en PNG: el iPhone los pide así.
// Uso: node tools/towebp.mjs [carpeta=img] [archivo.png ...]   (sin archivos: todos los PNG de la carpeta)
// Es el único script que necesita una librería: sharp (npm i -g sharp, o SHARP=<ruta a node_modules/sharp>).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let sharp;
try { sharp = require(process.env.SHARP || 'sharp'); }
catch { console.error('Falta sharp: npm i -g sharp, o SHARP=<ruta a node_modules/sharp> node tools/towebp.mjs'); process.exit(1); }

const dir = process.argv[2] || 'img';
const only = process.argv.slice(3).map(f => path.basename(f));
const files = fs.readdirSync(dir).filter(f => f.endsWith('.png') && !f.startsWith('icono') && (!only.length || only.includes(f)));
let a = 0, b = 0;
for (const f of files) {
  const src = path.join(dir, f), out = src.replace(/\.png$/, '.webp');
  await sharp(src).webp({ quality: 88, alphaQuality: 100, effort: 6, smartSubsample: true }).toFile(out);
  const s1 = fs.statSync(src).size, s2 = fs.statSync(out).size; a += s1; b += s2;
  fs.unlinkSync(src);
  console.log(f.padEnd(18), (s1 / 1024).toFixed(0).padStart(5), '->', (s2 / 1024).toFixed(0).padStart(4), 'KB');
}
console.log('total', (a / 1024).toFixed(0), '->', (b / 1024).toFixed(0), 'KB');
