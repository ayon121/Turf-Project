import "server-only";

import { ApiResponse, IUser } from "@/types/user";
import { PageMeta } from "@/types/turf";
import { authFetch } from "../auth/auth.service";

// GET /user/all-users?searchTerm=&role=&isActive=&page=&limit= (backend: checkAuth(Role.ADMIN))
export const getAllUsers = async (query: Record<string, string>): Promise<{ data: IUser[]; meta?: PageMeta; error?: string }> => {
  try {
    const res = await authFetch(`/user/all-users?${new URLSearchParams(query).toString()}`);
    const result: ApiResponse<IUser[]> = await res.json();

    if (!res.ok || !result.success) {
      return { data: [], error: result.message || "Could not load users" };
    }
    return { data: result.data, meta: result.meta };
  } catch {
    return { data: [], error: "Cannot reach the server. Please try again." };
  }
};
