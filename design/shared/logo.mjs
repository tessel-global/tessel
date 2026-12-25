// The Tessel marks as SVG. The wordmark is six letters, each drawn in the same square, so the letters also work as tiles.
const LETTERS = {
  t: 'M56.25 56.25H42.1875V14.0625H0V0H56.25V56.25Z',
  e: 'M56.25 0V14.0625H14.0625V21.0938H56.25V35.1562H14.0625V42.1875H56.25V56.25H0V0H56.25Z',
  s: 'M56.25 0V14.0625H14.0625V21.0938H56.25V56.25H0V42.1875H42.1875V35.1562H0V0H56.25Z',
  l: 'M0 0H14.0625V42.1875H56.25V56.25H0V0Z',
};
export const WORD = ['t', 'e', 's', 's', 'e', 'l'];

/** One letter in its square. It takes the text colour. */
export const letter = (name, cls = 'letter') => `<svg class="${cls}" viewBox="0 0 56.25 56.25" fill="currentColor" aria-hidden="true"><path d="${LETTERS[name]}"/></svg>`;

// Spacing from design/shared/logo/logo.svg: 59.77 between letters. The L is 0.49 further left, because its right side is open.
const AT = [0, 59.5, 119.27, 179.03, 238.8, 299];
/** The whole wordmark on one line. It takes the text colour. */
export const wordmark = (cls = 'wordmark') => `<svg class="${cls}" viewBox="0 0 355.25 56.25" fill="currentColor" role="img" aria-label="Tessel">${WORD.map((l, i) => `<path transform="translate(${AT[i]})" d="${LETTERS[l]}"/>`).join('')}</svg>`;

// The app icon: a 3x3 grid where the solid cells draw the T of the wordmark (app-icon.mjs).
const SOLID = [0, 1, 4, 7];
/** The nine cells of the app icon without the disc. It takes the text colour. */
export const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="0 0 440 440" fill="currentColor" role="img" aria-label="Tessel">${Array.from({ length: 9 }, (_, i) => {
  const x = (i % 3) * 160, y = Math.floor(i / 3) * 160;
  return SOLID.includes(i) ? `<path d="M${x} ${y}h120v120h-120z"/>` : `<path fill-rule="evenodd" d="M${x} ${y}h120v120h-120zM${x + 16} ${y + 16}v88h88v-88z"/>`;
}).join('')}</svg>`;
