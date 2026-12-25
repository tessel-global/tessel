// Runs inside every page the lab shows. Links to other pages of the same design work; all other links do nothing.
document.addEventListener('click', (e) => {
  const href = e.target.closest('a[href]')?.getAttribute('href');
  if (href && !/^[a-z0-9-]+\.html$/.test(href) && !(href.length > 1 && href.startsWith('#') && document.getElementById(href.slice(1)))) e.preventDefault();
});
document.addEventListener('submit', (e) => e.preventDefault());
if (parent !== window) {
  parent.postMessage({ lab: 'page', path: location.pathname }, location.origin);
  addEventListener('keydown', (e) => {
    if (/^Arrow(Left|Right)$/.test(e.key) && !e.defaultPrevented && !e.target.closest('input, textarea, select, button, dialog')) parent.postMessage({ lab: 'key', key: e.key }, location.origin);
  });
}
