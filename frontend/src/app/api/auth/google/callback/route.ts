import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { exchangeGoogleCodeAndSaveTokens } from "@/actions/auth/auth.service";
import { dashboardPath, isSafeRedirect } from "@/lib/roles";

// Backend (after Google) -> /api/auth/google/callback?code=...&redirect=/page
// We swap the one-time code for the tokens, save them in our httpOnly cookies,
// then send the user to the page they wanted, or to their role's dashboard.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const redirectTo = request.nextUrl.searchParams.get("redirect");

  if (!code) redirect("/login?error=google");

  let destination = "/login?error=google";
  try {
    const result = await exchangeGoogleCodeAndSaveTokens(code);
    if (result.success) {
      destination = isSafeRedirect(redirectTo) ? redirectTo : dashboardPath[result.user.role];
    }
  } catch {
    // backend not reachable -> back to login with the error message
  }

  // redirect() works by throwing, so it must stay outside try/catch
  redirect(destination);
}
