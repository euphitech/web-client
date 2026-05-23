import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBackstageVideoBySlug } from "../../../lib/cms";
import { buildCanonical } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const video = await getBackstageVideoBySlug(slug);
  if (!video) return { title: "Video tidak ditemukan" };
  return {
    title: `${video.kicker} ${video.artistName}`,
    description: video.description || `Backstage session dengan ${video.artistName}`,
    alternates: { canonical: `/video/${video.slug}` }
  };
}

export default async function BackstageVideoPage({ params }: Props) {
  const { slug } = await params;
  const video = await getBackstageVideoBySlug(slug);
  if (!video) notFound();

  const poster = video.thumbnailUrl ?? undefined;
  const isExternal = /^https?:\/\//i.test(video.videoUrl);

  return (
    <main className="container page-shell video-detail-page">
      <Link href="/" className="video-detail-back">
        ← Kembali ke beranda
      </Link>

      <div className="video-detail-stage">
        {isExternal ? (
          <iframe
            className="video-detail-embed"
            src={video.videoUrl}
            title={`${video.kicker} ${video.artistName}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            className="video-detail-player"
            controls
            playsInline
            preload="metadata"
            poster={poster}
            src={video.videoUrl}
          >
            Browser Anda tidak mendukung pemutaran video.
          </video>
        )}
      </div>

      <header className="video-detail-header">
        <p className="video-detail-kicker">{video.kicker}</p>
        <h1 className="video-detail-title">{video.artistName}</h1>
        <p className="video-detail-series">{video.seriesLabel}</p>
      </header>

      {video.description ? <p className="video-detail-description">{video.description}</p> : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: `${video.kicker} ${video.artistName}`,
            description: video.description,
            thumbnailUrl: poster ? buildCanonical(poster) : undefined,
            contentUrl: buildCanonical(video.videoUrl),
            uploadDate: video.publishedAt ?? undefined
          })
        }}
      />
    </main>
  );
}
