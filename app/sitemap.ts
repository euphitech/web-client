import type { MetadataRoute } from "next";
import { getArticles, getCategories, getPopularTags } from "../lib/cms";
import { buildCanonical } from "../lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, popularTags] = await Promise.all([
    getArticles(),
    getCategories(),
    getPopularTags(50)
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: buildCanonical("/"), changeFrequency: "hourly", priority: 1 },
    { url: buildCanonical("/jadwal-imsakiyah"), changeFrequency: "daily", priority: 0.75 },
    { url: buildCanonical("/tentang"), changeFrequency: "monthly", priority: 0.5 },
    { url: buildCanonical("/kontak"), changeFrequency: "monthly", priority: 0.5 },
    { url: buildCanonical("/cari"), changeFrequency: "weekly", priority: 0.6 }
  ];

  const tagRoutes: MetadataRoute.Sitemap = popularTags.map((tag) => ({
    url: buildCanonical(`/tag/${tag.slug}`),
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.6
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: buildCanonical(`/kategori/${category.slug}`),
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.7
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: buildCanonical(`/berita/${article.slug}`),
    lastModified: new Date(article.publishedAt),
    changeFrequency: "daily",
    priority: 0.8
  }));

  return [...staticRoutes, ...tagRoutes, ...categoryRoutes, ...articleRoutes];
}
