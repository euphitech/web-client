import type { Metadata } from "next";
import Link from "next/link";
import { searchArticlesPaginated } from "../../lib/cms";
import Pagination from "../components/pagination";

type Props = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

const PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: "Cari Berita",
  description: "Halaman pencarian berita di Lensa Harian.",
  robots: {
    index: false,
    follow: true
  }
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, page: pageParam } = await searchParams;
  const keyword = (q ?? "").trim();
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);

  const result = keyword
    ? await searchArticlesPaginated(keyword, page, PAGE_SIZE)
    : { articles: [], total: 0, totalPages: 1 };
  const { articles, total, totalPages } = result;

  const paginationParams: Record<string, string> = { q: keyword };
  if (page > 1) paginationParams.page = String(page);

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Pencarian</p>
        <h1>{keyword ? `Hasil untuk \"${keyword}\"` : "Cari Berita"}</h1>
        <p>
          {keyword
            ? `${total} artikel ditemukan.`
            : "Masukkan kata kunci dari navbar untuk mencari berita."}
        </p>
      </section>

      <div className="latest-list">
        {keyword && articles.length === 0 ? (
          <div className="empty-state">Tidak ada artikel yang cocok dengan kata kunci tersebut.</div>
        ) : (
          articles.map((article) => (
            <Link href={`/berita/${article.slug}`} key={article.id} className="latest-item">
              {article.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="latest-item-thumb" src={article.coverImageUrl} alt="" loading="lazy" />
              ) : (
                <div className="latest-item-thumb placeholder" aria-hidden />
              )}
              <div className="latest-item-body">
                <h3>{article.title}</h3>
                <p>{article.excerpt}</p>
                <div className="meta-line">
                  <span>{article.author}</span>
                  <span>•</span>
                  <span>{formatDate(article.publishedAt)}</span>
                  {article.categorySlug ? <span className="meta-badge">{article.category}</span> : null}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
      {keyword && totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          baseUrl="/cari"
          searchParams={paginationParams}
        />
      )}
    </main>
  );
}
