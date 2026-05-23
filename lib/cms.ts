import { unstable_noStore as noStore } from "next/cache";
import { Pool } from "pg";

export type Article = {
  id: string;
  title: string;
  slug: string;
  contentType: "berita" | "artikel" | "acara";
  excerpt: string;
  content: string;
  author: string;
  authorId?: string;
  category: string;
  categorySlug: string | null;
  publishedAt: string;
  coverImageUrl: string | null;
  eventStartAt?: string | null;
  eventEndAt?: string | null;
  eventLocation?: string | null;
  eventPriority?: number | null;
  tags: string[];
  tagSlugs: string[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  articleCount: number;
  showOnNavbar: boolean;
  navbarPriority: number;
};

export type PopularTag = {
  name: string;
  slug: string;
  articleCount: number;
};

export type ArticleComment = {
  id: string;
  articleId: string;
  authorName: string;
  body: string;
  createdAt: string;
};

export type ImsakiyahConfig = {
  enabled: boolean;
  showOnHomepage: boolean;
  defaultCitySlug: string;
  defaultCityName: string;
  title: string;
  source: string;
};

export type ImsakiyahCity = {
  citySlug: string;
  cityName: string;
};

export type ImsakiyahEntry = {
  scheduleDate: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

export type HomepageImsakiyah = {
  enabled: boolean;
  title: string;
  source: string;
  citySlug: string;
  cityName: string;
  today: ImsakiyahEntry;
};

const fallbackArticles: Article[] = [
  {
    id: "fallback-1",
    title: "Portal Siap Menyambut Konten dari PostgreSQL",
    slug: "portal-siap-menyambut-konten-dari-postgresql",
    excerpt: "Set variabel DATABASE_URL agar berita ditarik langsung dari database.",
    content:
      "Frontend ini sekarang dirancang membaca berita langsung dari PostgreSQL. Jalankan schema.sql dan seed.sql, lalu set DATABASE_URL di web-frontend/.env.local.",
    contentType: "berita",
    author: "System",
    category: "Info",
    categorySlug: "info",
    publishedAt: "2026-03-03T10:00:00.000Z",
    coverImageUrl:
      "https://images.unsplash.com/photo-1551281044-8f780ba8d96c?auto=format&fit=crop&w=1200&q=80",
    tags: ["MVP", "Database"],
    tagSlugs: ["mvp", "database"]
  }
];

const fallbackCategories: Category[] = [
  {
    id: "fallback-category-1",
    name: "Info",
    slug: "info",
    description: "Informasi dasar saat database belum aktif",
    articleCount: 1,
    showOnNavbar: true,
    navbarPriority: 0
  }
];

const fallbackPopularTags: PopularTag[] = [
  { name: "MVP", slug: "mvp", articleCount: 1 },
  { name: "Database", slug: "database", articleCount: 1 }
];

const fallbackImsakiyahConfig: ImsakiyahConfig = {
  enabled: true,
  showOnHomepage: true,
  defaultCitySlug: "kota-jakarta",
  defaultCityName: "Kota Jakarta",
  title: "Jadwal Imsakiyah Ramadhan",
  source: "Bimas Islam Kementerian Agama RI"
};

const fallbackImsakiyahEntries: ImsakiyahEntry[] = [
  {
    scheduleDate: "2026-03-03",
    imsak: "04:33",
    subuh: "04:43",
    terbit: "05:55",
    dhuha: "06:22",
    dzuhur: "12:08",
    ashar: "15:10",
    maghrib: "18:14",
    isya: "19:23"
  },
  {
    scheduleDate: "2026-03-04",
    imsak: "04:33",
    subuh: "04:43",
    terbit: "05:55",
    dhuha: "06:22",
    dzuhur: "12:08",
    ashar: "15:09",
    maghrib: "18:14",
    isya: "19:23"
  }
];

type RawArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  content_type: "berita" | "artikel" | "acara" | null;
  author: string;
  author_id?: string;
  category: string | null;
  category_slug: string | null;
  published_at: string;
  cover_image_url: string | null;
  event_start_at: string | null;
  event_end_at: string | null;
  event_location: string | null;
  event_priority: number | null;
  tags: string[] | null;
  tag_slugs: string[] | null;
};

type RawCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  show_on_navbar: boolean;
  navbar_priority: number;
  article_count: string;
};

type RawPopularTagRow = {
  name: string;
  slug: string;
  article_count: string;
};

type RawImsakiyahConfigRow = {
  value_json: {
    enabled?: boolean;
    show_on_homepage?: boolean;
    default_city_slug?: string;
    default_city_name?: string;
    title?: string;
    source?: string;
  };
};

type RawImsakiyahCityRow = {
  city_slug: string;
  city_name: string;
};

type RawImsakiyahEntryRow = {
  schedule_date: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

type RawCommentRow = {
  id: string;
  article_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

type RawNewsletterRow = {
  id: string;
  email: string;
  created_at: string;
};

declare global {
  // eslint-disable-next-line no-var
  var __mediaPgPool: Pool | undefined;
}

export function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    return null;
  }

  if (!global.__mediaPgPool) {
    global.__mediaPgPool = new Pool({ connectionString });
  }

  return global.__mediaPgPool;
}

function mapRowToArticle(row: RawArticleRow): Article {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    contentType: row.content_type ?? "berita",
    author: row.author,
    authorId: row.author_id,
    category: row.category ?? "Umum",
    categorySlug: row.category_slug,
    publishedAt: row.published_at,
    coverImageUrl: row.cover_image_url,
    eventStartAt: row.event_start_at,
    eventEndAt: row.event_end_at,
    eventLocation: row.event_location,
    eventPriority: row.event_priority,
    tags: row.tags ?? [],
    tagSlugs: row.tag_slugs ?? []
  };
}

function mapImsakiyahEntry(row: RawImsakiyahEntryRow): ImsakiyahEntry {
  return {
    scheduleDate: row.schedule_date,
    imsak: row.imsak,
    subuh: row.subuh,
    terbit: row.terbit,
    dhuha: row.dhuha,
    dzuhur: row.dzuhur,
    ashar: row.ashar,
    maghrib: row.maghrib,
    isya: row.isya
  };
}

const baseArticleSelect = `
  SELECT
    a.id,
    a.title,
    a.slug,
    a.content_type,
    a.excerpt,
    a.content,
    u.full_name AS author,
    a.author_id,
    c.name AS category,
    c.slug AS category_slug,
    a.published_at,
    a.cover_image_url,
    e.start_at AS event_start_at,
    e.end_at AS event_end_at,
    e.location AS event_location,
    e.priority AS event_priority,
    COALESCE(array_agg(t.name) FILTER (WHERE t.name IS NOT NULL), '{}') AS tags,
    COALESCE(array_agg(t.slug) FILTER (WHERE t.slug IS NOT NULL), '{}') AS tag_slugs
  FROM articles a
  LEFT JOIN users u ON u.id = a.author_id
  LEFT JOIN categories c ON c.id = a.category_id
  LEFT JOIN event_details e ON e.article_id = a.id
  LEFT JOIN article_tags at ON at.article_id = a.id
  LEFT JOIN tags t ON t.id = at.tag_id
`;

const baseWhere = `
  WHERE a.status = 'published'
    AND a.published_at IS NOT NULL
    AND a.published_at <= NOW()
`;

const baseGroupAndOrder = `
  GROUP BY a.id, u.full_name, c.name, c.slug, e.start_at, e.end_at, e.location, e.priority
  ORDER BY a.published_at DESC
`;

export async function getArticles(): Promise<Article[]> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackArticles;
  }

  try {
    const query = `${baseArticleSelect} ${baseWhere} ${baseGroupAndOrder};`;
    const result = await pool.query<RawArticleRow>(query);

    if (result.rows.length === 0) {
      return fallbackArticles;
    }

    return result.rows.map(mapRowToArticle);
  } catch {
    return fallbackArticles;
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackArticles.find((article) => article.slug === slug) ?? null;
  }

  try {
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND a.slug = $1
      GROUP BY a.id, u.full_name, c.name, c.slug, e.start_at, e.end_at, e.location, e.priority
      LIMIT 1;
    `;

    const result = await pool.query<RawArticleRow>(query, [slug]);
    return result.rows[0] ? mapRowToArticle(result.rows[0]) : null;
  } catch {
    return null;
  }
}

export async function getCategories(): Promise<Category[]> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackCategories;
  }

  try {
    const query = `
      SELECT
        c.id,
        c.name,
        c.slug,
        c.description,
        c.show_on_navbar,
        c.navbar_priority,
        COUNT(a.id)::text AS article_count
      FROM categories c
      LEFT JOIN articles a
        ON a.category_id = c.id
        AND a.status = 'published'
        AND a.published_at IS NOT NULL
      GROUP BY c.id
      ORDER BY c.name ASC;
    `;

    const result = await pool.query<RawCategoryRow>(query);

    if (result.rows.length === 0) {
      return fallbackCategories;
    }

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      articleCount: Number(row.article_count) || 0,
      showOnNavbar: row.show_on_navbar ?? false,
      navbarPriority: Number(row.navbar_priority ?? 0) || 0
    }));
  } catch {
    return fallbackCategories;
  }
}

export async function getArticlesByCategorySlug(slug: string): Promise<Article[]> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackArticles.filter((article) => article.categorySlug === slug || article.categorySlug === "info");
  }

  try {
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND c.slug = $1
      ${baseGroupAndOrder};
    `;

    const result = await pool.query<RawArticleRow>(query, [slug]);
    return result.rows.map(mapRowToArticle);
  } catch {
    return [];
  }
}

export async function searchArticles(keyword: string): Promise<Article[]> {
  noStore();
  const pool = getPool();
  const normalized = keyword.trim();

  if (!normalized) {
    return [];
  }

  if (!pool) {
    return fallbackArticles.filter((article) => {
      const haystack = `${article.title} ${article.excerpt} ${article.content}`.toLowerCase();
      return haystack.includes(normalized.toLowerCase());
    });
  }

  try {
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND (
        a.title ILIKE $1
        OR a.excerpt ILIKE $1
        OR a.content ILIKE $1
      )
      ${baseGroupAndOrder};
    `;

    const result = await pool.query<RawArticleRow>(query, [`%${normalized}%`]);
    return result.rows.map(mapRowToArticle);
  } catch {
    return [];
  }
}

export async function getPopularTags(limit = 8): Promise<PopularTag[]> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackPopularTags.slice(0, limit);
  }

  try {
    const query = `
      SELECT
        t.name,
        t.slug,
        COUNT(DISTINCT a.id)::text AS article_count
      FROM tags t
      JOIN article_tags at ON at.tag_id = t.id
      JOIN articles a ON a.id = at.article_id
      WHERE a.status = 'published'
        AND a.published_at IS NOT NULL
      GROUP BY t.id
      ORDER BY COUNT(DISTINCT a.id) DESC, t.name ASC
      LIMIT $1;
    `;

    const result = await pool.query<RawPopularTagRow>(query, [limit]);

    if (result.rows.length === 0) {
      return fallbackPopularTags.slice(0, limit);
    }

    return result.rows.map((row) => ({
      name: row.name,
      slug: row.slug,
      articleCount: Number(row.article_count) || 0
    }));
  } catch {
    return fallbackPopularTags.slice(0, limit);
  }
}

export async function getImsakiyahConfig(): Promise<ImsakiyahConfig> {
  noStore();
  const pool = getPool();
  if (!pool) {
    return fallbackImsakiyahConfig;
  }

  try {
    const r = await pool.query<{ value_json: Record<string, unknown> }>(
      `SELECT value_json FROM feature_settings WHERE setting_key = 'imsakiyah_config' LIMIT 1`
    );
    const raw = r.rows[0]?.value_json;
    if (!raw || typeof raw !== "object") {
      return fallbackImsakiyahConfig;
    }

    const enabled =
      typeof raw.enabled === "boolean" ? raw.enabled : fallbackImsakiyahConfig.enabled;
    const showOnHomepage =
      typeof raw.show_on_homepage === "boolean"
        ? raw.show_on_homepage
        : fallbackImsakiyahConfig.showOnHomepage;

    return {
      enabled,
      showOnHomepage,
      defaultCitySlug:
        typeof raw.default_city_slug === "string" && raw.default_city_slug
          ? raw.default_city_slug
          : fallbackImsakiyahConfig.defaultCitySlug,
      defaultCityName:
        typeof raw.default_city_name === "string" && raw.default_city_name
          ? raw.default_city_name
          : fallbackImsakiyahConfig.defaultCityName,
      title:
        typeof raw.title === "string" && raw.title
          ? raw.title
          : fallbackImsakiyahConfig.title,
      source:
        typeof raw.source === "string" && raw.source
          ? raw.source
          : fallbackImsakiyahConfig.source
    };
  } catch {
    return fallbackImsakiyahConfig;
  }
}

export async function getImsakiyahProvinces(): Promise<string[]> {
  noStore();
  const baseUrl = process.env.IMSAKIYAH_API_BASE;
  if (!baseUrl) {
    return [fallbackImsakiyahConfig.defaultCityName];
  }

  try {
    const res = await fetch(`${baseUrl}/provinsi`, { cache: "force-cache" });
    const json = (await res.json()) as { data?: string[] };
    const provinces = json.data ?? [];
    return provinces;
  } catch {
    return [fallbackImsakiyahConfig.defaultCityName];
  }
}

export async function getImsakiyahCities(province: string): Promise<ImsakiyahCity[]> {
  noStore();
  const baseUrl = process.env.IMSAKIYAH_API_BASE;
  if (!baseUrl) {
    return [
      {
        citySlug: fallbackImsakiyahConfig.defaultCitySlug,
        cityName: fallbackImsakiyahConfig.defaultCityName
      }
    ];
  }

  try {
    const res = await fetch(`${baseUrl}/kabkota`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provinsi: province })
    });
    const json = (await res.json()) as { data?: string[] };
    const cities = json.data ?? [];
    if (!cities.length) {
      return [
        {
          citySlug: fallbackImsakiyahConfig.defaultCitySlug,
          cityName: fallbackImsakiyahConfig.defaultCityName
        }
      ];
    }
    return cities.map((name) => ({ citySlug: name, cityName: name }));
  } catch {
    return [
      {
        citySlug: fallbackImsakiyahConfig.defaultCitySlug,
        cityName: fallbackImsakiyahConfig.defaultCityName
      }
    ];
  }
}

export async function getImsakiyahSchedule(province?: string, kabkota?: string): Promise<{
  citySlug: string;
  cityName: string;
  entries: ImsakiyahEntry[];
}> {
  noStore();
  const baseUrl = process.env.IMSAKIYAH_API_BASE;
  const config = await getImsakiyahConfig();

  if (!baseUrl) {
    return {
      citySlug: config.defaultCitySlug ?? "DKI Jakarta",
      cityName: config.defaultCityName ?? "Kota Jakarta",
      entries: fallbackImsakiyahEntries
    };
  }

  const provinsi = province || config.defaultCitySlug || "DKI Jakarta";

  try {
    const body: Record<string, string> = { provinsi };
    if (kabkota) body.kabkota = kabkota;

    const res = await fetch(`${baseUrl}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const json = (await res.json()) as {
      data?: {
        provinsi: string;
        kabkota: string;
        hijriah: string;
        masehi: string;
        imsakiyah: {
          tanggal: number;
          imsak: string;
          subuh: string;
          terbit: string;
          dhuha: string;
          dzuhur: string;
          ashar: string;
          maghrib: string;
          isya: string;
        }[];
      };
    };

    const data = json.data;
    if (!data || !data.imsakiyah?.length) {
      return {
        citySlug: provinsi,
        cityName: kabkota || provinsi,
        entries: fallbackImsakiyahEntries
      };
    }

    const year = data.masehi || new Date().getFullYear().toString();
    const entries: ImsakiyahEntry[] = data.imsakiyah.map((row) => ({
      scheduleDate: `${year}-03-` + String(row.tanggal).padStart(2, "0"),
      imsak: row.imsak,
      subuh: row.subuh,
      terbit: row.terbit,
      dhuha: row.dhuha,
      dzuhur: row.dzuhur,
      ashar: row.ashar,
      maghrib: row.maghrib,
      isya: row.isya
    }));

    return {
      citySlug: `${data.provinsi} | ${data.kabkota || ""}`,
      cityName: data.kabkota || data.provinsi,
      entries
    };
  } catch {
    return {
      citySlug: config.defaultCitySlug ?? "DKI Jakarta",
      cityName: config.defaultCityName ?? "Kota Jakarta",
      entries: fallbackImsakiyahEntries
    };
  }
}

export async function getHomepageImsakiyah(): Promise<HomepageImsakiyah | null> {
  noStore();
  const config = await getImsakiyahConfig();
  const schedule = await getImsakiyahSchedule(config.defaultCitySlug, config.defaultCityName);

  if (!config.enabled || !config.showOnHomepage) {
    return null;
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const today = schedule.entries.find((item) => item.scheduleDate === todayIso);
  const nextEntry = schedule.entries.find((item) => item.scheduleDate >= todayIso);
  const nearest = today ?? nextEntry ?? schedule.entries[schedule.entries.length - 1];

  if (!nearest) {
    return null;
  }

  return {
    enabled: true,
    title: config.title ?? fallbackImsakiyahConfig.title,
    source: config.source ?? "equran.id",
    citySlug: schedule.citySlug,
    cityName: schedule.cityName,
    today: nearest
  };
}

// --- Pagination & counts ---

const DEFAULT_PAGE_SIZE = 12;

export async function getArticlesPaginated(
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const pool = getPool();
  const offset = (page - 1) * pageSize;

  if (!pool) {
    const all = fallbackArticles;
    const total = all.length;
    const articles = all.slice(offset, offset + pageSize);
    return {
      articles,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  }

  try {
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM articles WHERE status = 'published' AND published_at IS NOT NULL`
    );
    const total = Number(countResult.rows[0]?.count ?? 0);

    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      ${baseGroupAndOrder}
      LIMIT $1 OFFSET $2;
    `;
    const result = await pool.query<RawArticleRow>(query, [pageSize, offset]);
    const articles = result.rows.map(mapRowToArticle);

    return {
      articles,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return {
      articles: fallbackArticles.slice(offset, offset + pageSize),
      total: fallbackArticles.length,
      totalPages: 1
    };
  }
}

export async function getArticlesPaginatedByContentType(
  contentType: "berita" | "artikel" | "acara" | "all" = "all",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const pool = getPool();
  const offset = (page - 1) * pageSize;

  const normalizedType = contentType === "all" ? "all" : contentType;

  if (!pool) {
    const all = normalizedType === "all" ? fallbackArticles : fallbackArticles.filter((a) => a.contentType === normalizedType);
    const total = all.length;
    const articles = all.slice(offset, offset + pageSize);
    return {
      articles,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  }

  try {
    const params: unknown[] = [];
    let whereType = "";
    if (normalizedType !== "all") {
      params.push(normalizedType);
      whereType = ` AND a.content_type = $${params.length}`;
    }

    const countQuery = `
      SELECT COUNT(*)::text AS count
      FROM articles a
      WHERE a.status = 'published'
        AND a.published_at IS NOT NULL
        AND a.published_at <= NOW()
        ${whereType};
    `;
    const countResult = await pool.query<{ count: string }>(countQuery, params as any[]);
    const total = Number(countResult.rows[0]?.count ?? 0);

    params.push(pageSize);
    params.push(offset);
    const limitParam = params.length - 1;
    const offsetParam = params.length;

    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      ${whereType}
      ${baseGroupAndOrder}
      LIMIT $${limitParam} OFFSET $${offsetParam};
    `;
    const result = await pool.query<RawArticleRow>(query, params as any[]);
    const articles = result.rows.map(mapRowToArticle);

    return {
      articles,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return {
      articles: fallbackArticles.slice(offset, offset + pageSize),
      total: fallbackArticles.length,
      totalPages: 1
    };
  }
}

export async function getPopularArticles(limit = 5): Promise<Article[]> {
  noStore();
  const pool = getPool();

  if (!pool) {
    return fallbackArticles.slice(0, limit);
  }

  try {
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      ${baseGroupAndOrder}
      LIMIT $1;
    `;
    const result = await pool.query<RawArticleRow>(query, [limit]);
    return result.rows.map(mapRowToArticle);
  } catch {
    return fallbackArticles.slice(0, limit);
  }
}

export async function getCommentsByArticleSlug(slug: string): Promise<ArticleComment[]> {
  noStore();
  const pool = getPool();
  if (!pool) return [];

  try {
    const query = `
      SELECT c.id, c.article_id, c.author_name, c.body, c.created_at
      FROM article_comments c
      JOIN articles a ON a.id = c.article_id
      WHERE a.slug = $1
      ORDER BY c.created_at ASC;
    `;
    const result = await pool.query<RawCommentRow>(query, [slug]);
    return result.rows.map((row) => ({
      id: row.id,
      articleId: row.article_id,
      authorName: row.author_name,
      body: row.body,
      createdAt: row.created_at
    }));
  } catch {
    return [];
  }
}

export async function addCommentForArticleSlug(
  slug: string,
  name: string,
  body: string
): Promise<ArticleComment | null> {
  const pool = getPool();
  if (!pool) return null;

  const trimmedName = name.trim();
  const trimmedBody = body.trim();
  if (!trimmedName || !trimmedBody) return null;

  try {
    const articleRes = await pool.query<{ id: string }>(
      "SELECT id FROM articles WHERE slug = $1 AND status = 'published' LIMIT 1",
      [slug]
    );
    const articleId = articleRes.rows[0]?.id;
    if (!articleId) return null;

    const insert = await pool.query<RawCommentRow>(
      `INSERT INTO article_comments (article_id, author_name, body)
       VALUES ($1, $2, $3)
       RETURNING id, article_id, author_name, body, created_at`,
      [articleId, trimmedName, trimmedBody]
    );

    const row = insert.rows[0];
    return {
      id: row.id,
      articleId: row.article_id,
      authorName: row.author_name,
      body: row.body,
      createdAt: row.created_at
    };
  } catch {
    return null;
  }
}

// --- Newsletter ---

export async function addNewsletterSubscriber(email: string): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return false;

  try {
    await pool.query<RawNewsletterRow>(
      `INSERT INTO newsletter_subscribers (email)
       VALUES ($1)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, created_at`,
      [trimmed]
    );
    return true;
  } catch {
    return false;
  }
}

export async function getArticlesByCategorySlugPaginated(
  slug: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const pool = getPool();
  const offset = (page - 1) * pageSize;

  if (!pool) {
    const all = fallbackArticles.filter((a) => a.categorySlug === slug || a.categorySlug === "info");
    const total = all.length;
    return {
      articles: all.slice(offset, offset + pageSize),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  }

  try {
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM articles a
       LEFT JOIN categories c ON c.id = a.category_id
       WHERE a.status = 'published' AND a.published_at IS NOT NULL AND c.slug = $1`,
      [slug]
    );
    const total = Number(countResult.rows[0]?.count ?? 0);

    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND c.slug = $1
      ${baseGroupAndOrder}
      LIMIT $2 OFFSET $3;
    `;
    const result = await pool.query<RawArticleRow>(query, [slug, pageSize, offset]);
    return {
      articles: result.rows.map(mapRowToArticle),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return { articles: [], total: 0, totalPages: 1 };
  }
}

export async function searchArticlesPaginated(
  keyword: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const normalized = keyword.trim();
  if (!normalized) {
    return { articles: [], total: 0, totalPages: 1 };
  }

  const pool = getPool();
  const offset = (page - 1) * pageSize;

  if (!pool) {
    const all = fallbackArticles.filter((a) => {
      const haystack = `${a.title} ${a.excerpt} ${a.content}`.toLowerCase();
      return haystack.includes(normalized.toLowerCase());
    });
    const total = all.length;
    return {
      articles: all.slice(offset, offset + pageSize),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  }

  try {
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM articles a
       WHERE a.status = 'published' AND a.published_at IS NOT NULL
       AND (a.title ILIKE $1 OR a.excerpt ILIKE $1 OR a.content ILIKE $1)`,
      [`%${normalized}%`]
    );
    const total = Number(countResult.rows[0]?.count ?? 0);

    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND (a.title ILIKE $1 OR a.excerpt ILIKE $1 OR a.content ILIKE $1)
      ${baseGroupAndOrder}
      LIMIT $2 OFFSET $3;
    `;
    const result = await pool.query<RawArticleRow>(query, [`%${normalized}%`, pageSize, offset]);
    return {
      articles: result.rows.map(mapRowToArticle),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return { articles: [], total: 0, totalPages: 1 };
  }
}

// --- Tag by slug ---

export type TagWithCount = {
  name: string;
  slug: string;
  articleCount: number;
};

export async function getTagBySlug(slug: string): Promise<TagWithCount | null> {
  noStore();
  const pool = getPool();
  if (!pool) return null;
  try {
    const r = await pool.query<{ name: string; slug: string; count: string }>(
      `SELECT t.name, t.slug, COUNT(DISTINCT a.id)::text AS count
       FROM tags t
       LEFT JOIN article_tags at ON at.tag_id = t.id
       LEFT JOIN articles a ON a.id = at.article_id AND a.status = 'published' AND a.published_at IS NOT NULL
       WHERE t.slug = $1
       GROUP BY t.id`,
      [slug]
    );
    const row = r.rows[0];
    if (!row) return null;
    return { name: row.name, slug: row.slug, articleCount: Number(row.count) ?? 0 };
  } catch {
    return null;
  }
}

export async function getArticlesByTagSlug(
  slug: string
): Promise<Article[]> {
  noStore();
  const pool = getPool();
  if (!pool) return [];
  try {
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND EXISTS (
        SELECT 1 FROM article_tags at2
        JOIN tags t ON t.id = at2.tag_id
        WHERE at2.article_id = a.id AND t.slug = $1
      )
      ${baseGroupAndOrder};
    `;
    const result = await pool.query<RawArticleRow>(query, [slug]);
    return result.rows.map(mapRowToArticle);
  } catch {
    return [];
  }
}

export async function getArticlesByTagSlugPaginated(
  slug: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const pool = getPool();
  const offset = (page - 1) * pageSize;
  if (!pool) {
    return { articles: [], total: 0, totalPages: 1 };
  }
  try {
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(DISTINCT a.id)::text AS count FROM articles a
       JOIN article_tags at ON at.article_id = a.id
       JOIN tags t ON t.id = at.tag_id
       WHERE a.status = 'published' AND a.published_at IS NOT NULL AND t.slug = $1`,
      [slug]
    );
    const total = Number(countResult.rows[0]?.count ?? 0);
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND EXISTS (
        SELECT 1 FROM article_tags at2
        JOIN tags t ON t.id = at2.tag_id
        WHERE at2.article_id = a.id AND t.slug = $1
      )
      ${baseGroupAndOrder}
      LIMIT $2 OFFSET $3;
    `;
    const result = await pool.query<RawArticleRow>(query, [slug, pageSize, offset]);
    return {
      articles: result.rows.map(mapRowToArticle),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return { articles: [], total: 0, totalPages: 1 };
  }
}

// --- Author ---

export type Author = {
  id: string;
  fullName: string;
  articleCount: number;
};

export async function getAuthorById(id: string): Promise<Author | null> {
  noStore();
  const pool = getPool();
  if (!pool) return null;
  try {
    const r = await pool.query<{ id: string; full_name: string; count: string }>(
      `SELECT u.id, u.full_name,
        (SELECT COUNT(*) FROM articles a WHERE a.author_id = u.id AND a.status = 'published' AND a.published_at IS NOT NULL)::text AS count
       FROM users u WHERE u.id = $1`,
      [id]
    );
    const row = r.rows[0];
    if (!row) return null;
    return { id: row.id, fullName: row.full_name, articleCount: Number(row.count) ?? 0 };
  } catch {
    return null;
  }
}

export async function getArticlesByAuthorIdPaginated(
  authorId: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<{ articles: Article[]; total: number; totalPages: number }> {
  noStore();
  const pool = getPool();
  const offset = (page - 1) * pageSize;
  if (!pool) return { articles: [], total: 0, totalPages: 1 };
  try {
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM articles WHERE status = 'published' AND published_at IS NOT NULL AND author_id = $1`,
      [authorId]
    );
    const total = Number(countResult.rows[0]?.count ?? 0);
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND a.author_id = $1
      ${baseGroupAndOrder}
      LIMIT $2 OFFSET $3;
    `;
    const result = await pool.query<RawArticleRow>(query, [authorId, pageSize, offset]);
    return {
      articles: result.rows.map(mapRowToArticle),
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return { articles: [], total: 0, totalPages: 1 };
  }
}

// --- Related articles (same category, exclude current) ---

export async function getRelatedArticlesByCategorySlug(
  categorySlug: string | null,
  excludeArticleId: string,
  limit = 4
): Promise<Article[]> {
  noStore();
  const pool = getPool();
  if (!pool) {
    const all = fallbackArticles.filter((a) => a.id !== excludeArticleId && (a.categorySlug === categorySlug || !categorySlug));
    return all.slice(0, limit);
  }
  try {
    const slugCondition = categorySlug ? "AND c.slug = $2" : "";
    const params = categorySlug ? [excludeArticleId, categorySlug, limit] : [excludeArticleId, limit];
    const query = `
      ${baseArticleSelect}
      ${baseWhere}
      AND a.id != $1
      ${slugCondition}
      ${baseGroupAndOrder}
      LIMIT $${params.length};
    `;
    const result = await pool.query<RawArticleRow>(query, params);
    return result.rows.map(mapRowToArticle);
  } catch {
    return [];
  }
}

// --- Site settings (footer, about, breaking news) - from feature_settings ---

export type SiteConfig = {
  siteName: string;
  footerText: string;
  aboutText: string;
  contactEmail: string;
  showFooterCategories: boolean;
  socialLinks: { label: string; url: string }[];
};

export type BreakingNewsConfig = {
  enabled: boolean;
  text: string;
  link: string | null;
};

const fallbackSiteConfig: SiteConfig = {
  siteName: "Lensa Harian",
  footerText: "Portal berita Indonesia: teknologi, bisnis, nasional, dan gaya hidup.",
  aboutText: "Lensa Harian menyajikan berita yang jernih, cepat, dan nyaman dibaca setiap hari.",
  contactEmail: "redaksi@lensaharian.com",
  showFooterCategories: true,
  socialLinks: []
};

const fallbackBreakingNews: BreakingNewsConfig = {
  enabled: false,
  text: "",
  link: null
};

type RawSiteConfigRow = { value_json: Record<string, unknown> };
type RawBreakingRow = { value_json: Record<string, unknown> };
type RawHomepageCarouselRow = { value_json: Record<string, unknown> };
type RawHomepageLogosRow = { value_json: Record<string, unknown> };

export type HomepageCarouselItem = {
  title: string;
  subtitle?: string;
  imageUrl: string;
  href?: string;
  kicker?: string;
};

export type HomepageCarouselConfig = {
  enabled: boolean;
  scrollSeconds?: number;
  items: HomepageCarouselItem[];
};

export type HomepageLogoItem = {
  label: string;
  imageUrl: string;
  href?: string;
};

export type HomepageLogosConfig = {
  enabled: boolean;
  scrollSeconds?: number;
  items: HomepageLogoItem[];
};

const fallbackHomepageCarousel: HomepageCarouselConfig = {
  enabled: true,
  scrollSeconds: 24,
  items: [
    {
      title: "Kemas Bromo seperti planet lain, Yellow Claw kembali populerkan alam Indonesia",
      subtitle: "Deep dive",
      imageUrl:
        "https://images.unsplash.com/photo-1521334726092-b509a19597c6?auto=format&fit=crop&w=1800&q=80",
      href: "/"
    },
    {
      title: "Menurut kami, ini lebih dari sekedar musik",
      subtitle: "Interview",
      imageUrl:
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1800&q=80",
      href: "/"
    },
    {
      title: "Pelipur Lara — Putra Timur",
      subtitle: "News",
      imageUrl:
        "https://images.unsplash.com/photo-1519999482648-25049ddd37b1?auto=format&fit=crop&w=1800&q=80",
      href: "/"
    }
  ]
};

const fallbackHomepageLogos: HomepageLogosConfig = {
  enabled: true,
  scrollSeconds: 18,
  items: [
    {
      label: "Deep Dive",
      imageUrl:
        "https://dummyimage.com/220x80/0b1120/e5e7eb.png&text=DEEP+DIVE",
      href: "/"
    },
    {
      label: "Unmixed",
      imageUrl:
        "https://dummyimage.com/220x80/0b1120/e5e7eb.png&text=UNMIXED",
      href: "/"
    },
    {
      label: "Stagblog",
      imageUrl:
        "https://dummyimage.com/220x80/0b1120/e5e7eb.png&text=STAGBLOG",
      href: "/"
    }
  ]
};

export async function getSiteConfig(): Promise<SiteConfig> {
  noStore();
  const pool = getPool();
  if (!pool) return fallbackSiteConfig;
  try {
    const r = await pool.query<RawSiteConfigRow>(
      `SELECT value_json FROM feature_settings WHERE setting_key = 'site_config' LIMIT 1`
    );
    const raw = r.rows[0]?.value_json as Record<string, unknown> | undefined;
    if (!raw) return fallbackSiteConfig;
    const links = (raw.social_links as { label: string; url: string }[] | undefined) ?? [];
    return {
      siteName: (raw.site_name as string) ?? fallbackSiteConfig.siteName,
      footerText: (raw.footer_text as string) ?? fallbackSiteConfig.footerText,
      aboutText: (raw.about_text as string) ?? fallbackSiteConfig.aboutText,
      contactEmail: (raw.contact_email as string) ?? fallbackSiteConfig.contactEmail,
      showFooterCategories: (raw.show_footer_categories as boolean) ?? fallbackSiteConfig.showFooterCategories,
      socialLinks: Array.isArray(links) ? links : []
    };
  } catch {
    return fallbackSiteConfig;
  }
}

export async function getBreakingNewsConfig(): Promise<BreakingNewsConfig> {
  noStore();
  const pool = getPool();
  if (!pool) return fallbackBreakingNews;
  try {
    const r = await pool.query<RawBreakingRow>(
      `SELECT value_json FROM feature_settings WHERE setting_key = 'breaking_news_config' LIMIT 1`
    );
    const raw = r.rows[0]?.value_json as Record<string, unknown> | undefined;
    if (!raw || !raw.enabled) return fallbackBreakingNews;
    return {
      enabled: true,
      text: (raw.text as string) ?? "",
      link: (raw.link as string) ?? null
    };
  } catch {
    return fallbackBreakingNews;
  }
}

export async function getHomepageCarouselConfig(): Promise<HomepageCarouselConfig> {
  noStore();
  const pool = getPool();
  if (!pool) return fallbackHomepageCarousel;
  try {
    const r = await pool.query<RawHomepageCarouselRow>(
      `SELECT value_json FROM feature_settings WHERE setting_key = 'homepage_carousel' LIMIT 1`
    );
    const raw = r.rows[0]?.value_json as Record<string, unknown> | undefined;
    if (!raw) return fallbackHomepageCarousel;
    const enabled = (raw.enabled as boolean | undefined) ?? true;
    const scrollSecondsRaw = raw.scroll_seconds as number | undefined;
    const scrollSeconds =
      typeof scrollSecondsRaw === "number" && Number.isFinite(scrollSecondsRaw) && scrollSecondsRaw > 0
        ? scrollSecondsRaw
        : fallbackHomepageCarousel.scrollSeconds;
    const items = (raw.items as Record<string, unknown>[] | undefined) ?? [];
    if (!Array.isArray(items) || items.length === 0) return { ...fallbackHomepageCarousel, enabled };
    const mapped: HomepageCarouselItem[] = items
      .map((it) => ({
        title: String(it.title ?? ""),
        subtitle: it.subtitle ? String(it.subtitle) : undefined,
        imageUrl: String(it.image_url ?? ""),
        href: it.href ? String(it.href) : undefined,
        kicker: it.kicker ? String(it.kicker) : undefined
      }))
      .filter((it) => it.title && it.imageUrl);
    return { enabled, scrollSeconds, items: mapped.length ? mapped : fallbackHomepageCarousel.items };
  } catch {
    return fallbackHomepageCarousel;
  }
}

export async function getHomepageLogosConfig(): Promise<HomepageLogosConfig> {
  noStore();
  const pool = getPool();
  if (!pool) return fallbackHomepageLogos;
  try {
    const r = await pool.query<RawHomepageLogosRow>(
      `SELECT value_json FROM feature_settings WHERE setting_key = 'homepage_logos' LIMIT 1`
    );
    const raw = r.rows[0]?.value_json as Record<string, unknown> | undefined;
    if (!raw) return fallbackHomepageLogos;
    const enabled = (raw.enabled as boolean | undefined) ?? true;
    const scrollSecondsRaw = raw.scroll_seconds as number | undefined;
    const scrollSeconds =
      typeof scrollSecondsRaw === "number" && Number.isFinite(scrollSecondsRaw) && scrollSecondsRaw > 0
        ? scrollSecondsRaw
        : fallbackHomepageLogos.scrollSeconds;
    const items = (raw.items as Record<string, unknown>[] | undefined) ?? [];
    if (!Array.isArray(items) || items.length === 0) return { ...fallbackHomepageLogos, enabled };
    const mapped: HomepageLogoItem[] = items
      .map((it) => ({
        label: String(it.label ?? ""),
        imageUrl: String(it.image_url ?? ""),
        href: it.href ? String(it.href) : undefined
      }))
      .filter((it) => it.label && it.imageUrl);
    return { enabled, scrollSeconds, items: mapped.length ? mapped : fallbackHomepageLogos.items };
  } catch {
    return fallbackHomepageLogos;
  }
}

export type BackstageVideo = {
  id: string;
  artistName: string;
  slug: string;
  kicker: string;
  description: string;
  thumbnailUrl: string | null;
  videoUrl: string;
  seriesLabel: string;
  publishedAt: string | null;
};

type RawBackstageVideoRow = {
  id: string;
  artist_name: string;
  slug: string;
  kicker: string;
  description: string;
  thumbnail_url: string | null;
  video_url: string;
  series_label: string;
  published_at: string | null;
};

function mapBackstageVideoRow(row: RawBackstageVideoRow): BackstageVideo {
  return {
    id: row.id,
    artistName: row.artist_name,
    slug: row.slug,
    kicker: row.kicker,
    description: row.description,
    thumbnailUrl: row.thumbnail_url,
    videoUrl: row.video_url,
    seriesLabel: row.series_label,
    publishedAt: row.published_at
  };
}

export async function getPublishedBackstageVideos(): Promise<BackstageVideo[]> {
  noStore();
  const pool = getPool();
  if (!pool) return [];
  try {
    const r = await pool.query<RawBackstageVideoRow>(
      `SELECT id, artist_name, slug, kicker, description, thumbnail_url, video_url,
              series_label, published_at
       FROM backstage_videos
       WHERE is_published = true
       ORDER BY sort_order DESC, published_at DESC NULLS LAST, created_at DESC`
    );
    return r.rows.map(mapBackstageVideoRow);
  } catch {
    return [];
  }
}

export async function getBackstageVideoBySlug(slug: string): Promise<BackstageVideo | null> {
  noStore();
  const pool = getPool();
  if (!pool) return null;
  try {
    const r = await pool.query<RawBackstageVideoRow>(
      `SELECT id, artist_name, slug, kicker, description, thumbnail_url, video_url,
              series_label, published_at
       FROM backstage_videos
       WHERE slug = $1 AND is_published = true
       LIMIT 1`,
      [slug]
    );
    const row = r.rows[0];
    return row ? mapBackstageVideoRow(row) : null;
  } catch {
    return null;
  }
}
