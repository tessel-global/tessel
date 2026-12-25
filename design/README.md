# Designs

Every design of Tessel is here, as code that draws pages. It is not product code, and packaged apps do not contain it. To look at the designs, start the lab:

```bash
npm run design        # http://127.0.0.1:8098/lab/
```

| Folder | What is in it |
|---|---|
| `app/` | **1. Current**: the app as it ships. **2. Next**: the same app after the open plans. Both show the screens, the messages a user can meet and the window sizes, on macOS, Windows and Linux |
| `brand/` | **Logo and icons**, **Website**, **Emails**, **Social** |
| `shared/` | Logo files, the app icon (`app-icon.mjs`), the favicon files, the README screenshots, the look as values (`tokens.css`), icons and the sample clips |
| `archive/` | Saved versions. Never edit these files |
| `lab/` | The tool only |

Arrow keys: left and right change the design, up and down change the page. "Compare Current and Next" puts the same page of both side by side.

## Where the pages come from

| Pages | Source |
|---|---|
| App, Current | The real `app/index.html`, `app/about.html`, their CSS and their scripts. `app/bridge.js` stands in for Electron. `STATES` in `app/collection.mjs` says what is on each page. A change in the product shows here at once. The message texts are typed in `STATES` |
| App, Next | Current, plus `app/next.css` and `app/next.js`. Each part names its plan |
| App, desktops | `app/desks.mjs` and `app/desks.css` draw the system. The app window inside is the real page |
| Brand | One file for each section: `brand/<section>.mjs` and `.css` |

The website, the emails and the social pictures are designs only. No website exists, and nothing sends the emails.

## When a plan ships

1. Delete its part from `app/next.css`, `app/next.js` and the facts in `app/collection.mjs`. The window of Current shows the change already.
2. Plans 076, 078 and 085 change file dialogs, which `app/desks.mjs` draws. Remove their `next ? … : …` or `only`, so that Current shows them too.
3. If a page has `only: NEXT` in `app/collection.mjs`, remove that. For 083, the page `msg-import-choice` replaces `msg-import`.
4. Run `npm run design:check -- app` and `npm run design:thumbs -- app`.
5. If the empty grid looks different, run `npm run design:shot -- --readme` to draw the README pictures again.

## Change a design

Save the design first, then change it. The lab compares the versions.

```bash
npm run design:version -- 2-next "Before the new buttons"   # a design, or a collection: app, brand
npm run design:version -- list
```

After a change:

```bash
npm run design:check -- 2-next                  # failed requests, script errors, sideways scroll, low contrast
npm run design:thumbs -- 2-next                 # the pictures on the overview
npm run design:shot -- 2-next filled-2x2,done   # pictures in /tmp/tessel-shots
```

The app icon: change `shared/app-icon.mjs`, then run `npm run design:icons`. It makes the files in `assets/icons/` and `shared/favicon/`. It needs a Mac.

The tools run in the Electron of the project. Restart the lab after you change a `.mjs` file.

## Add a design

Add an item to a collection, or make a folder with a `collection.mjs`. The lab finds it when it starts.

```js
export default {
  key: 'app', order: 1, title: 'App',
  items: [{
    id: '3-name', name: '3. Name',          // the id is unique in the lab and does not change
    summary: 'One sentence.',
    status: 'open',                         // open, chosen or built
    facts: [['Label', 'Text']],             // optional: the reasons
    docs: [['Label', '/product/plans/README.md']], // optional
    thumb: ['page-key', 1440, 900],         // page and size of the overview picture
    groups: [{
      key: 'grid', label: 'Grid',
      sizes: [[450, 'Window', 600, 230]],   // width, label, height, width on the board
      dark: true,                           // optional: the pages have a dark mail mode
      pages: [
        { key: 'empty', label: 'Empty' },
        { key: 'og', label: 'Link picture', size: [1200, 630], shown: 420 }, // one fixed size
      ],
    }],
  }],
  render: (id, page, { dark }) => '<!doctype html>...',
};
```

## Open items

| Item | Where |
|---|---|
| "Conversion complete" covers the word Convert for 3 seconds. Next moves it above the buttons. No plan yet | `app/css/style.css`, `#toast` |
| The window has one size. Next lets it grow, and the grid takes the space. No plan yet | `main.js`, `createMainWindow` |
| The app needs 552 px of height inside the window. With the title bar and menu of Windows, about 541 to 544 of the 600 px stay free (estimate), so the window can scroll a little. Measure it on a real PC | `main.js`, `createMainWindow` |
| `logo-dark.svg` uses `#24292f`. The ink of the app is `#1a202c` | `shared/logo/` |
| The system parts of the desktops are drawn from knowledge. Compare them with real screens before you use them outside the lab | `app/desks.mjs` |
