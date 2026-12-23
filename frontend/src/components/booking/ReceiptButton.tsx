// A plain link: the route handler sends the PDF with "attachment", so the browser downloads it
// and stays on this page. Shown only for paid bookings; the backend checks that again.
export default function ReceiptButton({ bookingId }: { bookingId: string }) {
  return (
    <a
      href={`/api/reports/receipt/${bookingId}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:-translate-y-0.5 hover:bg-brand-100"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
      </svg>
      Receipt
    </a>
  );
}
