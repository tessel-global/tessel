// Saves a design as it looks now, so later changes can be compared with it.
//   npm run design:version -- <design or collection> "<what this version is>"    for example: 2-next "Before the new buttons"
//   npm run design:version -- list
// A version is a folder of HTML in design/archive/<collection>/<design>/v<n>/. Its styles, scripts and pictures are in
// design/archive/assets/, named by their content, so versions share them and no later change can alter them.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ARCHIVE, COLLECTIONS, ROOT, find, pagesOf, urlOf, versionsOf } from './collections.mjs';
import { start } from './server.mjs';

const [id, note] = process.argv.slice(2);
if (id === 'list') {
  for (const c of COLLECTIONS) for (const item of c.items) for (const v of versionsOf(c, item.id)) console.log(`${item.id}  v${v.version}  ${v.date}  ${v.note}`);
  process.exit();
}
const ids = find(id) ? [id] : COLLECTIONS.find((c) => c.key === id)?.items.map((i) => i.id) ?? [];
if (!ids.length || !note) {
  console.error(ids.length ? 'Say what this version is: npm run design:version -- <design> "<note>"' : `No design "${id ?? ''}". Use the id in the lab address (?d=...).`);
  process.exit(1);
}

const { server, base } = await start();
const FILE = String.raw`[^\s"'\`()<>=,\\{}]+\.(?:css|js|webp|png|jpe?g|svg|ico)`;
// A frame can show a page of another design. That page is saved as a file too, so it cannot change later.
const IN_HTML = new RegExp(String.raw`/lab/d/[\w-]+/[\w-]+\.html|${FILE}`, 'g');
// A comment in a stylesheet can name a file that the page does not use, so comments stay as they are.
const IN_CSS = new RegExp(String.raw`/\*[\s\S]*?\*/|${FILE}`, 'g');
const saved = new Map(); // URL path -> file name in archive/assets, or null when the text only looks like a file
const files = new Map(); // file name -> content, written only when every page worked

const replaceAsync = async (text, pattern, fn) => {
  const found = [...new Set(text.match(pattern) ?? [])];
  const next = new Map(await Promise.all(found.map(async (f) => [f, await fn(f)])));
  return text.replace(pattern, (f) => next.get(f));
};
const keep = async (url) => {
  const res = await fetch(url);
  if (!res.ok) return null;
  const ext = path.extname(url.pathname), stem = path.basename(url.pathname, ext);
  let body = Buffer.from(await res.arrayBuffer());
  const pattern = { '.css': IN_CSS, '.html': IN_HTML, '.js': /\/product\/icons\/[\w-]+\.png/g }[ext];
  if (pattern) body = Buffer.from(await localize(body.toString(), url, pattern));
  const name = `${stem}.${createHash('sha256').update(body).digest('hex').slice(0, 12)}${ext}`;
  files.set(name, body);
  return name;
};
const localize = (text, from, pattern) => replaceAsync(text, pattern, async (ref) => {
  if (ref.startsWith('/*') || /^(https?:|data:|\/\/)/.test(ref)) return ref;
  const url = new URL(ref, from);
  if (!saved.has(url.pathname)) saved.set(url.pathname, keep(url));
  const name = await saved.get(url.pathname);
  return name ? `/archive/assets/${name}` : ref;
});

const save = async (id) => {
  const { c, item } = find(id);
  const pages = pagesOf(item).map((p) => p.key);
  // A page with a dark mail mode is saved twice, because a saved file cannot change with the address.
  const looks = pagesOf(item).flatMap((p) => [[`${p.key}.html`, ''], ...(p.dark ? [[`${p.key}.dark.html`, '?mode=dark']] : [])].map(([file, mode]) => [file, urlOf(id, p.key) + mode]));
  const html = await Promise.all(looks.map(async ([file, url]) => {
    const res = await fetch(base + url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return [file, await localize(await res.text(), res.url, IN_HTML)];
  }));
  const [last] = versionsOf(c, id);
  const dirOf = (n) => path.join(ARCHIVE, c.key, id, `v${n}`);
  if (last && last.pages.join() === pages.join() && html.every(([file, text]) => fs.readFileSync(path.join(dirOf(last.version), file), 'utf8') === text)) {
    console.log(`${item.name} did not change since v${last.version}. Nothing saved.`);
    return;
  }
  const version = (last?.version ?? 0) + 1, dir = dirOf(version);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(ARCHIVE, 'assets'), { recursive: true });
  for (const [name, body] of files) { const file = path.join(ARCHIVE, 'assets', name); if (!fs.existsSync(file)) fs.writeFileSync(file, body); }
  for (const [file, text] of html) fs.writeFileSync(path.join(dir, file), text);
  const commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim();
  fs.writeFileSync(path.join(dir, 'version.json'), `${JSON.stringify({ version, date: new Date().toLocaleDateString('sv'), note, commit, pages }, null, 2)}\n`);
  console.log(`Saved ${item.name} as v${version}: ${pages.length} pages. ${path.relative(process.cwd(), dir)}`);
};
try { for (const one of ids) await save(one); } finally { server.close(); server.closeAllConnections(); }
