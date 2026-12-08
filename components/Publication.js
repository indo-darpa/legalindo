'use client';
import { useMemo, useState } from 'react';
import ArticleCard from './ArticleCard';

export default function Publication({ articles, categories }) {
  const [cat, setCat] = useState('semua');
  const usedCats = useMemo(
    () => categories.filter((c) => articles.some((a) => a.category?.slug === c.slug)),
    [categories, articles]
  );
  const shown = cat === 'semua' ? articles : articles.filter((a) => a.category?.slug === cat);
  const visible = shown.slice(0, 6);

  return (
    <>
      <div className="pub-head">
        <h2 className="section-title">Publication</h2>
        {usedCats.length > 0 && (
          <div className="chips" role="group" aria-label="Filter kategori">
            <button type="button" className="chip" aria-pressed={cat === 'semua'} onClick={() => setCat('semua')}>Semua</button>
            {usedCats.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>{c.name}</button>
            ))}
          </div>
        )}
      </div>
      {visible.length > 0 ? (
        <div className="article-grid">{visible.map((a) => <ArticleCard key={a.id} article={a} />)}</div>
      ) : (
        <div className="empty">
          <div className="led" aria-hidden="true">- - -</div>
          <h3>Belum ada artikel</h3>
          <p>Artikel tentang legalitas, perizinan, dan perpajakan akan tampil di sini setelah diterbitkan.</p>
        </div>
      )}
    </>
  );
}
