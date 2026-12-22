import { Suspense } from "react";
import Link from "next/link";
import { getTurfs } from "@/actions/turf/getTurfs";
import TurfCard from "@/components/turf/TurfCard";
import { TurfGridSkeleton } from "@/components/skeletons/Skeletons";
import SectionHeading from "./SectionHeading";

// the 3 newest turfs from the backend
async function TurfList() {
  const { data: turfs, error } = await getTurfs({ limit: "3", sort: "-createdAt" });

  if (error || turfs.length === 0) {
    return <p className="text-center text-sm text-gray-500">{error ?? "No turfs listed yet."}</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {turfs.map((turf) => (
        <TurfCard key={turf._id} turf={turf} />
      ))}
    </div>
  );
}

// Section 3: real turfs from the database + "See all turfs".
// The fetch is not cached, so it needs a Suspense boundary: the cards show as placeholders first.
export default function FeaturedTurfs() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading label="Featured" title="Newest turfs" text="Freshly listed grounds ready to book." center={false} />
          <Link
            href="/turfs"
            className="group hidden items-center gap-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-brand-600 hover:text-brand-700 sm:flex"
          >
            See all turfs <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        <Suspense fallback={<TurfGridSkeleton count={3} />}>
          <TurfList />
        </Suspense>

        <Link
          href="/turfs"
          className="group mx-auto flex items-center gap-2 rounded-lg bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
        >
          See more turfs <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </section>
  );
}
