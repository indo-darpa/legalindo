'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  ['/admin', 'Ringkasan', true],
  ['/admin/artikel', 'Artikel'],
  ['/admin/kategori', 'Kategori'],
  ['/admin/tag', 'Tag'],
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="admin-nav" aria-label="Menu admin">
      {ITEMS.map(([href, label, exact]) => {
        const active = exact ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
