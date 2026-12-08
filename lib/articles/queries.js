import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CARD_FIELDS =
  'id, title, slug, excerpt, cover_image_path, cover_image_alt, published_at, is_featured, category:article_categories(id, name, slug)';

// Kolom persis sesuai supabase_schema.sql. RLS memastikan anon hanya melihat artikel terbit.
export async function getPublishedArticles({ limit = 6, categorySlug } = {}) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  let query = supabase
    .from('articles')
    .select(categorySlug ? CARD_FIELDS.replace('category:article_categories', 'category:article_categories!inner') : CARD_FIELDS)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);
  if (categorySlug) query = query.eq('article_categories.slug', categorySlug);
  const { data, error } = await query;
  if (error) return [];
  return data ?? [];
}

export async function getActiveCategories() {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from('article_categories')
    .select('id, name, slug, sort_order')
    .eq('is_active', true)
    .order('sort_order')
    .order('name');
  return data ?? [];
}

const DETAIL_FIELDS =
  'id, title, slug, excerpt, content, cover_image_path, cover_image_alt, status, published_at, updated_at, seo_title, seo_description, category_id, category:article_categories(id, name, slug), author:profiles(full_name), tags:article_tag_links(tag:article_tags(id, name, slug))';

// Publik: hanya artikel terbit (dijaga RLS). Admin yang login dapat melihat draft bila preview=true.
export async function getArticleBySlug(slug, { preview = false } = {}) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  let query = supabase.from('articles').select(DETAIL_FIELDS).eq('slug', slug);
  if (!preview) {
    query = query.eq('status', 'published').lte('published_at', new Date().toISOString());
  }
  const { data } = await query.maybeSingle();
  return data ?? null;
}

export async function getRelatedArticles(article, limit = 3) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  let query = supabase
    .from('articles')
    .select(CARD_FIELDS)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .neq('id', article.id)
    .order('published_at', { ascending: false })
    .limit(limit);
  if (article.category_id) query = query.eq('category_id', article.category_id);
  const { data } = await query;
  return data ?? [];
}

export async function getSitemapArticles() {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles')
    .select('slug, updated_at, published_at')
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false });
  return data ?? [];
}

// Helper admin yang sudah terautentikasi: kembalikan profil aktif atau null.
export async function getAdminProfile() {
  if (!isSupabaseConfigured()) return { state: 'unconfigured' };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { state: 'anonymous' };
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', userId)
    .maybeSingle();
  if (!profile || !profile.is_active || !['admin', 'editor', 'author'].includes(profile.role)) {
    return { state: 'pending', profile };
  }
  return { state: 'active', profile };
}
