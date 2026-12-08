'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/seo/site';
import { collectImagePaths, removePaths } from '@/lib/articles/storage';
import ConfirmDialog from './ConfirmDialog';

const PAGE = 10;

export default function ArticleList() {
  const [supabase] = useState(() => createClient());
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from('article_categories').select('id, name').order('sort_order').order('name').then(({ data }) => setCategories(data ?? []));
  }, [supabase]);

  useEffect(() => {
    const t = setTimeout(() => { setQ(search.trim()); setPage(0); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('articles')
      .select('id, title, slug, status, published_at, updated_at, category:article_categories(name), author:profiles(full_name)', { count: 'exact' })
      .order('updated_at', { ascending: false })
      .range(page * PAGE, page * PAGE + PAGE - 1);
    if (q) query = query.ilike('title', `%${q.replace(/[%_]/g, '')}%`);
    if (status) query = query.eq('status', status);
    if (category === 'none') query = query.is('category_id', null);
    else if (category) query = query.eq('category_id', category);
    const { data, count, error } = await query;
    if (error) setMsg({ type: 'error', text: `Gagal memuat artikel: ${error.message}` });
    setRows(data ?? []);
    setTotal(count ?? 0);
    setLoading(false);
  }, [supabase, page, q, status, category]);

  useEffect(() => { load(); }, [load]);

  async function setArticleStatus(a, next) {
    const patch = { status: next };
    const { error } = await supabase.from('articles').update(patch).eq('id', a.id);
    if (error) return setMsg({ type: 'error', text: error.message });
    setMsg({ type: 'ok', text: next === 'published' ? 'Artikel diterbitkan.' : 'Artikel dikembalikan ke draf.' });
    load();
  }

  async function doDelete() {
    setBusy(true);
    const { data: art } = await supabase.from('articles').select('content, cover_image_path').eq('id', toDelete.id).maybeSingle();
    const { error } = await supabase.from('articles').delete().eq('id', toDelete.id);
    if (error) {
      setBusy(false);
      return setMsg({ type: 'error', text: `Gagal menghapus: ${error.message}` });
    }
    // Row database sudah terhapus; bersihkan file Storage secara eksplisit.
    if (art) await removePaths(supabase, [art.cover_image_path, ...collectImagePaths(art.content)]);
    setBusy(false);
    setToDelete(null);
    setMsg({ type: 'ok', text: 'Artikel dan file terkait dihapus.' });
    load();
  }

  const pages = Math.max(1, Math.ceil(total / PAGE));

  return (
    <>
      <div className="admin-bar">
        <div><h1>Artikel</h1><p className="admin-sub">Kelola draf, terbitan, dan arsip.</p></div>
        <Link className="btn btn-gold" href="/admin/artikel/baru">Tulis artikel</Link>
      </div>
      {msg && <div className={`alert ${msg.type === 'ok' ? 'alert-ok' : 'alert-error'}`} role="status">{msg.text}</div>}
      <section className="panel">
        <div className="toolbar">
          <input type="search" placeholder="Cari judul" aria-label="Cari judul" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
            <option value="">Semua status</option>
            <option value="draft">Draf</option>
            <option value="published">Terbit</option>
            <option value="archived">Arsip</option>
          </select>
          <select aria-label="Filter kategori" value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); }}>
            <option value="">Semua kategori</option>
            <option value="none">Tanpa kategori</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Judul</th><th>Kategori</th><th>Status</th><th>Penulis</th><th>Diubah / terbit</th><th><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6">Memuat…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan="6">Tidak ada artikel yang cocok.</td></tr>
              ) : rows.map((a) => (
                <tr key={a.id}>
                  <td className="t-title">{a.title}</td>
                  <td>{a.category?.name || '—'}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  <td>{a.author?.full_name || '—'}</td>
                  <td>{formatDate(a.status === 'published' ? a.published_at : a.updated_at)}</td>
                  <td>
                    <div className="actions">
                      <Link className="btn btn-line" href={`/admin/artikel/${a.id}/edit`}>Edit</Link>
                      <a className="btn btn-line" href={`/artikel/${a.slug}?preview=1`} target="_blank" rel="noopener noreferrer">Pratinjau</a>
                      {a.status === 'published'
                        ? <button className="btn btn-line" type="button" onClick={() => setArticleStatus(a, 'draft')}>Batal terbit</button>
                        : <button className="btn btn-line" type="button" onClick={() => setArticleStatus(a, 'published')}>Terbitkan</button>}
                      <button className="btn btn-danger" type="button" onClick={() => setToDelete(a)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pager">
          <span>{total} artikel · halaman {page + 1} dari {pages}</span>
          <div>
            <button type="button" className="btn btn-line" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Sebelumnya</button>
            <button type="button" className="btn btn-line" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>Berikutnya</button>
          </div>
        </div>
      </section>
      {toDelete && (
        <ConfirmDialog
          title="Hapus artikel?"
          message={`“${toDelete.title}” beserta gambar terkait akan dihapus permanen dan tidak dapat dikembalikan.`}
          busy={busy}
          onConfirm={doDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
