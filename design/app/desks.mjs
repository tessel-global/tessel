// The app on each desktop. The app window is the real page in a frame. The system around it is drawn here.
import { disc, tile } from '../shared/app-icon.mjs';
import { CLIPS, stillOf } from '../shared/clips.mjs';
import { icon } from '../shared/icons.mjs';
import { page } from '../shared/page.mjs';

export const SCENES = [
  { key: 'window', label: 'The window' },
  { key: 'menu', label: 'The File menu' },
  { key: 'about', label: 'About' },
  { key: 'open', label: 'Choose a clip' },
  { key: 'save', label: 'Save the mosaic' },
  { key: 'reveal', label: 'The new file is shown (085)', only: '2-next' },
];
// bar and menu: the height that the title bar and the menu take from the 600 of the window.
export const DESKS = [
  { key: 'mac', label: 'macOS', files: 'Finder', bar: 28, menu: 0, close: ['Close Window', '⌘W'] },
  { key: 'windows', label: 'Windows', files: 'File Explorer', bar: 32, menu: 24, close: ['Exit', ''] },
  { key: 'linux', label: 'Linux', files: 'Files', bar: 36, menu: 26, close: ['Quit', 'Ctrl+Q'] },
];

const appIcon = (draw, size) => `<img src="data:image/svg+xml,${encodeURIComponent(draw(size))}" alt="">`;

const controls = (os) => (os.key === 'mac' ? '<span class="lights"><i></i><i></i><i></i></span>' : `<span class="controls">${os.key === 'windows' ? `${icon('Remove01')}${icon('Square')}` : ''}${icon('Cancel01')}</span>`);
const FILE_MENU = (os) => `<ul class="menu"><li>Export layout…</li><li>Import layout…</li><li class="line"></li><li>${os.close[0]}<span>${os.close[1]}</span></li></ul>`;

const appWindow = (os, { title, src, x, y, w, h, menu = false, open = false, front = true }) => {
  const inside = h - os.bar - (menu ? os.menu : 0);
  const bar = os.key === 'windows' ? `${appIcon(disc, 16)}<b>${title}</b>` : `<b>${title}</b>`;
  return `<section class="win${front ? ' front' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="${title} window">
<header style="height:${os.bar}px">${os.key === 'mac' ? controls(os) + bar : bar + controls(os)}</header>
${menu && os.menu ? `<nav style="height:${os.menu}px"><span${open ? ' class="on"' : ''}>File${open ? FILE_MENU(os) : ''}</span><span>Help</span></nav>` : ''}
<iframe src="${src}" title="${title}" width="${w}" height="${inside}"></iframe></section>`;
};

/** The file dialogs and the file manager are one drawing: places on the left, files on the right. */
const files = (os, { title, rows, name, action, chosen, places = ['Desktop', 'Documents', 'Downloads', 'Movies'], folder = 'harbor-day' }) => `<section class="win files front" aria-label="${title}">
<header>${os.key === 'mac' ? `${action ? '' : controls(os)}<b>${title}</b>` : `<b>${title}</b>${controls(os)}`}</header>
${name ? `<p class="name"><label>${os.key === 'windows' ? 'File name' : 'Save As'}</label><span>${name}</span></p>` : ''}
<div class="cols"><ul class="places">${places.map((p) => `<li${p === 'Movies' ? ' class="on"' : ''}>${icon('Folder01')}${os.key === 'mac' || p !== 'Movies' ? p : 'Videos'}</li>`).join('')}</ul>
<div class="list"><p class="path">${folder}</p><ul>${rows.map((r) => `<li${chosen.includes(r.name) ? ' class="on"' : ''}><img src="${r.still}" alt=""><span>${r.name}</span><small>${r.length ?? ''}</small></li>`).join('')}</ul></div></div>
${action ? `<footer>${name ? '' : `<small>${chosen.length > 1 ? `${chosen.length} files selected` : 'Movies'}</small>`}<button type="button">Cancel</button><button type="button" class="main">${action}</button></footer>` : ''}</section>`;

const systemBar = (os, { front, menuOpen }) => {
  if (os.key === 'mac') return `<div class="menubar"><span class="apple">${icon('Apple01')}</span><b>${front}</b>${front === 'Tessel' ? `<span${menuOpen ? ' class="on"' : ''}>File${menuOpen ? FILE_MENU(os) : ''}</span>` : '<span>File</span><span>Edit</span><span>View</span>'}<time>Thu 24 Dec 9:41</time></div><div class="dock"><i>${icon('Folder01')}</i><i>${icon('Globe02')}</i><i>${icon('Mail01')}</i><i>${icon('Image01')}</i><i class="app">${appIcon(tile, 128)}</i></div>`;
  if (os.key === 'windows') return `<div class="taskbar"><i>${icon('GridView')}</i><i>${icon('Search01')}</i><i>${icon('Folder01')}</i><i>${icon('Globe02')}</i><i class="app">${appIcon(disc, 24)}</i><time>9:41<br>24/12/2026</time></div>`;
  return `<div class="topbar"><b>Activities</b><time>24 Dec 09:41</time></div><div class="launcher"><i>${icon('Folder01')}</i><i>${icon('Globe02')}</i><i>${icon('Mail01')}</i><i class="app">${appIcon(disc, 256)}</i><i>${icon('GridView')}</i></div>`;
};

export const desk = (key, { next }) => {
  const [osKey, scene] = key.split('-');
  const os = DESKS.find((d) => d.key === osKey);
  const [w, h] = next ? [800, 640] : [450, 600];
  const place = { x: Math.round((1440 - w) / 2), y: 120, w, h };
  const main = appWindow(os, { title: 'Tessel', src: `${scene === 'reveal' ? 'done' : scene === 'open' ? 'empty-2x2' : 'filled-2x2'}.html`, ...place, menu: true, open: scene === 'menu', front: ['window', 'menu'].includes(scene) });
  const clips = CLIPS.map((c) => ({ name: c.name, still: stillOf(c), length: c.length }));
  const mosaic = { name: 'harbor-mosaic.mp4', still: '/app/mosaic.svg' };
  const over = {
    window: () => '',
    menu: () => '',
    about: () => appWindow(os, { title: 'About Tessel', src: 'about.html', x: place.x + w - 120, y: 220, w: 300, h: 300 }),
    open: () => files(os, { title: 'Open', rows: clips, chosen: clips.slice(0, next ? 4 : 1).map((c) => c.name), action: 'Open' }),
    save: () => files(os, { title: 'Save', rows: clips.slice(0, 5), chosen: [], name: next ? mosaic.name : 'tesselate1798105260000.mp4', action: 'Save' }),
    reveal: () => files(os, { title: 'harbor-day', rows: [mosaic, ...clips.slice(0, 6)], chosen: [mosaic.name] }),
  }[scene]();
  return page({ title: `Tessel on ${os.label}`, css: ['/app/desks.css'], cls: `desk ${os.key}`, body: `${systemBar(os, { front: scene === 'reveal' ? os.files : 'Tessel', menuOpen: scene === 'menu' })}<main>${main}${over}</main>` });
};
