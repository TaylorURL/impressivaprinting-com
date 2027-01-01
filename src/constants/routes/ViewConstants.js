import { matchPath } from 'react-router-dom';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { lazyView } from '@utils/routes/LazyViewUtility.jsx';
import HomeView from '@views/home/HomeView.jsx';

// Home ships in the entry chunk because most visitors land there. Every other view is its own
// chunk. The build prerenders each of these, so they have to draw without a browser.
export const PUBLIC_VIEWS = [
  { path: ROUTES.home, View: HomeView },
  { path: ROUTES.products, View: lazyView(() => import('@views/services/ServicesView.jsx')) },
  {
    path: `${ROUTES.products}/:serviceId`,
    View: lazyView(() => import('@views/services/ServiceDetailView.jsx')),
  },
  { path: ROUTES.quote, View: lazyView(() => import('@views/quotes/QuoteView.jsx')) },
  { path: ROUTES.ordering, View: lazyView(() => import('@views/ordering/OrderingView.jsx')) },
  { path: ROUTES.work, View: lazyView(() => import('@views/work/WorkView.jsx')) },
  { path: ROUTES.about, View: lazyView(() => import('@views/companies/AboutView.jsx')) },
  { path: ROUTES.contact, View: lazyView(() => import('@views/companies/ContactView.jsx')) },
  { path: ROUTES.privacy, View: lazyView(() => import('@views/legal/PrivacyView.jsx')) },
  { path: ROUTES.terms, View: lazyView(() => import('@views/legal/TermsView.jsx')) },
  { path: '*', View: lazyView(() => import('@views/errors/NotFoundView.jsx')) },
];

/** Loads the view for an address ahead of drawing it. */
export async function preloadView(pathname) {
  const match = PUBLIC_VIEWS.find(({ path }) => matchPath(path, pathname));
  await match?.View.preload?.();
}
