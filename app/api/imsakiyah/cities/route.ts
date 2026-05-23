import { NextResponse } from "next/server";
import { getImsakiyahCities } from "../../../../lib/cms";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const provinsi = (searchParams.get("provinsi") ?? "").trim();
  if (!provinsi) {
    return NextResponse.json([], { status: 200 });
  }

  const cities = await getImsakiyahCities(provinsi);
  return NextResponse.json(
    cities.map((c) => ({
      slug: c.citySlug,
      name: c.cityName
    }))
  );
}

