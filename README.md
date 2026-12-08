# Legalindo

Landing page + CMS artikel. Next.js 16 (App Router, JavaScript), Supabase (Postgres, Auth, Storage), Netlify. Kontrak kerja: `LEGALINDO_REBUILD_GUIDELINE.md`. Skema database: `supabase_schema.sql` (salinan di `supabase/schema.sql`).

## Yang harus Anda lakukan sendiri
1. Buat project Supabase.
2. Supabase Dashboard > SQL Editor: tempel dan jalankan seluruh isi `supabase_schema.sql` (AI tidak menjalankannya).
3. Supabase Dashboard > Authentication > Users: buat user admin pertama.
4. Aktifkan admin: jalankan query aktivasi di bagian bawah `supabase_schema.sql` dengan email Anda.
5. Salin `.env.example` menjadi `.env.local`, isi:
   - `NEXT_PUBLIC_SUPABASE_URL` (Project Settings > API > Project URL)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings > API Keys > Publishable key)
   - `NEXT_PUBLIC_SITE_URL` (domain production, tanpa garis miring akhir)
6. `npm install` lalu `npm run dev`; buka `/admin/login`.
7. Netlify: hubungkan repository, isi tiga variabel yang sama di Site configuration > Environment variables, build command `npm run build`.
8. Supabase > Authentication > URL Configuration: isi Site URL dan Redirect URL dengan domain Anda.
9. Jangan memakai atau menyimpan Service Role Key di project ini.

## Verifikasi dari pemilik sebelum rilis
- Daftar fasilitas empat paket (`lib/content.js`) berasal dari rincian paket lama; konfirmasi kebenarannya.
- Testimoni lama disembunyikan karena belum terverifikasi.
- "Pendirian Koperasi" masih disebut di bagian Layanan; hapus bila tidak lagi ditawarkan.
- Isi artikel harus konten asli Legalindo.

## Struktur
`app/` halaman publik dan `app/admin/`; `components/`; `lib/` (supabase, artikel, gambar WebP, SEO); `public/images/legalindo-logo.svg` logo asli tanpa perubahan.
