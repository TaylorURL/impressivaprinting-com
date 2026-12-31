import { ROUTES } from '@constants/routes/RouteConstants.js';
import { NOT_FOUND_META, ORIGIN, PAGE_META, PRIVATE_META } from '@constants/seo/SEOConstants.js';

const PRIVATE_PREFIXES = [ROUTES.portal, ROUTES.admin, ROUTES.account];

export function metaFor(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return { ...PRIVATE_META, path };
  }
  const known = PAGE_META[path];
  return known ? { ...known, path } : { ...NOT_FOUND_META, path };
}

// Home is always the first crumb, and a service sits under the services page.
export function breadcrumbFor(meta) {
  if (!meta.breadcrumb || meta.noindex) return null;
  const crumbs = [{ name: 'Home', item: `${ORIGIN}/` }];
  if (meta.service) crumbs.push({ name: 'Services', item: `${ORIGIN}${ROUTES.products}` });
  crumbs.push({ name: meta.breadcrumb, item: `${ORIGIN}${meta.path}` });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      ...crumb,
    })),
  };
}

export function serviceSchemaFor(meta) {
  if (!meta.service) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: meta.service,
    serviceType: meta.service,
    description: meta.description,
    url: `${ORIGIN}${meta.path}`,
    provider: { '@id': `${ORIGIN}/#business` },
    areaServed: ['Pasadena, TX', 'Houston, TX'],
  };
}
