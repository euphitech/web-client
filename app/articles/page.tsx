import type { Metadata } from "next";
import Link from "next/link";
import { getArticlesPaginatedByContentType, getPopularArticles } from "../../lib/cms";
import Pagination from "../components/pagination";

type Props = {
  searchParams: Promise<{ page?: string; type?: string }>;
};

const PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: "Articles",
  description: "Kumpulan berita, artikel, dan acara terbaru di Euphiverse."
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function normalizeType(raw?: string): "all" | "berita" | "artikel" | "acara" {
  if (raw === "berita" || raw === "artikel" || raw === "acara") return raw;
  return "all";
}

export default async function ArticlesPage({ searchParams }: Props) {
  const { page: pageParam, type } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
  const selectedType = normalizeType(type);

  const [popular, result] = await Promise.all([
    getPopularArticles(1),
    getArticlesPaginatedByContentType(selectedType, page, PAGE_SIZE)
  ]);

  const featured = popular[0] ?? null;
  const { articles, total, totalPages } = result;

  const tabs: Array<{ key: "all" | "berita" | "artikel" | "acara"; label: string }> = [
    { key: "all", label: "All" },
    { key: "berita", label: "News" },
    { key: "artikel", label: "Deep dive" },
    { key: "acara", label: "Acara" }
  ];

  const paginationParams: Record<string, string> = {};
  if (selectedType !== "all") paginationParams.type = selectedType;
  if (page > 1) paginationParams.page = String(page);

  return (
    <main className="container page-shell articles-page">
      <header className="articles-head">
        <h1>Articles</h1>
        <p>{total} konten tersedia.</p>
      </header>

      <nav className="articles-tabs" aria-label="Filter konten">
        {tabs.map((t) => {
          const href = t.key === "all" ? "/articles" : `/articles?type=${t.key}`;
          const active = selectedType === t.key;
          return (
            <Link key={t.key} href={href} className={active ? "articles-tab active" : "articles-tab"}>
              {t.label}
            </Link>
          );
        })}
      </nav>

      {featured ? (
        <section className="articles-feature" aria-label="Artikel populer">
          <Link href={`/berita/${featured.slug}`} className="articles-feature-card">
            {featured.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="articles-feature-image" src={featured.coverImageUrl} alt="" loading="eager" />
            ) : (
              <div className="articles-feature-image placeholder" aria-hidden />
            )}
            <div className="articles-feature-body">
              <div className="articles-feature-kicker">Most popular</div>
              <h2 className="articles-feature-title">{featured.title}</h2>
              <p className="articles-feature-excerpt">{featured.excerpt}</p>
              <div className="meta-line">
                <span>{formatDate(featured.publishedAt)}</span>
              </div>
            </div>
          </Link>
        </section>
      ) : null}

      <section className="articles-latest" aria-label="Konten terbaru">
        <div className="articles-grid">
          {articles.map((a) => (
            <Link key={a.id} href={`/berita/${a.slug}`} className="story-card articles-card">
              {a.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="card-image" src={a.coverImageUrl} alt="" loading="lazy" />
              ) : (
                <div className="card-image placeholder" aria-hidden />
              )}
              <div className="card-content">
                <div className="articles-card-kicker">{a.contentType}</div>
                <h3 className="card-title">{a.title}</h3>
                <div className="meta-line">
                  <span>{formatDate(a.publishedAt)}</span>
                  {a.categorySlug ? <span className="meta-badge">{a.category}</span> : null}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Pagination currentPage={page} totalPages={totalPages} baseUrl="/articles" searchParams={paginationParams} />
      </section>
    </main>
  );
}

