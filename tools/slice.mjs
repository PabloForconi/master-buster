// Recorta piezas separadas por columnas transparentes, las achica (promedio por área) y las guarda como PNG RGBA.
import fs from 'node:fs';
import zlib from 'node:zlib';

function decode(file) {
  const b = fs.readFileSync(file);
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  if (b[25] !== 6 || b[24] !== 8) throw new Error('se esperaba RGBA 8 bits: ' + file);
  const idat = []; let p = 8;
  while (p < b.length) { const len = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8); if (t === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + len)); p += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), st = w * 4 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * st];
    for (let x = 0; x < w * 4; x++) {
      const r = raw[y * st + 1 + x], a = x >= 4 ? px[y * w * 4 + x - 4] : 0, u = y ? px[(y - 1) * w * 4 + x] : 0, c = (x >= 4 && y) ? px[(y - 1) * w * 4 + x - 4] : 0;
      let v;
      if (ft === 0) v = r; else if (ft === 1) v = r + a; else if (ft === 2) v = r + u; else if (ft === 3) v = r + ((a + u) >> 1);
      else { const pp = a + u - c, pa = Math.abs(pp - a), pb = Math.abs(pp - u), pc = Math.abs(pp - c); v = r + (pa <= pb && pa <= pc ? a : pb <= pc ? u : c); }
      px[y * w * 4 + x] = v & 255;
    }
  }
  return { w, h, px };
}
function crc32(buf) { let crc = ~0; for (const byte of buf) { let c = (crc ^ byte) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); }
function encode(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const A = (im, x, y) => im.px[(y * im.w + x) * 4 + 3];
function pieces(im, minGap) {
  const cols = []; for (let x = 0; x < im.w; x++) { let on = 0; for (let y = 0; y < im.h; y++) if (A(im, x, y) > 128) { on++; if (on > 3) break; } cols.push(on > 3); }
  const segs = []; let s = -1, gap = 0;
  for (let x = 0; x <= im.w; x++) {
    const on = x < im.w && cols[x];
    if (on) { if (s < 0) s = x; gap = 0; } else if (s >= 0) { gap++; if (gap >= minGap || x === im.w) { segs.push([s, x - gap]); s = -1; gap = 0; } }
  }
  return segs.map(([x0, x1]) => {
    // filas con al menos 4 px opacos dentro del segmento (ignora motas sueltas)
    let y0 = -1, y1 = -1;
    for (let y = 0; y < im.h; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (A(im, x, y) > 128) n++; if (n >= 4) { if (y0 < 0) y0 = y; y1 = y; } }
    const pad = 4; return [Math.max(0, x0 - pad), Math.max(0, y0 - pad), Math.min(im.w - 1, x1 + pad), Math.min(im.h - 1, y1 + pad)];
  });
}
function cropScale(im, [x0, y0, x1, y1], maxDim) {
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, f = Math.max(1, Math.ceil(Math.max(cw, ch) / maxDim));
  const w = Math.ceil(cw / f), h = Math.ceil(ch / f), out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let yy = 0; yy < f; yy++) for (let xx = 0; xx < f; xx++) {
      const sx = x0 + x * f + xx, sy = y0 + y * f + yy; if (sx > x1 || sy > y1) continue;
      const i = (sy * im.w + sx) * 4, al = im.px[i + 3]; r += im.px[i] * al; g += im.px[i + 1] * al; b += im.px[i + 2] * al; a += al; n++;
    }
    const o = (y * w + x) * 4; if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; } out[o + 3] = a / n;
  }
  return { w, h, png: encode(w, h, out), box: [x0, y0, x1, y1], f };
}

export { decode, encode, cropScale };
import { pathToFileURL } from 'node:url';
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
function main() {
const [, , dir, outDir] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const jobs = [
  ['75e83618-image.png', ['nave']],
  ['30e7612e-image.png', ['basico', 'kamikaze', 'tirador', 'tanque']],
  ['61658c61-image.png', ['nuevo1', 'nuevo2']],
];
for (const [file, names] of jobs) {
  const im = decode(`${dir}/${file}`);
  const ps = pieces(im, 12);
  console.log(file, im.w + 'x' + im.h, 'piezas:', ps.length);
  ps.forEach((box, i) => {
    const r = cropScale(im, box, 256), name = names[i] || `extra${i}`;
    fs.writeFileSync(`${outDir}/${name}.png`, r.png);
    console.log(' ', name, 'box', box.join(','), '->', r.w + 'x' + r.h, 'f=' + r.f, (r.png.length / 1024).toFixed(0) + 'KB');
  });
}
}
