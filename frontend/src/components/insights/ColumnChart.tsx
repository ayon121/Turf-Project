export interface ColumnItem {
  label: string;   // "Dec"
  value: number;   // used for the bar height
  display: string; // "৳3,000" (shown on hover and in the table)
  detail?: string; // extra line in the tooltip, e.g. "10 bookings"
}

// A small vertical bar chart made with plain divs (no chart library).
// Each bar's height is its share of the biggest value. Bars grow from the bottom on load,
// one after another (animationDelay), and show a tooltip on hover.
// The last bar (this month) is darker so it stands out.
export default function ColumnChart({ title, items, emptyText }: { title: string; items: ColumnItem[]; emptyText: string }) {
  const max = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <span className="text-xs text-gray-500">Last 6 months</span>
      </div>

      {max === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">{emptyText}</p>
      ) : (
        <div className="relative h-48">
          {/* light grid lines at 0%, 50% and 100% */}
          <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-gray-200" />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-gray-200" />
          <div className="pointer-events-none absolute inset-x-0 bottom-6 border-t border-gray-300" />

          <div className="absolute inset-0 flex items-end gap-2 sm:gap-3">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              // at least 2% so a small value is still visible; a 0 has no bar
              const height = item.value === 0 ? 0 : Math.max((item.value / max) * 100, 2);
              return (
                <div key={item.label} className="group relative flex h-full flex-1 flex-col items-center justify-end pb-6">
                  {/* tooltip */}
                  <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block">
                    <p className="font-semibold">{item.label}: {item.display}</p>
                    {item.detail && <p className="text-gray-300">{item.detail}</p>}
                  </div>
                  <div className="flex h-full w-full max-w-12 items-end">
                    <div
                      style={{ height: `${height}%`, animationDelay: `${index * 80}ms` }}
                      className={`w-full origin-bottom animate-grow-up rounded-t-md transition-colors ${
                        isLast ? "bg-brand-700 group-hover:bg-brand-800" : "bg-brand-300 group-hover:bg-brand-500"
                      }`}
                    />
                  </div>
                  <span className={`absolute bottom-0 text-xs ${isLast ? "font-semibold text-gray-900" : "text-gray-500"}`}>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* the same numbers as a table, for screen readers and anyone who prefers exact values */}
      <details className="text-sm">
        <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-brand-700">Show as table</summary>
        <table className="mt-2 w-full text-left text-xs">
          <tbody>
            {items.map((item) => (
              <tr key={item.label} className="border-t border-gray-100">
                <td className="py-1.5 text-gray-600">{item.label}</td>
                <td className="py-1.5 text-right font-medium text-gray-900">{item.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
