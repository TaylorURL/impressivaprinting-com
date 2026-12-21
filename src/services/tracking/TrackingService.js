// Counts calls and directions taps in the shop's own database, and sends the same actions
// to Google Analytics once TrackingConfig holds a measurement ID.
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@constants/supabase/SupabaseConfig.js';
import { GA4_MEASUREMENT_ID } from '@constants/tracking/TrackingConfig.js';

let started = false;

function gtag() {
  // gtag reads the `arguments` object itself and ignores a plain array.
  window.dataLayer.push(arguments);
}

function serviceOnPage() {
  const path = window.location.pathname;
  const asked = new URLSearchParams(window.location.search).get('service');
  return SERVICES.find(({ id }) => path === `/products/${id}` || asked === id)?.id || null;
}

function sendToGoogle(name, params) {
  if (GA4_MEASUREMENT_ID) gtag('event', name, params);
}

function record(kind) {
  const service = serviceOnPage();
  sendToGoogle(kind === 'call' ? 'call_click' : 'directions_click', { service });
  // keepalive lets the request finish after the phone app takes over the screen.
  fetch(`${SUPABASE_URL}/rest/v1/site_events`, {
    method: 'POST',
    keepalive: true,
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ kind, service, path: window.location.pathname.slice(0, 200) }),
  }).catch(() => {});
}

function onClick(event) {
  const href = event.target.closest?.('a[href]')?.getAttribute('href') || '';
  if (href.startsWith('tel:')) record('call');
  else if (href.startsWith('https://www.google.com/maps/dir/')) record('directions');
}

// Quotes are counted from the quote records, so only Google needs telling.
export function trackQuote(service) {
  sendToGoogle('generate_lead', { service });
}

// Staff open customer phone numbers from the panels, which are not inquiries.
const isPanel = () => /^\/(admin|portal)(\/|$)/.test(window.location.pathname);

export function startTracking() {
  if (started) return;
  started = true;
  document.addEventListener('click', (event) => !isPanel() && onClick(event), true);
  if (!GA4_MEASUREMENT_ID) return;
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('config', GA4_MEASUREMENT_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}
