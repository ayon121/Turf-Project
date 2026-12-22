import RoleGate from "@/components/auth/RoleGate";

export default function OwnerDashboardLayout({ children }: LayoutProps<"/dashboard/owner">) {
  return <RoleGate roles={["TURF_OWNER"]}>{children}</RoleGate>;
}
