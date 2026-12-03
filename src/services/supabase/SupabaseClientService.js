import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@constants/supabase/SupabaseConfig.js';

// The publishable key is safe in the bundle: row level security guards the data. URL and key
// live in SupabaseConfig.js so the entry can read them without loading this client.

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
