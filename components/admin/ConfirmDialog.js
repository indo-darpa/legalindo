'use client';
import { useEffect, useRef, useState } from 'react';

// Konfirmasi dua langkah: pengguna harus mengetik kata kunci sebelum tombol aktif.
export default function ConfirmDialog({ title, message, keyword = 'HAPUS', confirmLabel = 'Hapus', onConfirm, onCancel, busy }) {
  const [typed, setTyped] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="dialog-back" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
        <h2 id="dlg-title">{title}</h2>
        <p>{message}</p>
        <div className="a-field">
          <label htmlFor="dlg-confirm">Ketik <b>{keyword}</b> untuk melanjutkan</label>
          <input id="dlg-confirm" ref={ref} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        </div>
        <div className="row">
          <button type="button" className="btn btn-line" onClick={onCancel}>Batal</button>
          <button type="button" className="btn btn-danger" disabled={typed !== keyword || busy} onClick={onConfirm}>{busy ? 'Menghapus…' : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
