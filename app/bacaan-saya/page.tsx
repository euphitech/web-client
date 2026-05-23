import type { Metadata } from "next";
import SavedArticlesClient from "./saved-client";

export const metadata: Metadata = {
  title: "Bacaan Saya",
  description: "Daftar artikel yang Anda simpan untuk dibaca nanti."
};

export default function SavedArticlesPage() {
  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Koleksi</p>
        <h1>Bacaan Saya</h1>
        <p>Artikel yang Anda simpan dari halaman berita.</p>
      </section>

      <section className="saved-wrap">
        <SavedArticlesClient />
      </section>
    </main>
  );
}

