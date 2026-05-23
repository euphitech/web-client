import { NextResponse } from "next/server";
import { getArticles } from "../../lib/cms";
import { buildCanonical } from "../../lib/seo";

export async function GET() {
  const articles = await getArticles();

  const items = articles.slice(0, 50); // limit feed

  const rssItems = items
    .map((article) => {
      const link = buildCanonical(`/berita/${article.slug}`);
      const pubDate = new Date(article.publishedAt).toUTCString();
      const description = article.excerpt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const title = article.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `
  <item>
    <title>${title}</title>
    <link>${link}</link>
    <guid>${link}</guid>
    <pubDate>${pubDate}</pubDate>
    <description>${description}</description>
  </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Lensa Harian - Berita Terkini</title>
    <link>${buildCanonical("/")}</link>
    <description>Feed berita terkini dari Lensa Harian.</description>
    <language>id-ID</language>${rssItems}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=300, stale-while-revalidate"
    }
  });
}

