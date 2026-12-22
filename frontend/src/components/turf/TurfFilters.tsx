import Form from "next/form";
import Link from "next/link";
import { sortOptions, sportOptions } from "@/lib/turf";

const inputClass = "rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600";

// A GET form: submitting puts the filters in the URL (/turfs?searchTerm=...&sportType=...).
// next/form navigates on the client, and the server page reads the URL and asks the backend.
// No page number in the form, so a new search always starts at page 1.
export default function TurfFilters({ query }: { query: Record<string, string> }) {
  return (
    <Form action="/turfs" className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
      <input
        name="searchTerm"
        defaultValue={query.searchTerm}
        placeholder="Search name or area"
        aria-label="Search"
        className={`${inputClass} lg:col-span-2`}
      />
      <select name="sportType" defaultValue={query.sportType ?? ""} aria-label="Sport" className={inputClass}>
        <option value="">All sports</option>
        {sportOptions.map((sport) => (
          <option key={sport.value} value={sport.value}>
            {sport.label}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <input name="minPrice" type="number" min={0} defaultValue={query.minPrice} placeholder="Min ৳" aria-label="Minimum price" className={`${inputClass} w-full`} />
        <input name="maxPrice" type="number" min={0} defaultValue={query.maxPrice} placeholder="Max ৳" aria-label="Maximum price" className={`${inputClass} w-full`} />
      </div>
      <select name="sort" defaultValue={query.sort ?? "-createdAt"} aria-label="Sort" className={inputClass}>
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          Search
        </button>
        <Link href="/turfs" className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
          Reset
        </Link>
      </div>
    </Form>
  );
}
