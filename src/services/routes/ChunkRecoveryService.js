// Keeps a route off a blank page when its chunk does not arrive: a lost request is
// retried, and the page reloads once per build only when the host serves a newer one.

const RELOAD_MARK = 'impressiva:build-refresh';

// ErrorReporterService.js listens for this name.
const REFRESH_EVENT = 'impressiva:build-refresh';

// Enough tries for a dropped request, few enough when the file is really gone.
const TRIES = 3;

// Milliseconds before the second and third tries.
const BACKOFF_MS = [120, 480];

// The entry file's URL is hashed over the chunks it imports, so any deploy that
// changes a chunk changes it.
const BUILD = import.meta.url;

// The served document names the current entry file; finding it means this build is current.
const BUILD_FILE = BUILD.slice(BUILD.lastIndexOf('/') + 1);

// A module URL that failed stays failed in the browser's module map, so a retry
// imports the same URL (read from the error message) with a query added.
function chunkUrlFrom(error) {
  const found = /https?:\/\/[^\s"')]+\.js(\?[^\s"')]*)?/.exec(String(error?.message || ''));
  return found ? found[0] : null;
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// A page that is already a refresh does not refresh again, so a reload can never loop.
function refreshed() {
  try {
    const navigation = performance.getEntriesByType('navigation')[0];
    return !navigation || navigation.type === 'reload';
  } catch {
    return true;
  }
}

// Where storage is blocked, the page's own navigation type stands in for the mark, so a
// blocked visitor still gets one refresh.
function reloadSpent() {
  try {
    return sessionStorage.getItem(RELOAD_MARK) === BUILD;
  } catch {
    return refreshed();
  }
}

// False when no mark was kept and this page is already a refresh, so storage that can be read
// but not written never reloads without end.
function spendReload() {
  try {
    sessionStorage.setItem(RELOAD_MARK, BUILD);
    if (sessionStorage.getItem(RELOAD_MARK) === BUILD) return true;
  } catch {
    // Blocked storage keeps no mark; the navigation type below answers instead.
  }
  return !refreshed();
}

// Asks the served document, not the chunk, whether this build is gone. Any unclear
// answer means no, so a client that cannot reach the host keeps its page.
async function buildReplaced() {
  if (typeof fetch !== 'function') return false;
  try {
    const response = await fetch(new URL('/', window.location.href), {
      cache: 'no-store',
      credentials: 'same-origin',
    });
    if (!response.ok) return false;
    return !(await response.text()).includes(BUILD_FILE);
  } catch {
    return false;
  }
}

/**
 * Wraps a dynamic-import loader so a chunk that does not arrive is asked for
 * again, and a chunk missing because the build moved refreshes the page.
 *
 * @param {() => Promise<unknown>} loader Dynamic import of a route or component.
 * @returns {() => Promise<unknown>} The same loader, with the recovery attached.
 */
export function withBuildRefresh(loader) {
  return async () => {
    let failure;
    for (let attempt = 0; attempt < TRIES; attempt += 1) {
      try {
        if (attempt === 0) return await loader();
        const url = chunkUrlFrom(failure);
        if (!url) break;
        await wait(BACKOFF_MS[attempt - 1] ?? BACKOFF_MS[BACKOFF_MS.length - 1]);
        return await import(
          /* @vite-ignore */ `${url}${url.includes('?') ? '&' : '?'}retry=${attempt}`
        );
      } catch (error) {
        failure = error;
      }
    }

    if (typeof window === 'undefined' || reloadSpent()) throw failure;
    if (!(await buildReplaced())) throw failure;
    if (!spendReload()) throw failure;
    window.dispatchEvent(new Event(REFRESH_EVENT));
    window.location.reload();
    // The page is reloading; a promise that never settles shows nothing meanwhile.
    return new Promise(() => {});
  };
}
