// npm run design:icons   Makes the icon files of the app (assets/icons) and of the website (shared/favicon) from shared/app-icon.mjs. Needs a Mac, for iconutil.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { disc, favicon, tile, touch } from '../shared/app-icon.mjs';
import { ROOT } from './collections.mjs';
import { runInBrowser } from './tools.mjs';

const APP = path.join(ROOT, '../assets/icons');
const SITE = path.join(ROOT, 'shared/favicon');
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log(path.relative(path.join(ROOT, '..'), file));
};

/** The pixels of a drawing, as a PNG file and as rows of RGBA. */
const draw = async (page, make, size) => {
  const { png, rgba } = await page.run(async (source, px) => {
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(source)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: px, height: px });
    const pen = canvas.getContext('2d');
    pen.drawImage(image, 0, 0, px, px);
    return { png: canvas.toDataURL().split(',')[1], rgba: px < 256 ? [...pen.getImageData(0, 0, px, px).data] : null };
  }, make(size), size);
  return { size, png: Buffer.from(png, 'base64'), rgba };
};

/** A 32-bit bitmap for an .ico: a header with double height, rows from the bottom up in BGRA, then an empty mask. */
const bitmap = ({ size, rgba }) => {
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8);
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const from = ((size - 1 - y) * size + x) * 4;
    const [r, g, b, a] = rgba.slice(from, from + 4);
    pixels.set([b, g, r, a], (y * size + x) * 4);
  }
  return Buffer.concat([header, pixels, Buffer.alloc(Math.ceil(size / 32) * 4 * size)]);
};

/** An .ico file. Windows expects bitmaps below 256 px and a PNG at 256. */
const ico = (pictures) => {
  const parts = pictures.map((p) => (p.size < 256 ? bitmap(p) : p.png));
  const head = Buffer.alloc(6 + 16 * parts.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(parts.length, 4);
  let at = head.length;
  parts.forEach((data, i) => {
    const entry = 6 + 16 * i;
    head[entry] = head[entry + 1] = pictures[i].size % 256; // 0 means 256.
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(data.length, entry + 8);
    head.writeUInt32LE(at, entry + 12);
    at += data.length;
  });
  return Buffer.concat([head, ...parts]);
};

runInBrowser(['icons'], async (page) => {
  const all = async (make, sizes) => { const out = []; for (const s of sizes) out.push(await draw(page, make, s)); return out; };

  const [small, large] = await all(disc, [256, 1024]);
  write(path.join(APP, 'icon-256.png'), small.png);
  write(path.join(APP, 'icon-1024.png'), large.png);
  write(path.join(APP, 'linux/icon.png'), large.png);
  write(path.join(APP, 'win/icon.ico'), ico(await all(disc, [16, 20, 24, 30, 32, 36, 40, 48, 64, 128, 256])));

  const set = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tessel-icons-')), 'icon.iconset');
  fs.mkdirSync(set);
  // No 16 or 32 px pictures: macOS 26 puts those on a grey tile. It scales the 64 px picture without one.
  const names = { 64: ['32x32@2x'], 128: ['128x128'], 256: ['128x128@2x', '256x256'], 512: ['256x256@2x', '512x512'], 1024: ['512x512@2x'] };
  for (const { size, png } of await all(tile, [64, 128, 256, 512, 1024])) for (const name of names[size]) fs.writeFileSync(path.join(set, `icon_${name}.png`), png);
  const icns = path.join(set, '../icon.icns');
  execFileSync('iconutil', ['-c', 'icns', set, '-o', icns]);
  write(path.join(APP, 'mac/icon.icns'), fs.readFileSync(icns));
  fs.rmSync(path.dirname(set), { recursive: true });

  write(path.join(SITE, 'favicon.svg'), `${favicon()}\n`);
  write(path.join(SITE, 'favicon.ico'), ico(await all(favicon, [16, 32, 48])));
  write(path.join(SITE, 'apple-touch-icon.png'), (await all(touch, [180]))[0].png);
});
