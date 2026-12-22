import "server-only";

import { BACKEND_BASE_URL } from "@/lib/config";
import { ApiResponse } from "@/types/user";
import { ITurf, PageMeta } from "@/types/turf";

// Public list. The filters come from the page URL and are passed on as-is:
// the backend whitelists them (search, sportType, minPrice, maxPrice, sort, page, limit).
export const getTurfs = async (
  query: Record<string, string>,
): Promise<{ data: ITurf[]; meta: PageMeta | null; error?: string }> => {
  try {
    const params = new URLSearchParams(query);
    const res = await fetch(`${BACKEND_BASE_URL}/turf?${params.toString()}`, { cache: "no-store" });
    const result: ApiResponse<ITurf[]> = await res.json();

    if (!res.ok || !result.success) {
      return { data: [], meta: null, error: result.message || "Could not load turfs" };
    }
    return { data: result.data, meta: result.meta ?? null };
  } catch {
    return { data: [], meta: null, error: "Cannot reach the server. Please try again." };
  }
};
