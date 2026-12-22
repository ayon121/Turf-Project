"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { registerUser } from "@/actions/auth/registerUser";
import { registerValidationZodSchema } from "@/zod/auth.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { isSafeRedirect } from "@/lib/roles";
import { ActionState } from "@/types/user";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";
import GoogleButton from "@/components/auth/GoogleButton";
import OrDivider from "@/components/ui/OrDivider";

const initialState: ActionState = { success: false };

const roleOptions = [
  { value: "USER", title: "Player", text: "I want to book turfs" },
  { value: "TURF_OWNER", title: "Turf Owner", text: "I want to list my turf" },
];

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const [state, formAction, pending] = useActionState(registerUser, initialState);
  const { clientErrors, onSubmit } = useClientValidation(registerValidationZodSchema);
  const errors = { ...state.errors, ...clientErrors };
  // "List your turf" links here with ?role=TURF_OWNER, so that card is picked first
  const roleFromLink = searchParams.get("role") === "TURF_OWNER" ? "TURF_OWNER" : "USER";
  const selectedRole = state.values?.role ?? roleFromLink;
  // the Google button must know the picked role, so we keep it in state too
  const [role, setRole] = useState(selectedRole);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormMessage success={state.success} message={state.message} />
      <input type="hidden" name="redirect" value={isSafeRedirect(redirect) ? redirect : ""} />

      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-1 text-sm font-medium text-gray-700">I am a</legend>
        {roleOptions.map((option) => (
          // has-[:checked] styles the card when its radio is selected (pure CSS, no state needed)
          <label
            key={option.value}
            className="cursor-pointer rounded-md border border-gray-300 p-3 text-sm has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50"
          >
            <input
              type="radio"
              name="role"
              value={option.value}
              defaultChecked={selectedRole === option.value}
              onChange={() => setRole(option.value)}
              className="sr-only"
            />
            <span className="block font-semibold">{option.title}</span>
            <span className="text-gray-600">{option.text}</span>
          </label>
        ))}
      </fieldset>
      {errors.role && <p className="text-xs text-red-600">{errors.role}</p>}

      <GoogleButton
        role={role}
        redirect={redirect}
        label={`Sign up with Google as ${role === "TURF_OWNER" ? "Turf Owner" : "Player"}`}
      />
      <OrDivider />

      <FormField id="name" name="name" label="Full name" defaultValue={state.values?.name} error={errors.name} />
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
        id="phone"
        name="phone"
        label="Phone (optional)"
        type="tel"
        placeholder="01XXXXXXXXX"
        defaultValue={state.values?.phone}
        error={errors.phone}
      />
      <FormField
        id="password"
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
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
        className="rounded-md bg-brand-700 py-2 font-medium text-white hover:bg-brand-800 disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
