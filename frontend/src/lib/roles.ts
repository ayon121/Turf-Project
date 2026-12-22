import { Role } from "@/types/user";

// Where each role lands after login
export const dashboardPath: Record<Role, string> = {
  USER: "/dashboard/user",
  TURF_OWNER: "/dashboard/owner",
  ADMIN: "/dashboard/admin",
};

export const roleLabel: Record<Role, string> = {
  USER: "Player",
  TURF_OWNER: "Turf Owner",
  ADMIN: "Admin",
};

// Only allow redirects to our own pages ("/dashboard"), never to other sites ("//evil.com")
export const isSafeRedirect = (path: string | null): path is string =>
  !!path && path.startsWith("/") && !path.startsWith("//");
