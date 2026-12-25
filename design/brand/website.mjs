// The download site. The words come from README.md, PRODUCT.md, .github/workflows/release.yml and the messages in app/js/index.js.
import { tile } from '../shared/app-icon.mjs';
import { createRequire } from 'node:module';
import { CLIPS, pathOf, stillOf } from '../shared/clips.mjs';
import { icon } from '../shared/icons.mjs';
import { WORD, letter, wordmark } from '../shared/logo.mjs';

const { version } = createRequire(import.meta.url)('../../package.json');
const REPO = 'https://github.com/jamesso/tessel';
const RELEASES = `${REPO}/releases`;

const SYSTEMS = [
  { key: 'macos', name: 'macOS', needs: 'Apple Silicon, macOS 13 Ventura or later', file: 'tessel-macos-arm64.tar.gz' },
  { key: 'windows', name: 'Windows', needs: '64-bit', file: 'tessel-windows-x64.zip' },
  { key: 'linux', name: 'Linux', needs: '64-bit', file: 'tessel-linux-x64.tar.gz' },
];
const fileUrl = (s) => `${RELEASES}/latest/download/${s.file}`;

/* Shared pieces */
const still = (clip, alt = '') => `<img src="${stillOf(clip)}" alt="${alt}">`;
const plus = `<span class="cell is-empty">${icon('Add01')}</span>`;
const appView = (page, title, cls = '') => `<div class="app ${cls}"><iframe src="/lab/d/1-current/${page}.html" title="${title}" tabindex="-1" loading="eager"></iframe></div>`;

const NAV = [['site-download', 'Download'], ['site-help', 'Help'], ['site-news', 'What’s new']];
const header = (key) => `<a class="skip" href="#main">Skip to the content</a>
<header class="top wrap">
  <a class="brand" href="site-home.html">${wordmark()}</a>
  <nav aria-label="Pages">${NAV.map(([k, label]) => `<a href="${k}.html"${k === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
</header>`;

const footer = `<footer class="foot wrap">
  <div class="foot-word" role="img" aria-label="Tessel">${WORD.map((l) => `<span class="cell">${letter(l)}</span>`).join('')}</div>
  <p>Tessel ${version}. <a href="${REPO}/blob/master/LICENSE">MIT License</a> for the app, <a href="${REPO}/blob/master/NOTICE">GPL</a> for the bundled FFmpeg.</p>
  <p><a href="${REPO}">Source code</a> <a href="${REPO}/issues">Issues</a> <a href="${RELEASES}">All releases</a></p>
</footer>`;

// Three buttons are always in the page. The script only moves the white one to the visitor's system.
const getButtons = `<div class="gets">${SYSTEMS.map((s) => `<a class="btn${s.key === 'macos' ? ' is-main' : ''}" data-system="${s.key}" href="${fileUrl(s)}">${icon('Download01')}<span><span class="for">Download for </span>${s.name}</span></a>`).join('')}</div>`;

const mailLink = `mailto:?subject=${encodeURIComponent('Tessel for my computer')}&body=${encodeURIComponent(`Open this on the computer: ${RELEASES}`)}`;
const sendLink = `<div class="send">
  <p>Tessel needs a computer with macOS, Windows or Linux. Send yourself the link and open it there.</p>
  <a class="btn is-main" href="${mailLink}">${icon('Mail01')}Email me the link</a>
  <button class="btn" type="button" data-copy="${RELEASES}">${icon('Copy01')}<span role="status">Copy the link</span></button>
  <p class="send-address">Or type it: <b>github.com/jamesso/tessel/releases</b></p>
</div>`;

const script = `<script>
const system = /Win/.test(navigator.platform) ? 'windows' : /Linux/.test(navigator.platform) ? 'linux' : 'macos';
document.querySelectorAll('[data-system]').forEach((a) => a.classList.toggle('is-main', a.dataset.system === system));
document.querySelector('[data-copy]')?.addEventListener('click', async ({ currentTarget: button }) => {
  const done = await navigator.clipboard.writeText(button.dataset.copy).then(() => true, () => false);
  button.querySelector('span').textContent = done ? 'Copied' : 'Could not copy. Use the address below.';
});
</script>`;

const command = '<pre tabindex="0"><code>xattr -dr com.apple.quarantine /path/to/Tessel.app</code></pre>';
const macSteps = `<ol class="steps">
  <li><b>Extract</b> the archive you downloaded.</li>
  <li><b>Right-click</b> Tessel.app and choose Open. Do not double-click it.</li>
  <li><b>Click Open</b> when macOS asks about the unidentified developer.</li>
</ol>`;

/* Home */
const choice = (name, options) => `<div class="toggle" role="radiogroup" aria-label="${name}"><span>${name}</span>${options.map(([id, label], i) => `<input type="radio" name="${name}" id="${id}"${i ? '' : ' checked'}><label for="${id}">${label}</label>`).join('')}</div>`;

const sample = `<section class="sample wrap" aria-labelledby="sample-title">
  <div class="sample-head">
    <h2 id="sample-title">Up to nine clips in.<br>One file out.</h2>
    <div class="toggles">${choice('Grid', [['grid-2', '2×2'], ['grid-3', '3×3']])}${choice('Fit', [['fit-letterbox', 'Letterbox'], ['fit-crop', 'Crop']])}</div>
  </div>
  <ol class="clips" aria-label="Sample clips">${CLIPS.map((c) => `<li>${still(c)}<b>${c.name}</b><span>${c.length}</span></li>`).join('')}</ol>
  <figure class="output">
    <div class="output-frame" role="img" aria-label="The finished mosaic: the sample clips side by side in one picture">${CLIPS.map((c) => still(c)).join('')}</div>
    <figcaption><b>mosaic.mp4</b> H.264, 25 fps, 1280×720 or 1920×1080. Sample clips: switch the grid and the fit to see the output change.</figcaption>
  </figure>
</section>`;

const home = `<main id="main">
  <section class="hero wrap">
    <div class="hero-text">
      <h1>Drop clips, get one mosaic MP4.</h1>
      <p class="lead">Tessel puts up to nine videos in a 2×2 or 3×3 grid and saves one file. Encoded on this machine, never uploaded.</p>
      ${getButtons}
      <p class="needs">The Mac version needs Apple Silicon and macOS 13 or later. Windows and Linux need a 64-bit system.</p>
      ${sendLink}
    </div>
    <div class="cell hero-app">${appView('filled-2x2', 'The Tessel window with four clips in a 2×2 grid')}</div>
  </section>
  ${sample}
  <section class="files wrap" aria-labelledby="files-title">
    <h2 id="files-title">Download Tessel ${version}</h2>
    <ul>${SYSTEMS.map((s) => `<li><h3>${s.name}</h3><p>${s.needs}</p><a class="file" href="${fileUrl(s)}">${icon('Download01')}${s.file}</a></li>`).join('')}</ul>
  </section>
  <section class="first-open wrap" aria-labelledby="open-title">
    <div>
      <h2 id="open-title">The first time you open it on a Mac</h2>
      <p>macOS can say that the app is damaged. It does this for apps that come from outside the App Store.</p>
      <p><a href="site-download.html">All install steps, with the Terminal command</a></p>
    </div>
    ${macSteps}
  </section>
  <section class="local wrap" aria-labelledby="local-title">
    <div class="cell local-text">
      <h2 id="local-title">Your clips stay where they are.</h2>
      <p>Tessel reads them from your disk, encodes with the FFmpeg inside the app, and saves the MP4 in the folder you choose. There is no account to make, and the job works without a network.</p>
    </div>
    <span class="cell">${still(CLIPS[6])}</span>
    ${plus}
  </section>
</main>`;

/* Download */
const install = `<main id="main">
  <section class="page-head wrap">
    <h1>Install Tessel ${version}</h1>
    ${getButtons}
    ${sendLink}
  </section>
  <section class="system is-mac wrap" id="macos" aria-labelledby="mac-title">
    <div class="system-name">
      <h2 id="mac-title">macOS</h2><p>${SYSTEMS[0].needs}</p><a class="file" href="${fileUrl(SYSTEMS[0])}">${icon('Download01')}${SYSTEMS[0].file}</a>
      <div class="menu-art" aria-hidden="true">
        <span class="menu-app"><img src="data:image/svg+xml,${encodeURIComponent(tile(1024))}" alt="" width="112" height="112">Tessel.app</span>
        <span class="menu"><b>Open</b><span>Show Package Contents</span><span>Move to Trash</span></span>
      </div>
    </div>
    <div class="system-steps">
      ${macSteps}
      <h3>If macOS still says the app is damaged</h3>
      <p>This is normal for apps that do not come from the App Store. Open Terminal, run this command with the real path to the app, then open Tessel as usual.</p>
      ${command}
    </div>
  </section>
  ${SYSTEMS.slice(1).map((s) => `<section class="system wrap" id="${s.key}" aria-labelledby="${s.key}-title">
    <div class="system-name"><h2 id="${s.key}-title">${s.name}</h2><p>${s.needs}</p><a class="file" href="${fileUrl(s)}">${icon('Download01')}${s.file}</a></div>
    <div class="system-steps"><ol class="steps"><li><b>Extract</b> the archive you downloaded.</li><li><b>Run</b> the Tessel executable.</li></ol></div>
  </section>`).join('\n')}
  <p class="after wrap">Is Tessel open? <a href="site-help.html">Make your first mosaic</a></p>
</main>`;

/* Help */
const seconds = (clip) => clip.length.split(':').reduce((total, part) => total * 60 + Number(part), 0);
const four = CLIPS.slice(0, 4);
const longest = Math.max(...four.map(seconds));

const SETTINGS = [
  { name: 'Resolution', text: '<b>1280×720</b> is the default. Choose <b>1920×1080</b> for a larger picture.', art: '<div class="art-size"><span><b>1920×1080</b></span><span><b>1280×720</b></span></div>' },
  { name: 'Audio', text: '<b>Mute</b> is the default. Or choose the one cell that you want to hear.', art: `<div class="art-pair is-four">${four.map((c, i) => `<span class="cell">${still(c)}${i === 1 ? `<i class="is-on">${icon('VolumeHigh')}</i>` : `<i>${icon('VolumeOff')}</i>`}</span>`).join('')}</div>` },
  { name: 'Fit', text: '<b>Letterbox</b> shows the whole clip with black beside it. <b>Crop</b> fills the cell and cuts the edges.', art: `<div class="art-pair"><figure><span class="cell is-black">${still(CLIPS[2])}</span><figcaption>Letterbox</figcaption></figure><figure><span class="cell is-crop">${still(CLIPS[2])}</span><figcaption>Crop</figcaption></figure></div>` },
  { name: 'Duration', text: '<b>Full length</b> lasts as long as the longest clip. You can also stop at 5, 15, 30 or 60 seconds from the start.', art: `<div class="art-bars">${four.map((c) => `<span><i style="width:${Math.round((seconds(c) / longest) * 100)}%"><b>${c.length}</b></i></span>`).join('')}<p>The outline is the part that Tessel pads.</p></div>` },
  { name: 'Pad', text: 'What a short clip shows after it ends. <b>Black</b> is the default. <b>Freeze</b> holds the last frame.', art: `<div class="art-pair"><figure><span class="cell is-black"></span><figcaption>Black</figcaption></figure><figure><span class="cell">${still(CLIPS[3])}</span><figcaption>Freeze</figcaption></figure></div>` },
];

const PROBLEMS = [
  ['Please drop a video file (MP4, MOV, etc.)', 'Tessel does not know this file as a video. Use an MP4, MOV, M4V, WebM, AVI or MKV file.'],
  ['Could not access the dropped file.', 'Click the cell and choose the file in the dialog.'],
  ['Some files were not added because there are no empty slots left.', 'Switch to 3×3, or drop one file on the cell that you want to replace.'],
  ['Video conversion error: Conversion failed (exit 1): …', 'The last part comes from FFmpeg. Your clips stay in the grid. Remove one clip and convert again until you find the one that fails, then replace it with an MP4 copy.'],
];

const HELP = [
  ['start', 'Make a mosaic', `<div class="with-app"><ol class="steps is-long">
      <li><b>Choose the grid.</b> 2×2 or 3×3.</li>
      <li><b>Add your clips.</b> Drop them on a cell, or click a cell to browse. Drop several files and they fill the empty cells in order.</li>
      <li><b>Open Advanced</b> to change the output. You can skip this.</li>
      <li><b>Click Convert</b> and choose where to save. You can cancel while it runs.</li>
      <li><b>Export again</b> if you want a change. The clips stay in the grid.</li>
    </ol><div class="cell">${appView('empty-2x2', 'The Tessel window with an empty 2×2 grid', 'is-small')}</div></div>`],
  ['formats', 'Formats', `<ul class="formats">${['MP4', 'MOV', 'M4V', 'WebM', 'AVI', 'MKV'].map((f) => `<li class="cell">${f}</li>`).join('')}</ul>
    <p>These are the formats that you can browse for. MP4 is recommended. The result is always an MP4 with H.264 video at 25 fps.</p>`],
  ['settings', 'Settings', `<p>All five are behind the Advanced button, above Convert.</p>
    <dl class="settings">${SETTINGS.map((s) => `<div><dt>${s.name}</dt><dd><p>${s.text}</p>${s.art}</dd></div>`).join('')}</dl>`],
  ['layouts', 'Layouts', `<div class="moves">
      <figure><div class="art-move"><span class="cell">${still(CLIPS[4])}</span>${icon('ArrowDataTransferHorizontal')}<span class="cell">${still(CLIPS[8])}</span></div><figcaption><b>Swap</b> Drag a clip onto another clip.</figcaption></figure>
      <figure><div class="art-move"><span class="cell">${still(CLIPS[4])}</span>${icon('ArrowRight02')}${plus}</div><figcaption><b>Copy</b> Drag a clip onto an empty cell.</figcaption></figure>
    </div>
    <p>You do not need to fill the grid. Empty cells are black in the MP4.</p>
    <p>To keep a grid for later, choose <b>Export layout…</b> in the File menu. <b>Import layout…</b> opens it again. The file holds the full path of each clip, so a clip that moved, or that is on another computer, leaves its cell empty.</p>
    <p>Tessel also remembers the last grid and its settings when you quit.</p>`],
  ['problems', 'When a clip fails', `<dl class="problems">${PROBLEMS.map(([message, fix]) => `<div><dt>${message}</dt><dd>${fix}</dd></div>`).join('')}</dl>
    <p class="ask">Still stuck? <a href="${REPO}/issues">Look in the issues on GitHub</a>, or open a new one. Write your system, the Tessel version and the steps that led to the problem.</p>`],
];

const help = `<main id="main" class="help wrap">
  <h1>How to use Tessel</h1>
  <nav class="help-nav" aria-label="On this page">${HELP.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>
  <div class="help-body">${HELP.map(([id, title, body]) => `<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${body}</section>`).join('\n')}</div>
</main>`;

/* What's new */
// A few lines of the file that Export layout… writes (lib/prefs.js).
const layoutFile = `{
  "gridType": "2x2",
  "fit": "letterbox",
  "paths": [
${CLIPS.slice(0, 3).map((c) => `    "${pathOf(c)}",`).join('\n')}
    …`;
const NEWS = [
  { title: 'Place the clips', art: `<div class="mini">${CLIPS.slice(0, 5).map((c) => `<span class="cell">${still(c)}</span>`).join('')}${plus}</div>`, points: ['2×2 and 3×3 grids. Drop several files at once.', 'Each cell shows the first frame and the file name.', 'Drag a clip onto another to swap them, or onto an empty cell to copy it.'] },
  { title: 'Set the output', art: `<div class="mini is-two"><span class="cell is-black">${still(CLIPS[2])}</span><span class="cell is-crop">${still(CLIPS[2])}</span></div>`, points: ['1280×720 or 1920×1080.', 'Mute, or the sound of one cell.', 'Letterbox or crop.', 'Full length, or stop at 5, 15, 30 or 60 seconds. Short clips end in black or freeze.'] },
  { title: 'Convert', art: `<div class="cell news-app">${appView('converting', 'The Tessel window while it converts', 'is-small')}</div>`, points: ['See the progress, and cancel if you need to.', 'The grid stays filled after an export, so you can change it and export again.'] },
  { title: 'Come back later', art: `<pre class="cell news-file" tabindex="0"><b>tessel-layout.json</b>\n${layoutFile}</pre>`, points: ['Tessel opens with your last clips, settings and save folder.', 'Export a layout to a JSON file and import it again.', 'Files that are missing are skipped.'] },
];
const news = `<main id="main" class="news wrap">
  <div class="news-head">
    <h1><span>Tessel</span> ${version}</h1>
    <p class="lead">What the current version does.</p>
    <a class="btn is-main" href="site-download.html">${icon('Download01')}Get Tessel ${version}</a>
    <p>The same version for macOS, Windows and Linux, with FFmpeg 7.1 inside.</p>
    <p>To hear about the next one, choose Watch, then Releases, <a href="${REPO}">on GitHub</a>. Older versions are in <a href="${RELEASES}">all releases</a>.</p>
  </div>
  <div class="news-list">${NEWS.map((n) => `<section><h2>${n.title}</h2>${n.art}<ul>${n.points.map((p) => `<li>${p}</li>`).join('')}</ul></section>`).join('')}</div>
</main>`;

/* Page not found */
const missing = `<main id="main" class="missing wrap">
  <span class="cell">${still(CLIPS[0])}</span>
  <span class="cell">${still(CLIPS[4])}</span>
  <div class="cell missing-text"><h1>This cell is empty.</h1><p>There is no page at this address. Check the spelling, or start again from the home page.</p><a class="btn is-main" href="site-home.html">Go to the home page</a></div>
  <span class="cell">${still(CLIPS[8])}</span>
  ${plus}
  <span class="cell">${still(CLIPS[7])}</span>
</main>`;

const PAGES = {
  'site-home': { label: 'Home', title: 'Tessel: drop clips, get one mosaic MP4', main: home },
  'site-download': { label: 'Download and install', title: `Install Tessel ${version}`, main: install },
  'site-help': { label: 'Help', title: 'How to use Tessel', main: help },
  'site-news': { label: 'What’s new', title: `What’s new in Tessel ${version}`, main: news },
  'site-404': { label: 'Page not found', title: 'Page not found, Tessel', main: missing },
};

export default {
  item: {
    id: 'website',
    name: '2. Website',
    summary: 'A small download site that shows the tool at work. It does not exist yet: today the links go to GitHub.',
    status: 'open',
    facts: [
      ['Not a landing page', 'PRODUCT.md rules out a marketing site. Each page helps you get the app, open it or use it.'],
      ['Shows the work', 'The hero is the real app page in a cell. The sample below it changes with the grid and the fit, with CSS only.'],
      ['Phone and tablet', 'They cannot install Tessel. Below 900 wide the main action sends the link by email or copies it. Neither needs a server.'],
      ['Your system first', 'A short script makes the button for the visitor’s system white. The other two stay beside it.'],
      ['Version facts', `The published ${version} has FFmpeg 7.1. The code already has 9.1, so change that line on the next release.`],
    ],
    thumb: ['site-home', 1440, 900],
    groups: [{
      key: 'website',
      label: 'Pages',
      sizes: [[1440, 'Desktop', 900, 460], [1280, 'Laptop', 800, 410], [820, 'Tablet', 1100, 260], [390, 'Phone', 844, 190]],
      pages: Object.entries(PAGES).map(([key, { label }]) => ({ key, label })),
    }],
  },
  draw: (key) => {
    const { title, main } = PAGES[key];
    return { title, css: ['/brand/website.css'], cls: 'site', body: `${header(key)}\n${main}\n${footer}\n${script}` };
  },
};
