// The mails that Tessel could send. Everything inside .m-bg is mail HTML: tables, one class per element, no variables, flex or grid,
// so a mail tool can move the CSS inline. The bar above it is the mail app of the reader.
import { createRequire } from 'node:module';
import { CLIPS, FOLDER, stillOf } from '../shared/clips.mjs';
import { mark } from '../shared/logo.mjs';
import { esc } from '../shared/page.mjs';

const { version } = createRequire(import.meta.url)('../../package.json');
const REPO = 'https://github.com/jamesso/tessel';
const RELEASES = `${REPO}/releases`;
const READER = 'alex@example.com';

// The letters of the wordmark as 3x5 table cells (columns 1-2-1, rows 2-1-2-1-2), because many mail apps do not show SVG
// and hide pictures at first. Same shapes as shared/logo.mjs.
const LETTERS = {
  T: ['111', '001', '001', '001', '001'],
  E: ['111', '100', '111', '100', '111'],
  S: ['111', '100', '111', '001', '111'],
  L: ['100', '100', '100', '100', '111'],
};
const layout = (cls, rows, attrs = '') => `<table class="${cls}" role="presentation" cellpadding="0" cellspacing="0" border="0" ${attrs}><tbody>${rows}</tbody></table>`;
const letter = (name, unit) => layout('m-letter', LETTERS[name].map((row, y) => {
  const height = (y % 2 ? 1 : 2) * (unit / 2);
  return `<tr>${[...row].map((on, x) => `<td${on === '1' ? ' class="m-on"' : ''} width="${x === 1 ? unit * 2 : unit}" height="${height}" style="height:${height}px"></td>`).join('')}</tr>`;
}).join(''));

const WORD = [...'TESSEL'];
const band = (extra = '') => `<tr><td class="m-band">${layout('m-tiles', `<tr>${WORD.map((l) => `<td class="m-tile" align="center" width="16.66%">${letter(l, 8)}</td>`).join('')}</tr>`, 'width="100%" aria-label="Tessel"')}${extra}</td></tr>`;
const smallWord = `<tr><td class="m-small">${layout('m-word', `<tr>${WORD.map((l) => `<td class="m-gap">${letter(l, 5)}</td>`).join('')}</tr>`, 'aria-label="Tessel"')}</td></tr>`;

const p = (html) => `<p class="m-p">${html}</p>`;
const h2 = (text) => `<h2 class="m-h2">${text}</h2>`;
const button = (label, href) => layout('m-button', `<tr><td class="m-button-cell"><a class="m-button-link" href="${href}">${label}</a></td></tr>`);
const list = (items) => `<ul class="m-list">${items.map((i) => `<li class="m-li">${i}</li>`).join('')}</ul>`;
const steps = (items) => `<ol class="m-list">${items.map((i) => `<li class="m-li">${i}</li>`).join('')}</ol>`;
const link = (label, href) => `<a class="m-a" href="${href}">${label}</a>`;
/** A real table with a header row. The first cell of each row names the row. */
const table = (head, rows) => `<table class="m-table" width="100%" cellpadding="0" cellspacing="0" border="0"><thead><tr>${head.map((h) => `<th class="m-th" scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th class="m-td m-first" scope="row">${first}</th>${rest.map((c) => `<td class="m-td">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const quote = (html) => layout('m-quote', `<tr><td class="m-quote-cell">${html}</td></tr>`, 'width="100%"');

const picture = (i) => `<td width="50%"><img class="m-img" src="${stillOf(CLIPS[i])}" width="264" height="149" alt=""></td>`;
const mosaic = layout('m-tiles', `<tr>${picture(0)}${picture(1)}</tr><tr>${picture(3)}${picture(4)}</tr>`, 'width="100%"');

const FILES = [
  ['macOS', 'Apple Silicon, macOS 13 or later', 'tessel-macos-arm64.tar.gz'],
  ['Windows', '64-bit', 'tessel-windows-x64.zip'],
  ['Linux', '64-bit', 'tessel-linux-x64.tar.gz'],
];
const files = table(['System', 'File'], FILES.map(([system, needs, file]) => [`${system}<br><span class="m-soft">${needs}</span>`, link(file, `${RELEASES}/latest/download/${file}`)]));

const ON_LIST = `You get this mail because ${READER} asked for Tessel release news.`;
const WROTE = 'You get this mail because you wrote to Tessel support. You are not on a mailing list.';
const news = { name: 'Tessel releases', from: 'releases@example.com' };
const support = { name: 'Tessel support', from: 'support@example.com', plain: true };

const MAILS = {
  'mail-confirm': {
    ...news, label: 'Confirm release news', subject: 'Confirm that you want Tessel release news', title: 'Do you want release news?',
    body: `${p(`Someone asked us to write to <b>${READER}</b> when a new version of Tessel is out. If it was you, confirm the address.`)}
${button('Yes, send me release news', '#')}
${p('You will get one mail for each new version, and one when a part inside Tessel needs a security update.')}
${p('If you did not ask for this, you can ignore this mail. The address is not on the list until you confirm.')}`,
    reason: `You get this mail because ${READER} was entered for Tessel release news.`,
  },
  'mail-release': {
    ...news, label: 'New release', subject: `Tessel ${version} is ready to download`, title: `Tessel ${version} is out`, top: mosaic, unsubscribe: true,
    body: `${p('Drop clips, get one mosaic MP4. This is what you can do in this version:')}
${list([
    'Fill a 2×2 or 3×3 grid. Drop several files at once.',
    'Drag a clip onto another to swap them, or onto an empty cell to copy it.',
    'Choose 720p or 1080p, letterbox or crop, and the cell that you hear.',
    'Use the full length, or stop at 5, 15, 30 or 60 seconds.',
    'Export a layout to a file and import it again.',
  ])}
${button(`Download Tessel ${version}`, RELEASES)}
${h2('Your file')}
${files}
${p('<b>On a Mac, the first time:</b> right-click Tessel.app and choose Open. Do not double-click it.')}`,
    reason: ON_LIST,
  },
  'mail-security': {
    ...news, label: 'Security update', subject: 'Update Tessel: new FFmpeg and Electron inside', title: 'Please update Tessel', unsubscribe: true,
    body: `${p('Tessel ships with its own FFmpeg, which reads each clip you add, and with Electron, which draws the window. A new download replaces both.')}
${table(['Part', `In ${version}`, 'In the update'], [['FFmpeg', '7.1', '<b>9.1</b>'], ['Electron', '44', '<b>45</b>']])}
${button('Get the update', RELEASES)}
${h2('How to update')}
${steps([
    `Open About Tessel. If it says ${version} or lower, you need the update.`,
    'Download the file for your system and extract it.',
    'Quit Tessel, then replace the old app with the new one.',
  ])}
${p('Tessel does not update itself. Until you update, only add clips from people you trust.')}`,
    reason: ON_LIST,
  },
  'mail-support': {
    ...support, label: 'Support reply', subject: 'Re: My layout opens with empty cells',
    body: `${p('Hi Alex,')}
${p('Your layout file is fine. It holds the full path of each clip, and those paths point to the first computer. Tessel leaves a cell empty when it cannot find the file.')}
${p('To get the grid back on the second computer:')}
${steps([
    'Copy the clips to the second computer.',
    'Open Tessel and drop them on the grid in the same order.',
    'Choose <b>Export layout…</b> in the File menu. Use this new file on that computer.',
  ])}
${p('If the folder has the same path on both computers, the old file works as it is.')}
${p('Reply to this mail if a cell is still empty.')}
${p('Tessel support')}
${quote(`${p(`<b>Alex wrote:</b>`)}${p(`I exported a layout, sent the file to my other computer and imported it. The grid is 2×2 but all four cells are empty. The clips are in <span class="m-code">${FOLDER}</span> on the first one.`)}`)}`,
    reason: WROTE,
  },
  'mail-bug': {
    ...support, label: 'Bug report received', subject: 'Re: Convert stops with an error', title: 'We have your report',
    body: `${p('Hi Alex, thank you for writing. Please reply with these details, so that we can repeat the problem:')}
${table(['Detail', 'Where to find it'], [
    ['Your system', 'For example Windows 11, or macOS 14 on Apple Silicon.'],
    ['Tessel version', `Open About Tessel. It is in the Tessel menu on a Mac, and in the Help menu on Windows and Linux. The current version is ${version}.`],
    ['Clip format', 'The end of each file name, such as .mov or .mkv, and what recorded it.'],
    ['Error text', 'All of the message, from “Conversion failed” to the end.'],
    ['Steps', 'What you did just before the error.'],
  ])}
${p('You do not need to send the clips. If we need one, we will ask first.')}
${p('<b>To go on while you wait:</b> remove one clip and convert again. When it works, the clip you removed is the cause. Try an MP4 copy of it.')}
${p(`You can also look for the same problem in the ${link('issues on GitHub', `${REPO}/issues`)}. That page is public.`)}
${p('Tessel support')}`,
    reason: WROTE,
  },
  'mail-unsubscribed': {
    ...news, label: 'Unsubscribed', subject: 'You will not get more Tessel release news', title: 'You are off the list',
    body: `${p(`<b>${READER}</b> is no longer on the list for release news. This is the last mail.`)}
${p('Tessel itself works as before. The app does not use your address.')}
${p(`New versions are always on the ${link('releases page', RELEASES)}. If you left by mistake, you can ${link('join the list again', 'mail-confirm.html')}.`)}`,
    reason: 'You get this mail because you chose Unsubscribe.',
  },
};

const draw = (key, { dark }) => {
  const m = MAILS[key];
  const subjectTag = m.title ? 'p' : 'h1'; // A reply has no title of its own, so the subject is the heading of the page.
  const rows = `${m.plain ? smallWord : band(m.top)}
<tr><td class="m-body">${m.title ? `<h1 class="m-h1">${m.title}</h1>` : ''}${m.body}</td></tr>
<tr><td class="m-foot"><p class="m-foot-p">${m.reason}</p>${m.unsubscribe ? `<p class="m-foot-p">${link('Unsubscribe', 'mail-unsubscribed.html')}</p>` : ''}<p class="m-foot-p">Tessel makes one mosaic MP4 from your clips, on your computer. ${link('Source code', REPO)}</p></td></tr>`;
  return {
    title: m.subject,
    css: ['/brand/emails.css'],
    cls: 'mail',
    dark,
    body: `<header class="client">
  <${subjectTag} class="client-subject">${esc(m.subject)}</${subjectTag}>
  <span class="client-icon">${mark()}</span>
  <p><b>${m.name}</b> <span>&lt;${m.from}&gt;</span><br><span>To: Alex &lt;${READER}&gt;</span></p>
</header>
<main id="main">${layout('m-bg', `<tr><td class="m-pad" align="center">${layout('m-card', rows, 'width="600"')}</td></tr>`, 'width="100%"')}</main>`,
  };
};

export default {
  item: {
    id: 'emails',
    name: '3. Emails',
    summary: 'Six mails for people who write to support or ask for release news. Nothing sends them today.',
    status: 'open',
    facts: [
      ['Who gets them', 'Tessel has no accounts and no mailing list. These are for a person who writes to support or asks for release news. Nothing sends them today, and the addresses are examples.'],
      ['Logo without a picture', 'The letters are table cells, so the logo shows when the mail app blocks pictures.'],
      ['Two kinds', 'News has the band of cells and one button. A support reply looks like a letter from a person.'],
      ['Before sending', 'Move the CSS inline and export the clip pictures as PNG or JPEG, because many mail apps do not show SVG.'],
      ['Security update', `The published ${version} has FFmpeg 7.1 and Electron 44. The code has 9.1 and 45. The mail names no vulnerability. Add the advisory if there is one.`],
    ],
    thumb: ['mail-release', 1440, 900],
    groups: [{
      key: 'emails',
      label: 'Emails',
      sizes: [[700, 'Desktop mail', 900, 330], [390, 'Phone', 844, 190]],
      dark: true,
      pages: Object.entries(MAILS).map(([key, { label }]) => ({ key, label })),
    }],
  },
  draw,
};
