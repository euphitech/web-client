"use client";

import Link from "next/link";
import { Article } from "../../lib/cms";

type Props = {
  headline: Article | null;
  side: Article[];
};

function formatFriendlyEventDate(
  startAt?: string | null,
  endAt?: string | null,
) {
  if (!startAt) return null;
  const startDate = new Date(startAt);
  if (isNaN(startDate.getTime())) return null;

  if (!endAt) {
    return startDate.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const endDate = new Date(endAt);
  if (isNaN(endDate.getTime())) {
    return startDate.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const startYear = startDate.getFullYear();
  const endYear = endDate.getFullYear();
  const startMonth = startDate.getMonth();
  const endMonth = endDate.getMonth();

  if (startYear === endYear && startMonth === endMonth) {
    const startDay = startDate.getDate();
    const endDay = endDate.getDate();
    const monthName = startDate.toLocaleDateString("id-ID", { month: "long" });
    return `${startDay}-${endDay} ${monthName} ${startYear}`;
  }

  const startStr = startDate.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const endStr = endDate.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  return `${startStr} - ${endStr}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function CalendarIcon() {
  return (
    <svg
      className="home-events-side-calendar-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm-4 4h2v2H7v-2zm8 0h2v2h-2v-2z" />
    </svg>
  );
}

export default function AcaraBlog({ headline, side }: Props) {
  if (!headline) return null;

  return (
    <section className="home-events-showcase" aria-label="Acara section">
      <div className="home-events-grid">
        <Link href={`/berita/${headline.slug}`} className="home-events-main">
          <div className="home-events-main-kicker">
            {headline.category || "News"}
          </div>
          {headline.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="home-events-main-image"
              src={headline.coverImageUrl}
              alt=""
              loading="lazy"
            />
          ) : (
            <div className="home-events-main-image placeholder" aria-hidden />
          )}
          <div className="home-events-main-body">
            <h3 className="home-events-main-title">{headline.title}</h3>
            <p className="home-events-main-excerpt">{headline.excerpt}</p>
          </div>
        </Link>

        <div className="home-events-side">
          <Link href="/section/acara" className="home-events-head">
            Acara{" "}
            <span className="home-events-head-arrow" aria-hidden="true">
              →
            </span>
          </Link>
          {side.slice(0, 4).map((event) => (
            <Link
              key={event.id}
              href={`/berita/${event.slug}`}
              className="home-events-side-item"
            >
              <div className="home-events-side-date-row">
                <CalendarIcon />
                <span className="home-events-side-date">
                  {formatFriendlyEventDate(
                    event.eventStartAt,
                    event.eventEndAt,
                  ) ?? formatDate(event.publishedAt)}
                </span>
              </div>
              <div className="home-events-side-title">{event.title}</div>
              <div className="home-events-side-location">
                {event.eventLocation || "Lokasi menyusul"}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
