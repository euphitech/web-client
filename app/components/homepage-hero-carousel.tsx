"use client";

import { useMemo } from "react";

type Slide = {
  title: string;
  subtitle?: string;
  imageUrl: string;
  href?: string;
};

type Props = {
  slides: Slide[];
};

export default function HomepageHeroCarousel({ slides }: Props) {
  const safeSlides = useMemo(() => slides.filter((s) => s.imageUrl), [slides]);

  if (!safeSlides.length) return null;
  // Duplicate track for seamless scrolling loop.
  const loopSlides = safeSlides.length >= 3 ? [...safeSlides, ...safeSlides] : [...safeSlides, ...safeSlides, ...safeSlides];

  return (
    <section className="home-hero" aria-label="Homepage carousel">
      <div className="home-hero-track" aria-hidden="true">
        {loopSlides.map((s, i) => {
          const href = s.href ?? "#";
          const label = s.title || `Slide ${i + 1}`;
          return (
            <a key={`${s.imageUrl}-${i}`} className="home-hero-tile" href={href} aria-label={label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="home-hero-tile-image" src={s.imageUrl} alt="" loading={i < 3 ? "eager" : "lazy"} />
            </a>
          );
        })}
      </div>
    </section>
  );
}

