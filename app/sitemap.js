import { absoluteUrl } from '@/lib/seo/site';
import { getSitemapArticles } from '@/lib/articles/queries';

export const revalidate = 3600;

export default async function sitemap() {
  const articles = await getSitemapArticles();
  return [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    ...articles.map((a) => ({ url: absoluteUrl(`/artikel/${a.slug}`), lastModified: a.updated_at || a.published_at })),
  ];
}
