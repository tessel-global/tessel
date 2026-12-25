// npm run design:check [-- design or collection ...]   Opens every page at every size, and every saved version. Reports failed
// requests, outside requests, script errors, sideways scroll and text under the WCAG AA contrast.
import { allPages, idsFrom, runInBrowser, savedPages, sizesOf } from './tools.mjs';

const only = idsFrom(process.argv.slice(2));
const views = [...allPages(only), ...savedPages(only)].flatMap((job) => sizesOf(job.page).flatMap((size) => (job.page.dark ? [false, true] : [false]).map((dark) => ({ ...job, size, dark }))));

const inspect = () => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (f, b) => f.slice(0, 3).map((v, i) => v * f[3] + b[i] * (1 - f[3]));
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  // The ground is what is painted under the middle of the text. Text on a picture is skipped.
  const ground = (el, box) => {
    const stack = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    if (!stack.includes(el)) return null;
    const layers = [];
    for (const node of stack.slice(stack.indexOf(el))) {
      const s = getComputedStyle(node);
      if (/^(img|svg|path|video|iframe)$/i.test(node.tagName) || s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
    }
    return layers.reverse().reduce((b, c) => over(c, b), [255, 255, 255]);
  };
  const low = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.data.trim(), el = walker.currentNode.parentElement;
    if (!text || el.closest('script, style, .sr, [data-no-contrast]')) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    let box = range.getClientRects()[0];
    if (!box || box.width < 2) continue;
    if (box.top < 0 || box.bottom > innerHeight) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); box = range.getClientRects()[0]; }
    const bg = ground(el, box);
    if (!bg) continue;
    const s = getComputedStyle(el), size = parseFloat(s.fontSize);
    const [a, z] = [lum(over(rgba(s.color), bg)), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (z + 0.05), need = size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need) low.push(`${ratio.toFixed(1)} "${text.slice(0, 30)}"`);
  }
  return { wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight, low };
};

const found = {};
const watched = new WeakMap();
const add = (job, what) => { ((found[job.id] ??= {})[what] ??= new Set()).add(`${job.page.key}@${job.size[0]}${job.dark ? ' dark' : ''}`); };

runInBrowser(views, async (page, job, base) => {
  if (!watched.has(page)) {
    page.contents.on('console-message', ({ level, message }) => { if (level === 'error') add(watched.get(page), `script: ${message.slice(0, 160)}`); });
    page.contents.session.webRequest.onCompleted(({ url, statusCode }) => { if (statusCode >= 400) add(watched.get(page), `request: ${statusCode} ${new URL(url).pathname}`); });
    page.contents.session.webRequest.onBeforeRequest(({ url }, go) => {
      const now = watched.get(page);
      if (/^https?:/.test(url) && !url.startsWith(base)) add(now, `outside: ${url}`);
      else if (now.saved && /^https?:/.test(url) && !url.startsWith(`${base}/archive/`)) add(now, `not in the archive: ${new URL(url).pathname}`);
      go({});
    });
  }
  watched.set(page, job);
  const url = !job.dark ? job.url : job.saved ? job.url.replace('.html', '.dark.html') : `${job.url}?mode=dark`;
  await page.open(base + url, job.size);
  const { wide, tall, low } = await page.run(inspect);
  if (wide > 0) add(job, `sideways scroll: ${wide}px`);
  if (job.page.size && tall > 0) add(job, `does not fit: ${tall}px too tall`);
  for (const t of low) add(job, `contrast: ${t}`);
}, {
  done: () => {
    for (const id of Object.keys(found).sort()) {
      console.log(`\n${id}`);
      for (const [what, where] of Object.entries(found[id])) console.log(`  ${what}  [${[...where].slice(0, 4).join(', ')}${where.size > 4 ? ` +${where.size - 4}` : ''}]`);
    }
    console.log(`\n${views.length} views, ${Object.keys(found).length} designs with findings`);
    return Object.keys(found).length ? 1 : 0;
  },
});
