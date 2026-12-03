import { useEffect, useRef, useState } from 'react';

// Three paths to visible (intersection, a mount bounds check, a timeout): stuck invisible is worse
// than early. `immediate` skips them for content the static shell already painted opaque.
export default function Reveal({
  as = 'div',
  delay = 0,
  immediate = false,
  className = '',
  children,
  ...rest
}) {
  const Tag = as;
  const ref = useRef(null);
  const [shown, setShown] = useState(immediate);

  useEffect(() => {
    if (immediate) return;

    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setShown(true);
      return;
    }

    // Already visible at mount (reload mid-page, short pages, last section).
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.1) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -60px 0px' },
    );
    io.observe(el);

    // Absolute fallback — content shows within 1.4s no matter what.
    const safety = setTimeout(() => setShown(true), 1400);

    return () => {
      io.disconnect();
      clearTimeout(safety);
    };
  }, [immediate]);

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={`transition-[opacity,transform] duration-700 ease-editorial ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
