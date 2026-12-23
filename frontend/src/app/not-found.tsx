import type { Metadata } from "next";
import NotFoundState from "@/components/ui/NotFoundState";

export const metadata: Metadata = { title: "Page not found - TurfBook" };

// Any address that matches no page (e.g. /abc) shows this, inside the normal navbar and footer
export default function NotFound() {
  return (
    <NotFoundState
      title="Page not found"
      text="The page you are looking for does not exist or was moved."
      action={{ label: "Browse turfs", href: "/turfs" }}
    />
  );
}
