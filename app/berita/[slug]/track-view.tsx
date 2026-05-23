"use client";

import { useEffect } from "react";

type Props = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  publishedAt: string;
};

type Item = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  publishedAt: string;
  viewedAt: string;
};

const STORAGE_KEY = "recentArticles";

export default function TrackView({ slug, title, coverImageUrl, publishedAt }: Props) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const items: Item[] = raw ? (JSON.parse(raw) as Item[]) : [];
      const now = new Date().toISOString();
      const filtered = items.filter((it) => it.slug !== slug);
      const next: Item[] = [
        {
          slug,
          title,
          coverImageUrl,
          publishedAt,
          viewedAt: now
        },
        ...filtered
      ].slice(0, 20);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, [slug, title, coverImageUrl, publishedAt]);

  return null;
}

