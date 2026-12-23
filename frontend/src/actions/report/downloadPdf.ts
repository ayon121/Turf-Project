import "server-only";

import { authFetch } from "../auth/auth.service";

// The browser cannot call the backend itself: the token is in our httpOnly cookie.
// So a download link points to a Next.js route handler, which calls the backend with the token
// (authFetch) and passes the PDF on to the browser with the same headers.
export const proxyPdfDownload = async (backendPath: string) => {
  try {
    const res = await authFetch(backendPath);

    if (!res.ok) {
      // the backend sends JSON errors ("A receipt is available only after the booking is paid")
      const result = await res.json().catch(() => null);
      return new Response(result?.message || "Could not create the PDF", {
        status: res.status,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return new Response(res.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": res.headers.get("Content-Disposition") ?? "attachment",
      },
    });
  } catch {
    return new Response("Cannot reach the server. Please try again.", { status: 503 });
  }
};
