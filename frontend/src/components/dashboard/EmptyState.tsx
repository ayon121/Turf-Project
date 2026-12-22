import Link from "next/link";

interface EmptyStateProps {
  title: string;
  text: string;
  action?: { label: string; href: string };
}

export default function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed bg-white p-8 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-gray-500">{text}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-4 inline-block rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
