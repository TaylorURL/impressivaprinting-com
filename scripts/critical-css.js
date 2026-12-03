/*
 * Puts the CSS the first screen needs into the page and loads the full stylesheet
 * without holding up the first paint. Rules for data- and aria- attributes and the font
 * faces always go in, because those states appear only after the page loads.
 *
 * Run by `npm run build`, after the bundle exists and before paint-first.js.
 */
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
  throw new Error('critical-css: no rules were inlined');
if (!/<link[^>]*rel="stylesheet"[^>]*media="print"/.test(out))
  throw new Error('critical-css: the stylesheet still holds the paint');
writeFileSync(file, out.replace(/ data-beasties-container/g, ''));
