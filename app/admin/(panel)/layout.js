import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminProfile } from '@/lib/articles/queries';
import AdminNav from '@/components/admin/AdminNav';
import LogoutButton from '@/components/admin/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  const admin = await getAdminProfile();

  if (admin.state === 'unconfigured') {
    return (
      <div className="state-card">
        <h1>Konfigurasi belum lengkap</h1>
        <p>Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> di <code>.env.local</code>, lalu jalankan ulang aplikasi.</p>
      </div>
    );
  }
  if (admin.state === 'anonymous') redirect('/admin/login');
  if (admin.state === 'pending') {
    return (
      <div className="state-card">
        <h1>Akses belum diaktifkan</h1>
        <p>Akun Anda sudah terdaftar, tetapi belum diaktifkan oleh pemilik. Hubungi pemilik Legalindo untuk mengaktifkan akun ini.</p>
        <LogoutButton />
      </div>
    );
  }

  const { profile } = admin;
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link className="brand" href="/admin" aria-label="Admin Legalindo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="logo-chip"><img src="/images/legalindo-logo.svg" alt="" width="29" height="30" /></span>
          <span className="brand-text"><span className="brand-name">LEGALINDO</span><span className="brand-sub">Admin</span></span>
        </Link>
        <AdminNav />
        <div className="admin-user">
          <span>Masuk sebagai<br /><b>{profile.full_name || profile.email}</b></span>
          <Link href="/" target="_blank" style={{ color: '#CBD8E8' }}>Lihat situs</Link>
          <LogoutButton className="btn btn-line" />
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
