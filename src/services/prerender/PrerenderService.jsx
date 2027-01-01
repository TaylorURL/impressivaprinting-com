// Run by scripts/PrerenderPagesService.js at build, never in the browser.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '@/App.jsx';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { PAGE_META } from '@constants/seo/SEOConstants.js';
import { preloadView } from '@constants/routes/ViewConstants.js';
import { AuthProvider } from '@context/auth/AuthContext.jsx';

export { headFor } from '@utils/seo/SEOUtility.js';
export { ORIGIN } from '@constants/seo/SEOConstants.js';

const paths = Object.keys(PAGE_META);

/** The pages search engines may list. */
export const PUBLIC_PATHS = paths.filter((path) => !PAGE_META[path].noindex);

/** Sign-in pages and the areas behind them: served as an empty page the app fills in. */
export const SHELL_PATHS = [
  ...paths.filter((path) => PAGE_META[path].noindex),
  ROUTES.account,
  ROUTES.portal,
  ROUTES.admin,
];

export async function renderPage(path) {
  await preloadView(path);
  return renderToString(
    <StaticRouter location={path}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StaticRouter>,
  );
}
