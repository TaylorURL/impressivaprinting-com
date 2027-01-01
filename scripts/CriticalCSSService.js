// Inlines each page's CSS. data-, aria- and font-face rules always go in: those states
// appear only after load. Runs in `npm run build`, after PrerenderPagesService.js and before PaintFirstService.js.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import Beasties from 'beasties';

const inline = new Beasties({
  path: 'dist',
  publicPath: '/',
  preload: 'media',
  pruneSource: false,
  inlineFonts: true,
  preloadFonts: false,
  allowRules: [/\[(data|aria)-/],
  reduceInlineStyles: false,
  mergeStylesheets: false,
  logLevel: 'silent',
});

for (const name of readdirSync('dist', { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const file = `dist/${name}`;
  const html = readFileSync(file, 'utf8');
  // A file from public/ that is not one of the app's pages stays as it is.
  if (!html.includes('id="root"')) continue;
  const out = await inline.process(html);
  if (!/<style[^>]*>[\s\S]{200,}<\/style>/.test(out))
    throw new Error('CriticalCSSService: no rules were inlined');
  if (!/<link[^>]*rel="stylesheet"[^>]*media="print"/.test(out))
    throw new Error('CriticalCSSService: the stylesheet still holds the paint');
  writeFileSync(file, out.replace(/ data-beasties-container/g, ''));
}
