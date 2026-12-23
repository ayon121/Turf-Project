import { proxyPdfDownload } from "@/actions/report/downloadPdf";

// GET /api/reports/receipt/<bookingId> -> PDF receipt (backend checks: own booking or admin, and PAID)
export async function GET(_request: Request, { params }: RouteContext<"/api/reports/receipt/[bookingId]">) {
  const { bookingId } = await params;
  return proxyPdfDownload(`/report/receipt/${encodeURIComponent(bookingId)}`);
}
