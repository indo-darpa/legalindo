'use client';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LogoutButton({ className = 'btn btn-line' }) {
  const router = useRouter();
  async function logout() {
    await createClient().auth.signOut();
    router.push('/admin/login');
    router.refresh();
  }
  return <button type="button" className={className} onClick={logout}>Keluar</button>;
}
