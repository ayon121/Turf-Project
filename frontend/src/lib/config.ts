// Backend URL is only used on the Next.js server (server actions, proxy),
// so it does not need the NEXT_PUBLIC_ prefix and is never sent to the browser.
export const BACKEND_BASE_URL = process.env.BACKEND_API_URL ?? "http://localhost:5000/api/v1";

export const isProduction = process.env.NODE_ENV === "production";
