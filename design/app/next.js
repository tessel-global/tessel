// 2. Next: the behaviour of the open plans that the eye can see, on top of the shipped renderer code.
(() => {
  const grid = document.getElementById('video-grid');
  const fit = document.getElementById('output-fit');

  // Plan 077
  const showFit = () => grid.classList.toggle('fit-crop', fit.value === 'crop');
  fit.addEventListener('change', showFit);

  // Plan 080
  const cells = [...document.querySelectorAll('.dropzone')];
  const nameCell = (cell) => cell.setAttribute('aria-label', cell.querySelector('.file-label').textContent || 'Add video');
  for (const cell of cells) {
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.addEventListener('keydown', (e) => {
      if (e.target !== cell || !['Enter', ' '].includes(e.key)) return;
      e.preventDefault();
      cell.click();
    });
    new MutationObserver(() => nameCell(cell)).observe(cell.querySelector('.file-label'), { childList: true });
    nameCell(cell);
  }

  // Plan 081. The logo stops being a button, so the shipped listener never sees its click.
  document.querySelector('.logo').addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const clear = Object.assign(document.createElement('button'), { type: 'button', id: 'clear-grid', className: 'button-secondary', textContent: 'Clear' });
  clear.addEventListener('click', () => window.clearAllVideos());
  document.querySelector('.grid-toggle').append(clear);

  window.NEXT_SCENES = {
    ready: showFit,
    focus() { cells[1].focus({ focusVisible: true }); },
    // Plan 079: with Alt, an empty cell takes the clip and the old cell becomes empty.
    move() { cells[0].classList.add('dragging'); cells[3].classList.add('hover', 'drop-target'); },
  };
})();
