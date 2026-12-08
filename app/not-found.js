import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = { title: 'Halaman tidak ditemukan', robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="notfound">
        <div>
          <div className="led" aria-hidden="true">404</div>
          <h1 className="section-title">Nomor tidak ditemukan</h1>
          <p style={{ color: 'var(--ink-soft)' }}>Halaman atau artikel yang Anda cari tidak tersedia.</p>
          <Link className="btn btn-navy" href="/">Kembali ke beranda</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
