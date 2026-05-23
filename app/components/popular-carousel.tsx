"use client";

import { useEffect, useState } from "react";

type Item = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string;
};

type Props = {
  items: Item[];
};

export default function PopularCarousel({ items }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (!items.length) return null;

  const current = items[index];

  return (
    <section className="popular-carousel">
      <div className="popular-header">
        <h2>Berita Populer</h2>
        <div className="popular-dots" aria-hidden="true">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={i === index ? "dot active" : "dot"}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>

      <a href={`/berita/${current.slug}`} className="popular-slide">
        {current.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.coverImageUrl}
            alt={current.title}
            className="popular-thumb"
            loading="lazy"
          />
        ) : (
          <div className="popular-thumb placeholder" aria-hidden />
        )}
        <div className="popular-body">
          <h3>{current.title}</h3>
          <p>{current.excerpt}</p>
          <div className="meta-line">
            <span>
              {new Date(current.publishedAt).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric"
              })}
            </span>
          </div>
        </div>
      </a>
    </section>
  );
}

