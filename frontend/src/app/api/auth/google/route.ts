import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/config";

// Google button -> /api/auth/google?role=TURF_OWNER&redirect=/page -> backend Google route.
// Going through here keeps the backend URL in one server-side env var (BACKEND_API_URL).
// The backend checks role and redirect again, so nothing here needs to be trusted.
export async function GET(request: NextRequest) {
  const role = request.nextUrl.searchParams.get("role") ?? "USER";
  const redirectTo = request.nextUrl.searchParams.get("redirect") ?? "";

  const params = new URLSearchParams({ role, redirect: redirectTo });
  redirect(`${BACKEND_BASE_URL}/auth/google?${params.toString()}`);
}
