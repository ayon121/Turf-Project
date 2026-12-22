import RoleGate from "@/components/auth/RoleGate";

export default function UserDashboardLayout({ children }: LayoutProps<"/dashboard/user">) {
  return <RoleGate roles={["USER"]}>{children}</RoleGate>;
}
