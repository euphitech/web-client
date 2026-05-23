"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  publishedAt: string;
  viewedAt: string;
};

const STORAGE_KEY = "recentArticles";

export default function RecentlyViewed() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Item[];
      setItems(parsed);
    } catch {
      setItems([]);
    }
  }, []);

  if (!items.length) return null;

  return (
    <section className="latest-section">
      <h2>Baru Saja Anda Baca</h2>
      <div className="latest-list">
        {items.slice(0, 6).map((item) => (
          <Link key={item.slug} href={`/berita/${item.slug}`} className="latest-item">
            {item.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="latest-item-thumb" src={item.coverImageUrl} alt="" loading="lazy" />
            ) : (
              <div className="latest-item-thumb placeholder" aria-hidden />
            )}
            <div className="latest-item-body">
              <h3>{item.title}</h3>
              <p>
                Terakhir dibaca{" "}
                {new Date(item.viewedAt).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
              <div className="meta-line">
                <span>
                  {new Date(item.publishedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                  })}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

