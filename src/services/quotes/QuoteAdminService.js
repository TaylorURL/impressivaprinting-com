import { QUOTE_BUCKET } from '@constants/quotes/QuoteConstants.js';
import { supabase } from '@/services/supabase/SupabaseClientService.js';

const LINK_SECONDS = 600;

function check(error) {
  if (error) throw new Error(error.message || 'Could not reach the shop database.');
}

function mapQuote(row) {
  return {
    id: row.id,
    number: `Q-${row.number}`,
    name: row.name,
    company: row.company,
    phone: row.phone,
    email: row.email,
    service: row.service,
    quantity: row.quantity,
    garmentColors: row.garment_colors,
    sizes: row.sizes,
    placements: row.placements || [],
    neededBy: row.needed_by,
    notes: row.notes,
    files: row.files || [],
    status: row.status,
    shopNote: row.shop_note,
    createdAt: row.created_at,
  };
}

export async function listQuotes() {
  const { data, error } = await supabase
    .from('quotes')
    .select('*')
    .order('created_at', { ascending: false });
  check(error);
  return data.map(mapQuote);
}

export async function listSiteEvents(since) {
  const { data, error } = await supabase
    .from('site_events')
    .select('kind, service, created_at')
    .gte('created_at', since)
    .limit(10000);
  check(error);
  return data;
}

export async function updateQuote(id, { status, shopNote }) {
  const patch = {};
  if (status !== undefined) patch.status = status;
  if (shopNote !== undefined) patch.shop_note = shopNote;
  const { error } = await supabase.from('quotes').update(patch).eq('id', id);
  check(error);
}

export async function quoteFileUrl(file) {
  const { data, error } = await supabase.storage
    .from(QUOTE_BUCKET)
    .createSignedUrl(file.path, LINK_SECONDS, { download: file.name });
  check(error);
  return data.signedUrl;
}

export async function removeQuote(quote) {
  if (quote.files.length) {
    const { error } = await supabase.storage
      .from(QUOTE_BUCKET)
      .remove(quote.files.map((file) => file.path));
    check(error);
  }
  const { error } = await supabase.from('quotes').delete().eq('id', quote.id);
  check(error);
}
