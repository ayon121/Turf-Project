"use client";

import { useActionState } from "react";
import Link from "next/link";
import { turfZodSchema } from "@/zod/turf.validation";
import { useClientValidation } from "@/hooks/useClientValidation";
import { formatHour, sportOptions } from "@/lib/turf";
import { ActionState } from "@/types/user";
import { ITurf } from "@/types/turf";
import FormField from "@/components/ui/FormField";
import FormMessage from "@/components/ui/FormMessage";
import SelectField from "@/components/ui/SelectField";
import TextAreaField from "@/components/ui/TextAreaField";

type TurfAction = (prevState: ActionState, formData: FormData) => Promise<ActionState>;

const hourOptions = Array.from({ length: 25 }, (_, hour) => ({ value: String(hour), label: formatHour(hour) }));

// One form for create and edit. "action" is createTurf, or updateTurf bound to the turf id.
export default function TurfForm({ action, turf, submitLabel }: { action: TurfAction; turf?: ITurf; submitLabel: string }) {
  const [state, formAction, pending] = useActionState(action, { success: false } as ActionState);
  const { clientErrors, onSubmit } = useClientValidation(turfZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  // after a failed submit show what was typed, otherwise the saved turf (edit) or defaults (create)
  const values = state.values ?? {
    name: turf?.name ?? "",
    description: turf?.description ?? "",
    location: turf?.location ?? "",
    address: turf?.address ?? "",
    sportType: turf?.sportType ?? "FOOTBALL",
    pricePerHour: turf ? String(turf.pricePerHour) : "",
    openingHour: String(turf?.openingHour ?? 6),
    closingHour: String(turf?.closingHour ?? 23),
    images: turf?.images.join(", ") ?? "", // same format the owner types: comma separated
  };

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <FormMessage success={state.success} message={state.message} />

      <FormField id="name" name="name" label="Turf name" defaultValue={values.name} error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="sportType" name="sportType" label="Sport" options={sportOptions} defaultValue={values.sportType} error={errors.sportType} />
        <FormField
          id="pricePerHour"
          name="pricePerHour"
          label="Price per hour (৳)"
          type="number"
          min={1}
          defaultValue={values.pricePerHour}
          error={errors.pricePerHour}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="location" name="location" label="Area / city" placeholder="Mirpur, Dhaka" defaultValue={values.location} error={errors.location} />
        <FormField id="address" name="address" label="Full address" defaultValue={values.address} error={errors.address} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="openingHour" name="openingHour" label="Opens at" options={hourOptions.slice(0, 24)} defaultValue={values.openingHour} error={errors.openingHour} />
        <SelectField id="closingHour" name="closingHour" label="Closes at" options={hourOptions.slice(1)} defaultValue={values.closingHour} error={errors.closingHour} />
      </div>
      <TextAreaField id="description" name="description" label="Description (optional)" defaultValue={values.description} error={errors.description} />
      <TextAreaField
        id="images"
        name="images"
        label="Image URLs (optional)"
        hint="Upload photos to imgbb.com and copy the Direct link (starts with https://i.ibb.co). For more than one photo, separate the links with a comma. Up to 5 links; the first one is the cover photo."
        placeholder="https://i.ibb.co.com/abc123/photo-1.jpg, https://i.ibb.co.com/def456/photo-2.jpg"
        defaultValue={values.images}
        error={errors.images}
      />

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60"
        >
          {pending ? "Saving..." : submitLabel}
        </button>
        <Link href="/dashboard/owner/turfs" className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
          Cancel
        </Link>
      </div>
    </form>
  );
}
