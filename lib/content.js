// Konten statis landing page. Diambil dari website lama; seluruh harga dihapus.
// Daftar fasilitas paket berasal dari rincian paket lama dan WAJIB dikonfirmasi pemilik sebelum rilis.

export const PACKAGES = [
  {
    code: 'A',
    id: 'yayasan',
    name: 'Pendirian Yayasan',
    short: 'Yayasan',
    blurb: 'Untuk lembaga sosial, pendidikan, dan keagamaan yang berbadan hukum.',
    items: ['Akta Notaris', 'SK Kemenkumham', 'NIB badan (opsional)', 'NPWP badan', 'Akun OSS dan akun Coretax', 'Proses pembukaan rekening'],
  },
  {
    code: 'B',
    id: 'cv',
    name: 'Pendirian CV',
    short: 'CV',
    blurb: 'Untuk usaha dengan struktur sekutu aktif dan pasif.',
    items: ['Akta Notaris', 'SK Kemenkumham', 'NIB badan', 'NPWP badan', 'Akun OSS dan akun Coretax', 'Proses pembukaan rekening'],
  },
  {
    code: 'C',
    id: 'pt',
    name: 'Pendirian PT',
    short: 'PT',
    blurb: 'Untuk usaha yang membutuhkan badan hukum perseroan.',
    items: ['Akta Notaris', 'SK Kemenkumham', 'NIB badan', 'NPWP badan', 'Akun OSS dan akun Coretax', 'Proses pembukaan rekening'],
  },
  {
    code: 'D',
    id: 'perkumpulan',
    name: 'Perkumpulan Organisasi / Komunitas',
    short: 'Perkumpulan',
    blurb: 'Untuk organisasi dan komunitas yang ingin memiliki legalitas resmi.',
    items: ['Akta Notaris', 'SK Kemenkumham', 'NIB badan (opsional)', 'NPWP badan', 'Akun OSS dan akun Coretax', 'Proses pembukaan rekening'],
  },
];

export const SERVICES = [
  {
    title: 'Pendirian badan usaha dan organisasi',
    items: [
      ['Pendirian PT', 'Perseroan terbatas untuk usaha yang sedang tumbuh.'],
      ['Pendirian CV', 'Persekutuan komanditer dengan sekutu aktif dan pasif.'],
      ['Pendirian Yayasan', 'Badan hukum untuk kegiatan sosial, pendidikan, dan keagamaan.'],
      ['Perkumpulan / Organisasi', 'Legalitas bagi organisasi dan komunitas.'],
      ['Pendirian Koperasi', 'Persyaratan dan prosesnya dikonsultasikan terlebih dahulu.'],
    ],
  },
  {
    title: 'Perubahan legalitas',
    items: [
      ['Perubahan PT', 'Direksi, komisaris, pemegang saham, modal, alamat, maksud dan tujuan.'],
      ['Perubahan CV', 'Sekutu aktif/pasif, nama CV, domisili, bidang usaha.'],
      ['Perubahan Yayasan', 'Pembina, pengurus, pengawas, anggaran dasar.'],
      ['Perubahan Perkumpulan', 'Struktur organisasi dan pembaruan legalitas perkumpulan.'],
    ],
  },
  {
    title: 'Perizinan dan akun resmi',
    items: [
      ['NIB badan usaha dan pribadi', 'Termasuk pembuatan akun OSS.'],
      ['NPWP badan dan pribadi', 'Termasuk pembuatan akun Coretax.'],
    ],
  },
  {
    title: 'Jasa perpajakan',
    items: [
      ['Laporan pajak bulanan badan usaha', 'Pendampingan penyusunan dan pelaporan.'],
      ['Laporan pajak tahunan badan usaha', 'Pendampingan SPT Tahunan badan usaha.'],
      ['Laporan pajak pribadi', 'Pendampingan pelaporan wajib pajak pribadi.'],
      ['Pengurusan PKP', 'Pengusaha Kena Pajak.'],
    ],
  },
];

export const ADVANTAGES = [
  ['Satu pintu', 'Pendirian, perubahan, perizinan, dan perpajakan dibantu oleh satu tim.'],
  ['Alur yang dijelaskan', 'Persyaratan dan tahapan dijelaskan sebelum proses dimulai, dengan bahasa yang mudah dipahami.'],
  ['Konsultasi langsung', 'Bertanya langsung kepada Admin Legalindo melalui WhatsApp, Senin sampai Jumat.'],
];

export const CONSULT_SERVICES = [
  ...PACKAGES.map((p) => p.name),
  'Perubahan legalitas',
  'Perizinan (NIB, NPWP, OSS, Coretax)',
  'Jasa perpajakan',
  'Pendirian Koperasi',
  'Lainnya',
];
