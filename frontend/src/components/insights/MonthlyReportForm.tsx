// A GET form to the route handler: the browser downloads the PDF (Content-Disposition: attachment)
// and stays on this page. defaultMonth comes from the server ("2026-12").
export default function MonthlyReportForm({ defaultMonth }: { defaultMonth: string }) {
  return (
    <form action="/api/reports/monthly" method="get" className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
        Monthly report
        <input
          type="month"
          name="month"
          defaultValue={defaultMonth}
          required
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-brand-600"
        />
      </label>
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
        </svg>
        Download PDF
      </button>
    </form>
  );
}
