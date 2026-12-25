// Finds the collections: every design/<folder>/collection.mjs. design/README.md describes the fields.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARCHIVE = path.join(ROOT, 'archive');

const files = fs.readdirSync(ROOT).map((dir) => path.join(ROOT, dir, 'collection.mjs')).filter((f) => fs.existsSync(f));
export const COLLECTIONS = (await Promise.all(files.map((f) => import(f)))).map((m) => m.default).sort((a, b) => a.order - b.order);

export const urlOf = (id, page) => `/lab/d/${id}/${page}.html`;

/** The saved versions of a design, newest first: design/archive/<collection>/<id>/v<n>/version.json. */
export const versionsOf = (c, id) => {
  const dir = path.join(ARCHIVE, c.key, id);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((v) => fs.existsSync(path.join(dir, v, 'version.json'))) // An interrupted save has none.
    .map((v) => JSON.parse(fs.readFileSync(path.join(dir, v, 'version.json'), 'utf8')))
    .sort((a, b) => b.version - a.version);
};

/** What the browser needs. Read again on each request, so new versions show without a restart. */
export const registry = () => COLLECTIONS.map((c) => ({
  key: c.key,
  title: c.title,
  items: c.items.map((item) => ({
    ...item,
    collection: c.key,
    urls: Object.fromEntries(pagesOf(item).map((p) => [p.key, urlOf(item.id, p.key)])),
    versions: versionsOf(c, item.id),
  })),
}));

export const pagesOf = (item) => item.groups.flatMap((g) => g.pages.map((p) => ({ ...p, sizes: g.sizes, dark: g.dark })));

/** One design with its collection, or null. */
export const find = (id) => {
  for (const c of COLLECTIONS) {
    const item = c.items.find((i) => i.id === id);
    if (item) return { c, item };
  }
  return null;
};
