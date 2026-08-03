"use client";

import { useEffect, useRef, type PointerEventHandler } from "react";

export type VideoSession = {
  id: string;
  title: string;
  kicker: string;
  imageUrl: string;
  description?: string;
  seriesLabel?: string;
  href?: string;
  isPlaceholder?: boolean;
};

const DEFAULT_FOOTER_TEXT =
  "Euphiverse Backstage Session adalah sesi wawancara eksklusif bersama artis sesaat setelah mereka turun panggung, membahas pengalaman dan cerita di balik layar.";

const PLACEHOLDER_THUMBS = [
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
];

export const PLACEHOLDER_VIDEO_SESSIONS: VideoSession[] = Array.from(
  { length: 5 },
  (_, i) => ({
    id: `placeholder-${i + 1}`,
    title: i === 0 ? "Danilla Riyadi" : "Segera hadir",
    kicker: "Interview with",
    description: DEFAULT_FOOTER_TEXT,
    imageUrl: PLACEHOLDER_THUMBS[i],
    isPlaceholder: true,
  }),
);

type Props = {
  videos: VideoSession[];
  autoSpeed?: number;
  resumeDelayMs?: number;
};

function CardStarIcon() {
  return (
    <svg
      className="home-video-card-star"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M12 2.8 13.6 8.4 19.2 10 13.6 11.6 12 17.2 10.4 11.6 4.8 10 10.4 8.4 12 2.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VideoCardContent({ video }: { video: VideoSession }) {
  const footerText = video.description?.trim() || DEFAULT_FOOTER_TEXT;

  return (
    <>
      <div className="home-video-card-media">
        <img
          className="home-video-card-image"
          src={video.imageUrl}
          alt={video.isPlaceholder ? "Placeholder video" : video.title}
          loading="lazy"
          draggable={false}
        />

        <div className="home-video-card-media-shade" aria-hidden="true" />

        <img
          src="/logos/ICON EUPHIVERS.png"
          alt=""
          className="home-video-card-star"
          loading="lazy"
        />

        <div className="home-video-play" aria-hidden="true" />
        <div className="home-video-card-meta">
          <p className="home-video-card-kicker">{video.kicker}</p>
          <h3 className="home-video-card-title">{video.title}</h3>
        </div>
      </div>

      <div className="home-video-card-footer">
        <div className="home-video-card-footer-logo-wrapper">
          <img
            src="/logos/LOGO BACKSTAGE SESSION.png"
            alt=""
            className="home-video-card-footer-logo-text"
            loading="lazy"
          />
        </div>

        <p className="home-video-card-desc">{footerText}</p>
      </div>
    </>
  );
}

function VideoCard({
  video,
  wasDragged,
}: {
  video: VideoSession;
  wasDragged: () => boolean;
}) {
  const className = video.isPlaceholder
    ? "home-video-card home-video-card--placeholder"
    : "home-video-card";

  const handleClick = () => {
    if (
      wasDragged() ||
      video.isPlaceholder ||
      !video.href ||
      video.href === "#"
    )
      return;
    window.location.assign(video.href);
  };

  return (
    <div
      className={className}
      role={video.isPlaceholder ? undefined : "link"}
      tabIndex={video.isPlaceholder ? undefined : 0}
      aria-label={
        video.isPlaceholder ? undefined : `${video.kicker} ${video.title}`
      }
      onClick={handleClick}
      onKeyDown={(event) => {
        if (video.isPlaceholder || !video.href || video.href === "#") return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.location.assign(video.href);
        }
      }}
    >
      <VideoCardContent video={video} />
    </div>
  );
}

export default function HomeVideoCarousel({
  videos,
  autoSpeed = 0.65,
  resumeDelayMs = 1400,
}: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pauseRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef({
    active: false,
    dragged: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });

  const clearResumeTimer = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  };

  const pauseAuto = () => {
    clearResumeTimer();
    pauseRef.current = true;
  };

  const resumeAutoSoon = () => {
    clearResumeTimer();
    resumeTimerRef.current = setTimeout(() => {
      pauseRef.current = false;
    }, resumeDelayMs);
  };

  useEffect(() => {
    if (videos.length <= 1) return;
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsedFrames = (now - previous) / 16.67;
      previous = now;
      if (!pauseRef.current) {
        track.scrollLeft += autoSpeed * elapsedFrames;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (maxScroll > 0 && track.scrollLeft >= maxScroll) {
          track.scrollLeft = 0;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSpeed, videos.length]);

  useEffect(() => () => clearResumeTimer(), []);

  const onPointerDown: PointerEventHandler<HTMLDivElement> = (event) => {
    const track = trackRef.current;
    if (!track) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    pauseAuto();
    dragRef.current.active = true;
    dragRef.current.dragged = false;
    dragRef.current.pointerId = event.pointerId;
    dragRef.current.startX = event.clientX;
    dragRef.current.startScrollLeft = track.scrollLeft;

    track.setPointerCapture(event.pointerId);
  };

  const onPointerMove: PointerEventHandler<HTMLDivElement> = (event) => {
    const track = trackRef.current;
    if (
      !track ||
      !dragRef.current.active ||
      dragRef.current.pointerId !== event.pointerId
    )
      return;

    const deltaX = event.clientX - dragRef.current.startX;
    if (Math.abs(deltaX) > 4) {
      dragRef.current.dragged = true;
      event.preventDefault();
    }

    track.scrollLeft = dragRef.current.startScrollLeft - deltaX;
  };

  const onPointerUp: PointerEventHandler<HTMLDivElement> = (event) => {
    const track = trackRef.current;
    if (!track || dragRef.current.pointerId !== event.pointerId) return;

    dragRef.current.active = false;
    dragRef.current.pointerId = -1;

    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }

    resumeAutoSoon();

    window.setTimeout(() => {
      dragRef.current.dragged = false;
    }, 80);
  };

  const wasDragged = () => dragRef.current.dragged;

  if (!videos.length) return null;

  return (
    <div className="home-video-strip">
      <div className="home-video-fade left" aria-hidden="true" />
      <div
        ref={trackRef}
        className="home-video-track home-video-track--interactive"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDragStart={(e) => e.preventDefault()}
        onMouseEnter={pauseAuto}
        onMouseLeave={resumeAutoSoon}
        onTouchStart={pauseAuto}
        onTouchEnd={resumeAutoSoon}
        onWheel={() => {
          pauseAuto();
          resumeAutoSoon();
        }}
        aria-label="Video cards carousel"
      >
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} wasDragged={wasDragged} />
        ))}
      </div>
      <div className="home-video-fade right" aria-hidden="true" />
    </div>
  );
}
