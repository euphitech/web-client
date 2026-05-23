"use client";

import { useEffect, useRef, useState } from "react";

type SuggestItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string;
  coverImageUrl: string | null;
};

export default function SearchBox() {
  const [value, setValue] = useState("");
  const [results, setResults] = useState<SuggestItem[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }

    if (value.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    debounceRef.current = window.setTimeout(async () => {
      try {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        const res = await fetch(`/api/search-suggest?q=${encodeURIComponent(value.trim())}`, {
          signal: controller.signal
        });
        if (!res.ok) return;
        const data = (await res.json()) as SuggestItem[];
        setResults(data);
        setOpen(data.length > 0);
      } catch {
        // ignore
      }
    }, 250);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [value]);

  return (
    <div
      className="search-shell"
      onMouseLeave={() => {
        // small delay so click on item still works
        window.setTimeout(() => setOpen(false), 120);
      }}
    >
      <form action="/cari" className="search-form" role="search">
        <input
          name="q"
          placeholder="Where Sound Meets Universe...."
          aria-label="Search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
        />
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path
              d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm0-2a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Zm7.8 5-4.2-4.2 1.4-1.4 4.2 4.2-1.4 1.4Z"
              fill="currentColor"
            />
          </svg>
        </span>
      </form>

      {open && results.length > 0 && (
        <div className="search-suggest" role="listbox" aria-label="Hasil cepat">
          {results.map((item) => (
            <a
              key={item.id}
              href={`/berita/${item.slug}`}
              className="search-suggest-item"
              onClick={() => setOpen(false)}
            >
              <div className="search-suggest-text">
                <div className="search-suggest-title">{item.title}</div>
                <div className="search-suggest-meta">
                  {new Date(item.publishedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  })}
                </div>
              </div>
              {item.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.coverImageUrl}
                  alt=""
                  className="search-suggest-thumb"
                  loading="lazy"
                />
              ) : (
                <div className="search-suggest-thumb placeholder" aria-hidden />
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

