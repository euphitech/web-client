"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  savedAt: string;
};

export default function SavedArticlesClient() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("savedArticles");
      if (!raw) return;
      const parsed = JSON.parse(raw) as Item[];
      setItems(parsed);
    } catch {
      setItems([]);
    }
  }, []);

  if (!items.length) {
    return <p className="comment-empty">Belum ada artikel yang disimpan.</p>;
  }

  return (
    <div className="latest-list">
      {items.map((item) => (
        <Link key={item.slug} href={`/berita/${item.slug}`} className="latest-item">
          {item.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="latest-item-thumb" src={item.coverImageUrl} alt="" loading="lazy" />
          ) : (
            <div className="latest-item-thumb placeholder" aria-hidden />
          )}
          <div className="latest-item-body">
            <h3>{item.title}</h3>
            <p>Disimpan pada {new Date(item.savedAt).toLocaleString("id-ID")}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

