import Link from 'next/link';
import { WA_DEFAULT, WA_DISPLAY } from '@/lib/whatsapp';

const SOCIALS = [
  ['Instagram', 'https://www.instagram.com/legalindo_official'],
  ['Threads', 'https://www.threads.com/@legalindo_official'],
  ['TikTok', 'https://www.tiktok.com/@legalindo.official'],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link className="brand" href="/#beranda" aria-label="Legalindo, ke beranda">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="logo-chip"><img src="/images/legalindo-logo.svg" alt="" width="35" height="36" /></span>
              <span className="brand-text">
                <span className="brand-name" style={{ color: '#fff' }}>LEGALINDO</span>
                <span className="brand-sub">Legalitas · Perizinan · Perpajakan</span>
              </span>
            </Link>
            <p>Jasa pengurusan legalitas pendirian badan usaha, perizinan, dan perpajakan untuk pelaku usaha dan organisasi di seluruh Indonesia.</p>
          </div>
          <div>
            <h4>Navigasi</h4>
            <ul>
              <li><Link href="/#tentang">Tentang Kami</Link></li>
              <li><Link href="/#layanan">Layanan</Link></li>
              <li><Link href="/#paket">Paket Pendirian</Link></li>
              <li><Link href="/#publication">Publication</Link></li>
              <li><Link href="/#kontak">Kontak</Link></li>
            </ul>
          </div>
          <div>
            <h4>Kontak</h4>
            <ul>
              <li>Admin Legalindo</li>
              <li><a href={WA_DEFAULT} target="_blank" rel="noopener noreferrer">WhatsApp {WA_DISPLAY}</a></li>
              <li>Senin–Jumat, 08.00–17.00 WIB</li>
              <li>Melayani seluruh Indonesia</li>
            </ul>
          </div>
          <div>
            <h4>Media sosial</h4>
            <ul>
              {SOCIALS.map(([name, href]) => (
                <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} Legalindo. Seluruh hak cipta dilindungi.</div>
      </div>
    </footer>
  );
}
