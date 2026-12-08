'use client';
import { useState } from 'react';
import { PACKAGES } from '@/lib/content';
import { waPackage } from '@/lib/whatsapp';
import { WhatsAppIcon } from './Icons';

export default function QueueBoard() {
  const [active, setActive] = useState(PACKAGES[0]);
  return (
    <div className="counter" role="group" aria-label="Pilih jenis badan hukum">
      <div className="counter-head"><span>Loket Legalitas</span><span>Pilih satu</span></div>
      <div className="counter-called" aria-live="polite">
        <div>
          <div className="led-label">Nomor dipanggil</div>
          <div key={active.code} className="led led-num" aria-hidden="true">{active.code}</div>
        </div>
        <div className="led-name">{active.name}</div>
      </div>
      <ul className="counter-rows">
        {PACKAGES.map((p) => (
          <li key={p.id}>
            <button type="button" className="counter-row" aria-pressed={active.id === p.id} onClick={() => setActive(p)}>
              <span className="row-code" aria-hidden="true">{p.code}</span>
              <span className="row-name">{p.short}<span className="row-desc">{p.blurb}</span></span>
              <span className="row-flag">{active.id === p.id ? 'Dipanggil' : 'Pilih'}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="counter-foot">
        <p>Ambil nomor, lalu lanjutkan konsultasi di WhatsApp.</p>
        <a className="btn btn-gold" href={waPackage(active.name)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon /> Ambil nomor {active.code}
        </a>
      </div>
    </div>
  );
}
