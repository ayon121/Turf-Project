import RoleGate from "@/components/auth/RoleGate";

export default function AdminDashboardLayout({ children }: LayoutProps<"/dashboard/admin">) {
  return <RoleGate roles={["ADMIN"]}>{children}</RoleGate>;
}
