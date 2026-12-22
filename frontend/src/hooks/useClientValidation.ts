"use client";

import { useState } from "react";
import { ZodType } from "zod";
import { FieldErrors, zodValidator } from "@/zod/zodValidator";

// Validates the form in the browser with the SAME zod schema the server action uses.
// If something is wrong we stop the submit, so no request is sent at all.
export const useClientValidation = (schema: ZodType<unknown>) => {
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const result = zodValidator(values, schema);

    if (!result.success) {
      e.preventDefault(); // block the server action
      setClientErrors(result.errors);
    } else {
      setClientErrors({});
    }
  };

  return { clientErrors, onSubmit };
};
