import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { headFor } from '@utils/seo/SEOUtility.js';

// Each file arrives with its own head; this rewrites it when the visitor moves to another page.
const SCHEMA = 'script[data-route-head="schema"]';

function setTag(tag, keyAttribute, key, valueAttribute, value) {
  let el = document.head.querySelector(`${tag}[${keyAttribute}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(keyAttribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute(valueAttribute, value);
}

export default function RouteHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const head = headFor(pathname);
    document.title = head.title;
    setTag('link', 'rel', 'canonical', 'href', head.canonical);
    head.metas.forEach(([attribute, key, content]) =>
      setTag('meta', attribute, key, 'content', content),
    );
    document.head.querySelectorAll(SCHEMA).forEach((script) => script.remove());
    head.schemas.forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.routeHead = 'schema';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }, [pathname]);

  return null;
}
