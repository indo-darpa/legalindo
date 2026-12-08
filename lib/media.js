// Path Storage disimpan di database; URL publik dibuat saat render.
export function mediaUrl(path) {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/article-media/${path}`;
}
