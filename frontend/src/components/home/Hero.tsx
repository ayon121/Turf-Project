import Form from "next/form";
import { sportOptions } from "@/lib/turf";

// one of the demo turf photos (hosted on imgbb)
const heroImage = "https://i.ibb.co.com/TBxcGQKR/bashundhara-sports-arena-1.jpg";

const highlights = [
  { value: "5", label: "sports" },
  { value: "1 hour", label: "slots" },
  { value: "Secure", label: "online payment" },
];

// Section 1: big photo, headline and a search form.
// The form is a GET form to /turfs, so the search ends up in the turf list URL.
export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40" />
      {/* dark green gradient over the photo so the white text is easy to read */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950 via-brand-950/90 to-brand-900/40" />

      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-20 sm:py-28">
        <span className="w-fit animate-fade-up rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-100">
          Football · Cricket · Badminton · Tennis · Basketball
        </span>

        <div className="flex max-w-2xl flex-col gap-4">
          <h1 className="animate-fade-up text-4xl font-bold tracking-tight text-white [animation-delay:100ms] sm:text-6xl">
            Book your turf in <span className="text-accent-400">one click</span>
          </h1>
          <p className="animate-fade-up text-lg text-brand-100/90 [animation-delay:200ms]">
            Find turfs and courts near you, pick a free hourly slot, get it approved by the owner and pay online.
          </p>
        </div>

        <Form
          action="/turfs"
          className="grid max-w-3xl animate-fade-up gap-2 rounded-xl bg-white p-2 shadow-xl [animation-delay:300ms] sm:grid-cols-[1fr_auto_auto]"
        >
          <input
            name="searchTerm"
            placeholder="Search by turf name or area, e.g. Uttara"
            aria-label="Search turfs"
            className="rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-600"
          />
          <select name="sportType" defaultValue="" aria-label="Sport" className="rounded-lg border-gray-200 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-600 sm:border-l">
            <option value="">All sports</option>
            {sportOptions.map((sport) => (
              <option key={sport.value} value={sport.value}>
                {sport.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
          >
            Find turfs
          </button>
        </Form>

        <dl className="flex animate-fade-up flex-wrap gap-8 [animation-delay:400ms]">
          {highlights.map((item) => (
            <div key={item.label}>
              <dt className="text-2xl font-bold text-white">{item.value}</dt>
              <dd className="text-sm text-brand-100/80">{item.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
