import Link from "next/link";

type Props = {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  searchParams?: Record<string, string>;
};

export default function Pagination({ currentPage, totalPages, baseUrl, searchParams = {} }: Props) {
  if (totalPages <= 1) return null;

  const makeHref = (targetPage: number) => {
    const q = new URLSearchParams(searchParams);
    if (targetPage > 1) q.set("page", String(targetPage));
    else q.delete("page");
    const qs = q.toString();
    return qs ? `${baseUrl}?${qs}` : baseUrl;
  };

  const createRange = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }

    const windowStart = Math.max(2, currentPage - 2);
    const windowEnd = Math.min(totalPages - 1, currentPage + 2);

    pages.push(1);

    if (windowStart > 2) {
      pages.push("dots-prev");
    } else if (windowStart === 3) {
      pages.push(2);
    }

    for (let i = windowStart; i <= windowEnd; i += 1) {
      if (i !== 1 && i !== totalPages) pages.push(i);
    }

    if (windowEnd < totalPages - 1) {
      pages.push("dots-next");
    } else if (windowEnd === totalPages - 2) {
      pages.push(totalPages - 1);
    }

    pages.push(totalPages);
    return pages;
  };

  const range = createRange();

  return (
    <nav className="pagination-wrap" aria-label="Navigasi halaman">
      <div className="pagination">
        {range.map((item, idx) => {
          if (typeof item === "string") {
            return (
              <span key={item + idx} className="pagination-page dots">
                ...
              </span>
            );
          }

          const pageNumber = item;
          const isActive = pageNumber === currentPage;

          if (isActive) {
            return (
              <span key={pageNumber} className="pagination-page active" aria-current="page">
                {pageNumber}
              </span>
            );
          }

          return (
            <Link key={pageNumber} href={makeHref(pageNumber)} className="pagination-page">
              {pageNumber}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
