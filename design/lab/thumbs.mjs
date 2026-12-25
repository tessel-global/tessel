// npm run design:thumbs [-- design or collection ...]   The pictures on the overview (lab/thumbs/<design>.webp).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, urlOf } from './collections.mjs';
import { allPages, idsFrom, runInBrowser } from './tools.mjs';

const OUT = path.join(ROOT, 'lab/thumbs');
const items = [...new Set(allPages(idsFrom(process.argv.slice(2))).map((p) => p.item))];
fs.mkdirSync(OUT, { recursive: true });
runInBrowser(items, async (page, item, base) => {
  const [key, width, height] = item.thumb;
  await page.open(base + urlOf(item.id, key), [width, height]);
  fs.writeFileSync(path.join(OUT, `${item.id}.webp`), await page.picture({ width, height, format: 'webp', scale: 720 / width }));
}, { done: () => { console.log(`${items.length} pictures`); } });
