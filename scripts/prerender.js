// Runs after `vite build`: writes the home page text into dist/index.html, because
// many AI crawlers do not run JavaScript, and makes a noindex shell for admin and unknown URLs.
import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const ROOT = '<div id="root"></div>';
const ROBOTS = 'content="index, follow"';
const CANONICAL = /\s*<link rel="canonical"[^>]*>/;

const html = await readFile('dist/index.html', 'utf8');
if (!html.includes(ROOT) || !html.includes(ROBOTS) || !CANONICAL.test(html)) {
  throw new Error('prerender: index.html no longer has the tags this script replaces');
}

// hmr and optimizeDeps are off so this never disturbs a running dev server
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { disabled: true },
  appType: 'custom',
  logLevel: 'error'
});
let body;
try {
  const { default: Home } = await vite.ssrLoadModule('/src/pages/Home.jsx');
  const { SettingsProvider } = await vite.ssrLoadModule('/src/context/SettingsContext.jsx');
  body = renderToString(createElement(SettingsProvider, null, createElement(Home)));
} finally {
  await vite.close();
}
for (const id of ['products', 'faq', 'contact']) {
  if (!body.includes(`id="${id}"`)) throw new Error(`prerender: section "${id}" is missing`);
}

const shell = html.replace(ROBOTS, 'content="noindex"').replace(CANONICAL, '');
await writeFile('dist/index.html', html.replace(ROOT, () => `<div id="root">${body}</div>`));
await writeFile('dist/admin.html', shell);
await writeFile('dist/404.html', shell);
console.log(`prerendered home page: ${Math.round(body.length / 1024)} kB`);
