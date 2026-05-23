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

  useEffect(() => {
    if (safe.length <= 1) return;
    const t = window.setInterval(() => setIndex((prev) => (prev + 1) % safe.length), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs, safe.length]);

  if (!safe.length) return null;

  const current = safe[index % safe.length];
  const prev = safe[(index - 1 + safe.length) % safe.length];
  const next = safe[(index + 1) % safe.length];

  return (
    <section className="peek-carousel" aria-label="Featured carousel">
      <a className="peek-slide side left" href={prev.href ?? "#"} aria-label={prev.title || "Previous slide"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={prev.imageUrl} alt="" loading="eager" />
      </a>

      <a className="peek-slide center" href={current.href ?? "#"} aria-label={current.title || "Current slide"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.imageUrl} alt="" loading="eager" />
      </a>

      <a className="peek-slide side right" href={next.href ?? "#"} aria-label={next.title || "Next slide"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={next.imageUrl} alt="" loading="eager" />
      </a>
    </section>
  );
}

