import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/seo/site';

export const metadata = { title: 'Ringkasan' };

async function count(supabase, table, filter) {
  let q = supabase.from(table).select('id', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count: c } = await q;
  return c ?? 0;
}

export default async function Dashboard() {
  const supabase = await createClient();
  const [draft, published, archived, cats, recent] = await Promise.all([
    count(supabase, 'articles', (q) => q.eq('status', 'draft')),
    count(supabase, 'articles', (q) => q.eq('status', 'published')),
    count(supabase, 'articles', (q) => q.eq('status', 'archived')),
    count(supabase, 'article_categories'),
    supabase.from('articles').select('id, title, status, updated_at').order('updated_at', { ascending: false }).limit(6),
  ]);

  return (
    <>
      <div className="admin-bar">
        <div><h1>Ringkasan</h1><p className="admin-sub">Kondisi konten saat ini.</p></div>
        <Link className="btn btn-gold" href="/admin/artikel/baru">Tulis artikel</Link>
      </div>
      <div className="stats">
        <div className="stat"><b>{published}</b><span>Artikel terbit</span></div>
        <div className="stat"><b>{draft}</b><span>Draf</span></div>
        <div className="stat"><b>{archived}</b><span>Diarsipkan</span></div>
        <div className="stat"><b>{cats}</b><span>Kategori</span></div>
      </div>
      <section className="panel">
        <h2>Artikel terbaru diubah</h2>
        {recent.data?.length ? (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Judul</th><th>Status</th><th>Diubah</th><th></th></tr></thead>
              <tbody>
                {recent.data.map((a) => (
                  <tr key={a.id}>
                    <td className="t-title">{a.title}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                    <td>{formatDate(a.updated_at)}</td>
                    <td><div className="actions"><Link className="btn btn-line" href={`/admin/artikel/${a.id}/edit`}>Edit</Link></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>Belum ada artikel. Mulai dengan menulis artikel pertama.</p>}
      </section>
    </>
  );
}
