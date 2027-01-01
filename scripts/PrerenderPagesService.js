// Writes one HTML file per public page, with its own head and its content, plus 404.html and an
// empty page for each sign-in address. Runs in `npm run build`, after the bundle and before
// CriticalCSSService.js.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const OUT = 'node_modules/.prerender';
await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/services/prerender/PrerenderService.jsx',
    outDir: OUT,
    emptyOutDir: true,
    copyPublicDir: false,
    target: 'node22',
    rollupOptions: { output: { entryFileNames: 'PrerenderService.js' } },
  },
});
const { ORIGIN, PUBLIC_PATHS, SHELL_PATHS, headFor, renderPage } = await import(
  pathToFileURL(resolve(OUT, 'PrerenderService.js'))
);

const template = readFileSync('dist/index.html', 'utf8');
const ROOT = /<div id="root"><\/div>/;

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function swap(html, pattern, text, name) {
  if (!pattern.test(html)) throw new Error(`PrerenderPagesService: index.html lost its ${name}`);
  return html.replace(pattern, () => text);
}

function withHead(html, head) {
  let out = swap(html, /<title>[^<]*<\/title>/, `<title>${escape(head.title)}</title>`, 'title');
  for (const [attribute, key, content] of head.metas) {
    const pattern = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*/?>`);
    const tag = content ? `<meta ${attribute}="${key}" content="${escape(content)}" />` : '';
    out = swap(out, pattern, tag, key);
  }
  const canonical = head.canonical ? `<link rel="canonical" href="${head.canonical}" />` : '';
  out = swap(out, /<link\s+rel="canonical"[^>]*>/, canonical, 'canonical');
  const schemas = head.schemas.map(
    (schema) =>
      `    <script type="application/ld+json" data-route-head="schema">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n`,
  );
  return swap(out, / {2}<\/head>/, `${schemas.join('')}  </head>`, 'closing head tag');
}

function write(file, html) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// Only the home page opens on the hero photo.
const withoutHero = swap(
  template,
  /<link\s+rel="preload"\s+as="image"[^>]*>/,
  '',
  'hero photo preload',
);

async function page(path, file, base) {
  const body = await renderPage(path);
  // React writes these when a part of the page failed or was still loading.
  if (body.includes('<!--$!-->') || body.includes('<!--$?-->'))
    throw new Error(`PrerenderPagesService: ${path} did not render in full`);
  if (body.match(/<h1[\s>]/g)?.length !== 1)
    throw new Error(`PrerenderPagesService: ${path} needs exactly one h1`);
  const root = `<div id="root" data-page="${path}">${body}</div>`;
  write(file, withHead(swap(base, ROOT, root, 'root'), headFor(path)));
}

for (const path of PUBLIC_PATHS) {
  const home = path === '/';
  await page(
    path,
    home ? 'dist/index.html' : `dist${path}/index.html`,
    home ? template : withoutHero,
  );
}
await page('/404', 'dist/404.html', withoutHero);
for (const path of SHELL_PATHS)
  write(`dist${path}/index.html`, withHead(withoutHero, headFor(path)));

const listed = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)];
const sitemap = listed.map(([, address]) => address).sort();
const pages = PUBLIC_PATHS.map((path) => `${ORIGIN}${path}`).sort();
if (sitemap.join() !== pages.join())
  throw new Error(
    'PrerenderPagesService: public/sitemap.xml does not list exactly the public pages',
  );

rmSync(OUT, { recursive: true });
