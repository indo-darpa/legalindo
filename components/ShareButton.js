'use client';
import { useState } from 'react';

export default function ShareButton({ title }) {
  const [msg, setMsg] = useState('');
  async function copy() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setMsg('Tautan disalin.');
    } catch {
      setMsg('Gagal menyalin. Salin dari bilah alamat.');
    }
  }
  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title, url: window.location.href }); return; } catch {}
    }
    copy();
  }
  return (
    <>
      <button type="button" className="btn btn-navy" onClick={share}>Bagikan artikel</button>
      <button type="button" className="btn btn-ghost" style={{ color: 'var(--navy)' }} onClick={copy}>Salin tautan</button>
      <span role="status" style={{ fontSize: 14 }}>{msg}</span>
    </>
  );
}
