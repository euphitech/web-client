import type { Metadata } from "next";
import { getSiteConfig } from "../../lib/cms";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi redaksi Lensa Harian untuk saran, koreksi, atau kerja sama.",
  alternates: { canonical: "/kontak" },
  openGraph: {
    title: "Kontak - Lensa Harian",
    description: "Hubungi redaksi Lensa Harian.",
    url: "/kontak"
  },
  robots: { index: true, follow: true }
};

export default async function KontakPage() {
  const config = await getSiteConfig();

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Kontak</p>
        <h1>Hubungi Kami</h1>
        <p>Untuk saran, koreksi, atau kerja sama media, silakan hubungi redaksi.</p>
      </section>

      <div className="static-content contact-block">
        <p>
          <strong>Email redaksi:</strong>{" "}
          <a href={`mailto:${config.contactEmail}`} className="contact-email">
            {config.contactEmail}
          </a>
        </p>
        <p>Kami berusaha membalas dalam 1–2 hari kerja.</p>
      </div>
    </main>
  );
}
