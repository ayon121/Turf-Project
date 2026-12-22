import Link from "next/link";

export default function Home() {
  return (
    <section className="mx-auto flex max-w-6xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">
        Book your turf in <span className="text-green-700">one click</span>
      </h1>
      <p className="max-w-xl text-gray-600">
        Find nearby turfs and courts, pick an hourly slot, pay online and play.
      </p>
      <Link
        href="/turfs"
        className="rounded-md bg-green-700 px-6 py-3 font-medium text-white hover:bg-green-800"
      >
        Browse Turfs
      </Link>
    </section>
  );
}
