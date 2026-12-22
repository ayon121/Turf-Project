import { Suspense } from "react";
import Link from "next/link";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import { logoutUser } from "@/actions/auth/logoutUser";
import { dashboardPath } from "@/lib/roles";
import Logo from "./Logo";
import NavLink from "./NavLink";
import MobileMenu from "./MobileMenu";

const mainLinks = [
  { label: "Home", href: "/" },
  { label: "Browse turfs", href: "/turfs" },
];

const buttonBase = "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-display text-sm font-semibold tracking-tight";

// Server component: reads the token cookie on the server, so the right buttons are in the first HTML.
// mobile = full-width buttons for the drop-down menu.
async function NavbarAuthLinks({ mobile = false }: { mobile?: boolean }) {
  const user = await getUserInfo();
  const width = mobile ? "w-full py-3" : "";

  if (!user) {
    return (
      <>
        <Link href="/login" className={`${buttonBase} ${width} text-gray-700 hover:bg-gray-100`}>
          Log in
        </Link>
        <Link
          href="/register"
          className={`${buttonBase} ${width} bg-brand-700 text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md`}
        >
          Get started
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        href={dashboardPath[user.role]}
        className={`${buttonBase} ${width} bg-brand-700 text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
        Dashboard
      </Link>
      {/* a form can call a server action directly, no client JavaScript needed */}
      <form action={logoutUser} className={mobile ? "w-full" : ""}>
        <button type="submit" className={`${buttonBase} ${width} border border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50`}>
          Log out
        </button>
      </form>
    </>
  );
}

// Shown for a moment before the browser knows the URL: same links, no active underline yet
const plainLinks = mainLinks.map((link) => (
  <Link key={link.href} href={link.href} className="px-3 py-2 font-display text-[15px] font-semibold tracking-tight text-gray-600">
    {link.label}
  </Link>
));

const menuButtonFallback = <span className="h-10 w-10 rounded-lg border border-gray-200 md:hidden" />;

const authFallback = <span className="h-9 w-40 animate-pulse rounded-lg bg-gray-100" />;

// Sticky + slightly see-through, so the page scrolls under it.
// md and up: links in a row. Below md: a hamburger menu with the same links.
export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/85 backdrop-blur">
      <nav className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        {/* NavLink and MobileMenu read the URL (usePathname). On dynamic pages like /turfs/[id]
            Next.js needs a Suspense boundary around that, or the build fails. */}
        <div className="hidden items-center gap-1 md:flex">
          <Suspense fallback={plainLinks}>
            {mainLinks.map((link) => (
              <NavLink key={link.href} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </Suspense>
        </div>

        {/* cookies are request data: Suspense lets the rest of the navbar render first */}
        <div className="hidden items-center gap-2 md:flex">
          <Suspense fallback={authFallback}>
            <NavbarAuthLinks />
          </Suspense>
        </div>

        <Suspense fallback={menuButtonFallback}>
          <MobileMenu>
            {mainLinks.map((link) => (
              <NavLink key={link.href} href={link.href} mobile>
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-gray-100 pt-3">
              <Suspense fallback={authFallback}>
                <NavbarAuthLinks mobile />
              </Suspense>
            </div>
          </MobileMenu>
        </Suspense>
      </nav>
    </header>
  );
}
