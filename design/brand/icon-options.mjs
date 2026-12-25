// Options for the app icon: spacing, drawing and colour. Nothing here ships. The shipped drawing is in shared/app-icon.mjs.
import { CLIPS, stillOf } from '../shared/clips.mjs';

const FULL = [0, 1, 4, 7]; // The T of the wordmark. Its weight is on the left.
const WHOLE = [0, 1, 2, 4, 7]; // A T with both arms, so the free space is equal on the left and the right.
const SUNSET = ['#f7c873', '#ee8a45', '#d8564a']; // One for each row.

/** [cell, gap] in a tile of 824. The gap stays between a third and a half of the cell. */
const SPACING = {
  wide: { key: 'S1', name: 'Now', note: '58% of the tile', size: [128, 48] },
  medium: { key: 'S2', name: 'More space', note: '50% of the tile', size: [112, 40] },
  small: { key: 'S3', name: 'Most space', note: '43% of the tile', size: [96, 32] },
};
const COLOURS = {
  navy: { key: 'C1', name: 'Navy', note: 'Now. The app window', ground: ['#2d3648', '#2d3648'] },
  graphite: { key: 'C2', name: 'Graphite', note: 'The light of the disc', ground: ['#4d5a70', '#1c222e'] },
  ink: { key: 'C3', name: 'Ink', note: 'The cells of the app', ground: ['#232a38', '#10141c'] },
  paper: { key: 'C4', name: 'Paper', note: 'Ink on white', ground: ['#ffffff', '#e4e8ee'], mark: '#1a202c', dim: 0.2 },
  sunset: { key: 'C5', name: 'Sunset', note: 'The harbor clip', ground: ['#f0a04b', '#c2453f'], dim: 0.38 },
  coral: { key: 'C6', name: 'Coral', note: 'The ferry clip', ground: ['#e8695a', '#c43d3a'], dim: 0.38 },
  sea: { key: 'C7', name: 'Sea', note: 'The water of the ferry clip', ground: ['#3a8a9c', '#174a5c'] },
  amber: { key: 'C8', name: 'Amber', note: 'Ink on the windows of the city clip', ground: ['#ffd780', '#f0a93c'], mark: '#1a202c', dim: 0.24 },
};

const square = (x, y, s) => `M${x} ${y}h${s}v${s}h-${s}z`;
/** x, y, "is it in the T" and the number for the nine cells, centred on 512. */
const nine = (c, g, t) => Array.from({ length: 9 }, (_, i) => [512 - (3 * c + 2 * g) / 2 + (i % 3) * (c + g), 512 - (3 * c + 2 * g) / 2 + Math.floor(i / 3) * (c + g), t.includes(i), i]);
const each = (c, g, t, open, full = (x, y) => `<path d="${square(x, y, c)}"/>`) => nine(c, g, t).map(([x, y, on, i]) => (on ? full(x, y, i) : open(x, y, i))).join('');
const dimmed = (c, dim) => (x, y) => `<path opacity="${dim}" d="${square(x, y, c)}"/>`;

const DRAWINGS = {
  outline: { key: 'D1', name: 'Outlined cells', note: 'Now', draw: (c, g) => each(c, g, FULL, (x, y) => `<path fill-rule="evenodd" d="${square(x, y, c)}M${x + 16} ${y + 16}v${c - 32}h${c - 32}v-${c - 32}z"/>`) },
  dim: { key: 'D2', name: 'Dim cells', note: 'Calmer, but the weight is still on the left', draw: (c, g, dim) => each(c, g, FULL, dimmed(c, dim)) },
  whole: { key: 'D3', name: 'Whole T', note: 'Both arms are full, so the sides are equal', draw: (c, g, dim) => each(c, g, WHOLE, dimmed(c, dim)) },
  joined: { key: 'D4', name: 'Whole T, joined', note: 'One letter in a grid of cells', draw: (c, g, dim) => {
    const s = 3 * c + 2 * g; const at = 512 - s / 2;
    return `${each(c, g, WHOLE, dimmed(c, dim), () => '')}<path d="M${at} ${at}h${s}v${c}h-${c + g}v${s - c}h-${c}v-${s - c}h-${c + g}z"/>`;
  } },
  letter: { key: 'D5', name: 'Letter only', note: 'The T of the wordmark. Alone, it can read as a 7', draw: (c, g) => {
    const s = 3 * c + 2 * g; const bar = s / 4; const at = 512 - s / 2;
    return `<path d="M${at} ${at}h${s}v${s}h-${bar}v-${s - bar}h-${s - bar}z"/>`;
  } },
  clips: { key: 'D6', name: 'Clip colours', note: 'The T holds a sunset', draw: (c, g, dim) => each(c, g, WHOLE, dimmed(c, dim * 0.6), (x, y, i) => `<path fill="${SUNSET[Math.floor(i / 3)]}" d="${square(x, y, c)}"/>`) },
  edge: { key: 'D7', name: 'Edge to edge', note: 'The tile is the grid, so it has no margin', draw: (c, g, dim) => each(264, 16, WHOLE, dimmed(264, dim * 0.5)) },
  four: { key: 'D8', name: 'Four cells', note: 'The 2×2 grid, one clip in', draw: (c, g, dim) => {
    const s = 1.5 * c + g / 2; const at = 512 - s - g / 2;
    return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => `<path opacity="${i ? dim : 1}" d="${square(at + x * (s + g), at + y * (s + g), s)}"/>`).join('');
  } },
};

/** One icon of 1024 as SVG. The disc is for Windows and Linux. */
export const iconOf = ({ drawing = 'outline', colour = 'navy', spacing = 'medium', shape = 'tile' }) => {
  const { ground, mark = '#fff', dim = 0.32 } = COLOURS[colour];
  const body = shape === 'tile' ? '<rect x="100" y="100" width="824" height="824" rx="185"/>' : '<circle cx="512" cy="512" r="456"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${ground[0]}"/><stop offset="1" stop-color="${ground[1]}"/></linearGradient><filter id="s"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-opacity=".3"/></filter><clipPath id="c">${body}</clipPath></defs>
  <g fill="url(#g)" filter="url(#s)">${body}</g><g clip-path="url(#c)" fill="${mark}">${DRAWINGS[drawing].draw(...SPACING[spacing].size, dim)}</g></svg>`;
};
const img = (option, size, alt = '') => `<img src="data:image/svg+xml,${encodeURIComponent(iconOf(option))}" width="${size}" height="${size}" alt="${alt}">`;

const card = ({ key, name, note }, option) => `
  <figure class="opt"><div class="opt-art">${img(option, 220, name)}<span>${[64, 32, 16].map((s) => img(option, s)).join('')}</span></div><figcaption><b>${key}</b><span><strong>${name}</strong>${note}</span></figcaption></figure>`;
const group = (title, text, set, optionOf) => `
  <section class="opts"><header><h2>${title}</h2><p>${text}</p></header><div class="opt-grid">${Object.entries(set).map(([k, v]) => card(v, optionOf(k))).join('')}</div></section>`;

const options = () => `
<main class="sheet">
  <header class="plain-top"><h1>App icon options</h1><p class="lead">Choose one of each: a spacing, a drawing and a colour. Every option shows its real size at 64, 32 and 16 px.</p></header>
  ${group('Spacing', 'The same drawing with more free space around it.', SPACING, (spacing) => ({ spacing }))}
  ${group('Drawing', 'All in navy, with spacing S2.', DRAWINGS, (drawing) => ({ drawing }))}
  ${group('Colour', 'All with drawing D3 and spacing S2. The colours come from the app and from the sample clips.', COLOURS, (colour) => ({ drawing: 'whole', colour }))}
</main>`;

export const PICKS = [
  { key: 'P1', name: 'Quiet', note: 'D3, C2, S2. Closest to the icon of today. The T now has both arms.', option: { drawing: 'whole', colour: 'graphite' } },
  { key: 'P2', name: 'Letter in the grid', note: 'D4, C2, S2. The T is one shape, so it stays clear at 16 px.', option: { drawing: 'joined', colour: 'graphite' } },
  { key: 'P3', name: 'Sunset', note: 'D3, C5, S2. The easiest to find in a full Dock.', option: { drawing: 'whole', colour: 'sunset' } },
  { key: 'P4', name: 'Clip colours', note: 'D6, C3, S2. The dark app, with a clip inside.', option: { drawing: 'clips', colour: 'ink' } },
];
const still = (name) => stillOf(CLIPS.find((c) => c.still === name));
const dock = (option, wall) => `<div class="pick-dock" style="background-image:url(${still(wall)})"><div>${'<i></i>'.repeat(2)}${img(option, 72)}${'<i></i>'.repeat(2)}</div></div>`;

const picks = () => `
<main class="sheet">
  <header class="plain-top"><h1>Four that work together</h1><p class="lead">A drawing, a colour and a spacing in one icon. Each one is in a dark and a light Dock, and as the disc for Windows and Linux.</p></header>
  ${PICKS.map(({ key, name, note, option }) => `
  <section class="pick">
    ${img(option, 320, name)}
    <div class="pick-say"><h2><b>${key}</b>${name}</h2><p>${note}</p>
      <div class="pick-sizes"><span>${[64, 32, 16].map((s) => img(option, s)).join('')}</span><span>${[64, 32, 24, 16].map((s) => img({ ...option, shape: 'disc' }, s)).join('')}</span></div></div>
    <div class="pick-docks">${dock(option, 'rooftop')}${dock(option, 'ferry')}</div>
  </section>`).join('')}
</main>`;

const PAGES = { options: ['All options', options], picks: ['Four combinations', picks] };

export default {
  item: {
    id: 'icon-options',
    name: '5. Icon options',
    summary: 'Spacing, drawings and colours for the app icon. Choose one of each.',
    status: 'open',
    facts: [
      ['Now', 'S1, D1 and C1 are the icon in the app.'],
      ['Balance', 'The T of the wordmark has one arm, so the white cells sit on the left and the free space looks unequal. D3 and D4 correct that.'],
      ['Clear icons', 'macOS 26 can take the colour out of every icon. Then only the drawing and the spacing count.'],
      ['After the choice', 'Put the drawing in shared/app-icon.mjs, run npm run design:icons, then delete this design.'],
    ],
    thumb: ['picks', 1440, 900],
    groups: [{
      key: 'options', label: 'Options',
      sizes: [[1440, 'Desktop', 900, 460], [820, 'Tablet', 1180, 250], [390, 'Phone', 844, 190]],
      pages: Object.entries(PAGES).map(([key, [label]]) => ({ key, label })),
    }],
  },
  draw: (key) => ({ title: `Tessel: ${PAGES[key][0]}`, css: ['/brand/identity.css', '/brand/icon-options.css'], body: PAGES[key][1]() }),
};
