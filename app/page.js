import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WaFloat from '@/components/WaFloat';
import QueueBoard from '@/components/QueueBoard';
import ConsultForm from '@/components/ConsultForm';
import Publication from '@/components/Publication';
import { PACKAGES, SERVICES, ADVANTAGES } from '@/lib/content';
import { WA_DEFAULT, WA_DISPLAY, waPackage } from '@/lib/whatsapp';
import { getPublishedArticles, getActiveCategories } from '@/lib/articles/queries';
import { WhatsAppIcon, ArrowIcon } from '@/components/Icons';

export const revalidate = 60;

export default async function Home() {
  const [articles, categories] = await Promise.all([getPublishedArticles({ limit: 12 }), getActiveCategories()]);

  return (
    <>
      <a className="skip" href="#konten">Lewati ke konten</a>
      <Header />
      <main id="konten">
        <section className="hero" id="beranda">
          <div className="wrap hero-grid">
            <div>
              <h1>Legalitas usaha, <em>ambil nomornya</em> hari ini.</h1>
              <p className="hero-lead">
                Legalindo membantu pendirian Yayasan, CV, PT, dan perkumpulan, perubahan legalitas, perizinan OSS dan NIB, Coretax, hingga pendampingan perpajakan. Pilih jenis badan hukum Anda, lalu konsultasikan langsung lewat WhatsApp.
              </p>
              <div className="hero-actions">
                <a className="btn btn-gold" href={WA_DEFAULT} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Konsultasi via WhatsApp</a>
                <Link className="btn btn-ghost" href="/#paket">Lihat paket pendirian <ArrowIcon /></Link>
              </div>
              <div className="hero-meta">
                <span>Senin–Jumat, 08.00–17.00 WIB</span>
                <span>Melayani seluruh Indonesia</span>
              </div>
            </div>
            <QueueBoard />
          </div>
        </section>

        <section className="section paper" id="tentang">
          <div className="wrap about-grid">
            <aside className="about-plate">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="logo-chip logo-chip-lg"><img src="/images/legalindo-logo.svg" alt="Logo Legalindo" width="55" height="56" /></span>
              <p>Penyedia jasa pengurusan legalitas pendirian badan usaha, perizinan resmi, dan solusi perpajakan terpadu.</p>
              <dl>
                <div><dt>Kontak</dt><dd>Admin Legalindo</dd></div>
                <div><dt>Jam layanan</dt><dd>Senin–Jumat, 08.00–17.00 WIB</dd></div>
                <div><dt>Wilayah</dt><dd>Seluruh Indonesia</dd></div>
              </dl>
            </aside>
            <div>
              <h2 className="section-title">Tentang Legalindo</h2>
              <p className="section-intro" style={{ marginBottom: 0 }}>
                Menjalankan usaha di Indonesia membutuhkan kepatuhan hukum yang baik. Legalindo hadir membantu pengusaha, UMKM, hingga organisasi nirlaba memperoleh legalitas yang sah.
              </p>
              <ol className="folio">
                <li><span>Pendirian PT, CV, Yayasan, serta Perkumpulan dan Organisasi.</span></li>
                <li><span>Pengurusan NIB, NPWP, akun OSS, dan akun Coretax.</span></li>
                <li><span>Laporan pajak bulanan dan tahunan badan usaha, serta pajak pribadi.</span></li>
                <li><span>Konsultasi bersama Admin Legalindo, sesuai kebutuhan Anda.</span></li>
              </ol>
            </div>
          </div>
        </section>

        <section className="section" id="layanan">
          <div className="wrap">
            <h2 className="section-title">Layanan</h2>
            <p className="section-intro">Dari pendirian hingga pelaporan pajak, kebutuhan legalitas usaha baru maupun yang sudah berjalan.</p>
            <div className="service-list">
              {SERVICES.map((group) => (
                <div className="service-row" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul className="service-items">
                    {group.items.map(([name, desc]) => (
                      <li key={name}><strong>{name}</strong><span>{desc}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section navy" id="paket">
          <div className="wrap">
            <h2 className="section-title">Paket pendirian</h2>
            <p className="section-intro">Empat jenis badan hukum dan organisasi. Cakupan disesuaikan saat konsultasi.</p>
            <div className="tickets">
              {PACKAGES.map((p) => (
                <article className="ticket" key={p.id}>
                  <div className="ticket-top">
                    <span className="ticket-label">Nomor antrean</span>
                    <span className="ticket-code" aria-hidden="true">{p.code}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <p>{p.blurb}</p>
                  <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <a className="btn btn-navy" href={waPackage(p.name)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Konsultasi {p.short}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section paper" id="keunggulan">
          <div className="wrap">
            <h2 className="section-title">Keunggulan</h2>
            <div className="adv-grid" style={{ marginTop: 32 }}>
              {ADVANTAGES.map(([t, d]) => (
                <div className="adv" key={t}><h3>{t}</h3><p>{d}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="publication">
          <div className="wrap">
            <Publication articles={articles} categories={categories} />
          </div>
        </section>

        <section className="section navy" id="kontak">
          <div className="wrap contact-grid">
            <div>
              <h2 className="section-title">Hubungi kami</h2>
              <p className="section-intro" style={{ marginBottom: 0 }}>Ceritakan kebutuhan Anda. Admin Legalindo akan membantu menentukan langkah yang tepat.</p>
              <ul className="contact-list">
                <li><span>Kontak</span>Admin Legalindo</li>
                <li><span>WhatsApp</span><a href={WA_DEFAULT} target="_blank" rel="noopener noreferrer">{WA_DISPLAY}</a></li>
                <li><span>Jam layanan</span>Senin–Jumat, 08.00–17.00 WIB</li>
                <li><span>Wilayah</span>Seluruh Indonesia</li>
              </ul>
            </div>
            <ConsultForm />
          </div>
        </section>
      </main>
      <Footer />
      <WaFloat />
    </>
  );
}
