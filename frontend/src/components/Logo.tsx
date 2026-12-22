import Link from "next/link";

// Brand mark: a small pitch (rounded square with a centre line and circle) + the name
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm transition-transform duration-300 group-hover:rotate-6">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M12 5v14" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </span>
      <span className={light ? "text-white" : "text-gray-900"}>
        Turf<span className="text-brand-600">Book</span>
      </span>
    </Link>
  );
}
