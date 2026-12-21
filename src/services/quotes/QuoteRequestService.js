// Quote requests come from visitors with no account, so this talks to Supabase over plain
// fetch and never loads the client library.
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@constants/supabase/SupabaseConfig.js';
import { QUOTE_BUCKET, QUOTE_FILE_TYPES } from '@constants/quotes/QuoteConstants.js';
import { fileExtension } from '@utils/quotes/QuoteFormUtility.js';

const LAST_SERVICE_KEY = 'impressiva:service';

function randomId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

async function post(path, body, headers) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, ...headers },
    body,
  });
  if (response.ok) return;
  const problem = await response.json().catch(() => ({}));
  throw new Error(problem.message || `Request failed (${response.status})`);
}

async function uploadFile(quoteId, file, position) {
  const extension = fileExtension(file.name);
  const path = `${quoteId}/${position}.${extension}`;
  await post(`/storage/v1/object/${QUOTE_BUCKET}/${path}`, file, {
    'Content-Type': QUOTE_FILE_TYPES[extension],
  });
  return { path, name: file.name.slice(0, 160), size: file.size };
}

export async function sendQuoteRequest(values, files) {
  const id = randomId();
  const uploaded = await Promise.all(files.map((file, i) => uploadFile(id, file, i + 1)));
  await post(
    '/rest/v1/quotes',
    JSON.stringify({
      id,
      name: values.name.trim(),
      company: values.company.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      service: values.service,
      quantity: Number(values.quantity),
      garment_colors: values.garmentColors.trim(),
      sizes: values.sizes.trim(),
      placements: values.placements,
      needed_by: values.neededBy || null,
      notes: values.notes.trim(),
      files: uploaded,
      source_path: window.location.pathname,
    }),
    { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
  );
  // The request is already saved, so a notice that fails must not look like a failed request.
  post('/functions/v1/quote-notify', JSON.stringify({ id }), {
    'Content-Type': 'application/json',
  }).catch(() => {});
}

export function rememberService(id) {
  try {
    sessionStorage.setItem(LAST_SERVICE_KEY, id);
  } catch {
    // Storage is blocked; the link still names the service.
  }
}

export function rememberedService() {
  try {
    return sessionStorage.getItem(LAST_SERVICE_KEY) || '';
  } catch {
    return '';
  }
}
