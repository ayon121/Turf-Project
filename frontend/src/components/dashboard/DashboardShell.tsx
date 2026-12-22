"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardPath, roleLabel } from "@/lib/roles";
import { IUser, Role } from "@/types/user";

interface MenuItem {
  label: string;
  href: string;
}

// Each role gets its own menu. New pages get added here.
const menuByRole: Record<Role, MenuItem[]> = {
  USER: [
    { label: "Overview", href: dashboardPath.USER },
    { label: "My bookings", href: "/dashboard/user/bookings" },
    { label: "My payments", href: "/dashboard/user/payments" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  TURF_OWNER: [
    { label: "Overview", href: dashboardPath.TURF_OWNER },
    { label: "My turfs", href: "/dashboard/owner/turfs" },
    { label: "Bookings", href: "/dashboard/owner/bookings" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  ADMIN: [
    { label: "Overview", href: dashboardPath.ADMIN },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "All bookings", href: "/dashboard/admin/bookings" },
    { label: "Payments", href: "/dashboard/admin/payments" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
};

// Client component only because the menu highlights the active link (usePathname).
// The user comes from the server layout as a prop.
export default function DashboardShell({ user, children }: { user: IUser; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <div className="mb-4 rounded-lg bg-green-700 p-4 text-white">
          <p className="text-xs uppercase tracking-wide opacity-80">{roleLabel[user.role]} dashboard</p>
          <p className="truncate font-semibold">{user.name}</p>
        </div>
        {/* horizontal scroll menu on mobile, vertical sidebar on desktop */}
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {menuByRole[user.role].map((item) => {
            // "My turfs" also stays active on /dashboard/owner/turfs/new and /edit.
            // The overview link must match exactly, or it would be active on every page.
            const isOverview = item.href === dashboardPath[user.role];
            const isActive = pathname === item.href || (!isOverview && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-green-100 text-green-800" : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
