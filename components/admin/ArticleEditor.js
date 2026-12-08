'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { slugify } from '@/lib/slug';
import { mediaUrl } from '@/lib/media';
import { collectImagePaths, removePaths, uploadWebp } from '@/lib/articles/storage';
import RichEditor from './RichEditor';

const EMPTY_DOC = { type: 'doc', content: [] };

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ArticleEditor({ articleId }) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(Boolean(articleId));
  const [id, setId] = useState(articleId || null);
  const [initialContent, setInitialContent] = useState(null);
  const [f, setF] = useState({
    title: '', slug: '', excerpt: '', cover_image_path: null, cover_image_alt: '', category_id: '', author_id: '',
    status: 'draft', is_featured: false, published_at: '', seo_title: '', seo_description: '',
  });
  const [content, setContent] = useState(EMPTY_DOC);
  const [tagIds, setTagIds] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(articleId));
  const original = useRef({ cover: null, images: new Set(), status: 'draft' });
  const sessionUploads = useRef(new Set());

  useEffect(() => {
    (async () => {
      const [cats, tgs, profs, user] = await Promise.all([
        supabase.from('article_categories').select('id, name, is_active').order('sort_order').order('name'),
        supabase.from('article_tags').select('id, name').order('name'),
        supabase.from('profiles').select('id, full_name, email').eq('is_active', true).in('role', ['admin', 'editor', 'author']),
        supabase.auth.getClaims(),
      ]);
      setCategories(cats.data ?? []);
      setTags(tgs.data ?? []);
      setAuthors(profs.data ?? []);
      const uid = user.data?.claims?.sub || '';
      if (!articleId) {
        setF((p) => ({ ...p, author_id: uid }));
        setInitialContent(EMPTY_DOC);
        return;
      }
      const { data: a, error } = await supabase
        .from('articles')
        .select('*, links:article_tag_links(tag_id)')
        .eq('id', articleId)
        .maybeSingle();
      if (error || !a) {
        setMsg({ type: 'error', text: 'Artikel tidak ditemukan atau Anda tidak punya akses.' });
        setLoading(false);
        return;
      }
      setF({
        title: a.title, slug: a.slug, excerpt: a.excerpt, cover_image_path: a.cover_image_path, cover_image_alt: a.cover_image_alt || '',
        category_id: a.category_id || '', author_id: a.author_id || '', status: a.status, is_featured: a.is_featured,
        published_at: toLocalInput(a.published_at), seo_title: a.seo_title || '', seo_description: a.seo_description || '',
      });
      setContent(a.content);
      setInitialContent(a.content);
      setTagIds((a.links || []).map((l) => l.tag_id));
      original.current = { cover: a.cover_image_path, images: collectImagePaths(a.content), status: a.status };
      setLoading(false);
    })();
  }, [supabase, articleId]);

  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  function set(key, value) {
    setF((p) => ({ ...p, [key]: value }));
    setDirty(true);
  }

  function onTitle(v) {
    setF((p) => ({ ...p, title: v, slug: slugTouched ? p.slug : slugify(v) }));
    setDirty(true);
  }

  async function onCover(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { path } = await uploadWebp(supabase, file, 'articles/covers');
      sessionUploads.current.add(path);
      set('cover_image_path', path);
      setMsg(null);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  async function addTag() {
    const name = newTag.trim();
    if (!name) return;
    const slug = slugify(name);
    const existing = tags.find((t) => slugify(t.name) === slug);
    if (existing) {
      setTagIds((p) => (p.includes(existing.id) ? p : [...p, existing.id]));
      setNewTag('');
      return setDirty(true);
    }
    const { data, error } = await supabase.from('article_tags').insert({ name, slug }).select('id, name').single();
    if (error) return setMsg({ type: 'error', text: error.code === '23505' ? 'Tag dengan slug yang sama sudah ada.' : error.message });
    setTags((p) => [...p, data].sort((a, b) => a.name.localeCompare(b.name)));
    setTagIds((p) => [...p, data.id]);
    setNewTag('');
    setDirty(true);
  }

  function validate() {
    const e = {};
    const slug = slugify(f.slug);
    if (!f.title.trim()) e.title = 'Judul wajib diisi.';
    else if (f.title.length > 200) e.title = 'Judul maksimal 200 karakter.';
    if (!slug) e.slug = 'Slug wajib diisi.';
    if (!f.excerpt.trim()) e.excerpt = 'Ringkasan wajib diisi.';
    else if (f.excerpt.length > 500) e.excerpt = 'Ringkasan maksimal 500 karakter.';
    if (f.cover_image_path && !f.cover_image_alt.trim()) e.cover_image_alt = 'Teks alternatif cover wajib diisi.';
    if (f.seo_title.length > 70) e.seo_title = 'Judul SEO maksimal 70 karakter.';
    if (f.seo_description.length > 180) e.seo_description = 'Deskripsi SEO maksimal 180 karakter.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save(nextStatus) {
    setMsg(null);
    const status = nextStatus || f.status;
    if (!validate()) return setMsg({ type: 'error', text: 'Periksa kolom yang ditandai.' });
    setBusy(true);
    const payload = {
      title: f.title.trim(),
      slug: slugify(f.slug),
      excerpt: f.excerpt.trim(),
      content,
      cover_image_path: f.cover_image_path || null,
      cover_image_alt: f.cover_image_path ? f.cover_image_alt.trim() : null,
      category_id: f.category_id || null,
      author_id: f.author_id || null,
      status,
      is_featured: f.is_featured,
      published_at: f.published_at ? new Date(f.published_at).toISOString() : null,
      seo_title: f.seo_title.trim() || null,
      seo_description: f.seo_description.trim() || null,
    };
    if (status !== 'published' && !f.published_at) payload.published_at = null;

    let savedId = id;
    const res = id
      ? await supabase.from('articles').update(payload).eq('id', id).select('id').single()
      : await supabase.from('articles').insert(payload).select('id').single();
    if (res.error) {
      setBusy(false);
      const text = res.error.code === '23505'
        ? `Slug “${payload.slug}” sudah dipakai artikel lain. Ubah slug.`
        : `Gagal menyimpan: ${res.error.message}`;
      if (res.error.code === '23505') setErrors((p) => ({ ...p, slug: 'Slug sudah dipakai.' }));
      return setMsg({ type: 'error', text });
    }
    savedId = res.data.id;

    // Sinkronkan tag.
    const { data: current } = await supabase.from('article_tag_links').select('tag_id').eq('article_id', savedId);
    const have = new Set((current || []).map((l) => l.tag_id));
    const want = new Set(tagIds);
    const toAdd = [...want].filter((t) => !have.has(t)).map((tag_id) => ({ article_id: savedId, tag_id }));
    const toRemove = [...have].filter((t) => !want.has(t));
    if (toRemove.length) await supabase.from('article_tag_links').delete().eq('article_id', savedId).in('tag_id', toRemove);
    if (toAdd.length) {
      const { error } = await supabase.from('article_tag_links').insert(toAdd);
      if (error) setMsg({ type: 'error', text: `Artikel tersimpan, tetapi tag gagal disimpan: ${error.message}` });
    }

    // Database berhasil diperbarui: baru sekarang hapus file lama yang tidak direferensikan lagi.
    const used = new Set([payload.cover_image_path, ...collectImagePaths(content)].filter(Boolean));
    const candidates = [original.current.cover, ...original.current.images, ...sessionUploads.current];
    await removePaths(supabase, candidates.filter((p) => p && !used.has(p)));
    original.current = { cover: payload.cover_image_path, images: collectImagePaths(content), status };
    sessionUploads.current = new Set();

    setBusy(false);
    setDirty(false);
    setF((p) => ({ ...p, status }));
    setMsg({ type: 'ok', text: status === 'published' ? 'Artikel diterbitkan.' : 'Perubahan disimpan.' });
    if (!id) {
      setId(savedId);
      router.replace(`/admin/artikel/${savedId}/edit`);
    } else {
      router.refresh();
    }
  }

  function cancel(e) {
    if (dirty && !window.confirm('Ada perubahan yang belum disimpan. Tinggalkan halaman ini?')) e.preventDefault();
  }

  if (loading) return <p>Memuat artikel…</p>;
  if (articleId && !initialContent) return <div className="alert alert-error">{msg?.text || 'Artikel tidak ditemukan.'}</div>;
  if (!initialContent) return <p>Memuat editor…</p>;

  const cover = mediaUrl(f.cover_image_path);
  const wasPublished = original.current.status === 'published';
  const dateLocked = Boolean(id) && !wasPublished && f.status === 'published';

  return (
    <>
      <div className="admin-bar">
        <div><h1>{id ? 'Edit artikel' : 'Artikel baru'}</h1><p className="admin-sub">{dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link className="btn btn-line" href="/admin/artikel" onClick={cancel}>Kembali</Link>
          {id && f.slug && <a className="btn btn-line" href={`/artikel/${f.slug}?preview=1`} target="_blank" rel="noopener noreferrer">Pratinjau</a>}
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => save(f.status === 'published' ? 'draft' : f.status)}>
            {f.status === 'published' ? 'Batal terbit (simpan sebagai draf)' : 'Simpan'}
          </button>
          <button type="button" className="btn btn-gold" disabled={busy} onClick={() => save('published')}>{f.status === 'published' ? 'Simpan & terbitkan' : 'Terbitkan'}</button>
        </div>
      </div>
      {msg && <div className={`alert ${msg.type === 'ok' ? 'alert-ok' : 'alert-error'}`} role="status">{msg.text}</div>}
      <div className="editor-grid">
        <div>
          <section className="panel">
            <div className="a-field">
              <label htmlFor="a-title">Judul</label>
              <input id="a-title" value={f.title} onChange={(e) => onTitle(e.target.value)} maxLength={200} aria-invalid={Boolean(errors.title)} />
              {errors.title && <span className="err">{errors.title}</span>}
            </div>
            <div className="a-field">
              <label htmlFor="a-slug">Slug</label>
              <input id="a-slug" value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} onBlur={() => set('slug', slugify(f.slug))} aria-invalid={Boolean(errors.slug)} />
              <small>Alamat: /artikel/{slugify(f.slug) || '…'}</small>
              {errors.slug && <span className="err">{errors.slug}</span>}
            </div>
            <div className="a-field">
              <label htmlFor="a-excerpt">Ringkasan</label>
              <textarea id="a-excerpt" value={f.excerpt} onChange={(e) => set('excerpt', e.target.value)} maxLength={500} aria-invalid={Boolean(errors.excerpt)} />
              <small>{f.excerpt.length}/500</small>
              {errors.excerpt && <span className="err">{errors.excerpt}</span>}
            </div>
            <div className="a-label" style={{ marginBottom: 6 }}>Isi artikel</div>
            <RichEditor
              initialContent={initialContent}
              supabase={supabase}
              onChange={(json) => { setContent(json); setDirty(true); }}
              onImageUploaded={(p) => sessionUploads.current.add(p)}
              onError={(text) => setMsg({ type: 'error', text })}
            />
          </section>
          <section className="panel">
            <h2>SEO</h2>
            <div className="a-field">
              <label htmlFor="a-seot">Judul SEO</label>
              <input id="a-seot" value={f.seo_title} onChange={(e) => set('seo_title', e.target.value)} maxLength={70} />
              <small>{f.seo_title.length}/70. Kosong: memakai judul artikel.</small>
              {errors.seo_title && <span className="err">{errors.seo_title}</span>}
            </div>
            <div className="a-field">
              <label htmlFor="a-seod">Deskripsi SEO</label>
              <textarea id="a-seod" value={f.seo_description} onChange={(e) => set('seo_description', e.target.value)} maxLength={180} />
              <small>{f.seo_description.length}/180. Kosong: memakai ringkasan.</small>
              {errors.seo_description && <span className="err">{errors.seo_description}</span>}
            </div>
          </section>
        </div>
        <aside className="editor-side">
          <section className="panel">
            <h2>Publikasi</h2>
            <div className="a-field">
              <label htmlFor="a-status">Status</label>
              <select id="a-status" value={f.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draf</option>
                <option value="published">Terbit</option>
                <option value="archived">Arsip</option>
              </select>
            </div>
            <div className="a-field">
              <label htmlFor="a-date">Tanggal terbit</label>
              <input id="a-date" type="datetime-local" value={f.published_at} disabled={dateLocked} onChange={(e) => set('published_at', e.target.value)} />
              <small>{dateLocked ? 'Saat pertama diterbitkan, tanggal diisi otomatis oleh database.' : 'Tanggal di masa depan menunda tampil di publik.'}</small>
            </div>
            <div className="a-field"><label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto', minHeight: 0 }} checked={f.is_featured} onChange={(e) => set('is_featured', e.target.checked)} /> Artikel unggulan</label></div>
            <div className="a-field">
              <label htmlFor="a-author">Penulis</label>
              <select id="a-author" value={f.author_id} onChange={(e) => set('author_id', e.target.value)}>
                <option value="">Tanpa penulis</option>
                {authors.map((a) => <option key={a.id} value={a.id}>{a.full_name || a.email}</option>)}
              </select>
            </div>
          </section>
          <section className="panel">
            <h2>Kategori dan tag</h2>
            <div className="a-field">
              <label htmlFor="a-cat">Kategori</label>
              <select id="a-cat" value={f.category_id} onChange={(e) => set('category_id', e.target.value)}>
                <option value="">Tanpa kategori</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.is_active ? '' : ' (nonaktif)'}</option>)}
              </select>
            </div>
            <div className="a-label" style={{ marginBottom: 6 }}>Tag</div>
            <div className="tag-pick">
              {tags.length === 0 && <small>Belum ada tag.</small>}
              {tags.map((t) => (
                <label key={t.id}>
                  <input type="checkbox" checked={tagIds.includes(t.id)} onChange={(e) => { setTagIds((p) => e.target.checked ? [...p, t.id] : p.filter((x) => x !== t.id)); setDirty(true); }} />
                  {t.name}
                </label>
              ))}
            </div>
            <div className="toolbar" style={{ marginTop: 10, marginBottom: 0 }}>
              <input aria-label="Tag baru" placeholder="Tag baru" value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
              <button type="button" className="btn btn-line" onClick={addTag}>Tambah</button>
            </div>
          </section>
          <section className="panel">
            <h2>Gambar cover</h2>
            <div className="cover-box">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt={f.cover_image_alt || 'Cover artikel'} />
              ) : <small>Belum ada cover. Gambar dikonversi otomatis ke WebP sebelum diunggah.</small>}
              <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Unggah cover" onChange={onCover} />
              {cover && <button type="button" className="btn btn-line" onClick={() => { set('cover_image_path', null); set('cover_image_alt', ''); }}>Hapus cover</button>}
            </div>
            {cover && (
              <div className="a-field" style={{ marginTop: 12 }}>
                <label htmlFor="a-alt">Teks alternatif cover</label>
                <input id="a-alt" value={f.cover_image_alt} onChange={(e) => set('cover_image_alt', e.target.value)} aria-invalid={Boolean(errors.cover_image_alt)} />
                {errors.cover_image_alt && <span className="err">{errors.cover_image_alt}</span>}
              </div>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
