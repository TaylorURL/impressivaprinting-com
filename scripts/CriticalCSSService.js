// Inlines the first screen's CSS. data-, aria- and font-face rules always go in: those states
// appear only after load. Runs in `npm run build`, after the bundle and before PaintFirstService.js.
import { readFileSync, writeFileSync } from 'node:fs';
import Beasties from 'beasties';

const file = 'dist/index.html';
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

const html = readFileSync(file, 'utf8');
const out = await inline.process(html);
if (!/<style[^>]*>[\s\S]{200,}<\/style>/.test(out))
  throw new Error('CriticalCSSService: no rules were inlined');
if (!/<link[^>]*rel="stylesheet"[^>]*media="print"/.test(out))
  throw new Error('CriticalCSSService: the stylesheet still holds the paint');
writeFileSync(file, out.replace(/ data-beasties-container/g, ''));
