'use client';
import Link from 'next/link';
import { useState } from 'react';
import { WA_DEFAULT } from '@/lib/whatsapp';
import { MenuIcon, CloseIcon, WhatsAppIcon } from './Icons';

const LINKS = [
  ['/#beranda', 'Beranda'],
  ['/#tentang', 'Tentang Kami'],
  ['/#layanan', 'Layanan'],
  ['/#paket', 'Paket'],
  ['/#publication', 'Publication'],
  ['/#kontak', 'Kontak'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="wrap nav">
        <Link className="brand" href="/#beranda" aria-label="Legalindo, ke beranda">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="logo-chip"><img src="/images/legalindo-logo.svg" alt="" width="35" height="36" /></span>
          <span className="brand-text">
            <span className="brand-name">LEGALINDO</span>
            <span className="brand-sub">Legalitas · Perizinan · Perpajakan</span>
          </span>
        </Link>
        <nav id="main-nav" className={`nav-links${open ? ' open' : ''}`} aria-label="Navigasi utama">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
        <div className="nav-cta">
          <a className="btn btn-gold" href={WA_DEFAULT} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Konsultasi
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
