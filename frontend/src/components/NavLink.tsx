"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A navbar link that knows if it is the current page (usePathname only works in the browser,
// so this small part is a client component; the rest of the navbar stays on the server).
export default function NavLink({ href, children, mobile = false }: { href: string; children: React.ReactNode; mobile?: boolean }) {
  const pathname = usePathname();
  // "/" must match exactly, other links also match their sub pages (/turfs/123)
  const isActive = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  if (mobile) {
    return (
      <Link
        href={href}
        className={`rounded-lg px-4 py-3 font-display text-base font-semibold ${
          isActive ? "bg-brand-50 text-brand-700" : "text-gray-800 hover:bg-gray-50"
        }`}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`relative px-3 py-2 font-display text-[15px] font-semibold tracking-tight ${
        isActive ? "text-brand-700" : "text-gray-600 hover:text-gray-900"
      }`}
    >
      {children}
      {/* green underline: full width on the active page, grows in on hover otherwise */}
      <span
        className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand-600 transition-transform duration-300 ${
          isActive ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </Link>
  );
}
