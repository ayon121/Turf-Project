import "server-only";

import { BACKEND_BASE_URL } from "@/lib/config";
import { ApiResponse } from "@/types/user";
import { ITurf } from "@/types/turf";

// null = no such turf (or deleted / bad id) -> the page shows 404.
// Other failures throw, so the error.tsx boundary shows "Something went wrong".
export const getTurfById = async (id: string): Promise<ITurf | null> => {
  const res = await fetch(`${BACKEND_BASE_URL}/turf/${encodeURIComponent(id)}`, { cache: "no-store" });

  if (res.status === 404 || res.status === 400) return null;

  const result: ApiResponse<ITurf> = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not load turf");
  }
  return result.data;
};
