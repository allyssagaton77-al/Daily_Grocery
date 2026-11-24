import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const outDir = new URL('../public/icons/', import.meta.url);
await mkdir(outDir, { recursive: true });
const toPath = (name) => fileURLToPath(new URL(name, outDir));

const svg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${Math.round(size * 0.22)}" fill="#208020"/>
  <path d="M150 196h212l-20 210a28 28 0 0 1-28 25H198a28 28 0 0 1-28-25z" fill="#f7fbf5"/>
  <path d="M198 196v-36a58 58 0 0 1 116 0v36" fill="none" stroke="#f7fbf5" stroke-width="26" stroke-linecap="round"/>
  <path d="M256 250c0 42-30 64-64 64 0-42 30-64 64-64zm0 0c0 42 30 64 64 64 0-42-30-64-64-64z" fill="#86efac"/>
  <circle cx="256" cy="362" r="13" fill="#208020"/>
</svg>`;

for (const [name, size, pad] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-192.png', 192, true],
  ['icon-maskable-512.png', 512, true],
]) {
  const s = pad ? Math.round(size * 0.78) : size;
  await sharp(Buffer.from(svg(s)))
    .resize(size, size, { fit: 'contain', background: { r: 32, g: 128, b: 32, alpha: 1 } })
    .png()
    .toFile(toPath(name));
  console.log(`wrote ${name}`);
}
