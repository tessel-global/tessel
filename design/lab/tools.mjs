// Shared by check, thumbs and shot. They run in Electron, the browser that ships in Tessel, so no other browser is needed.
import { BrowserWindow, app } from 'electron';
import { COLLECTIONS, find, pagesOf, urlOf, versionsOf } from './collections.mjs';
import { start } from './server.mjs';

const wanted = (only) => COLLECTIONS.flatMap((c) => c.items.filter((i) => !only.length || only.includes(c.key) || only.includes(i.id)).map((item) => ({ c, item })));

/** Every page of the designs: { id, page, url }. Pick them by design id or by collection. */
export const allPages = (only = []) => wanted(only).flatMap(({ item }) => pagesOf(item).map((page) => ({ id: item.id, item, page, url: urlOf(item.id, page.key) })));

/** Every page of every saved version. */
export const savedPages = (only = []) => wanted(only).flatMap(({ c, item }) => versionsOf(c, item.id).flatMap((v) => v.pages.map((key) => ({
  id: `${item.id} v${v.version}`, item, saved: true,
  page: pagesOf(item).find((p) => p.key === key) ?? { key, size: [450, 600] },
  url: `/archive/${c.key}/${item.id}/v${v.version}/${key}.html`,
}))));

/** The sizes a page is drawn at, as [width, height]. */
export const sizesOf = (page) => (page.size ? [page.size] : page.sizes.map(([w, , h]) => [w, h]));

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

class Page {
  constructor() {
    this.win = new BrowserWindow({ show: false, width: 1440, height: 900, webPreferences: { offscreen: true, partition: `lab-${Math.random()}` } });
    this.contents = this.win.webContents;
  }
  /** Electron does not answer a debugger command before the window has a document, so this loads an empty one first. */
  static async create() {
    const page = new Page();
    await page.contents.loadURL('about:blank');
    page.contents.debugger.attach();
    return page;
  }
  cdp(method, params) { return this.contents.debugger.sendCommand(method, params); }
  /** Opens a page at a size and waits until its pictures, its frames and the state script are ready. */
  async open(url, [width, height], { scale = 1 } = {}) {
    await this.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    await this.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await this.contents.loadURL(url);
    for (let i = 0; i < 40 && !(await this.contents.executeJavaScript('document.documentElement.dataset.lab !== "wait"')); i += 1) await wait(25);
    await wait(60);
  }
  run(fn, ...args) { return this.contents.executeJavaScript(`(${fn})(...${JSON.stringify(args)})`); }
  async picture({ width, height, format = 'png', scale = 1 }) {
    const { data } = await this.cdp('Page.captureScreenshot', { format, ...(format === 'webp' ? { quality: 82 } : {}), clip: { x: 0, y: 0, width, height, scale }, captureBeyondViewport: true });
    return Buffer.from(data, 'base64');
  }
}

/** Starts a lab, runs `work(page, job, base)` for every job on several windows, then closes everything. */
export const runInBrowser = (jobs, work, { workers = 6, done = () => {} } = {}) => {
  app.on('window-all-closed', () => {}); // Without this, Electron quits when the last window closes.
  app.whenReady().then(async () => {
    const { server, base } = await start();
    const queue = [...jobs];
    await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
      const page = await Page.create();
      for (let job; (job = queue.shift());) await work(page, job, base);
      page.win.destroy();
    }));
    server.close();
    server.closeAllConnections();
    app.exit(done() ?? 0);
  }).catch((error) => { console.error(error); app.exit(1); });
};

/** The ids on the command line. An unknown id stops the tool, so a typing error never looks like a pass. */
export const idsFrom = (args) => {
  const bad = args.filter((id) => !find(id) && !COLLECTIONS.some((c) => c.key === id));
  if (bad.length) { console.error(`No design or collection: ${bad.join(', ')}`); process.exit(1); }
  return args;
};
