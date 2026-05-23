"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type ArticleCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string;
  category: string;
};

type EventCard = {
  id: string;
  title: string;
  date: string;
  location: string;
  imageUrl: string;
};

type Props = {
  terkini: ArticleCard[];
  artikel: ArticleCard[];
  acara: EventCard[];
};

function formatShort(date: string) {
  return new Date(date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export default function HomepageSections({ terkini, artikel, acara }: Props) {
  const tabs = useMemo(() => ["Terkini", "Artikel", "Acara"] as const, []);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Terkini");

  return (
    <section className="home-sections">
      <div className="home-tabbar" role="tablist" aria-label="Kategori homepage">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "home-tab active" : "home-tab"}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Terkini" && (
        <div className="terkini-layout">
          {terkini[0] ? (
            <Link href={`/berita/${terkini[0].slug}`} className="terkini-feature">
              {terkini[0].coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="terkini-feature-image" src={terkini[0].coverImageUrl} alt="" loading="eager" />
              ) : (
                <div className="terkini-feature-image placeholder" aria-hidden />
              )}
              <div className="terkini-feature-overlay" aria-hidden="true" />
              <div className="terkini-feature-content">
                <div className="terkini-header">
                  <div className="terkini-title">Terkini</div>
                  <div className="terkini-arrow" aria-hidden="true">
                    →
                  </div>
                </div>
                <div className="terkini-kicker">{terkini[0].category || "News"}</div>
                <div className="terkini-feature-title">{terkini[0].title}</div>
              </div>
            </Link>
          ) : null}

          <div className="terkini-side">
            {terkini.slice(1, 3).map((a) => (
              <Link key={a.id} href={`/berita/${a.slug}`} className="terkini-side-item">
                {a.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="terkini-side-thumb" src={a.coverImageUrl} alt="" loading="lazy" />
                ) : (
                  <div className="terkini-side-thumb placeholder" aria-hidden />
                )}
                <div className="terkini-side-body">
                  <div className="terkini-kicker small">{a.category || "News"}</div>
                  <div className="terkini-side-title">{a.title}</div>
                  <div className="terkini-side-meta">{formatShort(a.publishedAt)}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tab === "Artikel" && (
        <div className="home-grid">
          {artikel.map((a) => (
            <Link key={a.id} href={`/berita/${a.slug}`} className="home-card">
              {a.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="home-card-thumb" src={a.coverImageUrl} alt="" loading="lazy" />
              ) : (
                <div className="home-card-thumb placeholder" aria-hidden />
              )}
              <div className="home-card-body">
                <div className="home-card-kicker">{a.category || "Artikel"}</div>
                <div className="home-card-title">{a.title}</div>
                <div className="home-card-meta">{formatShort(a.publishedAt)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === "Acara" && (
        <div className="home-grid">
          {acara.map((e) => (
            <a key={e.id} className="home-card" href="#">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="home-card-thumb" src={e.imageUrl} alt="" loading="lazy" />
              <div className="home-card-body">
                <div className="home-card-kicker">Acara</div>
                <div className="home-card-title">{e.title}</div>
                <div className="home-card-meta">
                  {e.date} · {e.location}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

