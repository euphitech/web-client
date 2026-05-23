import type { Metadata } from "next";
import Link from "next/link";
import {
  getArticlesPaginated,
  getHomepageImsakiyah,
  getHomepageCarouselConfig,
  getHomepageLogosConfig,
  getPublishedBackstageVideos
} from "../lib/cms";
import { buildCanonical, getDefaultOgImage } from "../lib/seo";
import HomepageSections from "./components/homepage-sections";
import HomepageLogoCarousel from "./components/homepage-logo-carousel";
import HomepagePeekCarousel from "./components/homepage-peek-carousel";
import HomeVideoCarousel, { PLACEHOLDER_VIDEO_SESSIONS } from "./components/home-video-carousel";

export const metadata: Metadata = {
  title: "Berita Terkini Hari Ini",
  description: "Baca berita terkini Indonesia dari kategori teknologi, bisnis, nasional, dan gaya hidup.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Lensa Harian - Berita Terkini Hari Ini",
    description: "Baca berita terkini Indonesia dari kategori teknologi, bisnis, nasional, dan gaya hidup.",
    url: "/",
    images: [getDefaultOgImage()]
  },
  twitter: {
    card: "summary_large_image",
    title: "Lensa Harian - Berita Terkini Hari Ini",
    description: "Baca berita terkini Indonesia dari kategori teknologi, bisnis, nasional, dan gaya hidup.",
    images: [getDefaultOgImage()]
  }
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function formatTerkiniMetaDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatEventDateRange(startAt?: string | null, endAt?: string | null) {
  if (!startAt) return null;
  const start = formatDate(startAt);
  if (!endAt) return start;
  const end = formatDate(endAt);
  return start === end ? start : `${start} - ${end}`;
}

function readingMinutes(content: string) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

function formatDayDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

type HomeProps = { searchParams: Promise<{ page?: string }> };

export default async function HomePage({ searchParams }: HomeProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
  const pageSize = 20;

  const [result, imsakiyah, homepageCarousel, homepageLogos, backstageVideos] = await Promise.all([
    getArticlesPaginated(page, pageSize),
    getHomepageImsakiyah(),
    getHomepageCarouselConfig(),
    getHomepageLogosConfig(),
    getPublishedBackstageVideos()
  ]);
  const { articles } = result;
  const [headline, ...otherStories] = articles;
  const secondary = otherStories.slice(0, 2);
  const typedStories = otherStories;
  const artikelPreferred = typedStories.filter((story) => story.contentType === "artikel");
  const artikelPool = [
    ...artikelPreferred,
    ...typedStories.filter((story) => !artikelPreferred.some((item) => item.id === story.id))
  ];
  const artikelHeadline = artikelPool[0] ?? null;
  const artikelSide = artikelPool.slice(1, 4);
  const acaraStories = articles
    .filter((story) => story.contentType === "acara")
    .sort((a, b) => {
      const priorityDiff = (b.eventPriority ?? 0) - (a.eventPriority ?? 0);
      if (priorityDiff !== 0) return priorityDiff;

      const aStart = a.eventStartAt ? new Date(a.eventStartAt).getTime() : Number.POSITIVE_INFINITY;
      const bStart = b.eventStartAt ? new Date(b.eventStartAt).getTime() : Number.POSITIVE_INFINITY;
      if (aStart !== bStart) return aStart - bStart;

      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  const acaraHeadline = acaraStories[0] ?? null;
  const acaraSide = acaraStories.slice(1, 1 + 4);
  const placeholderThumb =
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80";
  const videoSessions =
    backstageVideos.length > 0
      ? backstageVideos.map((video) => ({
          id: video.id,
          title: video.artistName,
          kicker: video.kicker,
          description: video.description,
          seriesLabel: video.seriesLabel,
          imageUrl: video.thumbnailUrl || placeholderThumb,
          href: `/video/${video.slug}`
        }))
      : PLACEHOLDER_VIDEO_SESSIONS;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Lensa Harian",
    url: buildCanonical("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: `${buildCanonical("/cari")}?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: articles.slice(0, 10).map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: buildCanonical(`/berita/${article.slug}`),
      name: article.title
    }))
  };

  return (
    <main className="container page-shell pdf-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      <section className="home-top">
        <div className="home-top-logo" aria-label="Euphiverse mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="home-top-logo-image"
            src="/logos/ICON EUPHIVERS.png"
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
          />
        </div>

        {homepageCarousel.enabled && homepageCarousel.items.length ? (
          <HomepagePeekCarousel
            slides={homepageCarousel.items.map((s) => ({
              title: s.title,
              imageUrl: s.imageUrl,
              href: s.href
            }))}
          />
        ) : null}

        {homepageLogos.enabled && homepageLogos.items.length ? (
          <HomepageLogoCarousel
            logos={homepageLogos.items.map((l) => ({
              label: l.label,
              imageUrl: l.imageUrl,
              href: l.href
            }))}
            scrollSeconds={homepageLogos.scrollSeconds}
          />
        ) : null}
      </section>

      <div className="pdf-home-grid">
        <div className="pdf-home-main">
          <section className="terkini-block" aria-label="Berita terkini">
            <div className="terkini-head">
              <Link href="/section/terkini" className="terkini-head-title">
                Terkini <span className="terkini-head-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            {headline ? (
              <div className="terkini-grid">
                <Link className="terkini-main" href={`/berita/${headline.slug}`}>
                  {headline.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="terkini-main-image" src={headline.coverImageUrl} alt="" loading="eager" />
                  ) : (
                    <div className="terkini-main-image placeholder" aria-hidden />
                  )}
                  <div className="terkini-main-overlay" aria-hidden="true" />
                  <div className="terkini-main-body">
                    <p className="terkini-main-kicker">{headline.category || "News"}</p>
                    <h2 className="terkini-main-title">{headline.title}</h2>
                  </div>
                </Link>

                <div className="terkini-side">
                  {secondary.slice(0, 2).map((a) => (
                    <Link key={a.id} href={`/berita/${a.slug}`} className="terkini-side-item">
                      <p className="terkini-item-kicker">{a.category || "News"}</p>
                      <div className="terkini-side-row" aria-label={a.title}>
                        {a.coverImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img className="terkini-side-thumb" src={a.coverImageUrl} alt="" loading="lazy" />
                        ) : (
                          <div className="terkini-side-thumb placeholder" aria-hidden />
                        )}
                        <div className="terkini-side-body">
                          <h3 className="terkini-side-title">{a.title}</h3>
                          <p className="terkini-side-meta">
                            <em>
                              {a.author} {formatTerkiniMetaDate(a.publishedAt)}
                            </em>
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="home-wide-image" aria-label="Homepage banner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=2400&q=80"
              alt=""
              loading="lazy"
            />
          </section>

          <section className="artikel-block" aria-label="Artikel section">
            <div className="artikel-head">
              <Link href="/section/artikel" className="artikel-head-title">
                Artikel <span className="artikel-head-arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="artikel-grid">
              {artikelHeadline ? (
                <Link href={`/berita/${artikelHeadline.slug}`} className="artikel-main">
                  <div className="artikel-main-kicker">Most read</div>
                  {artikelHeadline.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="artikel-main-image" src={artikelHeadline.coverImageUrl} alt="" loading="lazy" />
                  ) : (
                    <div className="artikel-main-image placeholder" aria-hidden />
                  )}
                  <div className="artikel-main-overlay" aria-hidden="true" />
                  <div className="artikel-main-body">
                    <h3>{artikelHeadline.title}</h3>
                  </div>
                </Link>
              ) : null}

              <div className="artikel-side">
                <div className="artikel-side-kicker">Other deep dive content</div>
                <div className="artikel-side-list">
                  {artikelSide.map((a) => (
                    <Link key={a.id} href={`/berita/${a.slug}`} className="artikel-side-item">
                      {a.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="artikel-side-thumb" src={a.coverImageUrl} alt="" loading="lazy" />
                      ) : (
                        <div className="artikel-side-thumb placeholder" aria-hidden />
                      )}
                      <div className="artikel-side-body">
                        <div className="artikel-side-title">{a.title}</div>
                        <div className="artikel-side-meta">
                          {a.author} <span aria-hidden="true">·</span> {formatDate(a.publishedAt)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/" className="artikel-side-link">
                  Lihat semua artikel
                </Link>
              </div>
            </div>
          </section>

          <section className="home-video-showcase" aria-label="Video section">
            <div className="home-video-head">
              Video <span className="home-video-head-arrow" aria-hidden="true">→</span>
            </div>

            <HomeVideoCarousel videos={videoSessions} />

            <a href="/" className="home-video-more">
              more views....
            </a>
          </section>

          {acaraHeadline ? (
            <section className="home-events-showcase" aria-label="Acara section">
              <Link href="/section/acara" className="home-events-head">
                Acara <span className="home-events-head-arrow" aria-hidden="true">→</span>
              </Link>

              <div className="home-events-grid">
                <Link href={`/berita/${acaraHeadline.slug}`} className="home-events-main">
                  <div className="home-events-main-kicker">News</div>
                  {acaraHeadline.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="home-events-main-image" src={acaraHeadline.coverImageUrl} alt="" loading="lazy" />
                  ) : (
                    <div className="home-events-main-image placeholder" aria-hidden />
                  )}
                  <div className="home-events-main-body">
                    <h3 className="home-events-main-title">{acaraHeadline.title}</h3>
                    {formatEventDateRange(acaraHeadline.eventStartAt, acaraHeadline.eventEndAt) ? (
                      <p className="home-events-main-meta">
                        {formatEventDateRange(acaraHeadline.eventStartAt, acaraHeadline.eventEndAt)}
                        {acaraHeadline.eventLocation ? ` · ${acaraHeadline.eventLocation}` : ""}
                      </p>
                    ) : null}
                    <p className="home-events-main-excerpt">{acaraHeadline.excerpt}</p>
                  </div>
                </Link>

                <div className="home-events-side">
                  {acaraSide.map((event) => (
                    <Link key={event.id} href={`/berita/${event.slug}`} className="home-events-side-item">
                      <div className="home-events-side-date">
                        📅 {formatEventDateRange(event.eventStartAt, event.eventEndAt) ?? formatDate(event.publishedAt)}
                      </div>
                      <div className="home-events-side-title">{event.title}</div>
                      <div className="home-events-side-location">
                        {event.eventLocation || event.category || "Lokasi menyusul"}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {imsakiyah ? (
        <section className="imsak-card-home">
          <div className="imsak-card-head">
            <h3>{imsakiyah.title}</h3>
            <p>
              {formatDayDate(imsakiyah.today.scheduleDate)} | {imsakiyah.cityName}
            </p>
          </div>

          <div className="imsak-mini-grid">
            <div className="imsak-mini-item">
              <span>Imsak</span>
              <strong>{imsakiyah.today.imsak}</strong>
            </div>
            <div className="imsak-mini-item">
              <span>Subuh</span>
              <strong>{imsakiyah.today.subuh}</strong>
            </div>
            <div className="imsak-mini-item">
              <span>Terbit</span>
              <strong>{imsakiyah.today.terbit}</strong>
            </div>
            <div className="imsak-mini-item">
              <span>Dhuha</span>
              <strong>{imsakiyah.today.dhuha}</strong>
            </div>
            <div className="imsak-mini-item">
              <span>Maghrib</span>
              <strong>{imsakiyah.today.maghrib}</strong>
            </div>
            <div className="imsak-mini-item">
              <span>Isya</span>
              <strong>{imsakiyah.today.isya}</strong>
            </div>
          </div>

          <div className="imsak-card-actions">
            <small>Sumber: {imsakiyah.source}</small>
            <Link href={`/jadwal-imsakiyah?city=${imsakiyah.citySlug}`} className="imsak-card-link">
              Lihat Jadwal Lengkap
            </Link>
          </div>
        </section>
      ) : null}
    </main>
  );
}
