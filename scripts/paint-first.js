/*
 * Starts the bundle after the first frame, so the markup already in index.html paints
 * first. A hidden tab never paints, so it starts the bundle right away. Module preloads
 * get low priority, so the first screen's own files load first.
 *
 * The import retries like the routes do, with one reload per build of its own (none if
 * storage is blocked). A SyntaxError never reloads, because the file would fail again.
 * The refresh event tells the error reporter the failed preload is being fixed.
 *
 * Run by `npm run build`, after the bundle exists.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'dist/index.html';
const html = readFileSync(file, 'utf8');
const entry = html.match(/^[ \t]*<script type="module" crossorigin src="([^"]+)"><\/script>\n/m);
if (!entry) throw new Error('paint-first: dist/index.html carries no module entry');
const [tag, src] = entry;
const preload = `    <link rel="modulepreload" fetchpriority="low" crossorigin href="${src}" />\n`;

// ErrorReporterService.js listens for this name.
const REFRESH_EVENT = JSON.stringify('impressiva:build-refresh');
// The routes spend their reload in ChunkRecoveryService.js. The entry keeps its own
// mark, so neither can use up the other's one reload.
const RELOAD_MARK = JSON.stringify('impressiva:boot-refresh');
// The entry's filename is hashed, so each deploy gets its own reload allowance.
const BUILD = JSON.stringify(src);

const recover =
  `e=>{if(e instanceof SyntaxError)throw e;let s=true;` +
  `try{s=sessionStorage.getItem(${RELOAD_MARK})===${BUILD};` +
  `if(!s)sessionStorage.setItem(${RELOAD_MARK},${BUILD})}catch{s=true}` +
  `if(s)throw e;dispatchEvent(new Event(${REFRESH_EVENT}));location.reload()}`;

const boot = `    <script type="module">let b;const boot=()=>{if(b)return;b=1;import(${BUILD}).catch(${recover})};const hidden=()=>{if(document.visibilityState==='hidden')boot()};document.addEventListener('visibilitychange',hidden);requestAnimationFrame(()=>setTimeout(boot,0));hidden()</script>\n`;
const out = html
  .replace(tag, `${preload}${boot}`)
  .replaceAll('<link rel="modulepreload" crossorigin', '<link rel="modulepreload" fetchpriority="low" crossorigin');
if (/<link rel="modulepreload" (?!fetchpriority)/.test(out))
  throw new Error('paint-first: a module preload still outranks the first screen');
writeFileSync(file, out);
