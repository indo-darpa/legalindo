import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Masuk' };

export default function LoginPage() {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/legalindo-logo.svg" alt="" width="35" height="36" />
          <span className="brand-text"><span className="brand-name">LEGALINDO</span><span className="brand-sub">Admin</span></span>
        </div>
        <h1>Masuk ke dashboard</h1>
        <LoginForm />
      </div>
    </div>
  );
}
