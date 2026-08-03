export const PAGE_SIZE = 12;

export const SECTION_MAP: Record<
  string,
  {
    title: string;
    description: string;
    contentType: "berita" | "artikel" | "acara";
    kicker: string;
  }
> = {
  terkini: {
    title: "Terkini",
    description: "Berita terkini yang sedang hangat dibicarakan.",
    contentType: "berita",
    kicker: "News",
  },
  artikel: {
    title: "Artikel",
    description: "Artikel dan deep dive pilihan redaksi.",
    contentType: "artikel",
    kicker: "Deep dive",
  },
  acara: {
    title: "Acara",
    description: "Kumpulan acara terbaru dan rekomendasi.",
    contentType: "acara",
    kicker: "Events",
  },
};

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
