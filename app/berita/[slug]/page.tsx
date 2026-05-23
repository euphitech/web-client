import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getRelatedArticlesByCategorySlug
} from "../../../lib/cms";
import { buildCanonical, getDefaultOgImage } from "../../../lib/seo";
import ShareButtons from "../../components/share-buttons";
import Comments from "./comments";
import BookmarkToggle from "./bookmark-toggle";
import TrackView from "./track-view";

type Props = {
  params: Promise<{ slug: string }>;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function readingMinutes(content: string) {
  const plain = content.replace(/<[^>]+>/g, " ");
  const words = plain.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Berita Tidak Ditemukan",
      robots: { index: false, follow: false }
    };
  }

  const canonical = `/berita/${article.slug}`;
  const image = article.coverImageUrl ?? getDefaultOgImage();

  return {
    title: article.title,
    description: article.excerpt,
    keywords: [article.category, ...article.tags, "berita", "lensa harian"],
    alternates: {
      canonical
    },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category,
      tags: article.tags,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: article.title
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [image]
    }
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = await getRelatedArticlesByCategorySlug(
    article.categorySlug ?? null,
    article.id,
    4
  );

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: {
      "@type": "Person",
      name: article.author
    },
    publisher: {
      "@type": "Organization",
      name: "Lensa Harian"
    },
    image: [article.coverImageUrl ?? getDefaultOgImage()],
    mainEntityOfPage: buildCanonical(`/berita/${article.slug}`),
    articleSection: article.category,
    keywords: article.tags.join(", ")
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: buildCanonical("/")
      },
      {
        "@type": "ListItem",
        position: 2,
        name: article.category,
        item: article.categorySlug ? buildCanonical(`/kategori/${article.categorySlug}`) : buildCanonical("/")
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: buildCanonical(`/berita/${article.slug}`)
      }
    ]
  };

  return (
    <main className="container detail-wrap page-shell">
      <TrackView
        slug={article.slug}
        title={article.title}
        coverImageUrl={article.coverImageUrl}
        publishedAt={article.publishedAt}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <Link href="/" className="back-link">
        Kembali ke beranda
      </Link>

      <header className="detail-header">
        <h1 className="detail-title">{article.title}</h1>
        <div className="meta-line">
          {article.authorId ? (
            <Link href={`/penulis/${article.authorId}`} className="author-link">
              {article.author}
            </Link>
          ) : (
            <span>{article.author}</span>
          )}
          <span>•</span>
          <span>{formatDate(article.publishedAt)}</span>
          <span>•</span>
          <span>{readingMinutes(article.content)} menit baca</span>
          {article.categorySlug ? (
            <Link className="meta-badge" href={`/kategori/${article.categorySlug}`}>
              {article.category}
            </Link>
          ) : null}
        </div>
        <div className="detail-actions">
          <BookmarkToggle slug={article.slug} title={article.title} coverImageUrl={article.coverImageUrl} />
        </div>
        <ShareButtons
          title={article.title}
          url={`/berita/${article.slug}`}
          description={article.excerpt}
        />
      </header>

      {article.coverImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="detail-cover" src={article.coverImageUrl} alt={article.title} />
      ) : null}

      <article
        className="detail-body rich-article"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
      {article.tags.length > 0 ? (
        <div className="tag-row">
          {article.tags.map((tag, i) => {
            const tagSlug = article.tagSlugs[i] ?? tag.toLowerCase().replace(/\s+/g, "-");
            return (
              <Link key={tag} href={`/tag/${tagSlug}`} className="meta-badge tag-link">
                #{tag}
              </Link>
            );
          })}
        </div>
      ) : null}

      <Comments slug={article.slug} />

      {related.length > 0 ? (
        <section className="related-section">
          <h2>Berita Terkait</h2>
          <div className="related-grid">
            {related.map((r) => (
              <Link key={r.id} href={`/berita/${r.slug}`} className="story-card">
                {r.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="card-image" src={r.coverImageUrl} alt={r.title} loading="lazy" />
                ) : null}
                <div className="card-content">
                  <h3 className="card-title">{r.title}</h3>
                  <p className="card-excerpt">{r.excerpt}</p>
                  <div className="meta-line">
                    <span>{formatDate(r.publishedAt)}</span>
                    {r.categorySlug ? <span className="meta-badge">{r.category}</span> : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
