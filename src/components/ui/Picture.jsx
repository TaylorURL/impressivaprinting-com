import { useCallback, useEffect, useRef, useState } from 'react';

// One photo in AVIF and WebP at each width its layout needs. `src` has no extension;
// scripts/images.sh builds the files beside it under the same name.
//
// `eager` skips lazy loading. `priority` also raises fetch priority and decodes in sync,
// so only the largest image on the first screen should set it.
//
// A failed photo is asked for again after 0.5, 2.5 and 7 seconds, which covers a
// short network drop. Each try swaps in a fresh picture element with the same URLs:
// a query string would miss the edge cache and show up as a different file.
//
// The second try drops AVIF for the whole visit (ErrorReporterService.js sets the flag on the first
// failure), since a file that will not decode fails the same way every time.
// Coming back online or to the tab buys one more try. Each failed try spends one step,
// even when the browser reports it twice. If the photo never comes, the frame keeps
// its size and shows a panel with the alt text.
const RETRY_DELAYS_MS = [500, 2500, 7000];
const LAST = RETRY_DELAYS_MS.length;
const LADDER_SECONDS = Math.round(RETRY_DELAYS_MS.reduce((total, ms) => total + ms, 0) / 1000);

// One photo that never comes is reported once, even if the page shows it more than once.
const saidFor = new Set();

const offered = () => typeof window === 'undefined' || window.impressivaAvif !== false;

export default function Picture({
  src,
  alt,
  width,
  height,
  sizes = '100vw',
  className = '',
  eager = false,
  priority = false,
  widths = [400, 800],
}) {
  // `ask` counts every request and keys the picture element, so each try replaces it.
  // `tries` counts failures in this round and picks the delay.
  const [ask, setAsk] = useState(0);
  const [tries, setTries] = useState(0);
  const [avif, setAvif] = useState(offered);
  const triesRef = useRef(0);
  const askRef = useRef(0);
  const spent = useRef(-1);
  const timer = useRef(null);
  const avifRef = useRef(avif);
  const shown = useRef(false);
  // The file the element actually asked for, saved as it fails, so the report names it
  // and not the WebP fallback.
  const asked = useRef('');

  useEffect(() => {
    setAsk(0);
    setTries(0);
    setAvif(offered());
    askRef.current = 0;
    spent.current = -1;
    shown.current = false;
    asked.current = '';
  }, [src]);

  useEffect(() => {
    avifRef.current = avif;
  }, [avif]);

  // A photo that has already drawn keeps it; nothing to recover.
  useEffect(() => {
    if (!offered()) {
      setAvif(false);
      return undefined;
    }
    const drop = () => {
      if (!shown.current) setAvif(false);
    };
    window.addEventListener('impressiva:no-avif', drop);
    return () => window.removeEventListener('impressiva:no-avif', drop);
  }, []);

  useEffect(() => {
    triesRef.current = tries;
  }, [tries]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onLoad = useCallback(() => {
    shown.current = true;
  }, []);

  const onError = useCallback((event) => {
    asked.current = event.currentTarget.currentSrc || event.currentTarget.src || '';
    const a = askRef.current;
    if (spent.current === a) return;
    spent.current = a;
    // Dropping AVIF happens in this frame and does not spend a step. The file the browser
    // chose shows whether AVIF failed, because the markup's own src is always the WebP.
    if (avifRef.current && /\.avif(\?|$)/.test(event.currentTarget.currentSrc || '')) {
      spent.current = -1;
      setAvif(false);
      return;
    }
    const n = triesRef.current;
    if (n > LAST) return;
    const delay = RETRY_DELAYS_MS[n];
    if (delay === undefined) {
      triesRef.current = n + 1;
      setTries(n + 1);
      return;
    }
    triesRef.current = n + 1;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // The ref moves with the try, because the browser can report the new try failed
      // before a passive effect runs.
      askRef.current += 1;
      setTries(n + 1);
      setAsk((a) => a + 1);
    }, delay);
  }, []);

  const set = (ext) => widths.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ');
  const widest = widths[widths.length - 1];

  const exhausted = tries > LAST;

  // Later failed tries are held by the error reporter. This reports once when the tries
  // run out, naming the file, the tries and the time; the reporter listens on `console.error`.
  useEffect(() => {
    if (!exhausted) return;
    if (saidFor.has(src)) return;
    saidFor.add(src);
    const file = asked.current || `${src}-${widest}.webp`;
    console.error(
      `Failed to load img: ${file} - still failing after ${LAST + 1} asks over ${LADDER_SECONDS}s`,
    );
  }, [exhausted, src, widest]);

  useEffect(() => {
    if (!exhausted) return undefined;
    // One more try only: the round restarts at the end, so a flaky network cannot loop it.
    const again = () => {
      triesRef.current = LAST;
      askRef.current += 1;
      setTries(LAST);
      setAsk((a) => a + 1);
    };
    const onShown = () => {
      if (document.visibilityState === 'visible') again();
    };
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', onShown);
    return () => {
      window.removeEventListener('online', again);
      document.removeEventListener('visibilitychange', onShown);
    };
  }, [exhausted]);

  if (exhausted) {
    return (
      <div
        className={`${className} grid place-items-center overflow-hidden bg-ink-850`}
        style={{ aspectRatio: `${width} / ${height}` }}
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      >
        {alt ? (
          <span className="px-2 text-center font-body text-[0.7rem] leading-tight text-paper-100/70">
            {alt}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <picture key={`${ask}-${avif ? 'avif' : 'webp'}`}>
      {ask === 0 && avif ? <source type="image/avif" srcSet={set('avif')} sizes={sizes} /> : null}
      <img
        src={`${src}-${widest}.webp`}
        srcSet={set('webp')}
        {...(ask > 0 ? { 'data-asking': '' } : {})}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        {...(priority ? {} : { decoding: 'async' })}
        className={className}
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  );
}
