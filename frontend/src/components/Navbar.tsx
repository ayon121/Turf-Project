import { Suspense } from "react";
import Link from "next/link";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import { logoutUser } from "@/actions/auth/logoutUser";
import { dashboardPath } from "@/lib/roles";

// Server component: reads the token cookie on the server, so the right buttons are in the first HTML
async function NavbarAuthLinks() {
  const user = await getUserInfo();

  if (!user) {
    return (
      <Link href="/login" className="rounded-md bg-green-700 px-4 py-2 text-white hover:bg-green-800">
        Login
      </Link>
    );
  }

  return (
    <>
      <Link href={dashboardPath[user.role]} className="hover:text-green-700">
        Dashboard
      </Link>
      {/* a form can call a server action directly, no client JavaScript needed */}
      <form action={logoutUser}>
        <button type="submit" className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50">
          Logout
        </button>
      </form>
    </>
  );
}

export default function Navbar() {
  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-green-700">
          TurfBook
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/turfs" className="hover:text-green-700">
            Turfs
          </Link>
          {/* cookies are request data: Suspense lets the rest of the navbar render first */}
          <Suspense fallback={<span className="w-16" />}>
            <NavbarAuthLinks />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
