import { NextResponse } from "next/server";
import { addNewsletterSubscriber } from "../../../lib/cms";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string } | null;
  const email = (body?.email ?? "").trim().toLowerCase();

  if (!email || !email.includes("@") || email.length > 255) {
    return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  }

  const ok = await addNewsletterSubscriber(email);
  if (!ok) {
    return NextResponse.json({ error: "Gagal menyimpan. Coba lagi nanti." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

