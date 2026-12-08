import { convertToWebp } from '@/lib/images/webp';
import { mediaUrl } from '@/lib/media';

const BUCKET = 'article-media';

export async function uploadWebp(supabase, file, folder = 'articles') {
  const { blob, width, height } = await convertToWebp(file);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(`Upload gagal: ${error.message}`);
  return { path, url: mediaUrl(path), width, height };
}

export async function removePaths(supabase, paths) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (unique.length === 0) return;
  await supabase.storage.from(BUCKET).remove(unique);
}

// Kumpulkan path gambar yang direferensikan di dalam konten Tiptap.
export function collectImagePaths(content) {
  const found = new Set();
  (function walk(node) {
    if (!node) return;
    if (node.type === 'image' && node.attrs?.path) found.add(node.attrs.path);
    (node.content || []).forEach(walk);
  })(content);
  return found;
}
