import Link from "next/link";
import { getSiteConfig } from "../../lib/cms";
import NewsletterForm from "./newsletter-form";

export default async function Footer() {
  const config = await getSiteConfig();
  const currentYear = new Date().getFullYear();
  const aboutChunks = [config.footerText, config.aboutText]
    .map((item) => item?.trim())
    .filter(Boolean) as string[];

  const defaultParagraphs = [
    'Euphiverse bagi kami adalah media musik yang membangun sebuah "wadah multiverse" untuk setiap genre, musisi, dan pendengarnya.',
    "Lebih dari sekadar membahas rilisan karya, Euphiverse menggali story, makna, visual, hingga budaya yang melingkupi setiap karya yang hadir.",
    "Dengan lebih fokus pada musik lokal (ID) dan emerging artist, Euphiverse menghadirkan insight yang mendalam namun tetap ringan.",
    "informasi akan dikemas dalam visual graphics yang kuat dan aesthetic, serta tumbuh bersama komunitas atau brand IP creative yang aktif dan interaktif (Collaboration).",
  ];

  const paragraphs = defaultParagraphs;

  const findSocialUrl = (matcher: RegExp) =>
    config.socialLinks.find((item) =>
      matcher.test(`${item.label} ${item.url}`.toLowerCase()),
    )?.url ?? "#";

  const socialItems = [
    {
      key: "instagram",
      href: findSocialUrl(/instagram|insta|ig/),
      label: "Instagram",
    },
    { key: "facebook", href: findSocialUrl(/facebook|fb/), label: "Facebook" },
    { key: "x", href: findSocialUrl(/twitter|x\.com|\bx\b/), label: "X" },
    { key: "tiktok", href: findSocialUrl(/tiktok|tik tok/), label: "TikTok" },
    {
      key: "youtube",
      href: findSocialUrl(/youtube|youtu\.be|yt/),
      label: "YouTube",
    },
  ];

  function Icon({ kind }: { kind: string }) {
    if (kind === "instagram") {
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="12"
            cy="12"
            r="4.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
        </svg>
      );
    }
    if (kind === "facebook") {
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M14.5 8.1h2.6V5h-3c-3 0-4.4 1.7-4.4 4.5v2.1H7v3.1h2.7V21h3.3v-6.3h3l.5-3.1H13V9.9c0-1.2.4-1.8 1.5-1.8Z"
            fill="currentColor"
          />
        </svg>
      );
    }
    if (kind === "x") {
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M4 4h3.8l4.3 6.1L17.1 4H20l-6.6 7.3L20.4 20h-3.8l-4.8-6.7L5.8 20H3l7-7.8L4 4Z"
            fill="currentColor"
          />
        </svg>
      );
    }
    if (kind === "tiktok") {
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M14.1 4.2c.5 1.5 1.7 2.8 3.3 3.3v2.8c-1.2 0-2.3-.3-3.3-.9v5.4c0 3-2.4 5.2-5.3 5.2a5.2 5.2 0 0 1 0-10.4c.4 0 .8 0 1.2.2v2.9a2.6 2.6 0 1 0 2.3 2.6V4.2h1.8Z"
            fill="currentColor"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M3.5 6.2A2.7 2.7 0 0 1 6.2 3.5h11.6a2.7 2.7 0 0 1 2.7 2.7v11.6a2.7 2.7 0 0 1-2.7 2.7H6.2a2.7 2.7 0 0 1-2.7-2.7V6.2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="m10 9.1 6 2.9-6 2.9V9.1Z" fill="currentColor" />
      </svg>
    );
  }

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link
              href="/"
              className="footer-logo-wrap"
              aria-label={config.siteName}
            >
              <img
                className="footer-logo-image"
                src="/logos/ICON EUPHIVERS.png"
                alt="Euphiverse"
                aria-hidden="true"
                loading="eager"
                decoding="async"
              />
              <span className="footer-logo-text">EUPHIVERSE.ID</span>
            </Link>
            <div className="footer-copy">
              {paragraphs.map((text, index) => (
                <p key={`${index}-${text.slice(0, 16)}`}>{text}</p>
              ))}
            </div>
          </div>

          <div className="footer-help-col">
            <h4>Info/Help</h4>
            <ul>
              <li>
                <Link href="/tentang">About</Link>
              </li>
              <li>
                <Link href="/kontak">Contact</Link>
              </li>
              <li>
                <Link href="/faq">FAQ</Link>
              </li>
              <li>
                <Link href="/karier">Career/Internship</Link>
              </li>
            </ul>
          </div>

          <div className="footer-newsletter-col">
            <h4>Subscribe To Our Newsletter</h4>
            <NewsletterForm />
            <div className="footer-social" aria-label="Social media links">
              {socialItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                >
                  <Icon kind={item.key} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            <span className="copyright-icon">©</span>
            opyright <strong>EUPHIVERSE.ID</strong> | {currentYear}
          </p>
        </div>
      </div>
    </footer>
  );
}
