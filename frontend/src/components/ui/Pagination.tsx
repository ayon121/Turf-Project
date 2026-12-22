import Link from "next/link";
import { PageMeta } from "@/types/turf";

// Previous / Next links that keep the current filters in the URL and only change ?page=
export default function Pagination({ meta, query, basePath }: { meta: PageMeta; query: Record<string, string>; basePath: string }) {
  if (meta.totalPage <= 1) return null;

  const pageHref = (page: number) => `${basePath}?${new URLSearchParams({ ...query, page: String(page) }).toString()}`;
  const linkClass = "rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50";
  const disabledClass = "rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-300";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
      {meta.page > 1 ? (
        <Link href={pageHref(meta.page - 1)} className={linkClass}>Previous</Link>
      ) : (
        <span className={disabledClass}>Previous</span>
      )}
      <span className="text-sm text-gray-600">
        Page {meta.page} of {meta.totalPage}
      </span>
      {meta.page < meta.totalPage ? (
        <Link href={pageHref(meta.page + 1)} className={linkClass}>Next</Link>
      ) : (
        <span className={disabledClass}>Next</span>
      )}
    </nav>
  );
}
