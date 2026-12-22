import { redirect } from "next/navigation";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import { dashboardPath } from "@/lib/roles";
import { Role } from "@/types/user";

// Server-side double check of the role (proxy.ts already redirects, this is a second safety net).
// Runs on the server, so the private page is never sent to a user with the wrong role.
export default async function RoleGate({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const user = await getUserInfo();

  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(dashboardPath[user.role]);

  return <>{children}</>;
}
