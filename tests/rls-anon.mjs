// Uji RLS sebagai anon. Aman: update/delete hanya menarget UUID nol (tidak ada baris yang bisa terkena).
// Kunci dibaca dari .env.local dan tidak dicetak.
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')]; })
);
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const ZERO = '00000000-0000-0000-0000-000000000000';
let fail = 0;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${info}`); if (!ok) fail++; };

for (const t of ['articles', 'article_categories', 'article_tags', 'article_tag_links']) {
  const { data, error } = await sb.from(t).select('*').limit(50);
  check(`anon SELECT ${t}`, !error, error ? error.message : `(${data.length} baris)`);
  if (t === 'articles' && data) check('anon hanya lihat artikel terbit', data.every((a) => a.status === 'published' && new Date(a.published_at) <= new Date()));
  if (t === 'article_categories' && data) check('anon hanya lihat kategori aktif', data.every((c) => c.is_active));
}
const prof = await sb.from('profiles').select('id').limit(5);
check('anon tidak bisa baca profiles', !!prof.error || (prof.data ?? []).length === 0, prof.error ? `(${prof.error.code})` : '(0 baris)');

const denied = (r) => !!r.error;
const r1 = await sb.from('articles').insert({ title: 'rls-test', slug: 'rls-test-anon', excerpt: 'x' });
check('anon INSERT articles ditolak', denied(r1), r1.error ? `(${r1.error.code})` : '(DITERIMA!)');
const r2 = await sb.from('article_categories').insert({ name: 'rls-test', slug: 'rls-test-anon' });
check('anon INSERT categories ditolak', denied(r2), r2.error ? `(${r2.error.code})` : '(DITERIMA!)');
const r3 = await sb.from('article_tags').insert({ name: 'rls-test', slug: 'rls-test-anon' });
check('anon INSERT tags ditolak', denied(r3), r3.error ? `(${r3.error.code})` : '(DITERIMA!)');
const r4 = await sb.from('articles').update({ title: 'x' }).eq('id', ZERO);
check('anon UPDATE articles ditolak (izin tabel)', denied(r4), r4.error ? `(${r4.error.code})` : '');
const r5 = await sb.from('articles').delete().eq('id', ZERO);
check('anon DELETE articles ditolak (izin tabel)', denied(r5), r5.error ? `(${r5.error.code})` : '');
const r6 = await sb.from('profiles').update({ role: 'admin' }).eq('id', ZERO);
check('anon UPDATE profiles ditolak (izin tabel)', denied(r6), r6.error ? `(${r6.error.code})` : '');

const webp = new Blob([new Uint8Array([82, 73, 70, 70, 4, 0, 0, 0, 87, 69, 66, 80])], { type: 'image/webp' });
const up = await sb.storage.from('article-media').upload(`rls-test/anon-${Date.now()}.webp`, webp, { contentType: 'image/webp' });
check('anon upload storage ditolak', !!up.error, up.error ? `(${up.error.message})` : '(DITERIMA!)');
console.log(fail ? `\n${fail} GAGAL` : '\nSemua lulus');
process.exit(fail ? 1 : 0);
