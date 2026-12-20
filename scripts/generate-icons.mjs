import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, "../public/icons");

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(size, pixels) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(pixels, size, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const i = (y * size + x) * 4;
  const srcA = a / 255;
  const dstA = pixels[i + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA === 0) return;
  pixels[i] = Math.round((r * srcA + pixels[i] * dstA * (1 - srcA)) / outA);
  pixels[i + 1] = Math.round((g * srcA + pixels[i + 1] * dstA * (1 - srcA)) / outA);
  pixels[i + 2] = Math.round((b * srcA + pixels[i + 2] * dstA * (1 - srcA)) / outA);
  pixels[i + 3] = Math.round(outA * 255);
}

function fillCircle(pixels, size, cx, cy, radius, color) {
  const [r, g, b, a] = color;
  const minX = Math.floor(cx - radius - 1);
  const maxX = Math.ceil(cx + radius + 1);
  const minY = Math.floor(cy - radius - 1);
  const maxY = Math.ceil(cy + radius + 1);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const edge = Math.max(0, Math.min(1, radius + 0.5 - dist));
      if (edge > 0) setPixel(pixels, size, x, y, r, g, b, Math.round(a * edge));
    }
  }
}

function inRoundedRect(x, y, size, inset, radius) {
  const left = inset;
  const top = inset;
  const right = size - inset;
  const bottom = size - inset;
  const px = x + 0.5;
  const py = y + 0.5;
  if (px < left || px > right || py < top || py > bottom) return false;
  const cx = px < left + radius ? left + radius : px > right - radius ? right - radius : px;
  const cy = py < top + radius ? top + radius : py > bottom - radius ? bottom - radius : py;
  return (px - cx) ** 2 + (py - cy) ** 2 <= radius ** 2;
}

function drawIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const navy = [16, 32, 51, 255];
  const paper = [246, 244, 239, 255];
  const fold = [215, 239, 232, 255];
  const guard = [27, 127, 106, 255];
  const white = [255, 255, 255, 255];
  const radius = size * 0.22;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (inRoundedRect(x, y, size, size * 0.04, radius)) {
        setPixel(pixels, size, x, y, navy[0], navy[1], navy[2], 255);
      }
    }
  }

  const slipLeft = size * 0.22;
  const slipTop = size * 0.16;
  const slipRight = size * 0.78;
  const slipBottom = size * 0.84;
  const foldSize = size <= 16 ? 0 : size * 0.16;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      if (px < slipLeft || px > slipRight || py < slipTop || py > slipBottom) continue;
      const inFold = px > slipRight - foldSize && py < slipTop + foldSize;
      const color = inFold ? fold : paper;
      setPixel(pixels, size, x, y, color[0], color[1], color[2], 255);
    }
  }

  const shieldCx = size * 0.68;
  const shieldCy = size * 0.68;
  const shieldR = size <= 16 ? size * 0.22 : size * 0.17;
  fillCircle(pixels, size, shieldCx, shieldCy, shieldR, guard);

  const thickness = Math.max(1.3, size * 0.055);
  const check = size <= 16
    ? [
        [0.58, 0.68],
        [0.66, 0.76],
        [0.8, 0.58],
      ]
    : [
        [0.6, 0.68],
        [0.66, 0.74],
        [0.77, 0.61],
      ];
  const drawSegment = (x1, y1, x2, y2) => {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * size * 2);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      fillCircle(
        pixels,
        size,
        (x1 + (x2 - x1) * t) * size,
        (y1 + (y2 - y1) * t) * size,
        thickness,
        white,
      );
    }
  };
  drawSegment(check[0][0], check[0][1], check[1][0], check[1][1]);
  drawSegment(check[1][0], check[1][1], check[2][0], check[2][1]);

  return encodePng(size, pixels);
}

mkdirSync(outDir, { recursive: true });
for (const size of [16, 32, 48, 128]) {
  writeFileSync(resolve(outDir, `icon-${size}.png`), drawIcon(size));
}

console.log(`Wrote icons to ${outDir}`);
