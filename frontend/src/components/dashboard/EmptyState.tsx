import Link from "next/link";

interface EmptyStateProps {
  title: string;
  text: string;
  action?: { label: string; href: string };
}

export default function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-gray-500">{text}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-4 inline-block rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
