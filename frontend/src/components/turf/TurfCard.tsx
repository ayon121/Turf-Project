import Link from "next/link";
import { ITurf } from "@/types/turf";
import { formatHour, formatPrice, sportLabel } from "@/lib/turf";
import TurfImage from "./TurfImage";

export default function TurfCard({ turf }: { turf: ITurf }) {
  return (
    <Link
      href={`/turfs/${turf._id}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md"
    >
      <TurfImage src={turf.images[0]} alt={turf.name} className="h-44 w-full" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:text-green-700">{turf.name}</h3>
          <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
            {sportLabel[turf.sportType]}
          </span>
        </div>
        <p className="text-sm text-gray-600">{turf.location}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
          <span className="font-semibold">
            {formatPrice(turf.pricePerHour)}
            <span className="font-normal text-gray-500"> / hour</span>
          </span>
          <span className="text-xs text-gray-500">
            {formatHour(turf.openingHour)} - {formatHour(turf.closingHour)}
          </span>
        </div>
      </div>
    </Link>
  );
}
