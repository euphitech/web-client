"use client";

import { useMemo } from "react";

type Logo = {
  label: string;
  imageUrl: string;
  href?: string;
};

type Props = {
  logos: Logo[];
  scrollSeconds?: number;
};

export default function HomepageLogoCarousel({ logos, scrollSeconds }: Props) {
  const safe = useMemo(() => logos.filter((l) => l.imageUrl), [logos]);
  if (!safe.length) return null;

  return (
    <section className="home-logo-row" aria-label="Logo carousel">
      <div
        className="home-logo-marquee"
        style={
          scrollSeconds
            ? ({
                ["--logo-scroll-duration" as never]: `${scrollSeconds}s`
              } as React.CSSProperties)
            : undefined
        }
      >
        <div className="home-logo-marquee-inner" aria-hidden="true">
          <div className="home-logo-group">
            {safe.map((logo, i) => (
              <a
                key={`${logo.imageUrl}-${i}`}
                className="home-logo-item"
                href={logo.href ?? "#"}
                aria-label={logo.label}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.imageUrl} alt="" loading={i < 6 ? "eager" : "lazy"} />
              </a>
            ))}
          </div>
          <div className="home-logo-group" aria-hidden="true">
            {safe.map((logo, i) => (
              <a
                key={`${logo.imageUrl}-dup-${i}`}
                className="home-logo-item"
                href={logo.href ?? "#"}
                aria-label={logo.label}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.imageUrl} alt="" loading="lazy" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

