'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const form = new FormData(e.currentTarget);
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setError('Konfigurasi Supabase belum diisi (.env.local).');
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({
      email: String(form.get('email') || '').trim(),
      password: String(form.get('password') || ''),
    });
    setBusy(false);
    if (err) {
      setError('Email atau kata sandi salah.');
      return;
    }
    router.push('/admin');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate={false}>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="a-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="a-field"><label htmlFor="password">Kata sandi</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      <button className="btn btn-gold" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</button>
      <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Akun dibuat oleh pemilik melalui Supabase. Tidak ada pendaftaran publik.</p>
    </form>
  );
}
