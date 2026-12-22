"use client";

import { useActionState } from "react";
import { updateProfile } from "@/actions/auth/updateProfile";
import { updateProfileZodSchema } from "@/zod/auth.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { ActionState, IUser } from "@/types/user";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";

export default function ProfileForm({ user }: { user: IUser }) {
  const [state, formAction, pending] = useActionState(updateProfile, { success: false } as ActionState);
  const { clientErrors, onSubmit } = useClientValidation(updateProfileZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  // after a submit show what was sent, otherwise the saved profile
  const values = state.values ?? { name: user.name, phone: user.phone ?? "", address: user.address ?? "" };

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-lg flex-col gap-4 rounded-lg border bg-white p-5"
    >
      <h2 className="font-semibold">Personal info</h2>
      <FormMessage success={state.success} message={state.message} />
      <FormField id="name" name="name" label="Full name" defaultValue={values.name} error={errors.name} />
      <FormField
        id="phone"
        name="phone"
        label="Phone"
        type="tel"
        placeholder="01XXXXXXXXX"
        defaultValue={values.phone}
        error={errors.phone}
      />
      <FormField
        id="address"
        name="address"
        label="Address"
        maxLength={200}
        defaultValue={values.address}
        error={errors.address}
      />
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
