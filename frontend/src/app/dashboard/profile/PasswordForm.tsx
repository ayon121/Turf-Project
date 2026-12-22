"use client";

import { useActionState } from "react";
import { resetPassword } from "@/actions/auth/resetPassword";
import { resetPasswordZodSchema } from "@/zod/auth.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { ActionState } from "@/types/user";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";

export default function PasswordForm() {
  const [state, formAction, pending] = useActionState(resetPassword, { success: false } as ActionState);
  const { clientErrors, onSubmit } = useClientValidation(resetPasswordZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-lg flex-col gap-4 rounded-lg border bg-white p-5"
    >
      <h2 className="font-semibold">Change password</h2>
      <FormMessage success={state.success} message={state.message} />
      <FormField
        id="oldPassword"
        name="oldPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.oldPassword}
      />
      <FormField
        id="newPassword"
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword}
      />
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-60"
      >
        {pending ? "Changing..." : "Change password"}
      </button>
    </form>
  );
}
