import { Suspense } from "react";
import Link from "next/link";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import { logoutUser } from "@/actions/auth/logoutUser";
import { dashboardPath } from "@/lib/roles";
import Logo from "./Logo";

const linkClass = "rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-700";

// Server component: reads the token cookie on the server, so the right buttons are in the first HTML
async function NavbarAuthLinks() {
  const user = await getUserInfo();

  if (!user) {
    return (
      <>
        <Link href="/login" className={linkClass}>
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-brand-700 px-4 py-2 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
        >
          Sign up
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href={dashboardPath[user.role]} className={linkClass}>
        Dashboard
      </Link>
      {/* a form can call a server action directly, no client JavaScript needed */}
      <form action={logoutUser}>
        <button
          type="submit"
          className="rounded-md border border-gray-300 bg-white px-4 py-2 transition-colors hover:border-gray-400 hover:bg-gray-50"
        >
          Logout
        </button>
      </form>
    </>
  );
}

// sticky + slightly see-through, so the page scrolls under it
export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Logo />
        <div className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/turfs" className={linkClass}>
            Turfs
          </Link>
          {/* cookies are request data: Suspense lets the rest of the navbar render first */}
          <Suspense fallback={<span className="h-9 w-24 animate-pulse rounded-md bg-gray-100" />}>
            <NavbarAuthLinks />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
