import { NextResponse } from "next/server";
import { addCommentForArticleSlug, getCommentsByArticleSlug } from "../../../../lib/cms";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const comments = await getCommentsByArticleSlug(slug);
  return NextResponse.json(comments);
}

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const body = await request.json().catch(() => null) as {
    name?: string;
    message?: string;
  } | null;

  const name = (body?.name ?? "").trim();
  const message = (body?.message ?? "").trim();

  if (!name || !message) {
    return NextResponse.json({ error: "Nama dan komentar wajib diisi." }, { status: 400 });
  }

  const created = await addCommentForArticleSlug(slug, name, message);
  if (!created) {
    return NextResponse.json({ error: "Gagal menyimpan komentar." }, { status: 500 });
  }

  return NextResponse.json(created, { status: 201 });
}

