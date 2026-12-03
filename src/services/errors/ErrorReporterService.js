(function () {
  var endpoint = 'https://sunday.tail1f78d7.ts.net/report';
  var site = 'Impressiva Printing';
  var sent = 0;
  // Errors are reported first and hidden from the console second, so the report
  // is sent even if hiding fails.
  var loud = false;
  var held = [];
  try {
    if (location.search.indexOf('console=on') > -1) localStorage.setItem('reporter-console', '1');
    if (location.search.indexOf('console=off') > -1) localStorage.removeItem('reporter-console');
    loud = localStorage.getItem('reporter-console') === '1';
  } catch (ignored) {}
  // A stack or console message whose frames are all extension URLs comes from
  // the visitor's browser, not the site.
  function extensionOnly(stack) {
    var schemes = String(stack || '').match(/[a-z][a-z0-9+.-]*:\/\//gi);
    if (!schemes) return false;
    for (var i = 0; i < schemes.length; i += 1) {
      var scheme = schemes[i].slice(0, -3).toLowerCase();
      if (scheme.slice(-9) !== 'extension') return false;
    }
    return true;
  }
  // An extension messaging failure can arrive with no stack at all (Safari on iOS).
  // These APIs exist only in extensions, so a message naming one is held. Namespace
  // and method are both required, so `channel.sendMessage is not a function` still reports.
  var EXTENSION_API =
    /\b(?:chrome|browser|runtime|tabs|extension)\.(?:sendMessage|connect|onMessage|onConnect)\b|\bExtension context invalidated\b|\bReceiving end does not exist\b|\bThe message port closed before a response was received\b/;
  function extensionApi(message) {
    return EXTENSION_API.test(String(message == null ? '' : message));
  }
  // A failed request from the page logs to the console; one from a worker does not,
  // so reports go through a worker while the page is alive.
  var unloading = false;
  var worker = null;
  var workerFailed = false;
  function transport() {
    if (worker || workerFailed) return worker;
    try {
      var source =
        "self.onmessage=function(e){fetch(e.data.endpoint,{method:'POST',body:e.data.body}).then(function(){},function(){})}";
      worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
    } catch (ignored) {
      workerFailed = true;
    }
    return worker;
  }
  function send(body) {
    // On unload the worker dies with the page, so the beacon is used even though it can log.
    if (!unloading) {
      var channel = transport();
      if (channel) {
        channel.postMessage({ endpoint: endpoint, body: body });
        return;
      }
    }
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, body);
    } else {
      fetch(endpoint, { method: 'POST', body: body, keepalive: true }).catch(function () {});
    }
  }
  addEventListener('pagehide', function () {
    unloading = true;
  });
  // Everything swallowed stays readable on the page, so a live console can still see it.
  function hold(kind, message, stack) {
    if (held.length < 50)
      held.push({ kind: kind, message: String(message), stack: String(stack || '') });
  }
  window.__reporter = {
    held: held,
    replay: function () {
      return held.slice();
    },
  };
  function report(kind, message, stack) {
    hold(kind, message, stack);
    if (sent >= 10) return; // a page stuck in an error loop stops at ten
    if (extensionOnly(stack) || extensionOnly(message) || extensionApi(message)) return;
    sent += 1;
    try {
      send(
        JSON.stringify({
          site: site,
          kind: kind,
          message: String(message || 'Unknown error').slice(0, 1500),
          stack: String(stack || '').slice(0, 4000),
          url: location.href,
          userAgent: navigator.userAgent,
        }),
      );
    } catch (ignored) {}
  }
  function flatten(args, from) {
    var parts = [];
    for (var i = from; i < args.length; i += 1) {
      var piece = args[i];
      if (piece && piece.stack) {
        parts.push(piece.stack);
      } else if (typeof piece === 'object') {
        try {
          parts.push(JSON.stringify(piece));
        } catch (ignored) {
          parts.push(String(piece));
        }
      } else {
        parts.push(String(piece));
      }
    }
    return parts.join(' ');
  }
  // ResizeObserver loop errors carry no error or stack and name nothing to fix. The
  // prefix covers both browser wordings.
  function isBenignBrowserWarning(message) {
    return String(message || '').indexOf('ResizeObserver loop') === 0;
  }
  // After a deploy, the preload for a replaced chunk fails before the import does, so
  // asset failures wait. ChunkRecoveryService.js fires the refresh event that drops them;
  // anything still held when the wait ends is reported.
  var HOLD_MS = 1500;
  // An image retries for about ten seconds, so a failed request is held longer than
  // that and reported only if the file never arrives.
  var RECOVERY_MS = 11000;
  var heldAssets = [];
  // Every file an image on the page has loaded; one that arrived clears the failures held for it.
  var arrived = {};
  // A file the retries gave up on reports itself through the console, with its tries;
  // that report replaces the first failed one.
  var outcome = {};
  // One file failing on one page is one fault, however many elements asked for it.
  var filed = {};
  function flushHeldAssets(leaving) {
    var pending = heldAssets.splice(0, heldAssets.length);
    var now = Date.now();
    for (var i = 0; i < pending.length; i += 1) {
      var entry = pending[i];
      if (arrived[entry.url] || drawn(entry.url)) {
        hold('resource', entry.message + ' (it arrived on a later ask)');
        continue;
      }
      if (outcome[entry.url]) {
        hold('resource', entry.message + ' (the outcome of the asks is filed instead)');
        continue;
      }
      if (entry.due > now) {
        if (!leaving) {
          heldAssets.push(entry);
          continue;
        }
        // Leaving the page cancels image requests in flight, which is not a site fault. A
        // chunk a build replaced is still reported.
        if (entry.img) {
          hold('resource', entry.message + ' (the page was left while it was still being asked for)');
          continue;
        }
      }
      if (filed[entry.message]) {
        hold('resource', entry.message + ' (already filed on this page)');
        continue;
      }
      filed[entry.message] = true;
      report('resource', entry.message);
    }
  }
  // A loaded image means its file arrived, which clears the failures held for it.
  window.addEventListener(
    'load',
    function (event) {
      var target = event.target;
      if (!target || target === window || target.tagName !== 'IMG') return;
      var url = target.currentSrc || target.src || '';
      if (url) arrived[url] = true;
    },
    true,
  );
  // Images the app builds start loading before they are in the page, so their load
  // events never reach the listener above. The page is checked for drawn images too.
  function drawn(url) {
    var images = document.querySelectorAll('img');
    for (var i = 0; i < images.length; i += 1) {
      var image = images[i];
      if ((image.currentSrc || image.src) === url && image.naturalWidth > 0) return true;
    }
    return false;
  }
  window.addEventListener('impressiva:build-refresh', function () {
    heldAssets.length = 0;
  });
  // Leaving for any other reason ends the wait, so a page closed on a
  // real failure still reports it.
  window.addEventListener('pagehide', function () {
    flushHeldAssets(true);
  });

  // currentSrc is the file the browser actually asked for; src is only the fallback
  // written in the markup.
  function failedUrl(target) {
    return target.currentSrc || target.src || target.href || '';
  }
  // One AVIF failure means the browser or a proxy refuses the format, so AVIF is turned
  // off for the whole visit and the WebP under the same name is used; Picture reads the
  // flag and the event. The file name is passed in because currentSrc changes once the
  // source is removed.
  window.impressivaAvif = true;
  function noAvif(target, url) {
    if (!window.impressivaAvif) return;
    if (target.tagName !== 'IMG') return;
    if (!/\.avif(\?|$)/.test(url)) return;
    window.impressivaAvif = false;
    var sources = document.querySelectorAll('source[type="image/avif"]');
    for (var i = 0; i < sources.length; i += 1) sources[i].remove();
    window.dispatchEvent(new Event('impressiva:no-avif'));
  }
  function isAvif(url) {
    return /\.avif(\?|$)/.test(String(url || ''));
  }
  // A failed AVIF is held, since the WebP is tried in the same frame; only the WebP
  // failing too is reported. An element already retrying is held because its first
  // failure was reported, and Picture logs once if the photo never comes.
  function heldRatherThanFiled(target, url) {
    if (isAvif(url)) return ' (the format is off the table for this visit)';
    if (target.dataset && target.dataset.asking !== undefined) return ' (asking again)';
    return '';
  }
  // Capture phase, because element load failures fire error events that do not bubble.
  window.addEventListener(
    'error',
    function (event) {
      try {
        if (event.target && event.target !== window && event.target.tagName) {
          var url = failedUrl(event.target);
          noAvif(event.target, url);
          var message = 'Failed to load ' + event.target.tagName.toLowerCase() + ': ' + url;
          var why = heldRatherThanFiled(event.target, url);
          if (why) {
            hold('resource', message + why);
            return;
          }
          var isImage = event.target.tagName === 'IMG';
          var wait = isImage ? RECOVERY_MS : HOLD_MS;
          heldAssets.push({
            message: message,
            url: url,
            img: isImage,
            due: Date.now() + wait,
          });
          setTimeout(function () {
            flushHeldAssets(false);
          }, wait);
        } else {
          if (isBenignBrowserWarning(event.message)) return;
          report('uncaught', event.message, event.error && event.error.stack);
        }
      } finally {
        if (!loud) event.preventDefault();
      }
    },
    true,
  );
  window.addEventListener('unhandledrejection', function (event) {
    try {
      var reason = event.reason;
      report(
        'rejection',
        reason && reason.message ? reason.message : reason,
        reason && reason.stack,
      );
    } finally {
      if (!loud) event.preventDefault();
    }
  });
  // Console messages from a library are for the site's maintainer, so they go to the
  // collector instead of the visitor's console.
  var LADDER_GAVE_UP = /^Failed to load img: (\S+) - still failing/;
  ['error', 'warn', 'trace'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var message = flatten(arguments, 0);
      var gaveUp = LADDER_GAVE_UP.exec(message);
      if (gaveUp) outcome[gaveUp[1]] = true;
      report('console', message);
      if (loud) original.apply(console, arguments);
    };
  });
  var originalAssert = console.assert;
  console.assert = function (condition) {
    if (condition) return;
    report('console', 'Assertion failed: ' + flatten(arguments, 1));
    if (loud) originalAssert.apply(console, arguments);
  };
  if (window.fetch) {
    var originalFetch = window.fetch;
    window.fetch = function (input) {
      var target = typeof input === 'string' ? input : (input && input.url) || '';
      // Reports about the reporter's own request would loop, so the endpoint passes through unwrapped.
      if (target.indexOf(endpoint) === 0) return originalFetch.apply(window, arguments);
      return originalFetch.apply(window, arguments).then(
        function (response) {
          if (response.status >= 500)
            report('http', 'HTTP ' + response.status + ' from ' + target.split('?')[0]);
          return response;
        },
        function (error) {
          report(
            'network',
            (error && error.message ? error.message : String(error)) +
              ' fetching ' +
              target.split('?')[0],
          );
          throw error;
        },
      );
    };
  }
})();
