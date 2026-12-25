// Pictures for links, posts and profiles. Each one is fixed artwork at the size that the network asks for.
import fs from 'node:fs';
import { CLIPS, stillOf } from '../shared/clips.mjs';
import { icon } from '../shared/icons.mjs';
import { WORD, letter, mark, wordmark } from '../shared/logo.mjs';

const { version } = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const REPO = 'github.com/jamesso/tessel';

const picture = (name) => `<img src="${stillOf(CLIPS.find((c) => c.still === name))}" alt="">`;
const clips = (...names) => names.map((name) => `<span class="cell">${picture(name)}</span>`).join('');
const empty = (n = 1) => `<span class="cell">${icon('Add01')}</span>`.repeat(n);
const letters = (word = WORD) => word.map((l) => `<span class="cell">${letter(l)}</span>`).join('');
const nameCells = `<div class="name" role="img" aria-label="Tessel">${letters()}</div>`;
/** The real app window. --z is its scale. */
const app = (page) => `<div class="app"><iframe src="/lab/d/1-current/${page}.html" title="Tessel window" tabindex="-1" loading="eager"></iframe></div>`;

const ogHome = () => `
  <div class="copy">${wordmark()}<h1>Drop clips,<br>get one<br>mosaic MP4</h1><p>Encoded on this machine,<br>never uploaded.</p></div>
  ${app('filled-2x2')}`;

const ogRelease = () => `
  ${nameCells}
  <div class="release"><h1><span>Version</span> ${version}</h1><p>For macOS, Windows and Linux</p></div>
  ${clips('harbor')}`;

const github = () => `
  <div class="strip">${clips('harbor', 'ferry', 'market', 'street', 'rain', 'train')}</div>
  ${nameCells}
  <div class="about"><h1>Desktop app for creating mosaic videos</h1><p>${REPO}</p></div>`;

const post2x2 = () => `
  <h1>Four clips in.<br>One MP4 out.</h1>
  <div class="grid">${clips('harbor', 'street', 'market', 'ferry')}</div>
  <footer>${wordmark()}<p>Encoded on this machine</p></footer>`;

// The filled cells are the T of the app icon.
const post3x3 = () => `
  <div class="grid">${clips('harbor', 'market')}${empty(2)}${clips('ferry')}${empty(2)}${clips('train')}${empty()}</div>
  <h1>Start with one clip. Fill up to nine.</h1>`;

const portrait = () => `
  <h1>Fill the grid. Press Convert.</h1>
  <p>macOS<br>Windows<br>Linux</p>
  ${app('filled-3x3')}`;

const story = () => `
  <div class="wall">
    ${clips('street', 'harbor', 'market')}
    ${letters()}
    <div class="say"><h1>Drop clips,<br>get one<br>mosaic MP4</h1><p>Encoded on this machine, never uploaded.</p></div>
    ${clips('rain')}${empty()}${clips('train')}
  </div>`;

const xHeader = () => `
  <h1>Drop clips,<br>get one<br>mosaic MP4</h1>
  <div class="grid">${clips(...CLIPS.map((c) => c.still))}</div>`;

const linkedin = () => `
  <h1>Drop clips, get one mosaic MP4</h1>
  <div class="strip">${clips('harbor', 'ferry', 'train')}</div>`;

const youtube = () => `
  <div class="wall">
    ${empty()}${clips('market')}${empty(2)}${clips('ferry')}
    ${clips('train')}${empty(2)}${clips('street')}${empty()}
    ${clips('harbor')}<div class="say">${wordmark()}<h1>Drop clips, get one mosaic MP4</h1></div>${clips('rooftop')}
    ${empty()}${clips('rain')}${empty(2)}${clips('tape')}
    ${clips('phone')}${empty(4)}
  </div>`;

const avatar = () => `<h1>${mark()}</h1>`;

/** The same artwork with the parts that a network covers or cuts. */
const guides = (list) => `<div class="guides">${list.map(([cls, text]) => `<p class="${cls}"><b>${text}</b></p>`).join('')}</div>`;

const ART = {
  'og-home': { label: 'Link picture, home', size: [1200, 630], shown: 520, group: 'links', draw: ogHome },
  'og-release': { label: 'Link picture, release', size: [1200, 630], shown: 520, group: 'links', draw: ogRelease },
  'github-preview': { label: 'GitHub repository preview', size: [1280, 640], shown: 520, group: 'links', draw: github },
  'post-2x2': { label: 'Square post, 2×2', size: [1080, 1080], shown: 380, group: 'posts', draw: post2x2 },
  'post-3x3': { label: 'Square post, 3×3', size: [1080, 1080], shown: 380, group: 'posts', draw: post3x3 },
  'post-portrait': { label: 'Portrait post', size: [1080, 1350], shown: 340, group: 'posts', draw: portrait },
  story: { label: 'Story', size: [1080, 1920], shown: 270, group: 'posts', draw: story },
  'story-guides': { label: 'Story with safe areas', size: [1080, 1920], shown: 270, group: 'posts', like: 'story', draw: () => story() + guides([['top', '250 px: account name'], ['bottom', '340 px: reply field']]) },
  avatar: { label: 'Profile picture', size: [400, 400], shown: 200, group: 'profile', draw: avatar },
  'x-header': { label: 'X header', size: [1500, 500], shown: 620, group: 'profile', draw: xHeader },
  'linkedin-cover': { label: 'LinkedIn cover', size: [1128, 191], shown: 620, group: 'profile', draw: linkedin },
  'youtube-banner': { label: 'YouTube banner', size: [2560, 1440], shown: 620, group: 'profile', draw: youtube },
  'youtube-guides': { label: 'YouTube banner with safe area', size: [2560, 1440], shown: 620, group: 'profile', like: 'youtube-banner', draw: () => youtube() + guides([['strip', 'Desktop: 2560 × 423'], ['safe', 'Every screen: 1546 × 423']]) },
};

/* The profile preview frames the real artwork, so a change in a cover shows here too. */
const art = (key, cls = '') => {
  const { label, size: [w, h] } = ART[key];
  return `<div class="art ${cls}" style="--w:${w};--h:${h}"><iframe src="${key}.html" title="${label}" tabindex="-1" loading="eager"></iframe></div>`;
};
const face = art('avatar', 'face');
const BIO = 'Drop clips, get one mosaic MP4. Encoded on this machine, never uploaded.';

const profile = () => `
<main>
  <header><h1>Avatar and cover together</h1><p>X and LinkedIn put the picture on top of the cover, so those covers keep that corner free.</p></header>
  <section class="net is-x" aria-label="X">
    ${art('x-header')}
    <div class="who">${face}<span class="follow">Follow</span></div>
    <h2>Tessel</h2><p>${BIO}</p><p class="link">${REPO}</p>
    <article><div class="by">${face}<b>Tessel</b></div><p>Version ${version} is on the Releases page, for macOS, Windows and Linux.</p>${art('og-release')}<p class="link">${REPO}/releases</p></article>
  </section>
  <div class="side">
    <section class="net is-linkedin" aria-label="LinkedIn">
      ${art('linkedin-cover')}
      <div class="who">${face}</div>
      <h2>Tessel</h2><p>Desktop app for creating mosaic videos</p><span class="follow">Follow</span>
    </section>
    <section class="net is-youtube" aria-label="YouTube">
      <div class="crop">${art('youtube-banner')}</div>
      <div class="who">${face}<div><h2>Tessel</h2><p>${BIO}</p><span class="follow">Subscribe</span></div></div>
    </section>
    <section class="net is-small"><h2>The picture at small sizes</h2><div>${[96, 48, 32, 24].map((size) => `<figure>${art('avatar', 'face').replace('style="', `style="width:${size}px;`)}<figcaption>${size} px</figcaption></figure>`).join('')}</div></section>
  </div>
</main>`;

const pagesIn = (group) => Object.entries(ART).filter(([, a]) => a.group === group).map(([key, { label, size, shown }]) => ({ key, label, size, shown }));
const SIZES = [[1440, 'Desktop', 900, 460], [820, 'Tablet', 1180, 250], [390, 'Phone', 844, 190]];

export default {
  item: {
    id: 'social',
    name: '4. Social',
    summary: 'Link pictures, posts, covers and the profile picture, at the size of each network.',
    status: 'open',
    facts: [
      ['Idea', 'The picture is a grid of tiles. The letters, the clips and the empty cells take different places in each format.'],
      ['Small screens', 'The smallest text in each picture is large enough to read at a third of the size.'],
      ['Covers', 'The corner under the profile picture stays free. The YouTube text sits in one tile of 1546 × 423, the part that every screen shows.'],
      ['Release picture', 'The version comes from package.json.'],
    ],
    thumb: ['og-release', 1200, 630],
    groups: [
      { key: 'links', label: 'Link pictures', sizes: SIZES, pages: pagesIn('links') },
      { key: 'posts', label: 'Posts and story', sizes: SIZES, pages: pagesIn('posts') },
      { key: 'profile', label: 'Profile', sizes: SIZES, pages: [{ key: 'profile-page', label: 'Profile page' }, ...pagesIn('profile')] },
    ],
  },
  draw: (key) => {
    const css = ['/brand/social.css'];
    if (key === 'profile-page') return { title: 'Tessel: Profile page', css, cls: 'so-page', body: profile() };
    const { label, size: [w, h], like = key, draw } = ART[key];
    return { title: `Tessel: ${label}`, css, cls: 'so-art', body: `<main class="${like}" style="width:${w}px;height:${h}px">${draw()}</main>` };
  },
};
