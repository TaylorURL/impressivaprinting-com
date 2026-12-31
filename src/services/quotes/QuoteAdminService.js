import { QUOTE_BUCKET } from '@constants/quotes/QuoteConstants.js';
import { NOTE_CHANGED } from '@constants/panel/PanelConstants.js';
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

// Writes only over the status the caller saw, so two people never overwrite each other.
export async function setQuoteStatus(id, status, seen) {
  const { data, error } = await supabase
    .from('quotes')
    .update({ status })
    .eq('id', id)
    .eq('status', seen)
    .select('id');
  check(error);
  if (!data.length) {
    throw new Error('Someone else changed this status. Reload the page to see it.');
  }
}

// `seen` is the note the draft started from; a different one saved since then is kept.
export async function saveQuoteNote(id, note, seen) {
  const { data, error } = await supabase
    .from('quotes')
    .select('shop_note')
    .eq('id', id)
    .maybeSingle();
  check(error);
  if ((data?.shop_note || '') !== (seen || '')) throw new Error(NOTE_CHANGED);
  const { error: saveError } = await supabase
    .from('quotes')
    .update({ shop_note: note })
    .eq('id', id);
  check(saveError);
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
