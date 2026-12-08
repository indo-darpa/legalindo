import './admin.css';

export const metadata = { title: { default: 'Admin Legalindo', template: '%s | Admin Legalindo' }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }) {
  return <div className="admin-root">{children}</div>;
}
