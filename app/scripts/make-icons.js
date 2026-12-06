import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/public');

function crc(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([length, body, sum]);
}

function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = pixel(x, y, size);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function boxFace(x, y, size) {
  const nx = x / size;
  const ny = y / size;
  const inside = nx > 0.06 && nx < 0.94 && ny > 0.06 && ny < 0.94;
  if (!inside) return [0, 0, 0, 0];
  const paper = [243, 215, 161, 255];
  const box = nx > 0.22 && nx < 0.78 && ny > 0.32 && ny < 0.82;
  const flap = ny < 0.36 && ny > 0.2 && nx > 0.28 && nx < 0.72 && (ny - 0.2) > Math.abs(nx - 0.5) * 0.5;
  const eye = (cx, cy) => (nx - cx) ** 2 + (ny - cy) ** 2 < 0.008;
  const pupil = (cx, cy) => (nx - cx) ** 2 + (ny - cy) ** 2 < 0.002;
  if (pupil(0.4, 0.52) || pupil(0.6, 0.52)) return [59, 42, 26, 255];
  if (eye(0.39, 0.51) || eye(0.61, 0.51)) return [255, 255, 255, 255];
  if (box || flap) return [231, 181, 106, 255];
  return paper;
}

for (const size of [180, 192, 512]) {
  const name = size === 180 ? 'icon-180.png' : `icon-${size}.png`;
  fs.writeFileSync(path.join(dir, name), png(size, boxFace));
}
console.log('icons written');
