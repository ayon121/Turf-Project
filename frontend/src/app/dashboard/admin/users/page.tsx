import { getAllUsers } from "@/actions/admindashboard/getAllUsers";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import UserFilters from "@/components/admin/UserFilters";
import UserRoleForm from "@/components/admin/UserRoleForm";
import UserStatusButton from "@/components/admin/UserStatusButton";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import { roleLabel } from "@/lib/roles";

const basePath = "/dashboard/admin/users";
const allowedParams = ["searchTerm", "role", "isActive", "page"];

// "2026-12-22T14:43:37.957Z" -> "22 Dec 2026"
const formatJoined = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

// All users with search, role / status filters and pages (backend: checkAuth(Role.ADMIN))
export default async function AdminUsersPage({ searchParams }: PageProps<"/dashboard/admin/users">) {
  const params = await searchParams;

  // only known, non-empty params go to the backend
  const query: Record<string, string> = {};
  for (const key of allowedParams) {
    const value = params[key];
    if (typeof value === "string" && value.trim() !== "") query[key] = value.trim();
  }

  const [{ data: users, meta, error }, me] = await Promise.all([
    getAllUsers({ ...query, limit: "10", sort: "-createdAt" }),
    getUserInfo(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm text-gray-600">
          {meta ? `${meta.total} user${meta.total === 1 ? "" : "s"} found. ` : ""}Change roles or block accounts.
        </p>
      </div>

      <UserFilters query={query} />

      {error && <ErrorMessage message={error} />}
      {!error && users.length === 0 && <EmptyState title="No users found" text="Try another search or filter." />}

      <ul className="flex flex-col gap-3">
        {users.map((user) => {
          const isMe = user._id === me?.userId;
          const isBlocked = user.isActive === "BLOCKED";
          return (
            <li key={user._id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 transition duration-200 hover:border-brand-200 hover:shadow-md lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{user.name}</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">{roleLabel[user.role]}</span>
                  {isBlocked && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Blocked</span>}
                  {isMe && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">You</span>}
                </div>
                <p className="break-all text-sm text-gray-600">{user.email}</p>
                <p className="text-xs text-gray-400">
                  Joined {formatJoined(user.createdAt)} · {user.auths.map((auth) => (auth.provider === "google" ? "Google" : "Email")).join(" + ")}
                </p>
              </div>
              {/* the backend also refuses to change your own role or block yourself */}
              {!isMe && (
                <div className="flex flex-wrap items-start gap-3">
                  <UserRoleForm userId={user._id} role={user.role} />
                  <UserStatusButton userId={user._id} userName={user.name} isActive={user.isActive} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
