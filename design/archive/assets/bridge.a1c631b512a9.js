// Stands in for Electron (preload.js, preload-about.js and the native message boxes), so the shipped renderer code runs in
// the lab. The page can be used: click a cell to add a clip, open Advanced, press Convert.
// #lab-state holds the start state: { prefs, stills, version, scene }.
(() => {
  const state = JSON.parse(document.getElementById('lab-state').textContent);
  const root = document.documentElement;
  root.dataset.lab = 'wait'; // The tools wait until the scene is drawn.
  const handlers = {};
  const emit = (channel, data) => handlers[channel]?.forEach((fn) => fn(data));
  const $ = (s) => document.querySelector(s);
  const nameOf = (file) => String(file).split('/').pop();
  let running = null;

  /** A native message box. The text is plain text, as in Electron. */
  const message = (text, { title = '', buttons = ['OK'] } = {}) => {
    document.querySelector('.native-box')?.remove();
    const box = document.createElement('dialog');
    box.className = 'native-box';
    const part = (tag, cls, content) => Object.assign(document.createElement(tag), { className: cls, textContent: content });
    const icon = Object.assign(new Image(), { src: '/archive/assets/icon-256.4b9c91ff870e.png', alt: '' });
    const row = part('div', 'native-buttons', '');
    for (const label of buttons) { const b = part('button', '', label); b.type = 'button'; b.onclick = () => box.remove(); row.append(b); }
    box.append(icon, ...(title ? [part('b', '', title)] : []), part('p', '', text), row);
    document.body.append(box);
    box.showModal();
  };
  window.alert = message;

  const convert = () => {
    let percent = 0;
    running = setInterval(() => {
      percent += 4;
      if (percent < 100) return emit('video:progress', { percent });
      clearInterval(running);
      return emit('video:done');
    }, 120);
  };
  window.electronAPI = {
    receive: (channel, fn) => { (handlers[channel] ??= []).push(fn); },
    send: (channel) => {
      if (channel === 'video:convert' && !state.scene) convert();
      if (channel === 'video:cancel') { clearInterval(running); emit('video:cancelled'); }
    },
    loadPrefs: async () => state.prefs,
    savePrefs: async () => true,
    collectPrefs: async () => true,
    getDefaultPath: async () => state.folder,
    getPathForFile: (file) => `${state.folder}/${file.name}`,
    showSaveDialog: async () => ({ filePath: `${state.folder}/mosaic.mp4` }),
    showOpenDialog: async () => {
      const used = [...document.querySelectorAll('.file-label')].map((l) => l.textContent);
      const next = Object.keys(state.stills).find((name) => !used.includes(name)) ?? Object.keys(state.stills)[0];
      return { filePaths: [`${state.folder}/${next}`] };
    },
  };
  window.tesselAbout = { getVersion: async () => state.version };

  const press = async (selector) => { $(selector).click(); await settle(); };
  const settle = () => new Promise((r) => { setTimeout(r, 30); });
  const start = () => press('#convert');
  const cell = (n) => $(`#video-${n}-1`);
  const SCENES = {
    advanced: () => press('#advanced-settings-open'),
    async audio() { await press('#advanced-settings-open'); await press('#output-audio-trigger'); },
    async analyzing() { await start(); emit('video:progress', { phase: 'Analyzing 2/4' }); },
    async converting() { await start(); emit('video:progress', { percent: 47 }); },
    async done() { await start(); emit('video:done'); clearTimeout(window.showToast.hideTimer); },
    drop() { cell(3).classList.add('hover', 'copy'); },
    swap() { cell(1).classList.add('dragging'); cell(2).classList.add('hover', 'drop-target'); },
    remove() { cell(2).querySelector('.close-btn').focus(); cell(2).classList.add('lab-remove'); },
    message() { message(state.message.text, state.message); },
    async error() { await start(); emit('video:error', state.message.text); },
  };

  document.addEventListener('DOMContentLoaded', async () => {
    // The lab has pictures of the sample clips, not the videos. A clip without a picture shows its name only, as in the app.
    if (window.showCellPreview) {
      window.showCellPreview = (video, file) => {
        const still = state.stills[nameOf(file)];
        video.classList.toggle('hidden', !still);
        if (still) video.poster = still;
      };
    }
    await settle();
    await Object.assign(SCENES, window.NEXT_SCENES)[state.scene]?.();
    delete root.dataset.lab;
  });
})();
