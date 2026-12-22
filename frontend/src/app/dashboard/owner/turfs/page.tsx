import Link from "next/link";
import { getMyTurfs } from "@/actions/turf/getMyTurfs";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TurfImage from "@/components/turf/TurfImage";
import DeleteTurfButton from "@/components/turf/DeleteTurfButton";
import { formatHour, formatPrice, sportLabel } from "@/lib/turf";

// Only this owner's turfs: the backend reads the owner from the token
export default async function MyTurfsPage() {
  const { data: turfs, error } = await getMyTurfs();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My turfs</h1>
          <p className="text-sm text-gray-600">Add, edit or remove the turfs you list.</p>
        </div>
        <Link href="/dashboard/owner/turfs/new" className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          + Add turf
        </Link>
      </div>

      {error && <ErrorMessage message={error} />}

      {!error && turfs.length === 0 && (
        <EmptyState
          title="No turfs listed yet"
          text="Add your first turf so players can find and book it."
          action={{ label: "Add turf", href: "/dashboard/owner/turfs/new" }}
        />
      )}

      <ul className="flex flex-col gap-3">
        {turfs.map((turf) => (
          <li key={turf._id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 transition duration-200 hover:border-brand-200 hover:shadow-md sm:flex-row sm:items-center">
            <TurfImage src={turf.images[0]} alt={turf.name} className="h-24 w-full rounded-md sm:w-36" />
            <div className="min-w-0 flex-1">
              <Link href={`/turfs/${turf._id}`} className="font-semibold hover:text-brand-700">
                {turf.name}
              </Link>
              <p className="text-sm text-gray-600">
                {sportLabel[turf.sportType]} · {turf.location}
              </p>
              <p className="text-sm text-gray-600">
                {formatPrice(turf.pricePerHour)} / hour · {formatHour(turf.openingHour)} - {formatHour(turf.closingHour)}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Link
                href={`/dashboard/owner/turfs/${turf._id}/edit`}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Edit
              </Link>
              <DeleteTurfButton turfId={turf._id} turfName={turf.name} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
