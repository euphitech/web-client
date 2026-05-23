"use client";

import { useEffect, useState } from "react";

type Props = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
};

type SavedItem = {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  savedAt: string;
};

const STORAGE_KEY = "savedArticles";

export default function BookmarkToggle({ slug, title, coverImageUrl }: Props) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const items = JSON.parse(raw) as SavedItem[];
      setSaved(items.some((it) => it.slug === slug));
    } catch {
      // ignore
    }
  }, [slug]);

  function toggle() {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const now = new Date().toISOString();
      const items: SavedItem[] = raw ? (JSON.parse(raw) as SavedItem[]) : [];
      const exists = items.some((it) => it.slug === slug);
      let next: SavedItem[];
      if (exists) {
        next = items.filter((it) => it.slug !== slug);
        setSaved(false);
      } else {
        const item: SavedItem = { slug, title, coverImageUrl, savedAt: now };
        next = [item, ...items].slice(0, 50);
        setSaved(true);
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  return (
    <button type="button" className={saved ? "bookmark-btn saved" : "bookmark-btn"} onClick={toggle}>
      {saved ? "Tersimpan" : "Simpan artikel"}
    </button>
  );
}

