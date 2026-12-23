import Link from "next/link";

// Shared "not found" message: the site 404 page and the turf details page use it
export default function NotFoundState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action: { label: string; href: string };
}) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 animate-fade-up flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-200">404</p>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-sm text-gray-600">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={action.href}
          className="rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
        >
          {action.label}
        </Link>
        {action.href !== "/" && (
          <Link href="/" className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:border-brand-600 hover:text-brand-700">
            Go home
          </Link>
        )}
      </div>
    </div>
  );
}
