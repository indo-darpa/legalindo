import Link from 'next/link';
import { mediaUrl } from '@/lib/media';
import { formatDate } from '@/lib/seo/site';

export default function ArticleCard({ article }) {
  const cover = mediaUrl(article.cover_image_path);
  return (
    <Link className="acard" href={`/artikel/${article.slug}`}>
      <div className="acard-media">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={article.cover_image_alt || ''} loading="lazy" width="640" height="360" />
        ) : (
          <div className="cover-fallback">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/legalindo-logo.svg" alt="" width="50" height="52" />
          </div>
        )}
      </div>
      <div className="acard-body">
        <div className="meta">
          {article.category?.name ? <b>{article.category.name}</b> : null}
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        <span className="acard-more">Baca artikel →</span>
      </div>
    </Link>
  );
}
