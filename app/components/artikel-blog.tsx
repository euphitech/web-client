"use client";

import Link from "next/link";
import { Article } from "../../lib/cms";

type Props = {
  headline: Article | null;
  side: Article[];
};

function formatArtikelMetaDate(date: string) {
  return new Date(date)
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();
}

function formatHeadlineTitle(title: string) {
  const keywords = [
    "Yellow claw",
    "Yellow Claw",
    "Danilla",
    "Jirapah",
    "Putra Timur",
    "Baskara Putra",
    "Baskara",
  ];
  let formatted: React.ReactNode[] = [title];

  for (const keyword of keywords) {
    const nextFormatted: React.ReactNode[] = [];
    for (const item of formatted) {
      if (typeof item === "string") {
        const parts = item.split(new RegExp(`(${keyword})`, "gi"));
        nextFormatted.push(
          ...parts.map((part, index) =>
            part.toLowerCase() === keyword.toLowerCase() ? (
              <span key={index} style={{ color: "#ffcc00" }}>
                {part}
              </span>
            ) : (
              part
            ),
          ),
        );
      } else {
        nextFormatted.push(item);
      }
    }
    formatted = nextFormatted;
  }
  return formatted;
}

export default function ArtikelBlog({ headline, side }: Props) {
  return (
    <section className="artikel-block" aria-label="Artikel section">
      <div className="artikel-head">
        <Link href="/section/artikel" className="artikel-head-title">
          Artikel{" "}
          <span className="artikel-head-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>

      <div className="artikel-grid">
        <div className="artikel-main-column">
          <div className="artikel-column-kicker">Most read</div>
          {headline ? (
            <Link href={`/berita/${headline.slug}`} className="artikel-main">
              <div className="artikel-sparkle-wrapper">
                <img
                  className="home-top-logo-image-article"
                  src="/logos/ICON EUPHIVERS.png"
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  decoding="async"
                />
              </div>

              {headline.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="artikel-main-image"
                  src={headline.coverImageUrl}
                  alt=""
                  loading="lazy"
                />
              ) : (
                <div className="artikel-main-image placeholder" aria-hidden />
              )}
              <div className="artikel-main-overlay" aria-hidden="true" />
              <div className="artikel-main-body">
                <h3>{formatHeadlineTitle(headline.title)}</h3>
              </div>
            </Link>
          ) : null}
        </div>

        <div className="artikel-side-column">
          <div className="artikel-column-kicker">Other deep dive content</div>
          <div className="artikel-side-list">
            {side.slice(0, 3).map((a) => (
              <Link
                key={a.id}
                href={`/berita/${a.slug}`}
                className="artikel-side-item"
              >
                {a.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="artikel-side-thumb"
                    src={a.coverImageUrl}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <div className="artikel-side-thumb placeholder" aria-hidden />
                )}
                <div className="artikel-side-body">
                  <h3 className="artikel-side-title">
                    {formatHeadlineTitle(a.title)}
                  </h3>
                  <div className="artikel-side-meta">
                    <span className="artikel-side-author">{a.author}</span>
                    <span className="artikel-side-date">
                      {formatArtikelMetaDate(a.publishedAt)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Link href="/section/artikel" className="artikel-side-link">
            Lihat semua artikel
          </Link>
        </div>
      </div>
    </section>
  );
}
