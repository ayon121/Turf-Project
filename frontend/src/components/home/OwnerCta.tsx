import Link from "next/link";

const ownerPoints = [
  "List your turf with photos, price and opening hours",
  "Approve or reject booking requests in one click",
  "Get paid online before the game",
  "See all your bookings and stats on your dashboard",
];

// Section 6: for turf owners. The button opens register with the Turf Owner card already picked.
export default function OwnerCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-brand-900 p-8 text-white sm:p-12 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-accent-400">For turf owners</span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Fill your empty hours</h2>
          <p className="text-brand-100/90">Put your ground in front of players who are looking for a slot right now. Listing is free.</p>
          <Link
            href="/register?role=TURF_OWNER"
            className="mt-2 w-fit rounded-lg bg-accent-400 px-6 py-3 text-sm font-semibold text-brand-950 transition hover:-translate-y-0.5 hover:bg-accent-300 hover:shadow-lg"
          >
            List your turf
          </Link>
        </div>
        <ul className="flex flex-col gap-3">
          {ownerPoints.map((point) => (
            <li key={point} className="flex items-start gap-3 rounded-xl bg-white/5 p-4 transition-colors hover:bg-white/10">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-400 text-xs font-bold text-brand-950">✓</span>
              <span className="text-sm text-brand-50">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
