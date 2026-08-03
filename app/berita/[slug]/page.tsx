import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getRelatedArticlesByCategorySlug,
} from "../../../lib/cms";
import { buildCanonical, getDefaultOgImage } from "../../../lib/seo";
import Comments from "./comments";
import TrackView from "./track-view";

type Props = {
  params: Promise<{ slug: string }>;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Berita Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/berita/${article.slug}`;
  const image = article.coverImageUrl ?? getDefaultOgImage();

  return {
    title: article.title,
    description: article.excerpt,
    keywords: [article.category, ...article.tags, "berita", "lensa harian"],
    alternates: {
      canonical,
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
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [image],
    },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = await getRelatedArticlesByCategorySlug(
    article.categorySlug ?? null,
    article.id,
    4,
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
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Lensa Harian",
    },
    image: [article.coverImageUrl ?? getDefaultOgImage()],
    mainEntityOfPage: buildCanonical(`/berita/${article.slug}`),
    articleSection: article.category,
    keywords: article.tags.join(", "),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: buildCanonical("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: article.category,
        item: article.categorySlug
          ? buildCanonical(`/kategori/${article.categorySlug}`)
          : buildCanonical("/"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: buildCanonical(`/berita/${article.slug}`),
      },
    ],
  };

  return (
    <main className="container detail-wrap page-shell">
      <TrackView
        slug={article.slug}
        title={article.title}
        coverImageUrl={article.coverImageUrl}
        publishedAt={article.publishedAt}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="detail-header">
        <div className="detail-kicker">{article.category}</div>
        <h1 className="detail-title">{article.title}</h1>
        <div className="meta-line">
          <span className="meta-author">{article.author}</span>
          <span className="meta-author">{formatDate(article.publishedAt)}</span>
        </div>
      </header>

      {article.coverImageUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="detail-cover"
            src={article.coverImageUrl}
            alt={article.title}
          />
          <div className="detail-cover-caption">
            Source: Instagram/@yellowclaw
          </div>
        </>
      ) : null}

      <article
        className="detail-body rich-article"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
      {article.tags.length > 0 ? (
        <div className="tag-row">
          {article.tags.map((tag, i) => {
            const tagSlug =
              article.tagSlugs[i] ?? tag.toLowerCase().replace(/\s+/g, "-");
            return (
              <Link
                key={tag}
                href={`/tag/${tagSlug}`}
                className="meta-badge tag-link"
              >
                #{tag}
              </Link>
            );
          })}
        </div>
      ) : null}

      <Comments slug={article.slug} />

      {related.length > 0 ? (
        <section className="related-section">
          <h2>Artikel Terkait</h2>
          <div className="related-grid">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/berita/${r.slug}`}
                className="story-card"
              >
                {r.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="card-image"
                    src={r.coverImageUrl}
                    alt={r.title}
                    loading="lazy"
                  />
                ) : null}
                <div className="card-content">
                  <div className="related-card-kicker">{r.category}</div>
                  <h3 className="card-title">{r.title}</h3>
                  <div className="meta-line">
                    <span className="meta-author-article">{r.author}</span>
                    <span className="meta-author-article">
                      {formatDate(r.publishedAt)}
                    </span>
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
