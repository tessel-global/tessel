// The document around a page that the lab draws. page.js keeps links inside the lab.
export const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const page = ({ title, css = [], cls = '', body, dark = false }) => `<!doctype html>
<html lang="en"${dark ? ' data-mode="dark"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${['/shared/tokens.css', ...css].map((href) => `<link rel="stylesheet" href="${href}">`).join('\n')}
<script src="/lab/ui/page.js" defer></script>
</head>
<body class="${cls}">
${body}
</body>
</html>`;
