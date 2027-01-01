import { Link } from 'react-router-dom';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { servicePath } from '@utils/routes/RouteUtility.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { PrintMarks } from '@components/ui/PrintMarks.jsx';
import Picture from '@components/ui/Picture.jsx';
import SocialIcons from '@components/social/SocialIcons.jsx';
import { useHydrated } from '@hooks/hydration/useHydrated.js';
import { currentYear } from '@utils/format/FormatUtility.js';

const PAGES = [
  { label: 'All Services', to: ROUTES.products },
  { label: 'Our Work', to: ROUTES.work },
  { label: 'How to Order', to: ROUTES.ordering },
  { label: 'About', to: ROUTES.about },
  { label: 'Contact', to: ROUTES.contact },
  { label: 'Get a Quote', to: ROUTES.quote },
  { label: 'Customer Log In', to: ROUTES.login },
];

const HEAD = 'font-head text-base font-700 text-paper-100';
const LINK = 'inline-block py-1 text-base text-paper-100/85 hover:text-flare';

export default function Footer({ children }) {
  const hydrated = useHydrated();
  return (
    <footer className="relative bg-ink-950 pb-20 lg:pb-0">
      <PrintMarks className="h-2" />

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.3fr_1.6fr_0.8fr]">
        <div>
          <Picture
            src="/logo"
            alt="Impressiva Printing"
            width="1200"
            height="410"
            widths={[560, 1200]}
            sizes="164px"
            className="h-14 w-auto"
          />
          {/* Name, address and phone spelled exactly as the LocalBusiness markup in
              index.html spells them. */}
          <address className="mt-4 text-base not-italic leading-relaxed text-paper-100/85">
            {SITE.name}
            <br />
            <a href={SITE.directionsUrl} target="_blank" rel="noreferrer" className={LINK}>
              {SITE.address}
            </a>
            <br />
            <a href={SITE.phoneHref} className={`${LINK} font-700 text-paper-100`}>
              {SITE.phone}
            </a>
            <br />
            <a href={`mailto:${SITE.email}`} className={`${LINK} break-words`}>
              {SITE.email}
            </a>
          </address>
          <dl className="mt-3 text-base text-paper-100/85">
            {SITE.hours.map((row) => (
              <div key={row.days} className="flex max-w-xs justify-between gap-4">
                <dt>{row.days}</dt>
                <dd>{row.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav aria-label="Services" className="order-last sm:col-span-2 lg:order-none lg:col-span-1">
          <h2 className={HEAD}>Services</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <Link to={servicePath(service.id)} className={LINK}>
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <nav aria-label="Pages">
            <h2 className={HEAD}>Shop</h2>
            <ul className="mt-2">
              {PAGES.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} className={LINK}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <SocialIcons
            className="mt-4"
            itemClassName="h-11 w-11 border border-paper-100/25 text-paper-100 hover:border-flare hover:text-flare"
          />
        </div>
      </div>

      <div className="border-t border-paper-100/10">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 text-sm text-paper-100/80 sm:px-8">
          <span>
            © {hydrated ? currentYear() : null} {SITE.name}. All Rights Reserved
          </span>
          <span className="flex gap-5">
            <Link to={ROUTES.privacy} className="py-1 hover:text-flare">
              Privacy
            </Link>
            <Link to={ROUTES.terms} className="py-1 hover:text-flare">
              Terms
            </Link>
          </span>
        </div>
      </div>

      {children}
    </footer>
  );
}
