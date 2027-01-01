import { ROUTES } from '@constants/routes/RouteConstants.js';
import { NOT_FOUND_META, ORIGIN, PAGE_META, PRIVATE_META } from '@constants/seo/SEOConstants.js';

const PRIVATE_PREFIXES = [ROUTES.portal, ROUTES.admin, ROUTES.account];

function metaFor(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return { ...PRIVATE_META, path };
  }
  const known = PAGE_META[path];
  return known ? { ...known, path } : { ...NOT_FOUND_META, path };
}

// Home is always the first crumb, and a service sits under the services page.
function breadcrumbFor(meta) {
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

function serviceSchemaFor(meta) {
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

/**
 * Everything in the head that changes from page to page. The build writes it into each file
 * and RouteHead applies it on navigation. A null address means the tag is left out.
 */
export function headFor(pathname) {
  const meta = metaFor(pathname);
  const canonical = meta.noindex ? null : `${ORIGIN}${meta.path}`;
  return {
    title: meta.title,
    canonical,
    metas: [
      ['name', 'description', meta.description],
      ['name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow'],
      ['property', 'og:title', meta.title],
      ['property', 'og:description', meta.description],
      ['property', 'og:url', canonical],
      ['name', 'twitter:title', meta.title],
      ['name', 'twitter:description', meta.description],
    ],
    schemas: [breadcrumbFor(meta), serviceSchemaFor(meta)].filter(Boolean),
  };
}
