// The design lab. The address holds the whole state, so a copied link opens the same view:
//   /lab/                                         overview   every design (&q= searches)
//   /lab/?d=2-next                                board      every page of one design at every size
//   /lab/?d=2-next&p=filled-2x2&w=800             viewer     one page at one size (&v=1 a saved version, &mode=dark)
//   /lab/?c=1-current,2-next,1-current@1&p=done   compare    designs and saved versions side by side
const collections = await (await fetch('/lab/registry.json')).json();
const items = collections.flatMap((c) => c.items);
const $ = (s, root = document) => root.querySelector(s);
const bar = $('#bar'), view = $('#view');
const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- State ---------- */
const readState = () => Object.fromEntries(new URLSearchParams(location.search));
let state = readState();
const hrefOf = (s) => { const q = new URLSearchParams(Object.entries(s).filter(([, v]) => v)); return `/lab/${q.size ? `?${q}` : ''}`; };
const go = (next, { replace = false } = {}) => { history[replace ? 'replaceState' : 'pushState'](null, '', hrefOf(next)); state = readState(); draw(); };
const saved = {
  get: (key, or) => { try { return JSON.parse(localStorage.getItem(`tessel-lab-${key}`)) ?? or; } catch { return or; } },
  set: (key, value) => { try { localStorage.setItem(`tessel-lab-${key}`, JSON.stringify(value)); } catch { /* private window: lasts until reload */ } },
};
let notesOpen = saved.get('notes', innerWidth > 1180);
const setTheme = (t) => { if (t) document.documentElement.dataset.theme = t; };
setTheme(saved.get('theme', ''));
const toast = (text) => { const el = $('#toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1800); };
const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast('The browser did not allow the copy'); } };

/* ---------- Designs, pages, sizes ---------- */
const itemOf = (id) => items.find((i) => i.id === id);
const pagesOf = (d) => d.groups.flatMap((g) => g.pages.map((p) => ({ ...p, sizes: p.size ? [[p.size[0], '', p.size[1], p.shown]] : g.sizes, dark: g.dark })));
/** The same page in another design, or its first page when it does not have that one. */
const pageIn = (d, key) => pagesOf(d).find((p) => p.key === key) ?? pagesOf(d)[0];
/** The size in the address when the page has it, else the first one. */
const sizeOf = (p) => p.sizes.find(([w]) => String(w) === state.w) ?? p.sizes[0];
const srcOf = (d, p, v) => {
  const dark = state.mode === 'dark' && p.dark;
  return v ? `/archive/${d.collection}/${d.id}/v${v}/${p.key}${dark ? '.dark' : ''}.html` : `${d.urls[p.key]}${dark ? '?mode=dark' : ''}`;
};
const versionOf = (d, v) => d.versions.find((x) => String(x.version) === String(v));
/** The groups of a design, or of a saved version, which can have fewer pages. */
const groupsOf = (d, v) => d.groups.map((g) => ({ ...g, pages: g.pages.filter((p) => !v || versionOf(d, v).pages.includes(p.key)) })).filter((g) => g.pages.length);
const refsOf = (c) => c.split(',').map((ref) => { const [id, v] = ref.split('@'); return { ref, d: itemOf(id), v }; }).filter(({ d, v }) => d && (!v || versionOf(d, v)));

/* ---------- Parts ---------- */
const STATUS = { built: 'Built', chosen: 'Chosen', open: 'Open' };
const tag = (d) => (d.status ? `<span class="tag" data-status="${esc(d.status)}">${STATUS[d.status] ?? esc(d.status)}</span>` : '');
const option = (value, label, on) => `<option value="${esc(value)}"${on ? ' selected' : ''}>${esc(label)}</option>`;
const select = (key, label, options) => `<select class="pick" data-pick="${key}" aria-label="${label}" title="${label}">${options}</select>`;
const button = (what, label, extra = '') => `<button class="btn" type="button" data-do="${what}" ${extra}>${label}</button>`;
const pagePick = (groups, value, all) => select('p', 'Page', `${all ? option('', 'All pages', !value) : ''}${groups.map((g) => `<optgroup label="${esc(g.label)}">${g.pages.map((p) => option(p.key, p.label, p.key === value)).join('')}</optgroup>`).join('')}`);
const sizePick = (p) => (p.sizes.length > 1 ? select('w', 'Size', p.sizes.map(([w, label, h]) => option(w, `${label} ${w}×${h}`, w === sizeOf(p)[0])).join('')) : '');
const darkPick = (p) => (p.dark ? select('mode', 'Mail app colours', option('', 'Light mail', state.mode !== 'dark') + option('dark', 'Dark mail', state.mode === 'dark')) : '');
const home = '<a class="home" href="/lab/">Tessel design lab</a>';
const common = `${button('copy', 'Copy link')}${button('theme', 'Light or dark')}`;

/** A page at its real size, scaled to fit. Board frames load when they come near the screen. */
const frame = (d, p, [w, label, h], width, { v, lazy } = {}) => {
  const scale = Math.min(1, width / w);
  const src = srcOf(d, p, v);
  return `<div class="frame${label.startsWith('Phone') ? ' is-phone' : ''}" style="width:${Math.round(w * scale)}px;height:${Math.round(h * scale)}px"><iframe title="${esc(d.name)}, ${esc(p.label)}" width="${w}" height="${h}" style="transform:scale(${scale})" ${lazy ? `data-src="${src}" tabindex="-1"` : `src="${src}"`}></iframe></div>`;
};
const near = new IntersectionObserver((seen) => { for (const i of seen) if (i.isIntersecting) { i.target.src = i.target.dataset.src; near.unobserve(i.target); } }, { rootMargin: '600px' });

const aside = (d) => `<aside class="aside" aria-label="Notes"><h2>${esc(d.name)}</h2>${tag(d)}<p class="idea">${esc(d.summary)}</p>
<dl>${(d.facts ?? []).map(([t, text]) => `<dt>${esc(t)}</dt><dd>${esc(text)}</dd>`).join('')}</dl>
${d.docs ? `<h3>Documents</h3><ul>${d.docs.map(([label, url]) => `<li><a target="_blank" rel="noreferrer" href="${esc(url)}">${esc(label)}</a></li>`).join('')}</ul>` : ''}
<h3>Versions</h3><dl>${d.versions.map((v) => `<dt>v${v.version} <small>${v.date}</small></dt><dd>${esc(v.note)}</dd>`).join('') || '<dd>None saved yet.</dd>'}</dl></aside>`;

/* ---------- Views ---------- */
const listNow = () => {
  const words = (state.q ?? '').toLowerCase().split(' ');
  const match = (d) => { const text = [d.name, d.summary, ...(d.facts ?? []).flat(), ...pagesOf(d).map((p) => p.label)].join(' ').toLowerCase(); return words.every((w) => text.includes(w)); };
  const card = (d) => `<li class="card"><a href="${hrefOf({ d: d.id })}"><img src="/lab/thumbs/${d.id}.webp" alt=""><h3>${esc(d.name)}${tag(d)}</h3><p>${esc(d.summary)}</p></a></li>`;
  return collections.map((c) => [c, c.items.filter(match)]).filter(([, own]) => own.length).map(([c, own]) => `<section><h2>${esc(c.title)}</h2><ul class="cards">${own.map(card).join('')}</ul></section>`).join('') || '<p class="empty">No design matches.</p>';
};
const overview = () => {
  bar.innerHTML = `${home}<input class="field" type="search" id="q" placeholder="Search" aria-label="Search designs" value="${esc(state.q)}"><div class="acts"><a class="btn" href="${hrefOf({ c: '1-current,2-next', p: 'filled-2x2' })}">Compare Current and Next</a>${common}</div>`;
  view.innerHTML = `<div class="over" id="list">${listNow()}</div>`;
};

const designBar = (d, p) => {
  const others = [...d.versions.map((v) => [`${d.id}@${v.version}`, `v${v.version}: ${v.note}`]), ...items.filter((i) => i !== d && (p ? [p] : pagesOf(d)).some((x) => i.urls[x.key])).map((i) => [i.id, i.name])];
  const design = select('d', 'Design', collections.map((c) => `<optgroup label="${esc(c.title)}">${c.items.map((i) => option(i.id, i.name, i === d)).join('')}</optgroup>`).join(''));
  const version = d.versions.length ? select('v', 'Version', option('', 'Latest', !state.v) + d.versions.map((v) => option(v.version, `v${v.version}: ${v.note}`, String(v.version) === state.v)).join('')) : '';
  const compare = others.length ? select('with', 'Compare with', option('', 'Compare with', true) + others.map(([ref, label]) => option(ref, label)).join('')) : '';
  bar.innerHTML = `${home}<div class="steps">${button('back', '←', 'aria-label="Previous design" title="Previous design (←)"')}${button('forward', '→', 'aria-label="Next design" title="Next design (→)"')}</div>${design}${pagePick(groupsOf(d, state.v), p?.key, true)}${p ? sizePick(p) + darkPick(p) : ''}${version}<div class="acts">${compare}${p ? `<a class="btn" target="_blank" rel="noreferrer" href="${srcOf(d, p, state.v)}">Open alone</a>` : ''}${button('save', 'Save a version')}${button('notes', 'Notes', `aria-pressed="${notesOpen}"`)}${common}</div>`;
};
const board = (d) => {
  designBar(d);
  const tile = (p, size) => `<figure class="tile"><a href="${hrefOf({ d: d.id, p: p.key, w: size[0], v: state.v })}">${frame(d, p, size, Math.min(size[3], innerWidth - 40), { v: state.v, lazy: true })}</a><figcaption>${esc(p.label)}<small>${size[1] ? `${esc(size[1])} ` : ''}${size[0]}×${size[2]}</small></figcaption></figure>`;
  const section = (g) => `<section><h2>${esc(g.label)}</h2><div class="tiles">${g.pages.flatMap((p) => { const full = pageIn(d, p.key); return full.sizes.map((s) => tile(full, s)); }).join('')}</div></section>`;
  view.innerHTML = `<div class="work${notesOpen ? ' notes' : ''}"><div class="board">${groupsOf(d, state.v).map(section).join('')}</div>${notesOpen ? aside(d) : ''}</div>`;
};
const viewer = (d, p) => {
  designBar(d, p);
  view.innerHTML = `<div class="work${notesOpen ? ' notes' : ''}"><div class="shelf" id="shelf"></div>${notesOpen ? aside(d) : ''}</div>`;
  const size = sizeOf(p), shelf = $('#shelf');
  const room = shelf.clientWidth - (innerWidth > 900 ? 60 : 40), high = Math.max(innerHeight - bar.offsetHeight - 60, 420);
  shelf.innerHTML = frame(d, p, size, Math.min(room, (size[0] * high) / size[2]), { v: state.v });
};
const compare = () => {
  const shown = refsOf(state.c);
  if (!shown.length) { bar.innerHTML = home; view.innerHTML = '<p class="empty">Nothing to compare. Open a design and use "Compare with".</p>'; return; }
  const key = state.p ?? pagesOf(shown[0].d)[0].key;
  const own = shown.map((s) => pagesOf(s.d).find((x) => x.key === key)).filter(Boolean);
  if (!own.length) { go({ ...state, p: '' }, { replace: true }); return; }
  // Every size that at least one of the designs has. A design without the chosen size shows its first one.
  const p = { ...own[0], sizes: [...new Map(own.flatMap((x) => x.sizes).map((s) => [s[0], s])).values()] };
  const size = sizeOf(p);
  const refs = shown.map((s) => s.ref);
  const more = items.filter((i) => pagesOf(shown[0].d).some((x) => i.urls[x.key])).flatMap((i) => [[i.id, i.name], ...i.versions.map((v) => [`${i.id}@${v.version}`, `${i.name}, v${v.version}`])]).filter(([ref]) => !refs.includes(ref));
  // Every page that at least one of the designs has.
  const groups = [...new Set(shown.map((s) => s.d))].reduce((all, d) => { for (const g of d.groups) { const own = all.find((x) => x.key === g.key); if (own) own.pages.push(...g.pages.filter((x) => !own.pages.some((y) => y.key === x.key))); else all.push({ ...g, pages: [...g.pages] }); } return all; }, []);
  bar.innerHTML = `${home}${pagePick(groups, key)}${sizePick(p)}${darkPick(p)}${more.length ? select('add', 'Add', option('', 'Add', true) + more.map(([ref, label]) => option(ref, label)).join('')) : ''}<div class="acts">${common}</div>`;
  const width = Math.min(size[0], Math.max(320, (innerWidth - 60) / shown.length - 20));
  view.innerHTML = `<div class="compare"><div class="tiles">${shown.map(({ ref, d, v }) => {
    const own = pagesOf(d).find((x) => x.key === key);
    const body = own && (!v || versionOf(d, v).pages.includes(own.key)) ? frame(d, own, sizeOf(own), Math.min(width, innerWidth - 40), { v }) : '<p class="empty">This design does not have the page.</p>';
    return `<figure class="tile"><figcaption><a href="${hrefOf({ d: d.id, p: own?.key, w: state.w, v })}">${esc(d.name)}</a><small>${v ? `v${v}` : 'latest'}</small><button class="btn" type="button" data-remove="${esc(ref)}" aria-label="Remove ${esc(d.name)} ${v ? `v${v}` : ''}">Remove</button></figcaption>${body}</figure>`;
  }).join('')}</div></div>`;
};

/* ---------- Draw and events ---------- */
function draw() {
  near.disconnect();
  const focus = document.activeElement?.dataset?.pick ?? document.activeElement?.dataset?.do;
  const d = itemOf(state.d);
  if (d && !versionOf(d, state.v)) delete state.v;
  const p = d && pagesOf(d).find((x) => x.key === state.p && (!state.v || versionOf(d, state.v).pages.includes(x.key)));
  document.title = `${[p?.label, d?.name, state.c && 'Compare'].filter(Boolean).join(', ')}${d || state.c ? ' · ' : ''}Tessel design lab`;
  if (state.c) compare(); else if (p) viewer(d, p); else if (d) board(d); else overview();
  view.querySelectorAll('iframe[data-src]').forEach((f) => near.observe(f));
  if (focus) $(`[data-pick="${focus}"], [data-do="${focus}"]`, bar)?.focus();
}
const moveTo = (d) => go({ ...state, d: d.id, v: '', p: state.p && pageIn(d, state.p).key }, { replace: true });
const step = (by) => { const at = items.indexOf(itemOf(state.d)); if (at >= 0) moveTo(items[(at + by + items.length) % items.length]); };
const stepPage = (by) => { const d = itemOf(state.d), all = groupsOf(d, state.v).flatMap((g) => g.pages); go({ ...state, p: all[(all.findIndex((p) => p.key === state.p) + by + all.length) % all.length].key }, { replace: true }); };
const DO = {
  back: () => step(-1),
  forward: () => step(1),
  copy: () => copy(location.href, 'Link copied'),
  save: () => copy(`npm run design:version -- ${state.d} "What this version is"`, 'Command copied. Run it in the repository.'),
  notes: () => { notesOpen = !notesOpen; saved.set('notes', notesOpen); draw(); },
  theme: () => { const dark = getComputedStyle(document.documentElement).colorScheme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); const next = dark ? 'light' : 'dark'; setTheme(next); saved.set('theme', next); },
};
const PICK = {
  d: (value) => moveTo(itemOf(value)),
  with: (value) => go({ c: `${state.d}${state.v ? `@${state.v}` : ''},${value}`, p: state.p, w: state.w }),
  add: (value) => go({ ...state, c: `${state.c},${value}` }),
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do], [data-remove], a[href^="/lab/"]');
  if (!el) return;
  if (el.dataset.do) { DO[el.dataset.do](); return; }
  if (el.dataset.remove) { go({ ...state, c: refsOf(state.c).map((r) => r.ref).filter((r) => r !== el.dataset.remove).join(',') || 'none' }, { replace: true }); return; }
  if (el.target || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  go(Object.fromEntries(new URL(el.href).searchParams));
  scrollTo(0, 0);
});
document.addEventListener('change', (e) => {
  const { pick } = e.target.dataset, { value } = e.target;
  if (!pick) return;
  if (PICK[pick]) PICK[pick](value); else go({ ...state, [pick]: value }, { replace: pick !== 'p' });
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'q') return;
  state.q = e.target.value;
  history.replaceState(null, '', hrefOf(state));
  $('#list').innerHTML = listNow();
});
const onKey = (key) => {
  if (!itemOf(state.d) || state.c) return false;
  if (key === 'ArrowLeft') step(-1); else if (key === 'ArrowRight') step(1);
  else if (key === 'ArrowUp' && state.p) stepPage(-1); else if (key === 'ArrowDown' && state.p) stepPage(1); else return false;
  return true;
};
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, select')) return;
  if (e.key === '/' && $('#q')) { e.preventDefault(); $('#q').focus(); return; }
  if (onKey(e.key)) e.preventDefault();
});
// Keys pressed inside a page, and links followed inside a page, move the lab with them.
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data?.lab || e.source !== $('#shelf iframe')?.contentWindow) return;
  if (e.data.lab === 'key') { onKey(e.data.key); return; }
  const d = itemOf(state.d), p = pagesOf(d).find((x) => srcOf(d, x, state.v).split('?')[0] === e.data.path);
  if (p && p.key !== state.p) go({ ...state, p: p.key }, { replace: true });
});
addEventListener('popstate', () => { state = readState(); draw(); });
let width = innerWidth;
addEventListener('resize', () => { clearTimeout(draw.t); draw.t = setTimeout(() => { if (innerWidth !== width) { width = innerWidth; if (state.d || state.c) draw(); } }, 200); });
draw();
