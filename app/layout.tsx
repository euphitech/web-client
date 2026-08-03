import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Playfair_Display } from "next/font/google";
import SearchBox from "./components/search-box";
import ThemeToggle from "./components/theme-toggle";
import Footer from "./components/footer";
import BreakingBanner from "./components/breaking-banner";
import MobileNav from "./components/mobile-nav";
import { getDefaultOgImage, getSiteUrl } from "../lib/seo";
import { getCategories } from "../lib/cms";

const siteUrl = getSiteUrl();
const ogImage = getDefaultOgImage();

const uiFont = Inter({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const displayFont = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lensa Harian",
    template: "%s | Lensa Harian",
  },
  description:
    "Portal berita Indonesia: teknologi, bisnis, nasional, dan gaya hidup.",
  keywords: [
    "berita indonesia",
    "portal berita",
    "berita teknologi",
    "berita bisnis",
    "berita nasional",
    "lensa harian",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Lensa Harian",
    title: "Lensa Harian",
    description:
      "Portal berita Indonesia: teknologi, bisnis, nasional, dan gaya hidup.",
    locale: "id_ID",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Lensa Harian",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lensa Harian",
    description:
      "Portal berita Indonesia: teknologi, bisnis, nasional, dan gaya hidup.",
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
  category: "news",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getCategories();
  const navCategories = categories
    .filter((c) => c.showOnNavbar)
    .sort(
      (a, b) =>
        b.navbarPriority - a.navbarPriority ||
        a.name.localeCompare(b.name, "id"),
    );

  const primaryCats = navCategories.slice(0, 2);
  const extraCats = navCategories.slice(2);

  return (
    <html
      lang="id"
      className={`${uiFont.variable} ${displayFont.variable} dark`}
    >
      <body>
        <BreakingBanner />
        <header className="site-header">
          <div className="container navbar">
            <Link href="/" className="navbar-brand">
              EUPHIVERSE.ID
            </Link>

            <div className="navbar-search">
              <SearchBox />
            </div>

            <nav className="navbar-links desktop-only" aria-label="Menu utama">
              <Link href="/articles" className="navbar-link">
                Articles
              </Link>
              {primaryCats.map((c) => (
                <Link
                  key={c.id}
                  href={`/kategori/${c.slug}`}
                  className="navbar-link"
                >
                  {c.name}
                </Link>
              ))}
              {extraCats.length > 0 ? (
                <details className="navbar-dropdown">
                  <summary
                    className="navbar-link navbar-dropdown-summary"
                    aria-label="Kategori lainnya"
                  >
                    <span className="navbar-dropdown-arrow" aria-hidden="true">
                      ▾
                    </span>
                  </summary>
                  <div
                    className="navbar-dropdown-menu"
                    role="menu"
                    aria-label="Kategori"
                  >
                    {extraCats.map((c) => (
                      <Link
                        key={c.id}
                        href={`/kategori/${c.slug}`}
                        className="navbar-dropdown-item"
                        role="menuitem"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : null}
              <Link href="/login" className="navbar-user" aria-label="Account">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M12 12.25a4.25 4.25 0 1 1 0-8.5 4.25 4.25 0 0 1 0 8.5Zm0-2a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM4.5 20.25c.8-3.7 4-6 7.5-6s6.7 2.3 7.5 6h-2.1c-.74-2.6-2.9-4-5.4-4s-4.66 1.4-5.4 4H4.5Z"
                    fill="currentColor"
                  />
                </svg>
              </Link>
              <ThemeToggle />
            </nav>

            <div
              className="navbar-mobile mobile-only"
              aria-label="Mobile controls"
            >
              <Link href="/login" className="navbar-user" aria-label="Account">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M12 12.25a4.25 4.25 0 1 1 0-8.5 4.25 4.25 0 0 1 0 8.5Zm0-2a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM4.5 20.25c.8-3.7 4-6 7.5-6s6.7 2.3 7.5 6h-2.1c-.74-2.6-2.9-4-5.4-4s-4.66 1.4-5.4 4H4.5Z"
                    fill="currentColor"
                  />
                </svg>
              </Link>
              <MobileNav categories={navCategories} />
            </div>
          </div>
        </header>
        {children}
        <Footer />
      </body>
    </html>
  );
}
