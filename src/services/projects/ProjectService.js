import { PROJECTS } from '@constants/projects/ProjectConstants.js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@constants/supabase/SupabaseConfig.js';

export const PORTFOLIO_BUCKET = 'portfolio';

const publicUrl = (path) => `${SUPABASE_URL}/storage/v1/object/public/${PORTFOLIO_BUCKET}/${path}`;

export function mapProject(row) {
  return {
    id: row.id,
    title: row.title,
    client: row.client,
    category: row.category,
    service: row.service,
    isCover: row.is_cover,
    createdAt: row.created_at,
    photoPath: row.photo_path,
    artworkPath: row.artwork_path,
    photo: { url: publicUrl(row.photo_path), width: row.photo_width, height: row.photo_height },
    artwork: row.artwork_path
      ? { url: publicUrl(row.artwork_path), width: row.artwork_width, height: row.artwork_height }
      : null,
  };
}

let request = null;

// One read per visit. The built-in pieces stand on their own when it fails, and the next
// caller asks again.
export function loadUploadedProjects() {
  if (request) return request;
  const current = fetch(
    `${SUPABASE_URL}/rest/v1/projects?select=*&order=created_at.desc&limit=200`,
    { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } },
  )
    .then((response) => {
      if (!response.ok) throw new Error(`Projects answered ${response.status}`);
      return response.json();
    })
    .then((rows) => rows.map(mapProject))
    .catch(() => {
      if (request === current) request = null;
      return [];
    });
  request = current;
  return current;
}

export function forgetUploadedProjects() {
  request = null;
}

export const withBuiltIn = (uploaded) => [...uploaded, ...PROJECTS];
