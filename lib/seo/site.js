export function siteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || '';
  return raw.replace(/\/+$/, '');
}

export function absoluteUrl(path = '/') {
  const base = siteUrl();
  return base ? `${base}${path}` : path;
}

export function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(value));
}
