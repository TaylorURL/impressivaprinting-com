(function () {
  var endpoint = 'https://sunday.tail1f78d7.ts.net/report';
  var site = 'Impressiva Printing';
  var sent = 0;
  // Nothing the page can intercept reaches the visitor's console. Each
  // error is reported first and swallowed second, so the report is made
  // whether or not the suppression holds. What survives is written by the
  // browser's own network layer, which no page script can reach.
  var loud = false;
  var held = [];
  try {
    if (location.search.indexOf('console=on') > -1) localStorage.setItem('reporter-console', '1');
    if (location.search.indexOf('console=off') > -1) localStorage.removeItem('reporter-console');
    loud = localStorage.getItem('reporter-console') === '1';
  } catch (ignored) {}
  // An extension injects its scripts into the page, so a rejection thrown
  // inside one arrives at this handler with nothing of the site in its
  // stack. A stack naming only extension scripts describes the visitor's
  // browser; one carrying a single site frame is the site's.
  //
  // An extension writing to the console describes itself the same way, but
  // the frames arrive somewhere else: console.error is handed an error
  // object rather than a stack, and flatten turns the two into one string.
  // So the message is read as well as the stack, and whichever carries the
  // frames answers for them.
  function extensionOnly(stack) {
    var schemes = String(stack || '').match(/[a-z][a-z0-9+.-]*:\/\//gi);
    if (!schemes) return false;
    for (var i = 0; i < schemes.length; i += 1) {
      var scheme = schemes[i].slice(0, -3).toLowerCase();
      if (scheme.slice(-9) !== 'extension') return false;
    }
    return true;
  }
  // The other half of that rule, for a throw that arrives with no frames
  // anywhere in it. Both tests above read URLs, and an extension's own
  // messaging failure often carries none: the extension APIs on iOS are a
  // native bridge rather than a script, so Safari rejects with an Error
  // whose stack is empty and whose message is the whole of the evidence.
  // One came off the home page on 2026-10-16 saying "Invalid call to
  // runtime.sendMessage(). Tab not found.", with no stack, and the scheme
  // test answered no to the only question it could be asked.
  //
  // What is left to read is the message, and these messages name an API
  // that exists only in an extension. `runtime.sendMessage`,
  // `tabs.connect` and the ports behind them are reachable from a content
  // script and from nowhere on a page; this site calls none of them, ships
  // no dependency that does, and has nothing to reach if it tried. So a
  // message naming one describes the visitor's browser exactly as a stack
  // of `extension://` frames does, and it is held for the same reason:
  // there is no fault here to fix.
  //
  // The list is spelled out rather than matched loosely, because this is
  // the reporter choosing what never reaches the collector, and a rule
  // that widened would take real faults with it silently. The method name
  // is required beside the namespace, so a site error that merely says
  // `channel.sendMessage is not a function` still reports.
  var EXTENSION_API =
    /\b(?:chrome|browser|runtime|tabs|extension)\.(?:sendMessage|connect|onMessage|onConnect)\b|\bExtension context invalidated\b|\bReceiving end does not exist\b|\bThe message port closed before a response was received\b/;
  function extensionApi(message) {
    return EXTENSION_API.test(String(message == null ? '' : message));
  }
  // A request the page makes writes its own failure to the console when it
  // fails, and a collector that cannot be reached would then be the loudest
  // thing on the page. The same request issued inside a worker writes
  // nothing, so reports travel that way while the page is alive.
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
    // On the way out the worker dies with the page, and the console goes
    // with it, so the beacon's survival is worth more than its silence.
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
  // Everything swallowed stays readable on the page itself, so a live
  // console with the flag off still answers what happened.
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
  // The browser fires this as a global error when a ResizeObserver
  // callback leaves it more work than the frame allows, then skips the
  // next delivery to recover. It carries no error object and no stack,
  // so it names nothing an operator can act on; a third-party script
  // observing the page can trip it as easily as a first-party one. The
  // one prefix covers both wordings browsers use for it, "loop limit
  // exceeded" and "loop completed with undelivered notifications".
  function isBenignBrowserWarning(message) {
    return String(message || '').indexOf('ResizeObserver loop') === 0;
  }
  // A tab open across a deploy asks for a chunk filename the host has
  // replaced, and the browser fails the preload link before the import
  // rejects. That first failure arrives here with nothing attached to say
  // the page is about to reload and fix itself, so asset failures wait
  // instead of reporting at once. chunk-recovery.js fires the refresh
  // event on its way out, which drops them; anything still held when the
  // wait elapses was a real failure and goes.
  var HOLD_MS = 1500;
  // A PHOTOGRAPH THAT ARRIVES LATE IS NOT A FAULT, SO THE FIRST FAILED
  // ASK WAITS FOR THE ANSWER. An element that loses a request asks again
  // on a ladder that runs ten seconds, and the reader sees the picture as
  // long as any one of those asks lands - so the ask that failed says
  // nothing on its own about whether anything here is wrong. Filed as it
  // happens, one request lost in a bad second arrives as a fault against
  // a page the reader saw whole, and the file it names is the wordmark
  // almost every time: the wordmark is preloaded, stands in the pre-paint
  // markup, and is drawn again by the header and the footer, so it is
  // three elements asking for one file ahead of everything else on the
  // page. That makes it the file most often in flight when a connection
  // hiccups, and the only one asked for a second time mid-visit when AVIF
  // comes off the table. Whichever of those elements is on its first ask
  // files, and the recovery then brings the picture in behind the report.
  //
  // So an image failure is held for longer than the ladder takes and
  // filed only if the file never arrives. What reaches the collector is
  // then a photograph the reader did not get, which is the only version
  // of this worth a ticket.
  var RECOVERY_MS = 11000;
  var heldAssets = [];
  // Every file an image on this page has loaded, whichever element asked
  // for it and however many asks it took. A file that arrived answers
  // every failure held against it.
  var arrived = {};
  // A file the ladder gave up on says so itself, through the console, and
  // that report carries the asks and the time they covered as well as the
  // name. It takes the place of the first failed ask rather than arriving
  // beside it.
  var outcome = {};
  // One file failing on one page is one fault, however many elements on
  // the page were asking for it. The first screen is in the markup and
  // the app renders the same wordmark again on mount, so a file the
  // document cannot fetch is lost by two elements in the same second,
  // and a grid built from one photograph loses it once per frame. Filed
  // per element, that reads as several faults and carries no more
  // information than the first of them.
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
        // A reader who leaves takes the answer with them. The browser
        // cancels whatever was still in flight as the page goes, which
        // fails the request the recovery was in the middle of making, and
        // a picture nobody waited for is not a picture the site could not
        // serve. A chunk a build replaced is a fault whatever happens
        // next, so that one still goes.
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
  // An image that loads says its file arrived, and that is the answer the
  // held failures above are waiting for.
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
  // The listener above is not enough on its own, and the reason is the
  // reason these failures were invisible until now: an element the app
  // builds is handed its `src` before it is put into the page, so the
  // request starts while it is still detached and an event fired then has
  // nowhere to propagate to. So the page is asked directly as well. An
  // image drawing the file at flush time is the file having arrived, by
  // the only measure that matters - the reader is looking at it.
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

  // An image offered in several formats and widths carries the file it
  // actually asked for on currentSrc, and the one written into the markup
  // on src. Those are different files whenever a picture element or a
  // srcset is involved, and src is the one nothing chose - so reading it
  // names the widest fallback every time and the report points at a file
  // that may have loaded perfectly.
  function failedUrl(target) {
    return target.currentSrc || target.src || target.href || '';
  }
  // A reader who cannot be given one AVIF cannot be given any of them. A
  // decoder that refuses a file refuses the format, and a proxy that will
  // not pass image/avif will not pass the next one either, so the first
  // picture to lose one has already answered the question for every
  // photograph on the site. That answer is worth keeping, because the
  // answer is expensive to find: a picture element settles on a format
  // before it fetches anything, so an element offered AVIF loses its
  // first ask, stands empty for as long as the recovery takes, and files
  // a report on the way. Found once per element and thrown away, that is
  // every photograph on the page arriving late in a body of blank frames,
  // and it happens again for each one the reader scrolls to.
  //
  // So it is recorded here, where the earliest failure on the page can
  // reach it. The first screen is in the document and offers AVIF before
  // the bundle has downloaded, which makes its wordmark the first thing
  // to fail and the only notice that arrives before the app has mounted
  // anything. The pre-paint markup has no recovery of its own, so taking
  // the source away is what lets the img beside it choose the WebP under
  // the same stem; Picture reads the flag and the event for the rest.
  //
  // Taking the source away moves the img onto another file, and the file
  // it moves onto is the one `currentSrc` then reads - so the name the
  // report is for is taken before this runs and passed in, rather than
  // read off the element afterwards. Read after, every one of these
  // reports names the WebP that loaded perfectly instead of the AVIF that
  // did not.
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
  // WHAT IS FILED IS THE OUTCOME, NOT EACH ASK. A photograph that does
  // not arrive on the first ask costs the reader nothing as long as it
  // arrives, and the site has two answers of its own before anybody
  // needs to hear about it: the AVIF comes off the table and the WebP
  // beside it is asked for in the same frame, and an ask that goes
  // missing is made again on a ladder. Filed ask by ask, one photograph
  // on one page arrives as four faults against four addresses, three of
  // which are something the recovery made up - and the one thing none of
  // them says is whether the reader ever saw the picture.
  //
  // So an AVIF that fails is held. The document answers it itself, in
  // the same frame and without spending a rung, by dropping the format
  // for the rest of the visit and choosing the WebP under the same stem;
  // nothing about the site is wrong for a reader whose decoder or proxy
  // refuses the format, and the file keeps answering for everybody else.
  // What is worth filing is the WebP behind it failing too, and that
  // still files. An element already recovering is held for the same
  // reason: its first failure filed this fault, and Picture says once,
  // through the console, if the photograph never comes.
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
  // A library writing to these is addressing whoever maintains the site
  // rather than whoever is reading the page, so the message travels to the
  // Pi instead of to the visitor's console.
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
