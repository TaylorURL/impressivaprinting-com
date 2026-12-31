import { supabase } from '@/services/supabase/SupabaseClientService.js';
import {
  PORTFOLIO_BUCKET,
  forgetUploadedProjects,
  mapProject,
} from '@/services/projects/ProjectService.js';
import { shrinkPhoto } from '@utils/images/PhotoUtility.js';

function check(error) {
  if (error) throw new Error(error.message || 'Could not reach the shop database.');
}

async function uploadPhoto(file) {
  const { blob, width, height } = await shrinkPhoto(file);
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  check(error);
  return { path, width, height };
}

async function clearCover(service) {
  const { error } = await supabase
    .from('projects')
    .update({ is_cover: false })
    .eq('service', service)
    .eq('is_cover', true);
  check(error);
}

// Two people picking a cover at once both clear before either sets, so this runs after the set.
// Both keep the oldest. Callers ignore a failure here: the photo itself is already saved.
async function keepOneCover(service) {
  const { data, error } = await supabase
    .from('projects')
    .select('id')
    .eq('service', service)
    .eq('is_cover', true)
    .order('created_at');
  check(error);
  const extra = data.slice(1).map((project) => project.id);
  if (!extra.length) return;
  const { error: clearError } = await supabase
    .from('projects')
    .update({ is_cover: false })
    .in('id', extra);
  check(clearError);
}

export async function listUploadedProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  check(error);
  return data.map(mapProject);
}

export async function addProject({ title, client, category, service, isCover, photo, artwork }) {
  const main = await uploadPhoto(photo);
  const art = artwork ? await uploadPhoto(artwork) : null;
  if (isCover) await clearCover(service);
  const { error } = await supabase.from('projects').insert({
    title: title.trim(),
    client: client.trim(),
    category,
    service,
    is_cover: isCover,
    photo_path: main.path,
    photo_width: main.width,
    photo_height: main.height,
    artwork_path: art?.path ?? null,
    artwork_width: art?.width ?? null,
    artwork_height: art?.height ?? null,
  });
  if (error) {
    await supabase.storage.from(PORTFOLIO_BUCKET).remove([main.path, art?.path].filter(Boolean));
  }
  check(error);
  if (isCover) await keepOneCover(service).catch(() => {});
  forgetUploadedProjects();
}

export async function setServiceCover(project, isCover) {
  if (isCover) await clearCover(project.service);
  const { error } = await supabase
    .from('projects')
    .update({ is_cover: isCover })
    .eq('id', project.id);
  check(error);
  if (isCover) await keepOneCover(project.service).catch(() => {});
  forgetUploadedProjects();
}

export async function removeProject(project) {
  const { error } = await supabase.from('projects').delete().eq('id', project.id);
  check(error);
  const { error: storageError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .remove([project.photoPath, project.artworkPath].filter(Boolean));
  check(storageError);
  forgetUploadedProjects();
}
