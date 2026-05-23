import { buildCanonical } from "../../lib/seo";

type Props = {
  title: string;
  url: string;
  description?: string;
};

function encodeUri(s: string) {
  return encodeURIComponent(s);
}

export default function ShareButtons({ title, url, description }: Props) {
  const fullUrl = url.startsWith("http") ? url : buildCanonical(url);
  const text = description ? `${title} - ${description}` : title;

  const whatsappUrl = `https://wa.me/?text=${encodeUri(text + " " + fullUrl)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeUri(text)}&url=${encodeUri(fullUrl)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeUri(fullUrl)}`;

  return (
    <div className="share-buttons" aria-label="Bagikan artikel">
      <span className="share-label">Bagikan:</span>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="share-btn share-wa"
        aria-label="Bagikan lewat WhatsApp"
      >
        WhatsApp
      </a>
      <a
        href={twitterUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="share-btn share-twitter"
        aria-label="Bagikan lewat Twitter"
      >
        X
      </a>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="share-btn share-fb"
        aria-label="Bagikan lewat Facebook"
      >
        Facebook
      </a>
    </div>
  );
}
