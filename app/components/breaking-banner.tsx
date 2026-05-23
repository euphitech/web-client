import Link from "next/link";
import { getBreakingNewsConfig } from "../../lib/cms";

export default async function BreakingBanner() {
  const config = await getBreakingNewsConfig();
  if (!config.enabled || !config.text.trim()) return null;

  const content = config.link?.trim() ? (
    <Link href={config.link} className="breaking-link">
      {config.text}
    </Link>
  ) : (
    <span>{config.text}</span>
  );

  return (
    <div className="breaking-banner" role="region" aria-label="Breaking news">
      <span className="breaking-label">Terbaru</span>
      <div className="breaking-text">{content}</div>
    </div>
  );
}
