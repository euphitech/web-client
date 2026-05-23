import { NextResponse } from "next/server";
import { getPool } from "../../../lib/cms";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  const pool = getPool();
  if (!pool) {
    return NextResponse.json([], { status: 200 });
  }

  try {
    const values: unknown[] = [];
    let where = "WHERE status = 'published' AND published_at IS NOT NULL";

    if (q.length >= 2) {
      values.push(`%${q}%`);
      where += ` AND (title ILIKE $${values.length} OR excerpt ILIKE $${values.length})`;
    }

    const sql = `
      SELECT id, title, slug, excerpt, published_at, cover_image_url
      FROM articles
      ${where}
      ORDER BY published_at DESC
      LIMIT 10;
    `;

    const result = await pool.query<{
      id: string;
      title: string;
      slug: string;
      excerpt: string;
      published_at: string;
      cover_image_url: string | null;
    }>(sql, values);

    const items = result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      publishedAt: row.published_at,
      coverImageUrl: row.cover_image_url
    }));

    return NextResponse.json(items, { status: 200 });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

