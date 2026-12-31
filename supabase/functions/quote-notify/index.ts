// Emails the shop about a saved quote. It takes only an id and claims the row first, so a
// caller can neither pick the recipient nor send the same notice twice.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SHOP_INBOX = 'impressivaprinting@gmail.com';
const ADMIN_URL = 'https://impressivaprinting.com/admin/quotes';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers });

const label = (id: string) =>
  id.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

function messageText(quote: Record<string, any>): string {
  const rows: [string, string][] = [
    ['Name', quote.name],
    ['Company', quote.company],
    ['Phone', quote.phone],
    ['Email', quote.email],
    ['Product', label(quote.service)],
    ['Quantity', String(quote.quantity)],
    ['Garment colors', quote.garment_colors],
    ['Sizes', quote.sizes],
    ['Print locations', (quote.placements ?? []).join(', ')],
    ['Needed by', quote.needed_by ?? ''],
    ['Instructions', quote.notes],
    ['Artwork files', (quote.files ?? []).map((file: { name: string }) => file.name).join(', ')],
  ];
  const lines = rows.filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`);
  return `${lines.join('\n')}\n\nOpen the request and its artwork: ${ADMIN_URL}\n`;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers });
  if (request.method !== 'POST') return reply(405, { error: 'POST only' });

  const { id } = await request.json().catch(() => ({ id: '' }));
  if (typeof id !== 'string' || !UUID.test(id)) return reply(400, { error: 'Unknown quote' });

  const key = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('QUOTE_FROM');
  if (!key || !from) return reply(200, { sent: false });

  const db = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  );
  const claimedAt = new Date().toISOString();
  const { data: quote } = await db
    .from('quotes')
    .update({ notified_at: claimedAt })
    .eq('id', id)
    .is('notified_at', null)
    .select()
    .maybeSingle();
  if (!quote) return reply(200, { sent: false });

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [SHOP_INBOX],
      reply_to: quote.email,
      subject: `Quote request Q-${quote.number}: ${label(quote.service)} for ${quote.company || quote.name}`,
      text: messageText(quote),
    }),
  }).catch(() => null);
  if (!response?.ok) {
    // Gives back only this call's own claim, so the notice can be sent again.
    await db.from('quotes').update({ notified_at: null }).eq('id', id).eq('notified_at', claimedAt);
    return reply(502, { error: 'Email was not accepted' });
  }
  return reply(200, { sent: true });
});
