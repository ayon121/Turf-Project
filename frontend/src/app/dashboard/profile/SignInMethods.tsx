import { IUser } from "@/types/user";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordForm from "./PasswordForm";
import SetPasswordForm from "./SetPasswordForm";

// Shows how this account can log in, and the right password form:
// - has a password      -> "Change password" (needs the current one)
// - Google only, no pwd -> "Set password"
function MethodRow({ name, connected, detail }: { name: string; connected: boolean; detail: string }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-gray-600">{detail}</p>
      </div>
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          connected ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"
        }`}
      >
        {connected ? "Connected" : "Not set"}
      </span>
    </li>
  );
}

export default function SignInMethods({ user }: { user: IUser }) {
  const hasGoogle = user.auths.some((auth) => auth.provider === "google");

  return (
    <section className="flex max-w-lg flex-col gap-4 rounded-lg border bg-white p-5">
      <h2 className="font-semibold">Sign-in methods</h2>

      <ul className="divide-y border-y">
        <MethodRow
          name="Email and password"
          connected={user.hasPassword}
          detail={user.hasPassword ? user.email : "No password yet"}
        />
        <MethodRow
          name="Google"
          connected={hasGoogle}
          detail={hasGoogle ? user.email : `Log in with Google using ${user.email} to link it`}
        />
      </ul>

      {/* linking happens automatically: the backend matches the Google email to this account */}
      {!hasGoogle && (
        <GoogleButton role="USER" redirect="/dashboard/profile" label="Link Google account" />
      )}

      {user.hasPassword ? <PasswordForm /> : <SetPasswordForm />}
    </section>
  );
}
