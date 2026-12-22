import Form from "next/form";
import Link from "next/link";
import { roleLabel } from "@/lib/roles";
import { Role } from "@/types/user";

const inputClass = "rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600";
const basePath = "/dashboard/admin/users";

// GET form: the filters go into the URL and the backend does the searching
export default function UserFilters({ query }: { query: Record<string, string> }) {
  return (
    <Form action={basePath} className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
      <input
        name="searchTerm"
        defaultValue={query.searchTerm}
        placeholder="Search name or email"
        aria-label="Search"
        className={`${inputClass} lg:col-span-2`}
      />
      <select name="role" defaultValue={query.role ?? ""} aria-label="Role" className={inputClass}>
        <option value="">All roles</option>
        {(Object.keys(roleLabel) as Role[]).map((role) => (
          <option key={role} value={role}>
            {roleLabel[role]}
          </option>
        ))}
      </select>
      <select name="isActive" defaultValue={query.isActive ?? ""} aria-label="Status" className={inputClass}>
        <option value="">All statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="BLOCKED">Blocked</option>
      </select>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          Search
        </button>
        <Link href={basePath} className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
          Reset
        </Link>
      </div>
    </Form>
  );
}
