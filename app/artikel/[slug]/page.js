import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WaFloat from '@/components/WaFloat';
import ArticleBody from '@/components/ArticleBody';
import ArticleCard from '@/components/ArticleCard';
import ShareButton from '@/components/ShareButton';
import { getArticleBySlug, getRelatedArticles, getAdminProfile } from '@/lib/articles/queries';
import { mediaUrl } from '@/lib/media';
import { absoluteUrl, formatDate } from '@/lib/seo/site';

export const dynamic = 'force-dynamic';

async function load(slug, searchParams) {
  const wantsPreview = searchParams?.preview === '1';
  if (wantsPreview) {
    const admin = await getAdminProfile();
    if (admin.state === 'active') {
      const article = await getArticleBySlug(slug, { preview: true });
      return { article, preview: true };
    }
  }
  return { article: await getArticleBySlug(slug), preview: false };
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const { article, preview } = await load(slug, await searchParams);
  if (!article) return { title: 'Artikel tidak ditemukan', robots: { index: false } };
  const title = article.seo_title || article.title;
  const description = article.seo_description || article.excerpt;
  const image = mediaUrl(article.cover_image_path);
  const published = article.status === 'published' && !preview;
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/artikel/${article.slug}`) },
    robots: published ? undefined : { index: false, follow: false },
    openGraph: { title, description, type: 'article', publishedTime: article.published_at || undefined, images: image ? [image] : undefined },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images: image ? [image] : undefined },
  };
}

export default async function ArticlePage({ params, searchParams }) {
  const { slug } = await params;
  const { article, preview } = await load(slug, await searchParams);
  if (!article) notFound();

  const related = await getRelatedArticles(article);
  const cover = mediaUrl(article.cover_image_path);
  const tags = (article.tags || []).map((t) => t.tag).filter(Boolean);
  const isDraft = article.status !== 'published';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.seo_description || article.excerpt,
    datePublished: article.published_at || undefined,
    dateModified: article.updated_at || undefined,
    image: cover || undefined,
    author: article.author?.full_name ? { '@type': 'Person', name: article.author.full_name } : { '@type': 'Organization', name: 'Legalindo' },
    publisher: { '@type': 'Organization', name: 'Legalindo' },
    mainEntityOfPage: absoluteUrl(`/artikel/${article.slug}`),
  };

  return (
    <>
      <Header />
      {preview && isDraft && <div className="draft-banner">Pratinjau draf: halaman ini tidak tampil untuk publik.</div>}
      <main>
        <header className="read-top">
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Beranda</Link><span aria-hidden="true">/</span>
              <Link href="/#publication">Publication</Link>
            </nav>
            <div className="read-meta">
              {article.category?.name ? <b>{article.category.name}</b> : null}
              {article.published_at ? <time dateTime={article.published_at}>{formatDate(article.published_at)}</time> : <span>Belum terbit</span>}
              <span>{article.author?.full_name || 'Tim Legalindo'}</span>
            </div>
            <h1 className="read-title">{article.title}</h1>
            <p className="read-excerpt">{article.excerpt}</p>
          </div>
        </header>
        <div className="read-body">
          <div className="wrap">
            {cover && (
              <div className="read-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={article.cover_image_alt || ''} width="1200" height="675" />
              </div>
            )}
            <article className="read-col">
              <ArticleBody content={article.content} />
              {tags.length > 0 && (
                <div className="tag-list" aria-label="Tag">{tags.map((t) => <span key={t.id}>{t.name}</span>)}</div>
              )}
            </article>
            <div className="share-row"><ShareButton title={article.title} /></div>
          </div>
        </div>
        {related.length > 0 && (
          <section className="related" aria-labelledby="related-title">
            <div className="wrap">
              <h2 id="related-title" className="section-title">Artikel lainnya</h2>
              <div className="article-grid">{related.map((a) => <ArticleCard key={a.id} article={a} />)}</div>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <WaFloat />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
