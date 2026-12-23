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
    { label: "Insights", href: "/dashboard/owner/insights" },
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
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-gradient-to-br from-brand-700 to-brand-900 p-4 text-white shadow-sm">
          {/* first letter of the name as a simple avatar */}
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-400 font-bold text-brand-950">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide opacity-80">{roleLabel[user.role]} dashboard</p>
            <p className="truncate font-semibold">{user.name}</p>
          </div>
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
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-100 text-brand-800" : "text-gray-700 hover:bg-white hover:text-brand-700"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {/* key = the URL, so the page fades in again on every menu click */}
      <section key={pathname} className="min-w-0 flex-1 animate-fade-in">
        {children}
      </section>
    </div>
  );
}
