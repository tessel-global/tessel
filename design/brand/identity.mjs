// The marks, the icons and the style of Tessel, one page for each. Values come from the app, so the pages cannot drift from it.
import fs from 'node:fs';
import { disc, favicon, tile, touch } from '../shared/app-icon.mjs';
import { CLIPS, stillOf } from '../shared/clips.mjs';
import { icon } from '../shared/icons.mjs';
import { WORD, letter, wordmark } from '../shared/logo.mjs';
import { esc } from '../shared/page.mjs';

const read = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const TOKENS = Object.fromEntries([...read('../shared/tokens.css').matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));

const still = (name) => stillOf(CLIPS.find((c) => c.still === name));
const picture = (name, alt = '') => `<img class="pic" src="${still(name)}" alt="${alt}">`;
const empty = `<span class="cell">${icon('Add01')}</span>`;
const letterCell = (name) => `<span class="cell">${letter(name)}</span>`;
const row = (cells, tag = 'td') => cells.map((c) => `<${tag}>${c}</${tag}>`).join('');

/** A section: the heading and its reason on the left, the evidence on the right. */
const section = (title, text, content, cls = '') => `
  <section class="part ${cls}">
    <div class="part-say"><h2>${title}</h2>${text}</div>
    <div class="part-show">${content}</div>
  </section>`;

/* Contrast, by the WCAG 2 formula. */
const luminance = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// Rounded down, so 4.49 never reads as a pass.
const ratio = (a, b) => `${(Math.floor(contrast(TOKENS[a], TOKENS[b]) * 10) / 10).toFixed(1)}:1`;

const uri = (source) => `data:image/svg+xml,${encodeURIComponent(source)}`;
const img = (src, size, alt = '') => `<img src="${esc(src)}" width="${size}" height="${size}" alt="${alt}">`;

/** The real pixels of an icon at a size, drawn large. PIXEL_SCRIPT makes the large picture from the one in the caption. */
const pixels = (src, size, name, note) => `
  <figure class="px" data-size="${size}">
    <figcaption>${img(src, size)}<span><b>${name}, ${size} px</b>${note}</span></figcaption>
  </figure>`;
const PIXEL_SCRIPT = `<script>
document.documentElement.dataset.lab = 'wait';
Promise.all([...document.querySelectorAll('.px')].map(async (figure) => {
  const source = figure.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = figure.dataset.size;
  await source.decode();
  const pen = canvas.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(source, 0, 0, canvas.width, canvas.height);
  const large = new Image();
  large.className = 'px-large';
  large.alt = figure.querySelector('b').textContent + ', enlarged';
  large.src = canvas.toDataURL();
  await large.decode();
  figure.prepend(large);
})).finally(() => { delete document.documentElement.dataset.lab; });
</script>`;

const GROUNDS = [
  ['navy', 'On navy', 'The app window', ratio('white', 'navy')],
  ['ink', 'On ink', 'Cells and dark pages', ratio('white', 'ink')],
  ['white', 'On white', 'Paper and light pages', ratio('ink', 'white')],
  ['clip', 'On a clip', 'Only over a dark, quiet part'],
];
const WRONG = [
  ['stretch', 'Do not stretch it', wordmark()],
  ['tilt', 'Do not turn it', wordmark()],
  ['colour', 'Do not colour it', wordmark()],
  ['order', 'Do not move letters', ['t', 'e', 'l', 's', 'e', 's'].map((l) => letter(l)).join('')],
  ['retype', 'Do not type it in a font', '<span>TESSEL</span>'],
  ['busy', 'Do not put it on a light picture', `${picture('ferry')}${wordmark()}`],
];
// The narrowest opening in the letters: the slot of the E and the S, from the paths in logo.mjs.
const slotAt = (width) => ((21.0938 - 14.0625) / 355.25 * width).toFixed(1);

const logo = () => `
<main class="sheet">
  <header class="logo-top">
    ${wordmark('logo-full')}
    <div><h1>Six letters, one square each</h1>
    <p class="lead">Every letter of the wordmark fills the same square. On one line it is a name. Cut apart, the letters are tiles that stand in the grid beside the clips.</p></div>
  </header>
  <section class="grounds" aria-label="Backgrounds">${GROUNDS.map(([key, name, use, value]) => `
    <figure class="on-${key}">${key === 'clip' ? picture('street') : ''}${wordmark()}<figcaption><b>${name}</b><span>${use}</span>${value ? `<span>${value}</span>` : ''}</figcaption></figure>`).join('')}
  </section>
  ${section('Clear space', '<p>Keep half a letter free on every side. Nothing enters the dashed line: no text, no edge, no other logo.</p>', `
    <div class="clear"><i></i><i></i><i></i><i></i>${wordmark()}</div>`)}
  ${section('Smallest size', `<p>64 px wide on a screen. There, the slot in the E and the S is ${slotAt(64)} px high. A smaller mark closes up, so use the app icon.</p>`, `
    <ul class="sizes">${[200, 128, 64].map((w) => `<li><span style="width:${w}px">${wordmark()}</span><b>${w} px</b><small>${w === 200 ? 'The app window' : `Slot ${slotAt(w)} px`}</small></li>`).join('')}<li>${img(uri(disc(32)), 32, 'App icon')}<b>Below 64 px</b><small>The app icon</small></li></ul>`)}
  ${section('Letters as tiles', '<p>The name can break as TES and SEL, or stay on one row. The letters keep their order. Clips and empty cells fill the other places.</p>', `
    <div class="tiles">
      <div class="tiles-wide" role="img" aria-label="The name on two rows, next to one clip and two empty cells">${WORD.slice(0, 3).map(letterCell).join('')}<span class="cell wide">${picture('harbor')}</span>${WORD.slice(3).map(letterCell).join('')}${empty}${empty}</div>
      <div class="tiles-row" role="img" aria-label="The name on one row of cells">${WORD.map(letterCell).join('')}</div>
      <div class="tiles-square" role="img" aria-label="The name on two rows above three clips">${WORD.map(letterCell).join('')}${['market', 'rain', 'train'].map((c) => `<span class="cell">${picture(c)}</span>`).join('')}</div>
    </div>`, 'is-wide')}
  ${section('Wrong uses', '<p>Each of these breaks the square or makes the name hard to read.</p>', `
    <ul class="wrong">${WRONG.map(([key, text, art]) => `<li><span class="wrong-art is-${key}">${art}</span><p>${icon('Cancel01')}${text}</p></li>`).join('')}</ul>`, 'is-wide')}
  ${section('Files', '<p>The three files have the same drawing. The README shows the white or the dark one, by the mode of the reader.</p>', `
    <div class="table"><table><thead><tr>${row(['File', 'Colour', 'Use'], 'th')}</tr></thead><tbody>
      <tr>${row(['<code>logo.svg</code>', 'The text colour', 'Inside HTML'])}</tr>
      <tr>${row(['<code>logo-light.svg</code>', '<code>#ffffff</code>', 'On dark'])}</tr>
      <tr>${row(['<code>logo-dark.svg</code>', '<code>#24292f</code>', 'On light. Not the ink of the app yet'])}</tr>
    </tbody></table></div>`)}
</main>`;

const pair = (size) => `
  <figure class="pair" style="--s:${size}px"><div>${img(uri(tile(size)), size, `macOS icon at ${size} pixels`)}${img(uri(disc(size)), size, `Windows and Linux icon at ${size} pixels`)}</div><figcaption><b>${size} px</b><span>macOS, others</span></figcaption></figure>`;

const appIcon = () => `
<main class="sheet">
  <header class="icon-top">
    <div><h1>A T made of cells</h1>
    <p class="lead">Nine cells. Four are full, and they draw the T of the wordmark. Five are open, like cells that wait for a clip.</p>
    <p>macOS gives every app the same tile, so the icon there is a tile. Windows and Linux keep the disc. The cells take a little more than half of the width, so the edges stay free.</p></div>
    <div class="two"><figure>${img(uri(tile(1024)), 1024, 'App icon for macOS')}<figcaption><b>macOS</b></figcaption></figure><figure>${img(uri(disc(1024)), 1024, 'App icon for Windows and Linux')}<figcaption><b>Windows and Linux</b></figcaption></figure></div>
  </header>
  ${section('Every size', '<p>The tile is on the left of each pair, the disc on the right.</p><p class="narrow">On this screen, the largest pair is smaller than its label.</p>', `
    <div class="pairs">${[256, 128, 64].map(pair).join('')}<figure class="on-paper"><div>${img(uri(tile(128)), 128, 'macOS icon on white')}${img(uri(disc(128)), 128, 'Windows and Linux icon on white')}</div><figcaption><b>On white</b>The ring of the disc is gone</figcaption></figure></div>`, 'is-wide')}
  <section class="small">
    <div class="small-say"><h2>A simpler drawing up to 40 px</h2>
    <p>An outline is less than a pixel here, and the ring takes most of the light. So the small drawing has none of them. Every cell sits on whole pixels, and an open cell is a dim square.</p>
    <p>Only the Windows file has it. macOS 26 puts a small picture on a grey tile, so the macOS file starts at 64 px and the system scales it.</p></div>
    <div class="px-row">
      ${pixels(uri(disc(16)), 16, 'Title bar', 'Cells of 2 px, gaps of 1')}
      ${pixels(uri(disc(20)), 20, 'Title bar, 125%', 'Cells of 3 px, gaps of 1')}
      ${pixels(uri(disc(24)), 24, 'Taskbar', 'Cells of 4 px, gaps of 1')}
      ${pixels(uri(disc(30)), 30, 'Taskbar, 125%', 'Cells of 4 px, gaps of 2')}
    </div>
  </section>
  ${section('Files in the app', '<p>The drawings are in <code>design/shared/app-icon.mjs</code>. After a change, run <code>npm run design:icons</code> to make all the files again.</p>', `
    <div class="table"><table><thead><tr>${row(['File', 'Sizes inside', 'Used by'], 'th')}</tr></thead><tbody>
      <tr>${row(['<code>mac/icon.icns</code>', '64 to 1024', 'macOS package'])}</tr>
      <tr>${row(['<code>win/icon.ico</code>', '16, 20, 24, 30, 32, 36, 40, 48, 64, 128, 256', 'Windows package and windows'])}</tr>
      <tr>${row(['<code>icon-256.png</code>', '256', 'Linux windows'])}</tr>
      <tr>${row(['<code>linux/icon.png</code>', '1024', 'A launcher file, if you add one'])}</tr>
    </tbody></table></div>`)}
</main>${PIXEL_SCRIPT}`;

const others = (n) => '<span class="other"></span>'.repeat(n);
const dock = (cls = '') => `<div class="dock">${others(3)}<span class="dock-app ${cls}">${img(uri(tile(96)), 96, 'Tessel')}<i></i><b>Tessel</b></span>${others(3)}</div>`;
const TASKBAR = `<div class="taskbar"><div><span class="win-start"><i></i><i></i><i></i><i></i></span>${others(2)}<span class="win-app">${img(uri(disc(24)), 24, 'Tessel')}</span>${others(2)}</div><span class="win-clock">10:24</span></div>`;

const inSystem = () => `
<main class="sheet">
  <header class="plain-top"><h1>In the Dock, the taskbar and the launcher</h1>
  <p class="lead">The icon stands beside other apps, on a wallpaper that nobody chose for it. The grey tiles are other apps.</p></header>
  <section class="system">
    <div class="scene scene-main" style="background-image:url(${still('rooftop')})">${dock()}</div>
    <div class="system-say"><h2>macOS Dock</h2><p>The tile has the size and the shape of its neighbours. macOS 26 shows it as it is. The old disc stood on a grey tile there.</p></div>
    <div class="system-half">
      <div class="scene" style="background-image:url(${still('harbor')})">${dock()}</div>
      <h3>On a light wallpaper</h3><p>Navy is dark enough to stand out without a ring.</p>
    </div>
    <div class="system-half">
      <div class="scene" style="background-image:url(${still('rooftop')})">${dock('is-clear')}</div>
      <h3>Clear icons, dark</h3><p>In this style, macOS 26 takes the colour out of every icon. The cells carry the T without it.</p>
    </div>
  </section>
  <section class="system">
    <div class="scene scene-main scene-win" style="background-image:url(${still('ferry')})">${TASKBAR}</div>
    <div class="system-say"><h2>Windows taskbar</h2><p>The icon is 24 px here, and the file has a drawing for exactly that size. At 125% and 150% it takes the 30 and the 36.</p></div>
    <div class="px-row is-two">${pixels(uri(disc(24)), 24, 'Taskbar', 'At 100%')}${pixels(uri(disc(36)), 36, 'Taskbar', 'At 150%')}</div>
  </section>
  <section class="system">
    <div class="scene scene-main scene-linux" style="background-image:url(${still('rain')})"><ul>${others(3).replaceAll('<span class="other"></span>', '<li><span class="other"></span><i></i></li>')}<li class="is-app">${img('/product/icons/linux/icon.png', 96, '')}<b>Tessel</b></li>${others(2).replaceAll('<span class="other"></span>', '<li><span class="other"></span><i></i></li>')}</ul></div>
    <div class="system-say"><h2>Linux launcher</h2><p>The grid of apps shows the full icon with the name below it. The package does not add a launcher file. If you make one, name <code>linux/icon.png</code> in it.</p></div>
  </section>
</main>${PIXEL_SCRIPT}`;

const tabs = (mode) => `<div class="tabs is-${mode}"><span class="tab is-on">${img(uri(favicon()), 16)}<b>Tessel</b>${icon('Cancel01')}</span><span class="tab"><i></i><b>Another page</b></span></div>`;
const TAGS = `<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">`;

const siteIcons = () => `
<main class="sheet">
  <header class="fav-top">
    <div><h1>The favicon is a tile</h1>
    <p class="lead">A browser gives 16 px. A disc wastes the corners, so the website icon is a square of ink with the same nine cells.</p></div>
    <figure class="plan">${img(uri(favicon()), 480, 'The favicon, enlarged with its pixel grid')}<figcaption>Sixteen pixels: edges of 4, cells of 2, gaps of 1</figcaption></figure>
  </header>
  ${section('In a browser', '<p>One file for light and dark windows. On a dark window the tile edge is quiet and the white cells do the work.</p>', `
    <div class="browser">${tabs('light')}<p>tab, light window</p></div><div class="browser is-dark">${tabs('dark')}<p>tab, dark window</p></div>`)}
  ${section('On a home screen', '<p>The touch icon is 180 px and has no round corners of its own. The phone cuts them. There is room here for the open cells of the app icon.</p>', `
    <div class="home"><div class="phone" style="background-image:url(${still('phone')})"><ul>${'<li><span class="other"></span></li>'.repeat(5)}<li>${img(uri(touch()), 60, '')}<b>Tessel</b></li></ul></div>
    <figure>${img(uri(touch()), 180, 'Touch icon')}<figcaption>180 px, before the phone cuts the corners</figcaption></figure></div>`)}
  ${section('Files and tags', '<p>Three files, ready in <code>design/shared/favicon/</code>. The website does not exist yet. The <code>.ico</code> is for browsers that do not read an SVG icon.</p>', `
    <ul class="fav-sizes">${[16, 32, 48, 180].map((s) => `<li>${img(uri(s === 180 ? touch() : favicon()), s)}<b>${s} px</b></li>`).join('')}</ul>
    <pre tabindex="0" aria-label="HTML for the head of the website"><code>${esc(TAGS)}</code></pre>`)}
</main>`;

const COLOURS = [
  ['navy', 'Navy', 'The window', 'white'],
  ['ink', 'Ink', 'Cells. Text on white', 'white'],
  ['white', 'White', 'The main action. Text on navy', 'ink'],
  ['label', 'Label', 'Names of fields', 'ink'],
  ['soft', 'Soft', 'Second text', 'ink'],
  ['danger', 'Danger', 'Remove, on hover only', 'ink'],
];
const CONTRAST = [
  ['white', 'navy', 'Text in the window', 4.5],
  ['white', 'ink', 'File names, selects', 4.5],
  ['ink', 'white', 'Convert', 4.5],
  ['label', 'navy', 'Field labels', 4.5],
  ['soft', 'navy', 'Advanced', 4.5],
  ['soft', 'ink', 'Second text in a cell', 4.5],
  ['white', 'danger', 'The cross on Remove, an icon', 3],
  ['ink', 'navy', 'A cell on the window', 0],
];
const TYPE = [
  ['Fill the grid', 72, 700, 'Headlines outside the app', 'is-head'],
  ['Shorter clips wait on black', 40, 700, 'Section headings outside the app', 'is-head'],
  ['Drop clips on the cells, then convert.', 18, 400, 'Text outside the app'],
  ['64%', 32, 600, 'Progress'],
  ['Convert', 20, 500, 'Main button', 'is-caps', 2],
  ['Select videos', 18, 500, 'Instruction', 'is-caps', 2],
  ['2×2', 13, 500, 'Grid switch', 'is-caps', 1],
  ['Advanced', 12, 600, 'Second button', 'is-caps', 1.44],
  ['Resolution', 11, 600, 'Field label', 'is-caps', 0.88],
  ['harbor-dawn.mp4', 11, 500, 'File name'],
];
const SPACES = [[4, 'Label to field'], [8, 'Between footer buttons'], [10, 'Between fields'], [17, 'Between cells'], [30, 'Edge of the window']];
const CORNERS = [[2, 'Option in a list'], [4, 'Cells, buttons, fields'], [6, 'Open list'], [8, 'Dialog']];
const SHADOWS = [['0 6px 14px rgb(0 0 0 / .32)', 'Cells and Convert'], ['0 12px 28px rgb(0 0 0 / .45)', 'Open list'], ['0 24px 40px rgb(0 0 0 / .45)', 'Dialog']];
const ICONS = [['Add01', 'Empty cell'], ['Tick02', 'Filled, no preview'], ['Cancel01', 'Remove, close'], ['SlidersHorizontal', 'Advanced'], ['ArrowDown01', 'Open a list'], ['Grid2X2', '2×2'], ['Grid3X3', '3×3']];

const style = () => `
<main class="sheet">
  <header class="plain-top"><h1>Style sheet</h1><p class="lead">Two dark blues, white and small corners. Colour comes from the clips.</p></header>
  <ul class="colours" aria-label="Colours">${COLOURS.map(([key, name, use, text]) => `
    <li class="c-${key}" style="background:${TOKENS[key]};color:${TOKENS[text]}"><b>${name}</b><code>${TOKENS[key]}</code><span>${use}</span></li>`).join('')}</ul>
  ${section('Contrast', '<p>The page calculates these values from the colours above. Text needs 4.5:1, an icon needs 3:1.</p><p>A cell is close to the window in colour. The shadow and the plus make it visible.</p>', `
    <div class="table contrast"><table><thead><tr>${row(['Pair', 'Used for', 'Contrast', 'Result'], 'th')}</tr></thead><tbody>${CONTRAST.map(([a, b, use, need]) => `
      <tr>${row([`<span class="pair-chip" style="color:${TOKENS[a]};background:${TOKENS[b]}" aria-hidden="true">${need === 4.5 ? 'Aa' : need ? icon('Cancel01') : '<i></i>'}</span>${a} on ${b}`, use, `<b>${ratio(a, b)}</b>`, need ? (contrast(TOKENS[a], TOKENS[b]) >= need ? `Passes ${need}:1` : `Fails ${need}:1`) : 'Not text'])}</tr>`).join('')}</tbody></table></div>`)}
  ${section('Type', '<p>The font of the system, so the app looks at home on each one. Controls use short upper case labels with letter spacing. Headlines and sentences do not.</p>', `
    <ul class="type">${TYPE.map(([text, size, weight, use, cls = '', spacing]) => `<li><p class="${cls}" style="--size:${size}px;font-weight:${weight}${spacing ? `;letter-spacing:${spacing}px` : ''}">${text}</p><small>${use}<br>${size} px, ${weight}</small></li>`).join('')}</ul>`)}
  ${section('Space', '<p>17 px between cells is the value to remember. The others are steps inside the window.</p>', `
    <ul class="spaces">${SPACES.map(([n, use]) => `<li><i style="width:${n}px"></i><b>${n}</b><span>${use}</span></li>`).join('')}</ul>`)}
  ${section('Corners and shadow', '<p>4 px is the corner of the app. Only floating parts are rounder.</p>', `
    <ul class="corners">${CORNERS.map(([n, use]) => `<li><i style="border-top-left-radius:${n * 4}px"></i><b>${n} px</b><span>${use}</span></li>`).join('')}</ul>
    <p class="fine">Corners are drawn four times larger.</p>
    <ul class="shadows">${SHADOWS.map(([value, use]) => `<li style="box-shadow:${value}"><b>${use}</b><code>${value}</code></li>`).join('')}</ul>`)}
  ${section('Icons', '<p>Hugeicons, with a line of 1.5 on a grid of 24. The app uses seven.</p>', `
    <ul class="icons">${ICONS.map(([name, use]) => `<li>${icon(name)}<span>${use}</span></li>`).join('')}</ul>`)}
</main>`;

/* The controls run on the real style.css. A page cannot hold :hover, so a class stands in for each state. */
const STATES = { ':hover': 'hover', ':focus-visible': 'focus', ':active': 'press' };
const appCss = () => Object.entries(STATES).reduce((css, [pseudo, name]) => css.replaceAll(pseudo, `:is(${pseudo}, .now-${name})`), read('../../app/css/style.css'));
const hi = (name) => icon(name, 'hi');
const state = (label, html) => `<li><div>${html}</div><small>${label}</small></li>`;
const states = (list, cls = '') => `<ul class="states ${cls}">${list.map(([label, html]) => state(label, html)).join('')}</ul>`;

const button = (cls, content) => ([label, now]) => [label, `<button type="button" class="${cls} ${now}">${content}</button>`];
const FOUR = [['Default', ''], ['Hover', 'now-hover'], ['Focus', 'now-focus'], ['Pressed', 'now-press']];
const cell = (cls, inner) => `<div class="dropzone ${cls}">${inner}</div>`;
const plus = `<span class="dropzone-icon empty-icon">${hi('Add01')}</span>`;
const remove = (now = '') => `<button type="button" class="close-btn ${now}" aria-label="Remove clip">${hi('Cancel01')}</button>`;
const clip = (i) => `<img class="cell-preview" src="${stillOf(CLIPS[i])}" alt=""><span class="file-label">${CLIPS[i].name}</span>`;
const select = (cls, now = '', open = 'false') => `<div class="output-field"><span class="output-field-label">Fit</span><div class="select ${cls}"><button type="button" class="select-trigger ${now}" aria-expanded="${open}"><span class="select-value">Letterbox</span><span class="select-chevron">${hi('ArrowDown01')}</span></button></div></div>`;
const LIST = `<div class="select-list"><div class="select-option is-active"><span class="select-option-label">Letterbox</span><span class="select-option-check">${hi('Tick02')}</span></div><div class="select-option"><span class="select-option-label">Crop</span></div></div>`;

const controls = () => `<style>@scope (.app) { ${appCss()} }</style>
<main class="sheet">
  <header class="plain-top"><h1>Controls and cells</h1><p class="lead">These parts run on the real <code>style.css</code> of the app. Change the app, and this page changes with it.</p></header>
  <div class="app">
  ${section('Convert', '<p>The only large white button in the window. It has no hover state. It moves down 2 px when you press it.</p>', states([FOUR[0], ...FOUR.slice(2)].map(button('button', 'Convert')), 'is-three'))}
  ${section('Advanced', '<p>The second action is an outline, so it does not compete with Convert.</p>', states(FOUR.map(button('button-secondary', `${hi('SlidersHorizontal')}Advanced`))))}
  ${section('Grid switch', '<p>White marks the grid in use.</p>', states([['In use', 'active'], ...FOUR.slice(0, 3)].map(button('grid-btn', `${hi('Grid2X2')}2×2`))))}
  ${section('Select', '<p>A white edge shows the field in use. A tick shows the value.</p>', states([['Default', select('')], ['Hover', select('', 'now-hover')], ['Focus', select('', 'now-focus')], ['Open', select('is-open', '', 'true') + LIST]]))}
  ${section('Cells', '<p>The plus says that the cell takes a clip. A filled cell shows the clip and keeps its name. Red appears in one place only: Remove, under the pointer.</p>', states([
    ['Empty', cell('empty', plus)],
    ['Empty, hover or file above', cell('empty now-hover', plus)],
    ['Filled', cell('file', clip(0) + remove())],
    ['Filled, hover', cell('file now-hover', clip(4) + remove())],
    ['Remove, hover', cell('file', clip(3) + remove('now-hover'))],
    ['Remove, focus', cell('file', clip(6) + remove('now-focus'))],
    ['Drag to another cell', cell('file dragging', clip(8) + remove())],
    ['Filled, no preview yet', cell('file', `<span class="dropzone-icon file-icon">${hi('Tick02')}</span><span class="file-label">${CLIPS[7].name}</span>${remove()}`)],
  ], 'is-cells'), 'is-wide')}
  </div>
</main>`;

const PAGES = {
  logo: ['Logo', logo],
  'app-icon': ['App icon', appIcon],
  'app-icon-in-system': ['Dock, taskbar, launcher', inSystem],
  'site-icons': ['Favicon and touch icon', siteIcons],
  'style-sheet': ['Style sheet', style],
  controls: ['Controls and cells', controls],
};

export default {
  item: {
    id: 'identity',
    name: '1. Logo and icons',
    summary: 'The wordmark, the app icon and the style of the app, with the rules to use them.',
    status: 'open',
    facts: [
      ['Idea', 'Each letter fills the same square, so the wordmark is also a set of tiles.'],
      ['App icon', 'macOS has a navy tile, because macOS 26 puts any other shape on a grey tile. Windows and Linux have the disc.'],
      ['Small sizes', 'Up to 40 px, the Windows file has a drawing without ring and outlines. The old cells ran together at 16 px.'],
      ['Files', 'npm run design:icons makes the files of the app and the favicons from shared/app-icon.mjs.'],
      ['Values', 'Contrast is calculated from tokens.css. The controls run on the real style.css.'],
    ],
    thumb: ['logo', 1440, 900],
    groups: [{
      key: 'identity',
      label: 'Sheets',
      sizes: [[1440, 'Desktop', 900, 460], [820, 'Tablet', 1180, 250], [390, 'Phone', 844, 190]],
      pages: Object.entries(PAGES).map(([key, [label]]) => ({ key, label })),
    }],
  },
  draw: (key) => {
    const [title, body] = PAGES[key];
    return { title: `Tessel: ${title}`, css: ['/brand/identity.css'], cls: `id-${key}`, body: body() };
  },
};
