import { NextRequest } from "next/server";
import { proxyPdfDownload } from "@/actions/report/downloadPdf";

// GET /api/reports/monthly?month=2026-12 -> PDF of the owner's bookings in that month (backend: TURF_OWNER only)
export async function GET(request: NextRequest) {
  const month = request.nextUrl.searchParams.get("month") ?? "";
  return proxyPdfDownload(`/report/owner-monthly?month=${encodeURIComponent(month)}`);
}
