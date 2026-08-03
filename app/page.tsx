import type { Metadata } from "next";
import {
  getArticlesPaginated,
  getHomepageImsakiyah,
  getHomepageCarouselConfig,
  getHomepageLogosConfig,
  getPublishedBackstageVideos
} from "../lib/cms";
import { buildCanonical, getDefaultOgImage } from "../lib/seo";
import { PLACEHOLDER_VIDEO_SESSIONS } from "./components/home-video-carousel";
import HomeView from "./components/home-view";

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
    <HomeView
      homepageCarousel={homepageCarousel}
      homepageLogos={homepageLogos}
      headline={headline}
      secondary={secondary}
      artikelHeadline={artikelHeadline}
      artikelSide={artikelSide}
      videoSessions={videoSessions}
      acaraHeadline={acaraHeadline}
      acaraSide={acaraSide}
      imsakiyah={imsakiyah}
      websiteSchema={websiteSchema}
      itemListSchema={itemListSchema}
    />
  );
}
