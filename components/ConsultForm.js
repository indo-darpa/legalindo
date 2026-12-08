'use client';
import { useState } from 'react';
import { CONSULT_SERVICES } from '@/lib/content';
import { waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from './Icons';

export default function ConsultForm() {
  const [status, setStatus] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nama = String(form.get('nama') || '').trim();
    const usaha = String(form.get('usaha') || '').trim() || '-';
    const layanan = String(form.get('layanan') || '');
    const pesan = String(form.get('pesan') || '').trim() || '-';
    const message = [
      'Halo Admin Legalindo,',
      '',
      'Saya ingin konsultasi dengan detail berikut:',
      `Nama: ${nama}`,
      `Nama usaha/organisasi: ${usaha}`,
      `Kebutuhan layanan: ${layanan}`,
      `Pertanyaan tambahan: ${pesan}`,
    ].join('\n');
    window.open(waLink(message), '_blank', 'noopener,noreferrer');
    setStatus('Pesan sudah disiapkan di WhatsApp. Tekan tombol kirim di aplikasi WhatsApp untuk mengirimkannya.');
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h3>Formulir konsultasi</h3>
      <p>Isi data singkat. Pesan disusun otomatis dan dibuka di WhatsApp; tidak ada data yang kami simpan.</p>
      <div className="fields">
        <div className="field"><label htmlFor="f-nama">Nama lengkap</label><input id="f-nama" name="nama" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="f-usaha">Nama usaha / organisasi (opsional)</label><input id="f-usaha" name="usaha" autoComplete="organization" /></div>
        <div className="field full">
          <label htmlFor="f-layanan">Layanan yang dibutuhkan</label>
          <select id="f-layanan" name="layanan" required defaultValue="">
            <option value="" disabled>Pilih layanan</option>
            {CONSULT_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="field full"><label htmlFor="f-pesan">Pertanyaan tambahan (opsional)</label><textarea id="f-pesan" name="pesan" /></div>
      </div>
      <button className="btn btn-navy" type="submit"><WhatsAppIcon /> Siapkan pesan di WhatsApp</button>
      <p className="form-hint" role="status">{status || 'Anda masih perlu menekan kirim di WhatsApp.'}</p>
    </form>
  );
}
