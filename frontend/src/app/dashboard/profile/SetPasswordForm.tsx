"use client";

import { useActionState } from "react";
import { setPassword } from "@/actions/auth/setPassword";
import { setPasswordZodSchema } from "@/zod/auth.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { ActionState } from "@/types/user";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";
import GoogleButton from "@/components/auth/GoogleButton";

export default function SetPasswordForm() {
  const [state, formAction, pending] = useActionState(setPassword, { success: false } as ActionState);
  const { clientErrors, onSubmit } = useClientValidation(setPasswordZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold">Set a password</h3>
        <p className="text-sm text-gray-600">
          You signed up with Google. Add a password to also log in with your email.
        </p>
      </div>
      <FormMessage success={state.success} message={state.message} />

      {/* the backend wants a fresh login: Google sends the user back to this page */}
      {state.needsRelogin && (
        <GoogleButton role="USER" redirect="/dashboard/profile" label="Log in with Google again" />
      )}

      <FormField
        id="newPassword"
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword}
      />
      <FormField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
      />
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-60"
      >
        {pending ? "Saving..." : "Set password"}
      </button>
    </form>
  );
}
