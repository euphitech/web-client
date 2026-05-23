import type { Metadata } from "next";
import Link from "next/link";
import { getSiteConfig } from "../../lib/cms";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Tentang Lensa Harian dan visi kami menyajikan berita yang jernih dan nyaman dibaca.",
  alternates: { canonical: "/tentang" },
  openGraph: {
    title: "Tentang Kami - Lensa Harian",
    description: "Tentang Lensa Harian dan visi kami.",
    url: "/tentang"
  },
  robots: { index: true, follow: true }
};

export default async function TentangPage() {
  const config = await getSiteConfig();

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Tentang</p>
        <h1>Tentang {config.siteName}</h1>
      </section>

      <div className="static-content">
        <p>{config.aboutText}</p>
        <p>
          Fokus kami adalah pengalaman baca yang tenang: struktur rapi, kontras jelas, dan ritme visual
          yang membuat pembaca betah memahami isu penting.
        </p>
        <p>
          <Link href="/kontak" className="action-link">
            Hubungi kami
          </Link>{" "}
          untuk kerja sama, saran, atau koreksi.
        </p>
      </div>
    </main>
  );
}
