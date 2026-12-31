// Import nothing from @supabase here: the storefront reads this file and never loads that client.

export const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://auzwqbakalnsxqwwklrh.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_BW44zGUrTydcG9-Ph9OJVg_uDlzuVoq';
