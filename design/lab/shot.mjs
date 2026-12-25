// npm run design:shot -- <design> <page,page | all> [outDir]   Pictures of pages at every size they have, at 2x.
//   --readme   Draws the two pictures of the README again (shared/screenshots/).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, urlOf } from './collections.mjs';
import { allPages, idsFrom, runInBrowser, sizesOf } from './tools.mjs';

const args = process.argv.slice(2);
const readme = args[0] === '--readme';
const [id, pages = 'all', out = '/tmp/tessel-shots'] = args;
if (!id) { console.error('Usage: npm run design:shot -- <design> <page,page | all> [outDir]'); process.exit(1); }

const jobs = readme
  ? ['2x2', '3x3'].map((grid) => ({ url: urlOf('1-current', `empty-${grid}`), size: [450, 600], file: path.join(ROOT, `shared/screenshots/${grid}.png`) }))
  : allPages(idsFrom([id])).filter((j) => pages === 'all' || pages.split(',').includes(j.page.key)).flatMap((j) => sizesOf(j.page).map((size) => ({ url: j.url, size, file: path.join(out, `${j.id}-${j.page.key}-${size[0]}.png`) })));
const missing = readme || pages === 'all' ? [] : pages.split(',').filter((key) => !jobs.some((j) => j.url.endsWith(`/${key}.html`)));
if (missing.length) { console.error(`${id} has no page: ${missing.join(', ')}`); process.exit(1); }

runInBrowser(jobs, async (page, { url, size, file }, base) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.open(base + url, size, { scale: readme ? 2 : 1 });
  // A page taller than the window is shown whole, so nothing below the fold escapes the look.
  const height = readme ? size[1] : Math.max(size[1], await page.run(() => document.documentElement.scrollHeight));
  fs.writeFileSync(file, await page.picture({ width: size[0], height }));
  console.log(file);
}, { workers: 4 });
