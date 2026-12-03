// Which Supabase project the shop uses, and whether this browser might hold a session.
// Nothing from @supabase may be imported here: this file must stay tiny, so a visitor who
// never signed in skips the 210KB client.

export const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://auzwqbakalnsxqwwklrh.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_BW44zGUrTydcG9-Ph9OJVg_uDlzuVoq';

// supabase-js names its session entry after the project's subdomain, so the name is
// derived from the URL and follows VITE_SUPABASE_URL.
const STORAGE_KEY = `sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`;

// A confirmation or recovery link carries a session in the URL, in implicit or PKCE form.
function urlCarriesSession() {
  return (
    /[#&](access_token|error_description)=/.test(window.location.hash) ||
    /[?&]code=/.test(window.location.search)
  );
}

/**
 * Whether this browser might hold a session. False is certain; true only means maybe,
 * which costs at worst one early download.
 *
 * @returns {boolean}
 */
export function mayHoldSession() {
  if (typeof window === 'undefined') return false;
  if (urlCarriesSession()) return true;
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    // Unreadable storage cannot rule a session out.
    return true;
  }
}
