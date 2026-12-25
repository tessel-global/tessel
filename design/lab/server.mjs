// The lab server as a function, so the tools can start their own copy on a free port.
// /lab/ is the tool. /lab/d/<design>/<page>.html is a page drawn on request. /product/ is the shipped UI code, so a
// design can run it. The rest is design/ as files.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT, find, pagesOf, registry } from './collections.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
};
const REPO = path.resolve(ROOT, '..');
/** URL prefix -> folder. The first match wins. Nothing outside these folders is served. */
const MOUNTS = [
  ['/product/app/', path.join(REPO, 'app')],
  ['/product/icons/', path.join(REPO, 'assets/icons')],
  ['/product/plans/', path.join(REPO, 'plans')],
  ['/', ROOT],
];

/** The file for a URL path, or null when it is outside its folder or does not exist. */
const fileOf = (pathname) => {
  const [prefix, dir] = MOUNTS.find(([p]) => pathname.startsWith(p));
  const file = path.resolve(dir, pathname.slice(prefix.length));
  if (!file.startsWith(dir + path.sep)) return null;
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
};

const send = (res, code, type, body) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); res.end(body); };

const handle = (req, res) => {
  // Another website can point its own name at this address. Only the local names may read the lab.
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host ?? '')) return send(res, 403, 'text/plain', 'Open the lab at 127.0.0.1');
  const url = new URL(req.url, 'http://lab');
  let pathname;
  try { pathname = path.posix.normalize(decodeURIComponent(url.pathname)); } catch { return send(res, 400, 'text/plain', 'Bad address'); }
  if (pathname === '/' || pathname === '/lab') { res.writeHead(302, { Location: '/lab/' }); return res.end(); }
  if (pathname === '/lab/') return send(res, 200, TYPES['.html'], fs.readFileSync(path.join(ROOT, 'lab/ui/index.html')));
  if (pathname === '/lab/registry.json') return send(res, 200, TYPES['.json'], JSON.stringify(registry()));
  const drawn = pathname.match(/^\/lab\/d\/([a-z0-9-]+)\/([a-z0-9-]+)\.html$/);
  if (drawn) {
    const hit = find(drawn[1]);
    if (!hit || !pagesOf(hit.item).some((p) => p.key === drawn[2])) return send(res, 404, 'text/plain', 'No such page');
    return send(res, 200, TYPES['.html'], hit.c.render(drawn[1], drawn[2], { dark: url.searchParams.get('mode') === 'dark' }));
  }
  const file = fileOf(pathname);
  if (!file) return send(res, 404, 'text/plain', 'Not found');
  return send(res, 200, TYPES[path.extname(file)] ?? 'application/octet-stream', fs.readFileSync(file));
};

/** Starts the lab on 127.0.0.1. Port 0 picks a free port. */
export const start = (port = 0) => new Promise((resolve, reject) => {
  const server = http.createServer((req, res) => {
    try { handle(req, res); } catch (error) { console.error(req.url, error); send(res, 500, 'text/plain', 'The page failed to draw. See the server log.'); }
  });
  server.on('error', reject);
  server.listen(port, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
});
