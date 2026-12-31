import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { NAV_ITEMS, ROUTES } from '@constants/routes/RouteConstants.js';
import { servicePath } from '@utils/routes/RouteUtility.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { serviceImage } from '@utils/services/ServiceUtility.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { useAuth } from '@hooks/auth/useAuth.js';
import Picture from '@components/ui/Picture.jsx';
import SocialIcons from '@components/social/SocialIcons.jsx';

const ACCOUNT_LINK =
  'flex h-11 items-center whitespace-nowrap text-base font-600 text-paper-100/90 transition-colors hover:text-flare';

function Brand() {
  return (
    <Link
      to={ROUTES.home}
      className="group flex h-11 items-center"
      aria-label="Impressiva Printing Home"
    >
      <Picture
        src="/logo"
        alt="Impressiva Printing"
        width="1200"
        height="410"
        widths={[560, 800, 1200]}
        sizes="(min-width: 640px) 176px, 160px"
        eager
        className="h-11 w-auto sm:h-12"
      />
    </Link>
  );
}

export default function Nav() {
  const { isAuthed, isAdmin, user, logout } = useAuth();
  const [pinned, setPinned] = useState(false);
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  // Its photos load the first time the panel opens, not with every page.
  const [megaUsed, setMegaUsed] = useState(false);
  const closeTimer = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    const bar = document.querySelector('[data-nav-sentinel]');
    if (!bar) return;
    const observer = new IntersectionObserver(([entry]) => setPinned(!entry.isIntersecting), {
      rootMargin: '-8px 0px 0px 0px',
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    setMegaUsed(true);
    const onKey = (e) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [megaOpen]);

  // A grace period on the way out, so a pointer that strays off the trigger or
  // the panel for a moment does not close the panel under it.
  const holdOpen = () => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const releaseOpen = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 200);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate(ROUTES.home);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-nav">
      <div
        className={`relative transition-colors duration-300 ${pinned ? 'glass' : 'border-b border-transparent'}`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Primary">
            {NAV_ITEMS.map((item) =>
              item.to === ROUTES.products ? (
                <div
                  key={item.to}
                  className="relative"
                  onMouseEnter={holdOpen}
                  onMouseLeave={releaseOpen}
                  onFocus={holdOpen}
                  onBlur={releaseOpen}
                >
                  <button
                    type="button"
                    aria-expanded={megaOpen}
                    aria-haspopup="true"
                    aria-controls="nav-mega-panel"
                    onClick={() => setMegaOpen((v) => !v)}
                    className="flex h-11 items-center gap-1.5 whitespace-nowrap text-base font-600 text-paper-100/90 transition-colors hover:text-paper-100"
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`}
                      aria-hidden
                    />
                  </button>
                  {/* Spans the bar's padding and the colour bar below the trigger, so the
                      pointer stays inside this element all the way down to the panel. */}
                  {megaOpen ? (
                    <span className="absolute inset-x-0 top-full h-4" aria-hidden />
                  ) : null}
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === ROUTES.home}
                  className={({ isActive }) =>
                    `h-11 items-center whitespace-nowrap text-base font-600 transition-colors ${
                      item.to === ROUTES.home ? 'hidden xl:flex' : 'flex'
                    } ${isActive ? 'text-flare' : 'text-paper-100/90 hover:text-paper-100'}`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-4 lg:flex xl:gap-5">
            {isAuthed ? (
              <>
                <Link to={isAdmin ? ROUTES.admin : ROUTES.portal} className={ACCOUNT_LINK}>
                  {isAdmin ? 'Admin' : user?.name?.split(' ')[0] || 'Portal'}
                </Link>
                <button type="button" onClick={handleLogout} className={ACCOUNT_LINK}>
                  Log Out
                </button>
              </>
            ) : (
              <Link to={ROUTES.login} className={ACCOUNT_LINK}>
                Log In
              </Link>
            )}
            <a
              href={SITE.phoneHref}
              aria-label={`Call now, ${SITE.phone}`}
              className="flex h-11 items-center gap-2 whitespace-nowrap border border-paper-100/40 px-4 text-base font-700 text-paper-100 transition-colors hover:border-flare hover:text-flare"
            >
              <Phone className="h-4 w-4" aria-hidden />
              <span className="xl:hidden">Call</span>
              <span className="hidden xl:inline">{SITE.phone}</span>
            </a>
            <Link
              to={ROUTES.quote}
              className="pressable flex h-11 items-center whitespace-nowrap bg-flare-deep px-5 text-base font-700 text-white hover:bg-flare"
            >
              Free Quote
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={SITE.phoneHref}
              aria-label={`Call now, ${SITE.phone}`}
              className="flex h-11 items-center gap-2 border border-paper-100/40 px-3 text-base font-700 text-paper-100"
            >
              <Phone className="h-4 w-4" aria-hidden /> Call Now
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              className="pressable grid h-11 w-11 place-items-center text-paper-100"
              aria-label="Toggle Menu"
              aria-expanded={open}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        <div className="colorbar h-[3px]" aria-hidden>
          <span className="bg-flare" />
          <span className="bg-paper-300" />
          <span className="bg-ink-700" />
          <span className="bg-flare-deep" />
        </div>

        <div
          id="nav-mega-panel"
          className={`nav-mega-panel absolute inset-x-0 top-full border-b border-paper-100/10 bg-ink-950/95 backdrop-blur-xl ${
            megaOpen ? 'is-open' : ''
          }`}
          onMouseEnter={holdOpen}
          onMouseLeave={releaseOpen}
        >
          {megaUsed ? (
            <ul className="mx-auto grid max-w-[1400px] grid-cols-3 gap-x-6 gap-y-2 px-5 py-6 sm:px-8 xl:grid-cols-4">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link
                    to={servicePath(service.id)}
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center gap-4 p-2 text-base font-700 text-paper-100 transition-colors hover:bg-paper-100/8 hover:text-flare"
                  >
                    <Picture
                      src={serviceImage(service.id)}
                      alt=""
                      width="400"
                      height="400"
                      widths={[400]}
                      sizes="56px"
                      className="h-14 w-14 shrink-0 object-cover"
                    />
                    {service.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={ROUTES.products}
                  onClick={() => setMegaOpen(false)}
                  className="flex h-full min-h-[4.5rem] items-center border border-paper-100/25 px-4 text-base font-700 text-paper-100 transition-colors hover:border-flare hover:text-flare"
                >
                  See All Services
                </Link>
              </li>
            </ul>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="bg-ink-950 max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border-t border-paper-100/10 lg:hidden">
          <nav className="mx-auto flex max-w-[1400px] flex-col px-5 py-2 sm:px-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.home}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `border-b border-paper-100/12 py-3.5 text-lg font-600 ${
                    isActive ? 'text-flare' : 'text-paper-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="flex items-center justify-between border-b border-paper-100/12 py-2">
              <span className="text-base text-paper-100/85">Follow</span>
              <SocialIcons
                className="gap-1"
                itemClassName="h-11 w-11 text-paper-100 hover:text-flare"
                iconClassName="h-5 w-5"
              />
            </div>
            <div className="flex gap-3 py-4">
              {isAuthed ? (
                <>
                  <Link
                    to={ROUTES.portal}
                    onClick={() => setOpen(false)}
                    className="flex-1 border border-paper-100/40 py-3 text-center text-base font-600 text-paper-100"
                  >
                    Portal
                  </Link>
                  {isAdmin ? (
                    <Link
                      to={ROUTES.admin}
                      onClick={() => setOpen(false)}
                      className="flex-1 border border-paper-100/40 py-3 text-center text-base font-600 text-paper-100"
                    >
                      Admin
                    </Link>
                  ) : null}
                  <button
                    onClick={handleLogout}
                    className="flex-1 bg-flare-deep py-3 text-base font-700 text-white"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to={ROUTES.login}
                    onClick={() => setOpen(false)}
                    className="flex-1 border border-paper-100/40 py-3 text-center text-base font-600 text-paper-100"
                  >
                    Log In
                  </Link>
                  <Link
                    to={ROUTES.quote}
                    onClick={() => setOpen(false)}
                    className="flex-1 bg-flare-deep py-3 text-center text-base font-700 text-white"
                  >
                    Free Quote
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
