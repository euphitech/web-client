import Link from "next/link";
import {
  Article,
  HomepageImsakiyah,
  HomepageCarouselConfig,
  HomepageLogosConfig,
} from "../../lib/cms";
import HomepageLogoCarousel from "./homepage-logo-carousel";
import HomepagePeekCarousel from "./homepage-peek-carousel";
import HomeVideoCarousel, { VideoSession } from "./home-video-carousel";
import ArtikelBlog from "./artikel-blog";
import TerkiniBlog from "./terkini-blog";
import AcaraBlog from "./acara-blog";

function formatDayDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export interface HomeViewProps {
  homepageCarousel: HomepageCarouselConfig;
  homepageLogos: HomepageLogosConfig;
  headline: Article | null;
  secondary: Article[];
  artikelHeadline: Article | null;
  artikelSide: Article[];
  videoSessions: VideoSession[];
  acaraHeadline: Article | null;
  acaraSide: Article[];
  imsakiyah: HomepageImsakiyah | null;
  websiteSchema: Record<string, any>;
  itemListSchema: Record<string, any>;
}

export default function HomeView({
  homepageCarousel,
  homepageLogos,
  headline,
  secondary,
  artikelHeadline,
  artikelSide,
  videoSessions,
  acaraHeadline,
  acaraSide,
  imsakiyah,
  websiteSchema,
  itemListSchema,
}: HomeViewProps) {
  return (
    <main className="container page-shell pdf-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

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
              href: s.href,
            }))}
          />
        ) : null}

        {homepageLogos.enabled && homepageLogos.items.length ? (
          <HomepageLogoCarousel
            logos={homepageLogos.items.map((l) => ({
              label: l.label,
              imageUrl: l.imageUrl,
              href: l.href,
            }))}
            scrollSeconds={homepageLogos.scrollSeconds}
          />
        ) : null}
      </section>

      <div className="pdf-home-grid">
        <div className="pdf-home-main">
          <TerkiniBlog headline={headline} secondary={secondary} />

          <section className="home-wide-image" aria-label="Homepage banner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/uploads/banner-promo.png" alt="" loading="lazy" />
          </section>

          <ArtikelBlog headline={artikelHeadline} side={artikelSide} />

          <section className="home-video-showcase" aria-label="Video section">
            <div className="home-video-section-logo-wrapper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logos/LOGO BACKSTAGE SESSION.png"
                alt="Euphiverse Backstage Session"
                className="home-video-section-logo-text"
                loading="eager"
              />
            </div>

            <div className="home-video-head">
              Video{" "}
              <span className="home-video-head-arrow" aria-hidden="true">
                →
              </span>
            </div>

            <HomeVideoCarousel videos={videoSessions} />

            <a href="/" className="home-video-more">
              more views....
            </a>
          </section>

          <AcaraBlog headline={acaraHeadline} side={acaraSide} />
        </div>
      </div>

      {imsakiyah ? (
        <section className="imsak-card-home">
          <div className="imsak-card-head">
            <h3>{imsakiyah.title}</h3>
            <p>
              {formatDayDate(imsakiyah.today.scheduleDate)} |{" "}
              {imsakiyah.cityName}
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
            <Link
              href={`/jadwal-imsakiyah?city=${imsakiyah.citySlug}`}
              className="imsak-card-link"
            >
              Lihat Jadwal Lengkap
            </Link>
          </div>
        </section>
      ) : null}
    </main>
  );
}
