import Link from "next/link";
import { bookingStatusOptions } from "@/lib/booking";

// "All | Pending | Approved | ..." links. The status filter lives in the URL (?status=PENDING)
// and the backend does the filtering.
export default function BookingStatusTabs({ basePath, current }: { basePath: string; current?: string }) {
  const tabs = [{ value: "", label: "All" }, ...bookingStatusOptions];

  return (
    <nav aria-label="Filter by status" className="flex gap-2 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = (current ?? "") === tab.value;
        return (
          <Link
            key={tab.value || "all"}
            href={tab.value ? `${basePath}?status=${tab.value}` : basePath}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-sm ${
              isActive ? "border-green-700 bg-green-700 text-white" : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
