'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { slugify } from '@/lib/slug';
import ConfirmDialog from './ConfirmDialog';

const CONFIG = {
  category: { table: 'article_categories', title: 'Kategori', noun: 'kategori', fields: 'id, name, slug, description, sort_order, is_active' },
  tag: { table: 'article_tags', title: 'Tag', noun: 'tag', fields: 'id, name, slug, is_active' },
};

const EMPTY = { id: null, name: '', slug: '', description: '', sort_order: 0, is_active: true };

export default function TaxonomyManager({ kind }) {
  const cfg = CONFIG[kind];
  const isCat = kind === 'category';
  const [supabase] = useState(() => createClient());
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [msg, setMsg] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    let q = supabase.from(cfg.table).select(cfg.fields);
    q = isCat ? q.order('sort_order').order('name') : q.order('name');
    const { data, error } = await q;
    if (error) setMsg({ type: 'error', text: error.message });
    setRows(data ?? []);
  }, [supabase, cfg, isCat]);

  useEffect(() => { load(); }, [load]);

  function edit(row) {
    setForm({ ...EMPTY, ...row, description: row.description || '' });
    setSlugTouched(true);
    setMsg(null);
  }
  function reset() { setForm(EMPTY); setSlugTouched(false); }

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    const name = form.name.trim();
    const slug = slugify(form.slug || form.name);
    if (!name) return setMsg({ type: 'error', text: 'Nama wajib diisi.' });
    if (!slug) return setMsg({ type: 'error', text: 'Slug tidak valid.' });
    const payload = { name, slug, is_active: form.is_active };
    if (isCat) {
      payload.description = form.description.trim() || null;
      payload.sort_order = Number.parseInt(form.sort_order, 10) || 0;
    }
    setBusy(true);
    const res = form.id
      ? await supabase.from(cfg.table).update(payload).eq('id', form.id)
      : await supabase.from(cfg.table).insert(payload);
    setBusy(false);
    if (res.error) {
      setMsg({ type: 'error', text: res.error.code === '23505' ? `Slug “${slug}” sudah dipakai. Gunakan slug lain.` : res.error.message });
      return;
    }
    setMsg({ type: 'ok', text: `${cfg.title} disimpan.` });
    reset();
    load();
  }

  async function toggle(row) {
    const { error } = await supabase.from(cfg.table).update({ is_active: !row.is_active }).eq('id', row.id);
    if (error) setMsg({ type: 'error', text: error.message });
    load();
  }

  async function doDelete() {
    setBusy(true);
    const { error } = await supabase.from(cfg.table).delete().eq('id', toDelete.id);
    setBusy(false);
    if (error) return setMsg({ type: 'error', text: error.message });
    setToDelete(null);
    setMsg({ type: 'ok', text: `${cfg.title} dihapus.` });
    load();
  }

  return (
    <>
      <div className="admin-bar"><div><h1>{cfg.title}</h1><p className="admin-sub">{isCat ? 'Kategori tampil di filter Publication hanya bila aktif dan memiliki artikel.' : 'Satu artikel dapat memiliki banyak tag.'}</p></div></div>
      {msg && <div className={`alert ${msg.type === 'ok' ? 'alert-ok' : 'alert-error'}`} role="status">{msg.text}</div>}
      <div className="editor-grid">
        <section className="panel">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Nama</th><th>Slug</th>{isCat && <th>Urutan</th>}<th>Status</th><th><span className="sr-only">Aksi</span></th></tr></thead>
              <tbody>
                {rows.length === 0 ? <tr><td colSpan="5">Belum ada {cfg.noun}.</td></tr> : rows.map((r) => (
                  <tr key={r.id}>
                    <td className="t-title">{r.name}</td>
                    <td>{r.slug}</td>
                    {isCat && <td>{r.sort_order}</td>}
                    <td><span className={`badge ${r.is_active ? 'badge-published' : 'badge-off'}`}>{r.is_active ? 'aktif' : 'nonaktif'}</span></td>
                    <td><div className="actions">
                      <button type="button" className="btn btn-line" onClick={() => edit(r)}>Edit</button>
                      <button type="button" className="btn btn-line" onClick={() => toggle(r)}>{r.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                      <button type="button" className="btn btn-danger" onClick={() => setToDelete(r)}>Hapus</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <form className="panel editor-side" onSubmit={save}>
          <h2>{form.id ? `Edit ${cfg.noun}` : `${cfg.title} baru`}</h2>
          <div className="a-field"><label htmlFor="t-name">Nama</label>
            <input id="t-name" value={form.name} maxLength={isCat ? 100 : 60} required onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugTouched ? f.slug : slugify(e.target.value) }))} /></div>
          <div className="a-field"><label htmlFor="t-slug">Slug</label>
            <input id="t-slug" value={form.slug} onChange={(e) => { setSlugTouched(true); setForm((f) => ({ ...f, slug: e.target.value })); }} /></div>
          {isCat && (
            <>
              <div className="a-field"><label htmlFor="t-desc">Deskripsi</label><textarea id="t-desc" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
              <div className="a-field"><label htmlFor="t-order">Urutan</label><input id="t-order" type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))} /><small>Angka kecil tampil lebih dulu.</small></div>
            </>
          )}
          <div className="a-field"><label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto', minHeight: 0 }} checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} /> Aktif</label></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-gold" type="submit" disabled={busy}>Simpan</button>
            {form.id && <button type="button" className="btn btn-line" onClick={reset}>Batal</button>}
          </div>
        </form>
      </div>
      {toDelete && (
        <ConfirmDialog
          title={`Hapus ${cfg.noun}?`}
          message={isCat ? `Kategori “${toDelete.name}” dihapus. Artikel di dalamnya tetap ada dan menjadi tanpa kategori.` : `Tag “${toDelete.name}” dilepas dari semua artikel. Artikel tidak ikut terhapus.`}
          busy={busy}
          onConfirm={doDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
