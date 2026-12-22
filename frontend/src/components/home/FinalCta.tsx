import Link from "next/link";

// Section 7: last call to action before the footer
export default function FinalCta() {
  return (
    <section className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Ready for your next game?</h2>
        <p className="text-gray-600">Create a free account and book your first slot in under a minute.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="rounded-lg bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
          >
            Create free account
          </Link>
          <Link
            href="/turfs"
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-brand-600 hover:text-brand-700"
          >
            Browse turfs
          </Link>
        </div>
      </div>
    </section>
  );
}
