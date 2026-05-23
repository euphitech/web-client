const DEFAULT_SITE_URL = "http://localhost:3000";
const DEFAULT_OG_IMAGE = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80";

export function getSiteUrl(): string {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }

  try {
    const normalized = new URL(raw);
    return normalized.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function buildCanonical(pathname: string): string {
  const site = getSiteUrl();
  return `${site}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export function getDefaultOgImage(): string {
  return DEFAULT_OG_IMAGE;
}
