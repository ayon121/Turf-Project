import Link from "next/link";
import { ITurf } from "@/types/turf";
import { formatHour, formatPrice, sportLabel } from "@/lib/turf";
import TurfImage from "./TurfImage";

export default function TurfCard({ turf }: { turf: ITurf }) {
  return (
    <Link
      href={`/turfs/${turf._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* the photo zooms in a little on hover; overflow-hidden keeps it inside the card */}
      <div className="relative overflow-hidden">
        <TurfImage src={turf.images[0]} alt={turf.name} className="h-48 w-full transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
          {sportLabel[turf.sportType]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-semibold text-gray-900 transition-colors group-hover:text-brand-700">{turf.name}</h3>
        <p className="text-sm text-gray-500">📍 {turf.location}</p>
        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
          <span className="font-semibold text-gray-900">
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
