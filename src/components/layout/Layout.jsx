import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import BuiltByRail from '@components/layout/BuiltByRail.jsx';
import MobileQuoteButton from '@components/layout/MobileQuoteButton.jsx';
import Nav from '@components/layout/Nav.jsx';
import Footer from '@components/layout/Footer.jsx';
import RouteFallback from '@components/routing/RouteFallback.jsx';
import ScrollProgressBar from '@components/layout/ScrollProgressBar.jsx';
import SocialRail from '@components/social/SocialRail.jsx';

export default function Layout() {
  const { pathname } = useLocation();

  // The page is readable before the app starts, so a first load keeps the reader's place.
  const arriving = useRef(useNavigationType() === 'POP');

  useEffect(() => {
    if (arriving.current) {
      arriving.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-ink-950">
      {/* What the bar watches to know it has left the top of the page. */}
      <div data-nav-sentinel className="absolute inset-x-0 top-0 h-px" aria-hidden />
      <div
        aria-hidden
        className="grain-layer pointer-events-none fixed inset-0 -z-scrim opacity-[0.04] mix-blend-screen"
      />
      <ScrollProgressBar />
      <SocialRail />
      <Nav />
      {/* Inside the header and footer, so they stay put while a page loads. Keyed on the
          path: one shared boundary would keep showing the old page until the next loads. */}
      <main className="pt-[var(--header-height)]">
        <Suspense key={pathname} fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer>
        <BuiltByRail />
      </Footer>
      <MobileQuoteButton />
    </div>
  );
}
