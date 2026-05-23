import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticlesPaginatedByContentType, getPopularArticles } from "../../../lib/cms";
import Pagination from "../../components/pagination";

type Props = {
  params: Promise<{ key: string }>;
  searchParams: Promise<{ page?: string }>;
};

const PAGE_SIZE = 12;

const SECTION_MAP: Record<
  string,
  { title: string; description: string; contentType: "berita" | "artikel" | "acara"; kicker: string }
> = {
  terkini: {
    title: "Terkini",
    description: "Berita terkini yang sedang hangat dibicarakan.",
    contentType: "berita",
    kicker: "News"
  },
  artikel: {
    title: "Artikel",
    description: "Artikel dan deep dive pilihan redaksi.",
    contentType: "artikel",
    kicker: "Deep dive"
  },
  acara: {
    title: "Acara",
    description: "Kumpulan acara terbaru dan rekomendasi.",
    contentType: "acara",
    kicker: "Events"
  }
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const section = SECTION_MAP[key];
  if (!section) return { title: "Halaman tidak ditemukan" };
  return {
    title: section.title,
    description: section.description
  };
}

export default async function SectionPage({ params, searchParams }: Props) {
  const { key } = await params;
  const section = SECTION_MAP[key];
  if (!section) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);

  const [popularPool, result] = await Promise.all([
    getPopularArticles(12),
    getArticlesPaginatedByContentType(section.contentType, page, PAGE_SIZE)
  ]);

  const featured =
    popularPool.find((p) => p.contentType === section.contentType) ?? result.articles[0] ?? null;

  const { articles, total, totalPages } = result;
  const paginationParams: Record<string, string> = {};
  if (page > 1) paginationParams.page = String(page);

  return (
    <main className="container page-shell articles-page">
      <header className="articles-head">
        <h1>{section.title}</h1>
        <p>
          {section.kicker} · {total} konten
        </p>
      </header>

      {featured ? (
        <section className="articles-feature" aria-label={`${section.title} populer`}>
          <Link href={`/berita/${featured.slug}`} className="articles-feature-card">
            {featured.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="articles-feature-image" src={featured.coverImageUrl} alt="" loading="eager" />
            ) : (
              <div className="articles-feature-image placeholder" aria-hidden />
            )}
            <div className="articles-feature-body">
              <div className="articles-feature-kicker">Featured</div>
              <h2 className="articles-feature-title">{featured.title}</h2>
              <p className="articles-feature-excerpt">{featured.excerpt}</p>
              <div className="meta-line">
                <span>{formatDate(featured.publishedAt)}</span>
                {featured.categorySlug ? <span className="meta-badge">{featured.category}</span> : null}
              </div>
            </div>
          </Link>
        </section>
      ) : null}

      <section className="articles-latest" aria-label={`${section.title} terbaru`}>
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
                <div className="articles-card-kicker">{section.kicker}</div>
                <h3 className="card-title">{a.title}</h3>
                <div className="meta-line">
                  <span>{formatDate(a.publishedAt)}</span>
                  {a.categorySlug ? <span className="meta-badge">{a.category}</span> : null}
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Pagination currentPage={page} totalPages={totalPages} baseUrl={`/section/${key}`} searchParams={paginationParams} />
      </section>
    </main>
  );
}

