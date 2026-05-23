import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTagBySlug, getArticlesByTagSlugPaginated } from "../../../lib/cms";
import Pagination from "../../components/pagination";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
};

const PAGE_SIZE = 12;

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return { title: "Tag Tidak Ditemukan", robots: { index: false, follow: false } };
  const description = `Artikel dengan tag ${tag.name} di Lensa Harian.`;
  return {
    title: `Tag: ${tag.name}`,
    description,
    alternates: { canonical: `/tag/${tag.slug}` },
    openGraph: { title: `Tag: ${tag.name} - Lensa Harian`, description, url: `/tag/${tag.slug}` },
    twitter: { card: "summary", title: `Tag: ${tag.name}`, description }
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);

  const [tag, result] = await Promise.all([
    getTagBySlug(slug),
    getArticlesByTagSlugPaginated(slug, page, PAGE_SIZE)
  ]);

  if (!tag) notFound();

  const { articles, total, totalPages } = result;

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Tag</p>
        <h1>#{tag.name}</h1>
        <p>{total} artikel dengan tag ini.</p>
      </section>

      <div className="latest-list">
        {articles.length === 0 ? (
          <div className="empty-state">Belum ada artikel dengan tag ini.</div>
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
                  {article.categorySlug ? (
                    <Link className="meta-badge" href={`/kategori/${article.categorySlug}`}>
                      {article.category}
                    </Link>
                  ) : null}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} baseUrl={`/tag/${slug}`} />
      )}
    </main>
  );
}
