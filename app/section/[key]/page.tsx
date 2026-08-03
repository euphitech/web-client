import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticlesPaginatedByContentType,
  getPopularArticles,
} from "../../../lib/cms";
import Pagination from "../../components/pagination";
import { PAGE_SIZE, SECTION_MAP, formatDate } from "./utils/helpers";

type Props = {
  params: Promise<{ key: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}): Promise<Metadata> {
  const { key } = await params;
  const section = SECTION_MAP[key];
  if (!section) return { title: "Halaman tidak ditemukan" };
  return {
    title: section.title,
    description: section.description,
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
    getArticlesPaginatedByContentType(section.contentType, page, PAGE_SIZE),
  ]);

  const featured =
    popularPool.find((p) => p.contentType === section.contentType) ??
    result.articles[0] ??
    null;

  const { articles, total, totalPages } = result;

  // Exclude featured article from grid list to prevent duplication
  const displayArticles = featured
    ? articles.filter((a) => a.id !== featured.id)
    : articles;

  const paginationParams: Record<string, string> = {};
  if (page > 1) paginationParams.page = String(page);

  return (
    <main className="container page-shell articles-page section-key-page">
      {featured ? (
        <section
          className="articles-feature"
          aria-label={`${section.title} populer`}
        >
          <Link
            href={`/berita/${featured.slug}`}
            className="articles-feature-card"
          >
            <div className="articles-feature-body">
              <div className="articles-feature-kicker">{section.kicker}</div>
              <h2 className="articles-feature-title">{featured.title}</h2>
              <p className="articles-feature-excerpt">{featured.excerpt}</p>
              <div className="meta-line">
                <span className="meta-author">{featured.author}</span>
                <span className="meta-author">
                  {formatDate(featured.publishedAt)}
                </span>
              </div>
            </div>
            {featured.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="articles-feature-image"
                src={featured.coverImageUrl}
                alt=""
                loading="eager"
              />
            ) : (
              <div className="articles-feature-image placeholder" aria-hidden />
            )}
          </Link>
        </section>
      ) : null}

      <section
        className="articles-latest"
        aria-label={`${section.title} terbaru`}
      >
        <div className="articles-grid">
          {displayArticles.map((a) => (
            <Link
              key={a.id}
              href={`/berita/${a.slug}`}
              className="story-card articles-card"
            >
              {a.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="card-image"
                  src={a.coverImageUrl}
                  alt=""
                  loading="lazy"
                />
              ) : (
                <div className="card-image placeholder" aria-hidden />
              )}
              <div className="card-content">
                <div className="articles-card-kicker">
                  {a.category || section.kicker}
                </div>
                <h3 className="card-title">{a.title}</h3>
                <div className="meta-line">
                  <span className="meta-author">{a.author}</span>
                  <span className="meta-author">
                    {" "}
                    {formatDate(a.publishedAt)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          baseUrl={`/section/${key}`}
          searchParams={paginationParams}
        />
      </section>
    </main>
  );
}
