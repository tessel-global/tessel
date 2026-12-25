// Hugeicons, the icon set of the app (scripts/vendor-hugeicons.js). icon('Download01') draws Download01Icon.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../node_modules/@hugeicons/core-free-icons/dist/cjs');
const kebab = (key) => key.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);

export const icon = (name, cls = 'icon') => {
  const nodes = require(path.join(DIR, `${name}Icon.js`));
  const inner = nodes.map(([tag, { key, ...attrs }]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${kebab(k)}="${v}"`).join(' ')}/>`).join('');
  return `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">${inner}</svg>`;
};
