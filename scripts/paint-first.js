// Starts the bundle after the first frame so the page's own markup paints first; a hidden
// tab never paints, so it starts at once. A SyntaxError never reloads: it would fail again.
//
// A lost request for the entry, or for any chunk it imports, leaves the page as the markup it
// came with: nothing mounts. Refreshing the document is what brings the bundle back, and every
// visitor gets one, whether or not their browser lets the page keep a mark.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'dist/index.html';
const html = readFileSync(file, 'utf8');
const entry = html.match(/^[ \t]*<script type="module" crossorigin src="([^"]+)"><\/script>\n/m);
if (!entry) throw new Error('paint-first: dist/index.html carries no module entry');
const [tag, src] = entry;
const preload = `    <link rel="modulepreload" fetchpriority="low" crossorigin href="${src}" />\n`;

// ErrorReporterService.js listens for this name: it drops the asset failures it is holding,
// since the files they name arrived on a later ask.
const REFRESH_EVENT = JSON.stringify('impressiva:build-refresh');
// The routes spend their reload in ChunkRecoveryService.js. The entry keeps its own
// mark, so neither can use up the other's one reload.
const RELOAD_MARK = JSON.stringify('impressiva:boot-refresh');
// The entry's filename is hashed, so each deploy gets its own asks and its own reload allowance.
const BUILD = JSON.stringify(src);

// A file the browser has given up on cannot be asked for again inside this document: the
// module map holds the failure for the document's life, and a chunk the entry imports is not
// even addressable from here. A fresh document is the whole of the recovery, so the one thing
// that matters is that every visitor gets it. Storage that cannot be read used to mean no
// refresh at all - a blocked visitor kept a page with nothing mounted on it - so the page's
// own navigation type stands in as the mark when the store is unreachable.
const recover =
  `e=>{if(e instanceof SyntaxError)throw e;let s=true;` +
  `try{s=sessionStorage.getItem(${RELOAD_MARK})===${BUILD};` +
  `if(!s)sessionStorage.setItem(${RELOAD_MARK},${BUILD})}catch{s=refreshed()}` +
  `if(s)throw e;dispatchEvent(new Event(${REFRESH_EVENT}));location.reload()}`;

const boot =
  `    <script type="module">` +
  `const refreshed=()=>{try{const n=performance.getEntriesByType('navigation')[0];` +
  `return !n||n.type==='reload'}catch{return true}};` +
  `let b;const boot=()=>{if(b)return;b=1;import(${BUILD}).catch(${recover})};` +
  `const hidden=()=>{if(document.visibilityState==='hidden')boot()};` +
  `document.addEventListener('visibilitychange',hidden);` +
  `requestAnimationFrame(()=>setTimeout(boot,0));hidden()</script>\n`;
const out = html
  .replace(tag, `${preload}${boot}`)
  .replaceAll('<link rel="modulepreload" crossorigin', '<link rel="modulepreload" fetchpriority="low" crossorigin');
if (/<link rel="modulepreload" (?!fetchpriority)/.test(out))
  throw new Error('paint-first: a module preload still outranks the first screen');
writeFileSync(file, out);
