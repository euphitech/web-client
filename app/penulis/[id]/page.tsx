import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthorById, getArticlesByAuthorIdPaginated } from "../../../lib/cms";
import Pagination from "../../components/pagination";

type Props = {
  params: Promise<{ id: string }>;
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
  const { id } = await params;
  const author = await getAuthorById(id);
  if (!author)
    return { title: "Penulis Tidak Ditemukan", robots: { index: false, follow: false } };
  const description = `Daftar artikel oleh ${author.fullName} di Lensa Harian.`;
  return {
    title: `Penulis: ${author.fullName}`,
    description,
    alternates: { canonical: `/penulis/${id}` },
    openGraph: {
      title: `Penulis: ${author.fullName} - Lensa Harian`,
      description,
      url: `/penulis/${id}`
    },
    twitter: { card: "summary", title: `Penulis: ${author.fullName}`, description }
  };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);

  const [author, result] = await Promise.all([
    getAuthorById(id),
    getArticlesByAuthorIdPaginated(id, page, PAGE_SIZE)
  ]);

  if (!author) notFound();

  const { articles, total, totalPages } = result;

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Penulis</p>
        <h1>{author.fullName}</h1>
        <p>{total} artikel diterbitkan.</p>
      </section>

      <div className="latest-list">
        {articles.length === 0 ? (
          <div className="empty-state">Belum ada artikel dari penulis ini.</div>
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
        <Pagination currentPage={page} totalPages={totalPages} baseUrl={`/penulis/${id}`} />
      )}
    </main>
  );
}
