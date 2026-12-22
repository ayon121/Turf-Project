import Spinner from "@/components/ui/Spinner";

// loading.tsx = automatic <Suspense> around every dashboard page.
// While a page fetches its data on the server, the sidebar stays and this spinner shows.
export default function DashboardLoading() {
  return <Spinner fullPage />;
}
