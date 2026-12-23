export interface BarItem {
  key: string;
  label: string;
  value: number;
  display: string; // text on the right, e.g. "৳1,800 · 8 bookings"
}

// Horizontal bars with the label above each bar and the exact value on the right,
// so the numbers are readable without hovering. Bars grow from the left on load.
export default function BarList({ title, subtitle, items, emptyText }: { title: string; subtitle?: string; items: BarItem[]; emptyText: string }) {
  const max = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>

      {max === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.key} className="group flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-gray-700 group-hover:text-gray-900">{item.label}</span>
                <span className="shrink-0 font-medium text-gray-900">{item.display}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  style={{ width: `${item.value === 0 ? 0 : Math.max((item.value / max) * 100, 2)}%`, animationDelay: `${index * 80}ms` }}
                  className="h-full origin-left animate-grow-right rounded-full bg-brand-500 transition-colors group-hover:bg-brand-700"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
