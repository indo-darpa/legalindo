export const WA_NUMBER = '6281998640844';
export const WA_DISPLAY = '081998640844';

export function waLink(text) {
  const base = `https://wa.me/${WA_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const WA_DEFAULT = waLink('Halo Admin Legalindo, saya ingin konsultasi layanan legalitas.');

export function waPackage(name) {
  return waLink(`Halo Admin Legalindo, saya ingin konsultasi ${name}.`);
}
