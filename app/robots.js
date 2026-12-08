import { siteUrl } from '@/lib/seo/site';

export default function robots() {
  const base = siteUrl();
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/admin/'] }],
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
