import type { Metadata } from "next";
import { getTurfs } from "@/actions/turf/getTurfs";
import TurfCard from "@/components/turf/TurfCard";
import TurfFilters from "@/components/turf/TurfFilters";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";

export const metadata: Metadata = { title: "Browse turfs - TurfBook" };

const PAGE_SIZE = "9";
const allowedParams = ["searchTerm", "sportType", "minPrice", "maxPrice", "sort", "page"];

// searchParams = the URL query. Search, filter, sort and pagination all run on the backend.
export default async function TurfsPage({ searchParams }: PageProps<"/turfs">) {
  const params = await searchParams;

  // keep only known, non-empty params (an empty "All sports" select sends sportType=)
  const query: Record<string, string> = {};
  for (const key of allowedParams) {
    const value = params[key];
    if (typeof value === "string" && value.trim() !== "") query[key] = value.trim();
  }

  const { data: turfs, meta, error } = await getTurfs({ ...query, limit: PAGE_SIZE });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Browse turfs</h1>
        <p className="text-sm text-gray-600">
          {meta ? `${meta.total} turf${meta.total === 1 ? "" : "s"} found` : "Find a turf and book an hourly slot."}
        </p>
      </div>

      <TurfFilters query={query} />

      {error && <ErrorMessage message={error} />}

      {!error && turfs.length === 0 && (
        <EmptyState
          title="No turfs found"
          text="Try another search, sport or price range."
          action={Object.keys(query).length > 0 ? { label: "Clear filters", href: "/turfs" } : undefined}
        />
      )}

      {turfs.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {turfs.map((turf) => (
            <TurfCard key={turf._id} turf={turf} />
          ))}
        </div>
      )}

      {meta && <Pagination meta={meta} query={query} basePath="/turfs" />}
    </div>
  );
}
