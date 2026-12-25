// The app icon as SVG: nine cells, and the full ones draw the T of the wordmark. `npm run design:icons` makes the shipped files from here.
import fs from 'node:fs';

const tokens = fs.readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const colour = (name) => tokens.match(new RegExp(`--${name}:\\s*([^;]+);`))[1];
const NAVY = colour('navy');
const INK = colour('ink');

const FILLED = [0, 1, 4, 7];
const nine = (at, size, gap, draw) => Array.from({ length: 9 }, (_, i) => draw(at + (i % 3) * (size + gap), at + Math.floor(i / 3) * (size + gap), FILLED.includes(i))).join('');
const svg = (size, inner, box = size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${box} ${box}">${inner}</svg>`;

/** Full cells, and open cells with an outline of `line`. For large sizes. */
const outlined = (at, size, gap, line) => nine(at, size, gap, (x, y, on) => `<path fill="#fff" fill-rule="evenodd" d="M${x} ${y}h${size}v${size}h-${size}z${on ? '' : `M${x + line} ${y + line}v${size - 2 * line}h${size - 2 * line}v-${size - 2 * line}z`}"/>`);
/** An open cell is a dim square. For small sizes, where an outline is less than a pixel. */
const flat = (at, size, gap) => nine(at, size, gap, (x, y, on) => `<path fill="#fff"${on ? '' : ' opacity=".35"'} d="M${x} ${y}h${size}v${size}h-${size}z"/>`);

const GRADIENT = '<linearGradient id="disc" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#485365"/><stop offset="1" stop-color="#1c222e"/></linearGradient>';
// [start, cell, gap] on whole pixels. The corners of the grid stay inside about 80% of the disc.
const DISC_CELLS = { 16: [4, 2, 1], 20: [4, 3, 1], 24: [5, 4, 1], 30: [7, 4, 2], 32: [8, 4, 2], 36: [8, 5, 2], 40: [9, 6, 2] };

/** Windows and Linux: a disc with a white ring. Up to 40 px it has no ring and no outlines. */
export const disc = (size) => {
  const cells = DISC_CELLS[size];
  if (cells) {
    const [start, cell, gap] = cells;
    const centre = start + (3 * cell + 2 * gap) / 2; // Half a pixel off when the grid is odd. The disc is then one pixel smaller.
    return svg(size, `<defs>${GRADIENT}</defs><circle cx="${centre}" cy="${centre}" r="${Math.min(centre, size - centre)}" fill="url(#disc)"/>${flat(...cells)}`);
  }
  return svg(size, `<defs>${GRADIENT}<filter id="drop"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity=".5"/></filter></defs>
  <circle cx="512" cy="512" r="448" fill="#fff"/><circle cx="512" cy="512" r="408" fill="url(#disc)"/>
  <g filter="url(#drop)">${outlined(292, 120, 40, 16)}</g>`, 1024);
};

/** macOS: a navy tile of 824 in 1024. The cells take 58% of it, on whole pixels from 64 px up. macOS 26 puts any other shape on a grey tile. */
export const tile = (size) => svg(size, `<defs><filter id="drop"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-opacity=".3"/></filter></defs>
  <rect x="100" y="100" width="824" height="824" rx="185" fill="${NAVY}" filter="url(#drop)"/>${outlined(272, 128, 48, 16)}`, 1024);

/** Browser tabs: a square, because a disc wastes the corners of 16 px. */
export const favicon = (size = 16) => svg(size, `<rect width="16" height="16" rx="2" fill="${INK}"/>${flat(4, 2, 1)}`, 16);
/** Home screen of a phone. The phone cuts the corners. */
export const touch = (size = 180) => svg(size, `<rect width="180" height="180" fill="${NAVY}"/>${outlined(38, 28, 10, 4)}`, 180);
