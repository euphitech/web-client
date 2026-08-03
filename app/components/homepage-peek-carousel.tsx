"use client";

import { useEffect, useMemo, useState } from "react";

type Slide = {
  title: string;
  imageUrl: string;
  href?: string;
};

type Props = {
  slides: Slide[];
  intervalMs?: number;
};

export default function HomepagePeekCarousel({ slides, intervalMs = 3000 }: Props) {
  const safe = useMemo(() => slides.filter((s) => s.imageUrl), [slides]);
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (safe.length <= 1 || isHovered) return;
    const t = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safe.length);
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs, safe.length, isHovered]);

  if (!safe.length) return null;

  const getSlideClass = (i: number) => {
    const len = safe.length;
    const activeIdx = index % len;

    if (i === activeIdx) {
      return "peek-slide center";
    }

    const prevIdx = (activeIdx - 1 + len) % len;
    if (i === prevIdx) {
      return "peek-slide side left";
    }

    const nextIdx = (activeIdx + 1) % len;
    if (i === nextIdx) {
      return "peek-slide side right";
    }

    const diff = (i - activeIdx + len) % len;
    if (diff > len / 2) {
      return "peek-slide hidden-left";
    } else {
      return "peek-slide hidden-right";
    }
  };

  return (
    <section
      className="peek-carousel"
      aria-label="Featured carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {safe.map((slide, i) => (
        <a
          key={slide.imageUrl + "-" + i}
          className={getSlideClass(i)}
          href={slide.href ?? "#"}
          aria-label={slide.title || "Slide"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slide.imageUrl} alt="" loading="eager" />
        </a>
      ))}
    </section>
  );
}
