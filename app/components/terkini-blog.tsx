import Link from "next/link";
import { Article } from "../../lib/cms";

function formatTerkiniMetaDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatHeadlineTitle(title: string) {
  const keywords = [
    "Yellow claw",
    "Yellow Claw",
    "Danilla",
    "Jirapah",
    "Putra Timur",
    "Baskara Putra",
    "Baskara",
  ];
  let formatted: React.ReactNode[] = [title];

  for (const keyword of keywords) {
    const nextFormatted: React.ReactNode[] = [];
    for (const item of formatted) {
      if (typeof item === "string") {
        const parts = item.split(new RegExp(`(${keyword})`, "gi"));
        nextFormatted.push(
          ...parts.map((part, index) =>
            part.toLowerCase() === keyword.toLowerCase() ? (
              <span key={index} style={{ color: "#ffcc00" }}>
                {part}
              </span>
            ) : (
              part
            ),
          ),
        );
      } else {
        nextFormatted.push(item);
      }
    }
    formatted = nextFormatted;
  }
  return formatted;
}

type TerkiniBlockProps = {
  headline: Article | null;
  secondary: Article[];
};

export default function TerkiniBlog({
  headline,
  secondary,
}: TerkiniBlockProps) {
  if (!headline) return null;

  return (
    <section className="terkini-block" aria-label="Berita terkini">
      <div className="terkini-head">
        <Link href="/section/terkini" className="terkini-head-title">
          Terkini{" "}
          <span className="terkini-head-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>

      <div className="terkini-grid">
        <div className="terkini-main-wrapper">
          <p className="terkini-main-kicker-outside">
            {headline.category || "News"}
          </p>
          <Link className="terkini-main" href={`/berita/${headline.slug}`}>
            {headline.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="terkini-main-image"
                src={headline.coverImageUrl}
                alt=""
                loading="eager"
              />
            ) : (
              <div className="terkini-main-image placeholder" aria-hidden />
            )}
            <div className="terkini-main-overlay" aria-hidden="true" />
            <div className="terkini-main-body">
              <h2 className="terkini-main-title">
                {formatHeadlineTitle(headline.title)}
              </h2>
            </div>
          </Link>
        </div>

        <div className="terkini-side">
          <p className="terkini-item-kicker">
            {secondary.length > 0 ? secondary[0].category : "News"}
          </p>

          {secondary.slice(0, 2).map((a) => (
            <div key={a.id} className="terkini-side-item">
              <Link
                href={`/berita/${a.slug}`}
                className="terkini-side-thumb-link"
              >
                {a.coverImageUrl ? (
                  <img
                    className="terkini-side-thumb"
                    src={a.coverImageUrl}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <div className="terkini-side-thumb placeholder" aria-hidden />
                )}
              </Link>

              <div className="terkini-side-body">
                <Link
                  href={`/berita/${a.slug}`}
                  className="terkini-side-title-link"
                >
                  <h3 className="terkini-side-title">
                    {formatHeadlineTitle(a.title)}
                  </h3>
                </Link>
                <br />
                <p className="terkini-side-meta">
                  <em>
                    {a.author} {formatTerkiniMetaDate(a.publishedAt)}
                  </em>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
