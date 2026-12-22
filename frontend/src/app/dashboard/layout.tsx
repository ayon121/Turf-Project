import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile } from "@/actions/auth/getProfile";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Spinner from "@/components/ui/Spinner";

// Loads the logged-in user's profile on the server (GET /user/me with the token cookie).
// If the backend says the token is not valid (expired, user blocked...) -> back to login.
async function DashboardFrame({ children }: { children: React.ReactNode }) {
  const user = await getProfile();
  if (!user) redirect("/login");

  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  // reading cookies needs a Suspense boundary (Cache Components): the spinner shows while it loads
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
