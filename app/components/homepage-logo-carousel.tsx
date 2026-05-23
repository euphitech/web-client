"use client";

import { useEffect, useMemo, useRef } from "react";

type Logo = {
  label: string;
  imageUrl: string;
  href?: string;
};

type Props = {
  logos: Logo[];
  scrollSeconds?: number;
};

const MIN_VISIBLE = 8;

function expandLogos(logos: Logo[]) {
  if (logos.length >= MIN_VISIBLE) return logos;
  const expanded: Logo[] = [];
  while (expanded.length < MIN_VISIBLE) {
    expanded.push(...logos);
  }
  return expanded.slice(0, MIN_VISIBLE);
}

export default function HomepageLogoCarousel({ logos, scrollSeconds = 28 }: Props) {
  const safe = useMemo(() => logos.filter((l) => l.imageUrl), [logos]);
  const displayLogos = useMemo(() => expandLogos(safe), [safe]);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    const setEl = setRef.current;
    if (!marquee || !setEl || !displayLogos.length) return;

    const applyCenterOffset = () => {
      const setWidth = setEl.offsetWidth;
      if (!setWidth) return;
      const start = window.innerWidth / 2 - setWidth / 2;
      marquee.style.setProperty("--logo-start", `${start}px`);
      marquee.style.setProperty("--logo-loop-width", `${setWidth}px`);
    };

    applyCenterOffset();

    const observer = new ResizeObserver(applyCenterOffset);
    observer.observe(setEl);
    window.addEventListener("resize", applyCenterOffset);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", applyCenterOffset);
    };
  }, [displayLogos]);

  if (!safe.length) return null;

  const duration = Math.max(12, scrollSeconds);

  const renderLogo = (logo: Logo, key: string, eager?: boolean) => {
    const img = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logo.imageUrl} alt="" loading={eager ? "eager" : "lazy"} draggable={false} />
    );

    if (logo.href && logo.href !== "#") {
      return (
        <a key={key} className="home-logo-item" href={logo.href} aria-label={logo.label}>
          {img}
        </a>
      );
    }

    return (
      <span key={key} className="home-logo-item" aria-label={logo.label}>
        {img}
      </span>
    );
  };

  return (
    <section className="home-logo-row" aria-label="Logo carousel">
      <div
        className="home-logo-marquee"
        style={{ ["--logo-scroll-duration" as string]: `${duration}s` }}
      >
        <div ref={marqueeRef} className="home-logo-marquee-inner">
          <div ref={setRef} className="home-logo-set">
            {displayLogos.map((logo, i) => renderLogo(logo, `${logo.imageUrl}-${i}`, i < 6))}
          </div>
          <div className="home-logo-set" aria-hidden="true">
            {displayLogos.map((logo, i) => renderLogo(logo, `${logo.imageUrl}-dup-${i}`))}
          </div>
        </div>
      </div>
    </section>
  );
}
