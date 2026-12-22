"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

// Hamburger button + drop-down panel for small screens.
// The links inside come from the server (children), this component only opens and closes the panel.
export default function MobileMenu({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // We remember on which page the menu was opened. After any navigation (a link, or the
  // redirect after Log out) the page is different, so the menu counts as closed by itself.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

  // A link to the page we are already on does not navigate, so close for links too.
  // Not for buttons: removing the Log out form during its click would cancel the submit.
  const closeOnLinkClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) setOpenedOn(null);
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpenedOn(open ? null : pathname)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {open && (
        <div
          onClick={closeOnLinkClick}
          className="absolute inset-x-0 top-full flex animate-fade-in flex-col gap-1 border-b border-gray-200 bg-white p-4 shadow-lg"
        >
          {children}
        </div>
      )}
    </div>
  );
}
