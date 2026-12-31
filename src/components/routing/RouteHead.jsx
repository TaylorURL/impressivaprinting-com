import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { OG_IMAGE, ORIGIN, TWITTER_CARD } from '@constants/seo/SEOConstants.js';
import { breadcrumbFor, metaFor, serviceSchemaFor } from '@utils/seo/SEOUtility.js';

// index.html carries the home page's head for crawlers that run no script; this rewrites it on
// each route change so every URL gets its own title, description and share card.
const MANAGED = 'data-route-head';

function upsert(tag, keyAttr, keyValue) {
  const selector = `${tag}[${keyAttr}="${keyValue}"]`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(keyAttr, keyValue);
    el.setAttribute(MANAGED, '');
    document.head.appendChild(el);
  }
  return el;
}

function setMetaName(name, content) {
  upsert('meta', 'name', name).setAttribute('content', content);
}

function setMetaProperty(property, content) {
  upsert('meta', 'property', property).setAttribute('content', content);
}

export default function RouteHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = metaFor(pathname);
    const canonical = `${ORIGIN}${meta.path === '/' ? '/' : meta.path}`;

    document.title = meta.title;
    setMetaName('description', meta.description);
    setMetaName('robots', meta.noindex ? 'noindex, follow' : 'index, follow');

    upsert('link', 'rel', 'canonical').setAttribute('href', canonical);

    setMetaProperty('og:type', meta.path === '/' ? 'website' : 'article');
    setMetaProperty('og:site_name', 'Impressiva Printing');
    setMetaProperty('og:title', meta.title);
    setMetaProperty('og:description', meta.description);
    setMetaProperty('og:url', canonical);
    setMetaProperty('og:image', OG_IMAGE);
    setMetaProperty('og:image:width', '1200');
    setMetaProperty('og:image:height', '630');
    setMetaProperty('og:image:alt', 'The Impressiva Printing wordmark on a press-black ground');

    setMetaName('twitter:card', TWITTER_CARD);
    setMetaName('twitter:title', meta.title);
    setMetaName('twitter:description', meta.description);
    setMetaName('twitter:image', OG_IMAGE);

    const scripts = [breadcrumbFor(meta), serviceSchemaFor(meta)].filter(Boolean).map((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute(MANAGED, 'schema');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
      return script;
    });

    return () => scripts.forEach((script) => script.remove());
  }, [pathname]);

  return null;
}
