import Link from "next/link";
import Logo from "./Logo";
import { sportOptions } from "@/lib/turf";

const linkClass = "text-gray-400 transition-colors hover:text-white";

// Same footer on every page (rendered in the root layout). No request data, so it is static HTML.
export default function Footer() {
  return (
    <footer className="mt-auto bg-brand-950 text-sm">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <Logo light />
          <p className="max-w-sm text-gray-400">
            Find a turf or court near you, book an hourly slot and pay online. Turf owners list their grounds and manage bookings in one place.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="mb-1 font-semibold text-white">Sports</p>
          {sportOptions.map((sport) => (
            <Link key={sport.value} href={`/turfs?sportType=${sport.value}`} className={linkClass}>
              {sport.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <p className="mb-1 font-semibold text-white">TurfBook</p>
          <Link href="/turfs" className={linkClass}>
            Browse turfs
          </Link>
          <Link href="/register?role=TURF_OWNER" className={linkClass}>
            List your turf
          </Link>
          <Link href="/login" className={linkClass}>
            Login
          </Link>
          <Link href="/register" className={linkClass}>
            Create account
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-gray-500">
          TurfBook · Payments by SSLCommerz (sandbox) · Built with Next.js, Express and MongoDB
        </p>
      </div>
    </footer>
  );
}
