"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loginUser } from "@/actions/auth/loginUser";
import { loginValidationZodSchema } from "@/zod/auth.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { isSafeRedirect } from "@/lib/roles";
import { ActionState } from "@/types/user";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";
import GoogleButton from "@/components/auth/GoogleButton";
import OrDivider from "@/components/ui/OrDivider";

const initialState: ActionState = { success: false };

export default function LoginForm() {
  // /login?redirect=/dashboard/profile -> after login go back to /dashboard/profile
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  // the Google callback sends the user back here with ?error=google if something went wrong
  const googleError = searchParams.get("error") === "google";

  // useActionState: runs the loginUser server action and gives us its returned state + a pending flag
  const [state, formAction, pending] = useActionState(loginUser, initialState);
  const { clientErrors, onSubmit } = useClientValidation(loginValidationZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormMessage success={state.success} message={state.message} />
      {googleError && !state.message && (
        <FormMessage success={false} message="Google login failed or your account is blocked. Please try again." />
      )}

      {/* the server action reads this to send the user back after login */}
      <input type="hidden" name="redirect" value={isSafeRedirect(redirect) ? redirect : ""} />

      <FormField
        id="email"
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={errors.email}
      />
      <FormField
        id="password"
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-green-700 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Logging in..." : "Login"}
      </button>

      <OrDivider />
      {/* a NEW Google user created from the login page becomes a Player; owners pick their role on /register */}
      <GoogleButton role="USER" redirect={redirect} label="Continue with Google" />

      <p className="text-center text-sm text-gray-600">
        No account?{" "}
        <Link href="/register" className="font-medium text-green-700 hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}
