import './globals.css';
import { siteUrl } from '@/lib/seo/site';

export const metadata = {
  metadataBase: siteUrl() ? new URL(siteUrl()) : undefined,
  title: { default: 'Legalindo | Legalitas, Perizinan & Perpajakan', template: '%s | Legalindo' },
  description: 'Legalindo membantu pendirian Yayasan, CV, PT, dan perkumpulan, perubahan legalitas, perizinan OSS/NIB, Coretax, serta pendampingan perpajakan di seluruh Indonesia.',
  openGraph: { siteName: 'Legalindo', locale: 'id_ID', type: 'website' },
  icons: { icon: '/images/legalindo-logo.svg' },
};

export const viewport = { themeColor: '#06213D' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
