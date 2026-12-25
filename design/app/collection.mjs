// The lab shows this collection as "App": the shipped window, and the same window after the open plans.
// Each page is the real app/index.html with its real styles and scripts. STATES says what is on screen.
import fs from 'node:fs';
import { CLIPS, FOLDER, pathOf, stillOf } from '../shared/clips.mjs';
import { DESKS, SCENES, desk } from './desks.mjs';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const NEXT = '2-next';

const WINDOW = [450, 'Window', 600, 230];
/** The shipped window has one size. Only Next can grow. */
const SIZES = { '1-current': [WINDOW], [NEXT]: [WINDOW, [800, 'Wide window', 600, 380], [1280, 'Large window', 800, 460]] };

const four = [0, 1, 2, 3];
const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const IMPORT_NOTE = 'Clip paths are absolute. Files that are not on this computer are left empty.';

// cells: which sample clip is in each cell. scene: what bridge.js does after the start. only: the design that has the page.
const STATES = {
  grid: {
    label: 'Grid',
    pages: {
      'empty-2x2': { label: '2×2, empty' },
      'empty-3x3': { label: '3×3, empty', grid: '3x3' },
      'filled-2x2': { label: '2×2, filled', cells: four, scene: 'ready' },
      'filled-3x3': { label: '3×3, filled', grid: '3x3', cells: nine },
      'part-filled': { label: 'Empty cells, one clip without a picture', grid: '3x3', cells: [0, 4, null, 'archive-take.mpg', null, 6, 1], scene: 'ready' },
      drop: { label: 'Drop a file on a cell', cells: [0, 1], scene: 'drop' },
      swap: { label: 'Drag to swap', cells: four, scene: 'swap' },
      'remove-clip': { label: 'Remove a clip', cells: four, scene: 'remove' },
      move: { label: 'Alt-drag to move (079)', cells: [0, 1, 2], scene: 'move', only: NEXT },
      focus: { label: 'Keyboard focus on a cell (080)', cells: [0], scene: 'focus', only: NEXT },
      crop: { label: 'Fit is Crop (077)', cells: four, prefs: { fit: 'crop' }, scene: 'ready', only: NEXT },
    },
  },
  settings: {
    label: 'Advanced',
    pages: {
      advanced: { label: 'Advanced', cells: four, scene: 'advanced' },
      audio: { label: 'Choose the audio clip', cells: four, scene: 'audio' },
    },
  },
  convert: {
    label: 'Convert',
    pages: {
      analyzing: { label: 'Reads the clips', cells: four, scene: 'analyzing' },
      converting: { label: 'Converts', cells: four, scene: 'converting' },
      done: { label: 'Complete', cells: four, scene: 'done' },
    },
  },
  messages: {
    label: 'Messages',
    pages: {
      'msg-no-clips': { label: 'Convert with no clips', message: { text: 'Please select at least one video file' } },
      'msg-wrong-file': { label: 'Not a video', cells: [0, 1], message: { text: 'Please drop a video file (MP4, MOV, etc.)' } },
      'msg-no-room': { label: 'More files than cells', cells: four, message: { text: 'Some files were not added because there are no empty slots left.' } },
      'msg-no-access': { label: 'No access to a file', cells: [0, 1], message: { text: 'Could not access the dropped file. Please use click-to-select instead.' } },
      'msg-convert-error': { label: 'Convert failed', cells: four, scene: 'error', message: { text: 'Conversion failed (exit 1): No space left on device' } },
      'msg-convert-busy': { label: 'Convert is running already', cells: four, scene: 'error', message: { text: 'A conversion is already running' } },
      'msg-no-ffmpeg': { label: 'FFmpeg is missing', cells: four, scene: 'error', message: { text: 'FFmpeg binary not found for this platform' } },
      'msg-no-duration': { label: 'A clip cannot be read', cells: four, scene: 'error', message: { text: 'Could not read video duration' } },
      'msg-not-saved': { label: 'The file cannot be replaced', cells: four, scene: 'error', message: { text: 'Could not save output file (left mosaic.tessel-partial.mp4)' } },
      'msg-unexpected': { label: 'Unexpected error', cells: four, scene: 'error', message: { text: 'Unexpected error' } },
      'msg-import': { label: 'Layout imported', cells: four, message: { text: IMPORT_NOTE } },
      'msg-import-choice': { label: 'Replace or fill (083)', cells: [0, 1], only: NEXT, message: { title: 'Import layout', text: IMPORT_NOTE, buttons: ['Replace', 'Fill empty cells', 'Cancel'] } },
      'msg-import-invalid': { label: 'Import: not a layout', cells: four, message: { title: 'Import layout', text: 'That file is not valid JSON. The current grid was not changed.' } },
      'msg-import-unread': { label: 'Import: cannot read', cells: four, message: { title: 'Import layout', text: 'Could not read that file.' } },
      'msg-import-busy': { label: 'Import: convert is running', cells: four, message: { title: 'Import layout', text: 'A convert is running.' } },
      'msg-import-failed': { label: 'Import failed', cells: four, message: { title: 'Import layout', text: 'Could not import the layout.' } },
      'msg-export-busy': { label: 'Export: convert is running', cells: four, message: { title: 'Export layout', text: 'A convert is running.' } },
      'msg-export-none': { label: 'Export failed', cells: four, message: { title: 'Export layout', text: 'Could not export the layout.' } },
      'msg-export-failed': { label: 'Export: cannot write', cells: four, message: { title: 'Export layout', text: 'Could not write that file.' } },
    },
  },
};

const groupsFor = (id) => [
  ...Object.entries(STATES).map(([key, g]) => ({
    key,
    label: g.label,
    sizes: key === 'messages' ? [WINDOW] : SIZES[id],
    pages: Object.entries(g.pages).filter(([, s]) => !s.only || s.only === id).map(([k, s]) => ({ key: k, label: s.label })),
  })),
  { key: 'about', label: 'About', pages: [{ key: 'about', label: 'About Tessel', size: [300, 300], shown: 230 }] },
  ...DESKS.map((d) => ({
    key: d.key,
    label: `On ${d.label}`,
    pages: SCENES.filter((s) => !s.only || s.only === id).map((s) => ({ key: `${d.key}-${s.key}`, label: s.label, size: [1440, 900], shown: 460 })),
  })),
];

const plan = (file, label) => [label, `/product/plans/${file}.md`];

const items = [
  {
    id: '1-current',
    name: '1. Current',
    summary: 'The app as it ships. The window runs the real code from app/, so a change in the product shows here at once.',
    status: 'built',
    facts: [
      ['Window', '450×600, fixed. About is 300×300. The title bar, and on Windows and Linux the menu, take their height from that.'],
      ['Drawn by hand', 'The desktops, the menus, the file dialogs and the texts on the Messages pages. When main.js or lib/ changes a text, change it here too.'],
      ['Phones and tablets', 'None. Tessel is a desktop app (PRODUCT.md). The website in Brand has the phone and tablet sizes.'],
    ],
    docs: [plan('README', 'All plans')],
    thumb: ['mac-window', 1440, 900],
    groups: groupsFor('1-current'),
  },
  {
    id: NEXT,
    name: '2. Next',
    summary: 'The same look after the open plans, and a window that can grow.',
    status: 'open',
    facts: [
      ['076 Choose several clips', 'The file dialog takes several files and fills the empty cells.'],
      ['077 Fit in the cells', 'Letterbox and Crop show in the cell pictures.'],
      ['078 Last file name', 'The save dialog starts with the last mosaic name.'],
      ['079 Alt-drag', 'Moves a clip to an empty cell. Without Alt it copies, as now.'],
      ['080 Keyboard', 'Each cell takes the focus and opens with Enter or Space.'],
      ['081 Clear', 'A Clear button beside the grid switch. The logo does nothing.'],
      ['083 Import', 'Replace the grid, or fill only the empty cells.'],
      ['085 Show the file', 'The file manager opens with the new mosaic selected.'],
      ['Window that grows', 'A proposal. It has no plan yet. The grid takes the space, and the two buttons stand side by side from 700 wide.'],
      ['Message place', 'A proposal. It has no plan yet. "Conversion complete" now covers the word Convert, so here it stands above the buttons.'],
      ['Not visible', '074, 075, 082 and 084 change behaviour, not the look.'],
    ],
    docs: [
      plan('076-click-picker-multiselect', '076 Choose several clips'), plan('077-preview-object-fit', '077 Fit in the cells'), plan('078-last-save-basename', '078 Last file name'),
      plan('079-alt-move-to-empty', '079 Alt-drag'), plan('080-keyboard-dropzones', '080 Keyboard'), plan('081-explicit-clear', '081 Clear'),
      plan('083-import-fill-empty', '083 Import'), plan('085-reveal-output-on-done', '085 Show the file'),
    ],
    thumb: ['mac-window', 1440, 900],
    groups: groupsFor(NEXT),
  },
];

/** The HTML of an app page with its files, the bridge before its scripts, and the patches of a design after them. */
const run = (file, state, { css = [], js = [] } = {}) => read(file)
  .replace(/(href|src)="(css|js)\//g, '$1="/product/app/$2/')
  .replace('</head>', `${['/app/lab.css', ...css].map((href) => `<link rel="stylesheet" href="${href}">`).join('')}</head>`)
  .replace('<script src=', () => `<script type="application/json" id="lab-state">${JSON.stringify(state).replace(/</g, '\\u003c')}</script><script src="/app/bridge.js"></script><script src=`)
  .replace('</body>', `${[...js, '/lab/ui/page.js'].map((src) => `<script src="${src}"></script>`).join('')}</body>`);

const stateOf = ({ grid = '2x2', cells = [], prefs, scene, message }) => ({
  folder: FOLDER,
  stills: Object.fromEntries(CLIPS.map((c) => [c.name, stillOf(c)])),
  scene: scene ?? (message ? 'message' : ''),
  message,
  prefs: {
    version: 1, gridType: grid, width: 1280, height: 720, audio: cells.length ? 'first' : 'none', fit: 'letterbox', padMode: 'black', durationMode: 'longest', lastSaveDir: FOLDER, ...prefs,
    paths: Array.from({ length: 9 }, (_, i) => { const c = cells[i]; return typeof c === 'number' ? pathOf(CLIPS[c]) : c ? `${FOLDER}/${c}` : null; }),
  },
});

const PAGES = Object.assign({}, ...Object.values(STATES).map((g) => g.pages));

export default {
  key: 'app',
  order: 1,
  title: 'App',
  items,
  render: (id, key) => {
    if (key === 'about') return run('app/about.html', { version: JSON.parse(read('package.json')).version });
    if (PAGES[key]) return run('app/index.html', stateOf(PAGES[key]), id === NEXT ? { css: ['/app/next.css'], js: ['/app/next.js'] } : {});
    return desk(key, { next: id === NEXT });
  },
};
