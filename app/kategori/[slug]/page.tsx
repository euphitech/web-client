import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticlesByCategorySlugPaginated,
  getCategories
} from "../../../lib/cms";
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
  const categories = await getCategories();
  const selected = categories.find((item) => item.slug === slug);

  if (!selected) {
    return {
      title: "Kategori Tidak Ditemukan",
      robots: { index: false, follow: false }
    };
  }

  const description =
    selected.description ?? `Baca kumpulan berita terbaru kategori ${selected.name} di Lensa Harian.`;

  return {
    title: `Kategori ${selected.name}`,
    description,
    alternates: {
      canonical: `/kategori/${selected.slug}`
    },
    openGraph: {
      title: `Kategori ${selected.name} - Lensa Harian`,
      description,
      url: `/kategori/${selected.slug}`
    },
    twitter: {
      card: "summary",
      title: `Kategori ${selected.name} - Lensa Harian`,
      description
    }
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);

  const [categories, result] = await Promise.all([
    getCategories(),
    getArticlesByCategorySlugPaginated(slug, page, PAGE_SIZE)
  ]);
  const selected = categories.find((item) => item.slug === slug);

  if (!selected) notFound();

  const { articles, totalPages } = result;
  const paginationParams: Record<string, string> = {};
  if (page > 1) paginationParams.page = String(page);

  return (
    <main className="container page-shell">
      <section className="section-header">
        <p className="crumb">Kategori</p>
        <h1>{selected.name}</h1>
        <p>{selected.description ?? `Kumpulan berita terbaru pada kategori ${selected.name}.`}</p>
      </section>

      <div className="latest-list">
        {articles.length === 0 ? (
          <div className="empty-state">Belum ada artikel terbit pada kategori ini.</div>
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
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        baseUrl={`/kategori/${slug}`}
        searchParams={paginationParams}
      />
    </main>
  );
}
